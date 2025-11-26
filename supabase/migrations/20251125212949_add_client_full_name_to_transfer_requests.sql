/*
  # Add Client Full Name to Transfer Requests

  ## Changes
  1. Add `client_full_name` column to store client's full name
  
  ## Purpose
  This field will be revealed to the driver when the client accepts their offer,
  allowing the driver to identify and greet the client by name.

  ## Notes
  - Field is required for new requests
  - Existing rows will have nullable values until updated
*/

-- Add client full name column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transfer_requests' AND column_name = 'client_full_name'
  ) THEN
    ALTER TABLE transfer_requests ADD COLUMN client_full_name text;
  END IF;
END $$;