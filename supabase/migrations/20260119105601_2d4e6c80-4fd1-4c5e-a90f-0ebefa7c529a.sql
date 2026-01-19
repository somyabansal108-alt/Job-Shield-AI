-- Drop existing weak RLS policies on user_job_profiles
DROP POLICY IF EXISTS "Anyone can create job profiles" ON public.user_job_profiles;
DROP POLICY IF EXISTS "Anyone can view their own profile by session" ON public.user_job_profiles;
DROP POLICY IF EXISTS "Anyone can update their own profile by session" ON public.user_job_profiles;

-- Create restrictive policies that require proper user authentication
-- Users can only view their own profile (by user_id from auth)
CREATE POLICY "Users can view own profile"
ON public.user_job_profiles
FOR SELECT
USING (auth.uid() = user_id);

-- Users can only insert their own profile (must set user_id to their auth id)
CREATE POLICY "Users can create own profile"
ON public.user_job_profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile"
ON public.user_job_profiles
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can only delete their own profile
CREATE POLICY "Users can delete own profile"
ON public.user_job_profiles
FOR DELETE
USING (auth.uid() = user_id);