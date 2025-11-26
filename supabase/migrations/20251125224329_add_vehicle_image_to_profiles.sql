/*
  # Add vehicle image support for drivers

  1. Changes
    - Add vehicle_image_url column to profiles table for storing driver's vehicle image
    - This will replace the vehicle_info text field in offers
  
  2. Security
    - Column is nullable (optional for drivers)
    - No additional RLS policies needed (existing profile policies cover this)
*/

-- Add vehicle image URL column to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'vehicle_image_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN vehicle_image_url TEXT;
  END IF;
END $$;
