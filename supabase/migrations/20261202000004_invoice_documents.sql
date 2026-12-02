-- The invoice trail's documents: remittance advices (and later other papers)
-- linked to the invoices they concern, visible to whoever can see the invoice.
--
-- Rollback: supabase/rollbacks/20261202000004_invoice_documents.rollback.sql
--
-- invoice_documents — one row per (invoice, dropped document). RLS: admins see
--   all; anyone else sees a row only if they can see its invoice (the EXISTS
--   runs under the caller's own invoices RLS, so client_visible and account
--   membership apply automatically).
-- link_invoice_documents() — links every filed Dropzone remittance advice to
--   the invoices whose numbers it lists (document_number "MAY008-B, MAY009-A"),
--   using invoice_ref_codes(). Runs when invoices are created or renumbered and
--   when a Dropzone row is filed, so order doesn't matter (remittance first or
--   invoices first). Never blocks the statement that triggered it.
-- The PDF itself: a copy is kept at income-invoices/remittances/{inbox id}.{ext}
--   (written by the Dropzone; the bucket stays admin-only — clients get a
--   short-lived signed link from download-invoice-pdf after an RLS check).

BEGIN;

CREATE TABLE IF NOT EXISTS public.invoice_documents (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id    uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  inbox_id      uuid REFERENCES public.document_inbox(id) ON DELETE CASCADE,
  kind          text NOT NULL,
  document_date date,
  amount        numeric,
  currency      text,
  dropbox_path  text,
  storage_path  text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (invoice_id, inbox_id)
);
CREATE INDEX IF NOT EXISTS invoice_documents_invoice_idx ON public.invoice_documents (invoice_id);

ALTER TABLE public.invoice_documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage invoice documents" ON public.invoice_documents;
CREATE POLICY "Admins manage invoice documents" ON public.invoice_documents
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Visible with their invoice" ON public.invoice_documents;
CREATE POLICY "Visible with their invoice" ON public.invoice_documents
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.invoices i WHERE i.id = invoice_documents.invoice_id));

CREATE OR REPLACE FUNCTION public.link_invoice_documents()
  RETURNS int
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $$
DECLARE n int;
BEGIN
  INSERT INTO invoice_documents (invoice_id, inbox_id, kind, document_date, amount, currency, dropbox_path, storage_path)
  SELECT DISTINCT ON (inv.id, d.id)
         inv.id, d.id, d.doc_type,
         nullif(d.extracted->>'document_date', '')::date,
         nullif(d.extracted->>'gross_amount', '')::numeric,
         d.extracted->>'currency',
         d.dropbox_path,
         (SELECT o.name FROM storage.objects o
           WHERE o.bucket_id = 'income-invoices' AND o.name LIKE 'remittances/' || d.id::text || '%'
           LIMIT 1)
    FROM document_inbox d
    CROSS JOIN LATERAL public.invoice_ref_codes(d.extracted->>'document_number') rc
    JOIN invoices inv ON inv.invoice_number IS NOT NULL
    CROSS JOIN LATERAL public.invoice_ref_codes(inv.invoice_number) ic
   WHERE d.doc_type = 'remittance_advice'
     AND d.status = 'filed'
     AND rc.l = ic.l AND rc.d = ic.d
     AND (rc.s IS NOT DISTINCT FROM ic.s OR rc.s IS NULL)
  ON CONFLICT (invoice_id, inbox_id) DO UPDATE
     SET storage_path = coalesce(invoice_documents.storage_path, EXCLUDED.storage_path),
         dropbox_path = coalesce(EXCLUDED.dropbox_path, invoice_documents.dropbox_path);
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.link_invoice_documents() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.trg_link_invoice_documents()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $$
BEGIN
  BEGIN
    PERFORM public.link_invoice_documents();
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'link_invoice_documents failed: %', SQLERRM;
  END;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS invoices_link_documents_ins ON public.invoices;
CREATE TRIGGER invoices_link_documents_ins
  AFTER INSERT ON public.invoices
  FOR EACH STATEMENT EXECUTE FUNCTION public.trg_link_invoice_documents();

DROP TRIGGER IF EXISTS invoices_link_documents_upd ON public.invoices;
CREATE TRIGGER invoices_link_documents_upd
  AFTER UPDATE OF invoice_number ON public.invoices
  FOR EACH STATEMENT EXECUTE FUNCTION public.trg_link_invoice_documents();

DROP TRIGGER IF EXISTS document_inbox_link_documents ON public.document_inbox;
CREATE TRIGGER document_inbox_link_documents
  AFTER INSERT OR UPDATE OF status, dropbox_path ON public.document_inbox
  FOR EACH STATEMENT EXECUTE FUNCTION public.trg_link_invoice_documents();

COMMIT;
