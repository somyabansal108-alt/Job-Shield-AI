-- Remove unused session_id column from user_job_profiles
-- The table now uses only authenticated user access via auth.uid() = user_id
-- The session_id column is no longer needed and its presence creates security confusion
ALTER TABLE public.user_job_profiles DROP COLUMN IF EXISTS session_id;