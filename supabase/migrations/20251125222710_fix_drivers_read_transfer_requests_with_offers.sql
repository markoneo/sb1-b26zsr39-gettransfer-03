/*
  # Allow drivers to read transfer requests where they have offers

  1. Changes
    - Add new RLS policy to transfer_requests table
    - Allow drivers to read transfer requests where they have submitted offers
    - This enables drivers to see request details for all their offers (pending, accepted, rejected)
  
  2. Security
    - Policy checks that an offer exists from the driver for the request
    - Only authenticated drivers can access
    - Maintains data privacy by restricting access to requests where driver is involved
*/

-- Drop the old restrictive policy that only allows reading pending/active requests
DROP POLICY IF EXISTS "Drivers can read active requests" ON transfer_requests;

-- Create new policy that allows drivers to read requests where they have offers
CREATE POLICY "Drivers can read requests with their offers"
  ON transfer_requests
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM offers
      WHERE offers.request_id = transfer_requests.id
      AND offers.driver_id = auth.uid()
    )
  );

-- Also keep the ability to read pending/active requests for browsing
CREATE POLICY "Drivers can browse pending requests"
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
