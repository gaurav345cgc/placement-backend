-- Fix duplicate profile records
-- This will keep only the most recent profile for each user

-- First, let's see the duplicate profiles
SELECT user_id, COUNT(*) as profile_count
FROM public.profiles
GROUP BY user_id
HAVING COUNT(*) > 1;

-- Delete duplicate profiles, keeping only the most recent one for each user
DELETE FROM public.profiles
WHERE id NOT IN (
    SELECT DISTINCT ON (user_id) id
    FROM public.profiles
    ORDER BY user_id, created_at DESC
);

-- Verify the cleanup worked
SELECT user_id, COUNT(*) as profile_count
FROM public.profiles
GROUP BY user_id
HAVING COUNT(*) > 1;

-- Show the remaining profiles
SELECT user_id, id, first_name, last_name, created_at
FROM public.profiles
ORDER BY user_id, created_at DESC; 