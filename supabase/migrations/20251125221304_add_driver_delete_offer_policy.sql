/*
  # Add DELETE policy for drivers to cancel their own offers

  1. Changes
    - Add policy allowing drivers to delete their own pending offers
  
  2. Security
    - Drivers can only delete offers where they are the driver
    - Drivers can only delete offers with 'pending' status
*/

-- Drop policy if it exists
DROP POLICY IF EXISTS "Drivers can delete own pending offers" ON offers;

-- Allow drivers to delete their own pending offers
CREATE POLICY "Drivers can delete own pending offers"
  ON offers
  FOR DELETE
  TO authenticated
  USING (
    driver_id = auth.uid() 
    AND status = 'pending'
  );
