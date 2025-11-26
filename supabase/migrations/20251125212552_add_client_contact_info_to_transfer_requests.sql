/*
  # Add Client Contact Information to Transfer Requests

  ## Changes
  1. Add `client_phone` column to store client's phone number with international code
  2. Add `client_email` column to store client's email address
  
  ## Purpose
  These fields will be revealed to the driver when the client accepts their offer,
  allowing direct communication for pickup coordination.

  ## Notes
  - Both fields are required for new requests
  - Existing rows will have nullable values until updated
*/

-- Add client phone column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transfer_requests' AND column_name = 'client_phone'
  ) THEN
    ALTER TABLE transfer_requests ADD COLUMN client_phone text;
  END IF;
END $$;

-- Add client email column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transfer_requests' AND column_name = 'client_email'
  ) THEN
    ALTER TABLE transfer_requests ADD COLUMN client_email text;
  END IF;
END $$;