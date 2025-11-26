/*
  # Fix infinite recursion in transfer_requests RLS policies

  1. Changes
    - Drop the policy that causes infinite recursion with offers table
    - Create a simpler policy that allows drivers to read requests they need access to
    - Split into separate policies to avoid circular dependencies
  
  2. Security
    - Maintain proper access control
    - Prevent infinite recursion between transfer_requests and offers tables
*/

-- Drop the problematic policies
DROP POLICY IF EXISTS "Drivers can read requests with their offers" ON transfer_requests;
DROP POLICY IF EXISTS "Drivers can browse pending requests" ON transfer_requests;

-- Create simple policy for drivers to read pending requests (for browsing)
CREATE POLICY "Drivers can read pending requests"
  ON transfer_requests
  FOR SELECT
  TO authenticated
  USING (
    status = 'pending'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'driver'
      AND profiles.is_approved = true
    )
  );

-- Create policy for drivers to read active requests (where offer was accepted)
CREATE POLICY "Drivers can read active requests"
  ON transfer_requests
  FOR SELECT
  TO authenticated
  USING (
    status = 'active'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'driver'
      AND profiles.is_approved = true
    )
  );
