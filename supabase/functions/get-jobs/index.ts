import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Rate limiting configuration
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 60; // Max 60 requests per minute per IP

// In-memory rate limit store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Clean up expired entries
function cleanupRateLimitStore() {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}

// Check and update rate limit for an IP
function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  cleanupRateLimitStore();
  
  const record = rateLimitStore.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetIn: RATE_LIMIT_WINDOW_MS };
  }
  
  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetIn: record.resetTime - now };
  }
  
  record.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - record.count, resetIn: record.resetTime - now };
}

// Get client IP from request
function getClientIP(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
         req.headers.get("x-real-ip") ||
         req.headers.get("cf-connecting-ip") ||
         "unknown";
}

// Input validation constants
const MAX_PAGE = 1000;
const MAX_LIMIT = 100;
const MAX_SEARCH_LENGTH = 200;
const MAX_FILTER_STRING_LENGTH = 100;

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

// Sanitize string input to prevent injection
function sanitizeString(input: unknown, maxLength: number = MAX_FILTER_STRING_LENGTH): string | undefined {
  if (typeof input !== "string") return undefined;
  return input
    .replace(/[<>'"`;\\]/g, "") // Remove potentially dangerous characters
    .trim()
    .substring(0, maxLength) || undefined;
}

// Validate and sanitize number input
function sanitizeNumber(input: unknown, min: number = 0, max: number = Number.MAX_SAFE_INTEGER): number | undefined {
  if (input === undefined || input === null) return undefined;
  const num = Number(input);
  if (isNaN(num)) return undefined;
  return Math.max(min, Math.min(max, Math.floor(num)));
}

// Validate filters object
function validateFilters(rawFilters: unknown): JobFilters {
  if (!rawFilters || typeof rawFilters !== "object") return {};
  
  const filters = rawFilters as Record<string, unknown>;
  
  return {
    category: sanitizeString(filters.category),
    location: sanitizeString(filters.location),
    jobType: sanitizeString(filters.jobType),
    experienceYears: sanitizeNumber(filters.experienceYears, 0, 50),
    salaryMin: sanitizeNumber(filters.salaryMin, 0),
    salaryMax: sanitizeNumber(filters.salaryMax, 0),
    skills: Array.isArray(filters.skills) 
      ? filters.skills
          .filter((s): s is string => typeof s === "string")
          .map(s => sanitizeString(s) || "")
          .filter(s => s.length > 0)
          .slice(0, 20) // Max 20 skills
      : undefined,
    verifiedOnly: typeof filters.verifiedOnly === "boolean" ? filters.verifiedOnly : undefined,
    search: sanitizeString(filters.search, MAX_SEARCH_LENGTH),
    page: sanitizeNumber(filters.page, 1, MAX_PAGE),
    limit: sanitizeNumber(filters.limit, 1, MAX_LIMIT),
  };
}

interface UserProfile {
  skills: string[];
  experienceYears: number;
  preferredDomains: string[];
  preferredLocations: string[];
  preferredJobTypes: string[];
}

// Validate user profile
function validateUserProfile(rawProfile: unknown): UserProfile | null {
  if (!rawProfile || typeof rawProfile !== "object") return null;
  
  const profile = rawProfile as Record<string, unknown>;
  
  return {
    skills: Array.isArray(profile.skills)
      ? profile.skills
          .filter((s): s is string => typeof s === "string")
          .map(s => sanitizeString(s) || "")
          .filter(s => s.length > 0)
          .slice(0, 50)
      : [],
    experienceYears: sanitizeNumber(profile.experienceYears, 0, 50) || 0,
    preferredDomains: Array.isArray(profile.preferredDomains)
      ? profile.preferredDomains
          .filter((s): s is string => typeof s === "string")
          .map(s => sanitizeString(s) || "")
          .filter(s => s.length > 0)
          .slice(0, 20)
      : [],
    preferredLocations: Array.isArray(profile.preferredLocations)
      ? profile.preferredLocations
          .filter((s): s is string => typeof s === "string")
          .map(s => sanitizeString(s) || "")
          .filter(s => s.length > 0)
          .slice(0, 20)
      : [],
    preferredJobTypes: Array.isArray(profile.preferredJobTypes)
      ? profile.preferredJobTypes
          .filter((s): s is string => typeof s === "string")
          .map(s => sanitizeString(s) || "")
          .filter(s => s.length > 0)
          .slice(0, 10)
      : [],
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Rate limiting check
  const clientIP = getClientIP(req);
  const rateLimit = checkRateLimit(clientIP);
  
  if (!rateLimit.allowed) {
    const resetSeconds = Math.ceil(rateLimit.resetIn / 1000);
    return new Response(
      JSON.stringify({
        success: false,
        error: "Rate limit exceeded",
        message: `Too many requests. Please try again in ${resetSeconds} seconds.`,
      }),
      { 
        status: 429, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(resetSeconds),
        } 
      }
    );
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse and validate request body
    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Invalid request body",
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate and sanitize all inputs
    const filters = validateFilters(body.filters);
    const userProfile = validateUserProfile(body.userProfile);
    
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
      // Log detailed error for debugging (server-side only)
      console.error('Database error:', error);
      return new Response(
        JSON.stringify({
          success: false,
          error: "Unable to fetch jobs. Please try again later.",
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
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
    // Log detailed error for debugging (server-side only)
    console.error('Error in get-jobs function:', error);
    
    // Return generic user-friendly error message
    return new Response(
      JSON.stringify({
        success: false,
        error: "An error occurred while fetching jobs. Please try again.",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
