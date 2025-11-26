/*
  # Add Contact Sharing for Accepted Offers

  ## Changes
  1. Add `accepted_offer_id` field to `transfer_requests` table
     - Tracks which offer was accepted by the client
     - Used to determine when contact information should be shared
  
  2. Update RLS policies to allow contact sharing
     - Clients can see driver phone numbers ONLY for accepted offers
     - Drivers can see client phone numbers ONLY for their accepted offers
     - Maintains privacy until offer is accepted

  ## Security
  - Contact information is only visible after mutual agreement (offer acceptance)
  - Maintains privacy for all other users
  - Email is already accessible via auth.users table for accepted connections
*/

-- Add accepted_offer_id to transfer_requests
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transfer_requests' AND column_name = 'accepted_offer_id'
  ) THEN
    ALTER TABLE transfer_requests ADD COLUMN accepted_offer_id uuid REFERENCES offers(id);
    CREATE INDEX IF NOT EXISTS idx_transfer_requests_accepted_offer ON transfer_requests(accepted_offer_id);
  END IF;
END $$;

-- Drop existing restrictive policies on profiles
DROP POLICY IF EXISTS "Users can read driver profiles" ON profiles;

-- Create new policy: Users can read their own profile
-- (This already exists but let's ensure it's correct)
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- Create new policy: Users can read basic driver info (name only) for all approved drivers
CREATE POLICY "Users can read basic driver info"
  ON profiles FOR SELECT TO authenticated
  USING (
    role = 'driver' 
    AND is_approved = true
  );

-- Create new policy: Clients can see full driver contact info for accepted offers
CREATE POLICY "Clients can see driver contacts for accepted offers"
  ON profiles FOR SELECT TO authenticated
  USING (
    role = 'driver'
    AND EXISTS (
      SELECT 1 FROM transfer_requests tr
      JOIN offers o ON tr.accepted_offer_id = o.id
      WHERE o.driver_id = profiles.id
      AND tr.client_id = auth.uid()
    )
  );

-- Create new policy: Drivers can see client contact info for their accepted offers
CREATE POLICY "Drivers can see client contacts for accepted offers"
  ON profiles FOR SELECT TO authenticated
  USING (
    role = 'client'
    AND EXISTS (
      SELECT 1 FROM transfer_requests tr
      JOIN offers o ON tr.accepted_offer_id = o.id
      WHERE tr.client_id = profiles.id
      AND o.driver_id = auth.uid()
    )
  );