/*
  # Fix Vehicle Visibility for Pending Offers

  ## Problem
  Clients cannot see vehicle images for pending offers because the RLS policy only allows viewing vehicles for accepted offers.

  ## Changes
  1. Drop the old restrictive policy
  2. Create a new policy that allows clients to view vehicles for ANY offer on their transfer requests (pending or accepted)

  ## Security
  - Clients can only view vehicles that are associated with offers on their own transfer requests
  - Drivers can still only view their own vehicles
*/

-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Clients can view vehicles for accepted offers" ON vehicles;

-- Create new policy allowing clients to see vehicles for any offer on their requests
CREATE POLICY "Clients can view vehicles for offers on their requests"
  ON vehicles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM offers o
      JOIN transfer_requests tr ON tr.id = o.request_id
      WHERE o.vehicle_id = vehicles.id
        AND tr.client_id = auth.uid()
    )
  );
