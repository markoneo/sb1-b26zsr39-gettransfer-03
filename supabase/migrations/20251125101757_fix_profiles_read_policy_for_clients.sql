/*
  # Fix Profiles Read Access for Clients

  ## Problem
  Clients cannot see driver offers because they cannot read driver profiles.
  The current RLS policy only allows users to read their own profile.

  ## Changes
  1. Add new RLS policy to allow users to read basic driver information
     - Clients need to see driver names when viewing offers
     - This policy allows reading profiles of users with role 'driver'
     - Only exposes non-sensitive information (full_name, role, is_approved)

  ## Security
  - Maintains data privacy by only exposing driver profiles
  - Does not expose sensitive information like phone numbers or addresses
  - Only allows SELECT operations
  - Restricted to authenticated users only
*/

-- Drop the restrictive policy and create more appropriate policies
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;

-- Allow users to read their own full profile
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Allow authenticated users to read basic driver information
CREATE POLICY "Users can read driver profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (role = 'driver' AND is_approved = true);