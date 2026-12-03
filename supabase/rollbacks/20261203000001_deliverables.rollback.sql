-- Rollback for supabase/migrations/20261203000001_deliverables.sql
-- Run by hand through the Management API only. Empty the bucket first
-- (Storage API or dashboard) — storage.buckets refuses to drop a non-empty bucket.

BEGIN;
DROP POLICY IF EXISTS "Visual previews: read with deliverable" ON storage.objects;
DROP POLICY IF EXISTS "Visual previews: admin manage" ON storage.objects;
DELETE FROM storage.buckets WHERE id = 'visual-previews';
DROP TABLE IF EXISTS public.deliverables;
COMMIT;
