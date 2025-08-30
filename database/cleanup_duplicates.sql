-- Clean up duplicate profile records
-- Run this if you're getting "Cannot coerce the result to a single JSON object" errors

-- First, let's see if there are any duplicate profiles
SELECT user_id, COUNT(*) as profile_count
FROM public.profiles
GROUP BY user_id
HAVING COUNT(*) > 1;

-- If duplicates exist, keep only the most recent profile for each user
DELETE FROM public.profiles
WHERE id NOT IN (
    SELECT DISTINCT ON (user_id) id
    FROM public.profiles
    ORDER BY user_id, created_at DESC
);

-- Verify cleanup
SELECT user_id, COUNT(*) as profile_count
FROM public.profiles
GROUP BY user_id
HAVING COUNT(*) > 1;

-- Should return no rows if cleanup was successful 