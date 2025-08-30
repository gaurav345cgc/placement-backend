-- Complete cleanup script - Run this FIRST before running the new schema

-- Drop all triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;

-- Drop all functions
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop all tables (CASCADE will remove dependent objects)
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- Drop all types
DROP TYPE IF EXISTS user_role CASCADE;

-- Drop all policies (if they exist)
-- Note: Policies are automatically dropped when tables are dropped, but let's be explicit
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on id" ON public.users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON public.profiles;

-- Drop any other policies that might exist
DROP POLICY IF EXISTS "Users can view their own data" ON public.users;
DROP POLICY IF EXISTS "Users can update their own data" ON public.users;
DROP POLICY IF EXISTS "Users can insert their own data" ON public.users;
DROP POLICY IF EXISTS "TPO Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "TPO Admins can update all users" ON public.users;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "TPO Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "TPO Admins can update all profiles" ON public.profiles;

-- Revoke permissions
REVOKE ALL ON public.users FROM anon, authenticated;
REVOKE ALL ON public.profiles FROM anon, authenticated;
REVOKE USAGE ON SCHEMA public FROM anon, authenticated;

-- Reset sequences if they exist (they shouldn't since we use UUIDs, but just in case)
-- No sequences to reset since we use uuid_generate_v4()

-- Clean up any orphaned data in auth.users (optional - be careful with this)
-- DELETE FROM auth.users WHERE id NOT IN (SELECT id FROM public.users);

-- Verify cleanup
SELECT 'Cleanup completed. Ready to run new schema.' as status; 