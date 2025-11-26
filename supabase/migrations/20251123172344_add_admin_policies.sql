/*
  # Add Admin Access Policies

  This migration adds policies to allow admin users full access to all tables for monitoring and management purposes.

  1. Admin Policies Added
    - Admins can read all profiles
    - Admins can read all transfer requests
    - Admins can read all offers
    - Admins can update profiles (for approval)

  2. Security
    - All policies check that the user has admin role
    - Admin role is verified from the profiles table
*/

-- Admin can read all profiles
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admin can update all profiles (for approving drivers)
CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admin can read all transfer requests
CREATE POLICY "Admins can read all requests"
  ON transfer_requests FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admin can read all offers
CREATE POLICY "Admins can read all offers"
  ON offers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );
