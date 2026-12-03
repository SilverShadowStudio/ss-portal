-- Client Visuals: every visual delivered to a client, with its round and
-- delivery date, shown on the client's Portfolio (Visuals) and on the admin
-- client profile (Visuals tab).
--
-- Rollback: supabase/rollbacks/20261203000001_deliverables.rollback.sql
--
-- deliverables       — one row per delivered file (highest version per camera
--                      per round). client_id = accounts.id (there is no
--                      clients table). Admin manages everything; a client user
--                      reads only rows of an account they belong to.
-- visual-previews    — private bucket of 1400px JPEG previews (q82). A preview
--                      is readable by whoever can read its deliverables row
--                      (the EXISTS runs under the caller's own RLS). The grid
--                      uses short-lived signed URLs; Dropbox is never hotlinked.

BEGIN;

CREATE TABLE IF NOT EXISTS public.deliverables (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id     uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  project_code  text NOT NULL,
  project_name  text,
  scene_code    text NOT NULL,
  scene_name    text,
  camera        text,
  round_number  int  NOT NULL,
  round_label   text,
  version       int,
  file_name     text NOT NULL,
  delivered_at  date,
  dropbox_path  text,
  full_res_url  text,
  preview_path  text,
  invoice_ref   text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT deliverables_round_label_chk CHECK (round_label IS NULL OR round_label IN ('Extra round', 'Extra camera')),
  UNIQUE (client_id, file_name)
);
CREATE INDEX IF NOT EXISTS deliverables_client_idx
  ON public.deliverables (client_id, project_code, scene_code, round_number);

ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage deliverables" ON public.deliverables;
CREATE POLICY "Admins manage deliverables" ON public.deliverables
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Members read their deliverables" ON public.deliverables;
CREATE POLICY "Members read their deliverables" ON public.deliverables
  FOR SELECT USING (public.is_account_member(client_id));

INSERT INTO storage.buckets (id, name, public)
VALUES ('visual-previews', 'visual-previews', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Visual previews: admin manage" ON storage.objects;
CREATE POLICY "Visual previews: admin manage" ON storage.objects
  FOR ALL USING (bucket_id = 'visual-previews' AND public.is_admin())
  WITH CHECK (bucket_id = 'visual-previews' AND public.is_admin());
DROP POLICY IF EXISTS "Visual previews: read with deliverable" ON storage.objects;
CREATE POLICY "Visual previews: read with deliverable" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'visual-previews'
    AND EXISTS (SELECT 1 FROM public.deliverables d WHERE d.preview_path = storage.objects.name)
  );

COMMIT;
