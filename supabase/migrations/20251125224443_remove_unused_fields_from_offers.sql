/*
  # Remove unused fields from offers table

  1. Changes
    - Remove estimated_duration column (no longer needed)
    - Remove message column (no longer needed)
    - Remove vehicle_info column (replaced by vehicle_image_url in profiles)
  
  2. Security
    - No RLS changes needed
    - These are simple column drops that don't affect security
*/

-- Remove the columns that are no longer needed
DO $$
BEGIN
  -- Remove estimated_duration
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'offers' AND column_name = 'estimated_duration'
  ) THEN
    ALTER TABLE offers DROP COLUMN estimated_duration;
  END IF;

  -- Remove message
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'offers' AND column_name = 'message'
  ) THEN
    ALTER TABLE offers DROP COLUMN message;
  END IF;

  -- Remove vehicle_info
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'offers' AND column_name = 'vehicle_info'
  ) THEN
    ALTER TABLE offers DROP COLUMN vehicle_info;
  END IF;
END $$;
