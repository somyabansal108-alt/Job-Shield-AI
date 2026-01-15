import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface JobFilters {
  category?: string;
  location?: string;
  jobType?: string;
  experienceYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  skills?: string[];
  verifiedOnly?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

interface UserProfile {
  skills: string[];
  experienceYears: number;
  preferredDomains: string[];
  preferredLocations: string[];
  preferredJobTypes: string[];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const body = await req.json();
    const filters: JobFilters = body.filters || {};
    const userProfile: UserProfile | null = body.userProfile || null;
    
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    console.log('Fetching jobs with filters:', JSON.stringify(filters));
    console.log('User profile:', JSON.stringify(userProfile));

    // Build the query
    let query = supabase
      .from('jobs')
      .select('*', { count: 'exact' });

    // Apply filters
    if (filters.category && filters.category !== 'all') {
      query = query.eq('category', filters.category);
    }

    if (filters.location && filters.location !== 'all') {
      query = query.or(`location.ilike.%${filters.location}%,is_remote.eq.true`);
    }

    if (filters.jobType && filters.jobType !== 'all') {
      query = query.eq('job_type', filters.jobType);
    }

    if (filters.experienceYears !== undefined) {
      query = query
        .lte('experience_min', filters.experienceYears)
        .or(`experience_max.gte.${filters.experienceYears},experience_max.is.null`);
    }

    if (filters.salaryMin) {
      query = query.gte('salary_max', filters.salaryMin);
    }

    if (filters.salaryMax) {
      query = query.lte('salary_min', filters.salaryMax);
    }

    if (filters.verifiedOnly) {
      query = query.eq('company_verified', true);
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      query = query.or(`title.ilike.%${searchTerm}%,company_name.ilike.%${searchTerm}%`);
    }

    // Apply pagination and ordering
    query = query
      .order('posting_date', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: jobs, error, count } = await query;

    if (error) {
      console.error('Database error:', error);
      throw new Error(`Failed to fetch jobs: ${error.message}`);
    }

    console.log(`Found ${jobs?.length || 0} jobs out of ${count || 0} total`);

    // If user profile is provided, calculate relevance scores
    let rankedJobs = jobs || [];
    
    if (userProfile && rankedJobs.length > 0) {
      rankedJobs = rankedJobs.map(job => {
        let relevanceScore = 0;
        const matchReasons: string[] = [];

        // Skill match scoring (0-40 points)
        if (userProfile.skills.length > 0 && job.required_skills) {
          const userSkillsLower = userProfile.skills.map(s => s.toLowerCase());
          const jobSkillsLower = job.required_skills.map((s: string) => s.toLowerCase());
          
          const matchedSkills = userSkillsLower.filter(skill => 
            jobSkillsLower.some((jobSkill: string) => 
              jobSkill.includes(skill) || skill.includes(jobSkill)
            )
          );
          
          const skillMatchRatio = matchedSkills.length / Math.max(jobSkillsLower.length, 1);
          const skillScore = Math.round(skillMatchRatio * 40);
          relevanceScore += skillScore;
          
          if (matchedSkills.length > 0) {
            matchReasons.push(`${matchedSkills.length} skill${matchedSkills.length > 1 ? 's' : ''} matched`);
          }
        }

        // Domain/category match (0-20 points)
        if (userProfile.preferredDomains.length > 0) {
          const domainMatch = userProfile.preferredDomains.some(domain =>
            job.category.toLowerCase().includes(domain.toLowerCase())
          );
          if (domainMatch) {
            relevanceScore += 20;
            matchReasons.push('Preferred domain');
          }
        }

        // Location match (0-15 points)
        if (userProfile.preferredLocations.length > 0) {
          const locationMatch = userProfile.preferredLocations.some(loc =>
            job.location.toLowerCase().includes(loc.toLowerCase()) || job.is_remote
          );
          if (locationMatch) {
            relevanceScore += 15;
            matchReasons.push(job.is_remote ? 'Remote work available' : 'Preferred location');
          }
        }

        // Experience match (0-15 points)
        const expYears = userProfile.experienceYears;
        if (expYears >= job.experience_min && 
            (job.experience_max === null || expYears <= job.experience_max)) {
          relevanceScore += 15;
          matchReasons.push('Experience level matches');
        }

        // Job type match (0-10 points)
        if (userProfile.preferredJobTypes.length > 0) {
          const typeMatch = userProfile.preferredJobTypes.some(type =>
            job.job_type.toLowerCase() === type.toLowerCase()
          );
          if (typeMatch) {
            relevanceScore += 10;
            matchReasons.push('Preferred job type');
          }
        }

        // Trust score bonus (0-10 points based on company trust)
        const trustBonus = Math.round((job.trust_score / 100) * 10);
        relevanceScore += trustBonus;

        // Recency bonus (0-5 points for jobs posted in last 7 days)
        const postDate = new Date(job.posting_date);
        const daysSincePost = (Date.now() - postDate.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSincePost <= 7) {
          relevanceScore += Math.round(5 * (1 - daysSincePost / 7));
          matchReasons.push('Recently posted');
        }

        return {
          ...job,
          relevance_score: Math.min(relevanceScore, 100),
          match_reasons: matchReasons,
        };
      });

      // Sort by relevance score (descending)
      rankedJobs.sort((a, b) => b.relevance_score - a.relevance_score);
    }

    // Get available filter options
    const { data: categories } = await supabase
      .from('jobs')
      .select('category')
      .order('category');
    
    const { data: locations } = await supabase
      .from('jobs')
      .select('location')
      .order('location');

    const uniqueCategories = [...new Set(categories?.map(c => c.category) || [])];
    const uniqueLocations = [...new Set(locations?.map(l => l.location) || [])];

    return new Response(
      JSON.stringify({
        success: true,
        jobs: rankedJobs,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit),
        },
        filterOptions: {
          categories: uniqueCategories,
          locations: uniqueLocations,
          jobTypes: ['full-time', 'internship', 'contract'],
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in get-jobs function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch jobs';
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
