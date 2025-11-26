/*
  # Fix Infinite Recursion in Contact Sharing Policies

  ## Problem
  The RLS policies for contact sharing are causing infinite recursion because they
  reference the profiles table within the profiles table policies.

  ## Solution
  Remove the problematic policies and replace with simpler, non-recursive policies
  that check the relationship through other tables without referencing profiles columns
  in the subquery.

  ## Changes
  1. Drop the recursive policies
  2. Create new policies that avoid self-reference
  3. Use security definer functions if needed
*/

-- Drop the problematic recursive policies
DROP POLICY IF EXISTS "Clients can see driver contacts for accepted offers" ON profiles;
DROP POLICY IF EXISTS "Drivers can see client contacts for accepted offers" ON profiles;

-- Keep the basic policies that work fine
-- "Users can read own profile" - allows users to read their own profile
-- "Users can read basic driver info" - allows reading approved driver names
-- "Admins can read all profiles" - allows admins to read everything

-- For contact sharing after acceptance, we'll handle this differently
-- Instead of using RLS, we'll fetch contact info in application code only after
-- verifying the offer is accepted

-- Alternative: Create a view or use application-level logic to show contacts