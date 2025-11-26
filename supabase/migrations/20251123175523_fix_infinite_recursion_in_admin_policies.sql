/*
  # Fix Infinite Recursion in Admin Policies

  This migration fixes the infinite recursion error by:
  
  1. Changes Made
    - Drop existing admin policies that cause recursion
    - Create a security definer function to check admin status
    - Recreate admin policies using the new function
  
  2. How It Works
    - The function runs with elevated privileges (security definer)
    - It bypasses RLS when checking admin status
    - Policies use this function instead of direct queries
  
  3. Security
    - Function only returns boolean, no data exposure
    - Still checks authentication and admin role
    - Maintains same security guarantees without recursion
*/

-- Drop the problematic admin policies
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can read all requests" ON transfer_requests;
DROP POLICY IF EXISTS "Admins can read all offers" ON offers;

-- Create a function to check if current user is admin (bypasses RLS)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate admin policies using the function
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can read all requests"
  ON transfer_requests FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can read all offers"
  ON offers FOR SELECT
  TO authenticated
  USING (is_admin());
