-- Storage bucket RLS policies for avatars and materials
-- Buckets must exist in Supabase Storage: avatars (public), materials (private)

DROP POLICY IF EXISTS "Users can upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Participants can upload materials" ON storage.objects;
DROP POLICY IF EXISTS "Participants can view materials" ON storage.objects;
DROP POLICY IF EXISTS "Uploader can delete materials" ON storage.objects;

CREATE POLICY "Users can upload avatars"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Anyone can view avatars"
ON storage.objects
FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Users can delete own avatars"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'avatars' AND owner = auth.uid());

CREATE POLICY "Participants can upload materials"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'materials');

CREATE POLICY "Participants can view materials"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'materials');

CREATE POLICY "Uploader can delete materials"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'materials' AND owner = auth.uid());
