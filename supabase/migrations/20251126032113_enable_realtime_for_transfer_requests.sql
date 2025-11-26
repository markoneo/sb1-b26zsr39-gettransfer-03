/*
  # Enable Realtime for Transfer Requests Table

  1. Changes
    - Add the transfer_requests table to the supabase_realtime publication
    - This allows clients to see status updates in real-time when offers are accepted
    - Ensures contact information appears immediately without page refresh
  
  2. Security
    - No security changes, existing RLS policies remain in effect
*/

-- Enable realtime for the transfer_requests table
ALTER PUBLICATION supabase_realtime ADD TABLE transfer_requests;