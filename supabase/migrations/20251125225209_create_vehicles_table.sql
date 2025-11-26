/*
  # Create vehicles table for driver fleet management

  1. New Tables
    - `vehicles`
      - `id` (uuid, primary key)
      - `driver_id` (uuid, foreign key to profiles)
      - `vehicle_type` (text) - standard, executive, van, premium
      - `make` (text) - e.g., Mercedes-Benz
      - `model` (text) - e.g., E-Class
      - `year` (integer)
      - `plate` (text)
      - `image_url` (text) - URL to vehicle image
      - `is_primary` (boolean) - default vehicle for offers
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Changes
    - Add vehicle_id column to offers table to track which vehicle was offered
  
  3. Security
    - Enable RLS on vehicles table
    - Drivers can only manage their own vehicles
    - Clients can view vehicle info for accepted offers
*/

-- Create vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  vehicle_type text NOT NULL,
  make text NOT NULL,
  model text NOT NULL,
  year integer,
  plate text,
  image_url text,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add vehicle_id to offers table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'offers' AND column_name = 'vehicle_id'
  ) THEN
    ALTER TABLE offers ADD COLUMN vehicle_id uuid REFERENCES vehicles(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

-- Drivers can view their own vehicles
CREATE POLICY "Drivers can view own vehicles"
  ON vehicles FOR SELECT
  TO authenticated
  USING (auth.uid() = driver_id);

-- Drivers can insert their own vehicles
CREATE POLICY "Drivers can create own vehicles"
  ON vehicles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = driver_id);

-- Drivers can update their own vehicles
CREATE POLICY "Drivers can update own vehicles"
  ON vehicles FOR UPDATE
  TO authenticated
  USING (auth.uid() = driver_id)
  WITH CHECK (auth.uid() = driver_id);

-- Drivers can delete their own vehicles
CREATE POLICY "Drivers can delete own vehicles"
  ON vehicles FOR DELETE
  TO authenticated
  USING (auth.uid() = driver_id);

-- Clients can view vehicle info for their accepted offers
CREATE POLICY "Clients can view vehicles for accepted offers"
  ON vehicles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM offers o
      JOIN transfer_requests tr ON tr.id = o.request_id
      WHERE o.vehicle_id = vehicles.id
        AND o.status = 'accepted'
        AND tr.client_id = auth.uid()
    )
  );

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_vehicles_driver_id ON vehicles(driver_id);
CREATE INDEX IF NOT EXISTS idx_offers_vehicle_id ON offers(vehicle_id);
