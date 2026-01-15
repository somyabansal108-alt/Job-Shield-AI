import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Job {
  id: string;
  title: string;
  company_name: string;
  company_verified: boolean;
  category: string;
  required_skills: string[];
  education_level: string;
  experience_min: number;
  experience_max: number | null;
  location: string;
  is_remote: boolean;
  salary_min: number | null;
  salary_max: number | null;
  job_type: string;
  posting_date: string;
  apply_link: string;
  trust_score: number;
  description: string | null;
  benefits: string[] | null;
  application_deadline: string | null;
  relevance_score?: number;
  match_reasons?: string[];
}

export interface JobFilters {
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

export interface UserProfile {
  skills: string[];
  experienceYears: number;
  preferredDomains: string[];
  preferredLocations: string[];
  preferredJobTypes: string[];
}

interface FilterOptions {
  categories: string[];
  locations: string[];
  jobTypes: string[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    categories: [],
    locations: [],
    jobTypes: [],
  });
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const fetchJobs = useCallback(async (filters: JobFilters = {}, userProfile: UserProfile | null = null) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: invokeError } = await supabase.functions.invoke('get-jobs', {
        body: { filters, userProfile },
      });

      if (invokeError) {
        throw new Error(invokeError.message);
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch jobs');
      }

      setJobs(data.jobs);
      setPagination(data.pagination);
      setFilterOptions(data.filterOptions);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const getJobById = useCallback(async (id: string): Promise<Job | null> => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error fetching job by id:', err);
      return null;
    }
  }, []);

  return {
    jobs,
    loading,
    error,
    filterOptions,
    pagination,
    fetchJobs,
    getJobById,
  };
}
