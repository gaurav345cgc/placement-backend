-- Fix Tier Calculation Trigger
-- Run this in Supabase SQL Editor

-- Drop existing trigger and function if they exist
DROP TRIGGER IF EXISTS trigger_set_job_tier ON public.jobs;
DROP FUNCTION IF EXISTS set_job_tier();
DROP FUNCTION IF EXISTS calculate_package_tier(DECIMAL);

-- Recreate the function to calculate tier
CREATE OR REPLACE FUNCTION calculate_package_tier(package_amount DECIMAL)
RETURNS package_tier AS $$
BEGIN
    IF package_amount >= 15.0 THEN
        RETURN 'Tier-1';
    ELSIF package_amount >= 8.0 THEN
        RETURN 'Tier-2';
    ELSE
        RETURN 'Tier-3';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger function
CREATE OR REPLACE FUNCTION set_job_tier()
RETURNS TRIGGER AS $$
BEGIN
    -- Always set the tier based on package
    NEW.tier = calculate_package_tier(NEW.package);
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
CREATE TRIGGER trigger_set_job_tier
    BEFORE INSERT OR UPDATE OF package ON public.jobs
    FOR EACH ROW
    EXECUTE FUNCTION set_job_tier();

-- Test the function
SELECT calculate_package_tier(18.50) as tier_for_18_50;
SELECT calculate_package_tier(12.00) as tier_for_12_00;
SELECT calculate_package_tier(6.00) as tier_for_6_00; 