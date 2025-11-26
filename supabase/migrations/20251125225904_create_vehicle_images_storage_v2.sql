/*
  # Create storage bucket for vehicle images

  1. Storage Setup
    - Create 'vehicle-images' bucket for storing driver vehicle photos
    - Set up public access for viewing images
    - Configure upload policies for authenticated drivers
  
  2. Security
    - Only authenticated users can upload
    - Files are publicly readable
    - Users can only delete their own uploads
*/

-- Create storage bucket for vehicle images
INSERT INTO storage.buckets (id, name, public)
VALUES ('vehicle-images', 'vehicle-images', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Authenticated users can upload vehicle images" ON storage.objects;
DROP POLICY IF EXISTS "Public can view vehicle images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own vehicle images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own vehicle images" ON storage.objects;

-- Allow authenticated users to upload vehicle images
CREATE POLICY "Authenticated users can upload vehicle images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'vehicle-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access to vehicle images
CREATE POLICY "Public can view vehicle images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'vehicle-images');

-- Allow users to update their own vehicle images
CREATE POLICY "Users can update own vehicle images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'vehicle-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'vehicle-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own vehicle images
CREATE POLICY "Users can delete own vehicle images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'vehicle-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
