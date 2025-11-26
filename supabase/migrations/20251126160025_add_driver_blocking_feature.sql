/*
  # Add Driver Blocking Feature

  1. Changes
    - Add `is_blocked` column to profiles table (defaults to false)
    - Add `blocked_at` column to track when driver was blocked
    - Add `blocked_by` column to track which admin blocked the driver
    
  2. Security
    - Update offers policies to prevent blocked drivers from creating new offers
    - Blocked drivers can still view requests and their own offers
    
  3. Notes
    - Admins can block/unblock drivers
    - Blocked drivers retain read access but cannot create offers
*/

-- Add blocking fields to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'is_blocked'
  ) THEN
    ALTER TABLE profiles ADD COLUMN is_blocked boolean DEFAULT false NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'blocked_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN blocked_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'blocked_by'
  ) THEN
    ALTER TABLE profiles ADD COLUMN blocked_by uuid REFERENCES profiles(id);
  END IF;
END $$;

-- Drop existing insert policy for offers
DROP POLICY IF EXISTS "Drivers can create offers" ON offers;

-- Recreate insert policy with block check
CREATE POLICY "Drivers can create offers"
  ON offers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'driver'
      AND profiles.is_blocked = false
    )
  );

-- Add policy for admins to update blocking status
DROP POLICY IF EXISTS "Admins can update blocking status" ON profiles;

CREATE POLICY "Admins can update blocking status"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS admin_profile
      WHERE admin_profile.id = auth.uid()
      AND admin_profile.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles AS admin_profile
      WHERE admin_profile.id = auth.uid()
      AND admin_profile.role = 'admin'
    )
  );
