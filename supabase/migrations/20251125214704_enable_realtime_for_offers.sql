/*
  # Enable Realtime for Offers Table

  1. Changes
    - Add the offers table to the supabase_realtime publication
    - This allows drivers to see offer status updates in real-time when clients accept/reject offers
  
  2. Security
    - No security changes, existing RLS policies remain in effect
*/

-- Enable realtime for the offers table
ALTER PUBLICATION supabase_realtime ADD TABLE offers;