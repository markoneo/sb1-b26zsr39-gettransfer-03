/*
  # Fix infinite recursion between offers and transfer_requests

  1. Changes
    - Create helper functions to break circular dependencies
    - Recreate policies using security definer functions
    - This allows proper RLS without infinite recursion
  
  2. Security
    - Functions are SECURITY DEFINER but safe (only do simple checks)
    - Maintain all existing access controls
    - Break circular dependency chain
*/

-- Create function to check if a transfer request belongs to a user (breaks recursion)
CREATE OR REPLACE FUNCTION check_request_owner(request_id UUID, user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM transfer_requests
    WHERE id = request_id AND client_id = user_id
  );
$$;

-- Create function to check if user has an offer for a request (breaks recursion)
CREATE OR REPLACE FUNCTION check_user_has_offer(request_id UUID, user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM offers
    WHERE offers.request_id = check_user_has_offer.request_id 
    AND offers.driver_id = user_id
  );
$$;

-- Drop and recreate the offers policies without recursion
DROP POLICY IF EXISTS "Clients can read offers for their requests" ON offers;
DROP POLICY IF EXISTS "Clients can update offer status" ON offers;

CREATE POLICY "Clients can read offers for their requests"
  ON offers
  FOR SELECT
  TO authenticated
  USING (check_request_owner(request_id, auth.uid()));

CREATE POLICY "Clients can update offer status"
  ON offers
  FOR UPDATE
  TO authenticated
  USING (check_request_owner(request_id, auth.uid()))
  WITH CHECK (check_request_owner(request_id, auth.uid()));
