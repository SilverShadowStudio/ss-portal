-- Rollback for supabase/migrations/20261202000004_invoice_documents.sql
-- Run by hand through the Management API only. The stored remittance copies in
-- income-invoices/remittances/ are left in place (and the Dropbox files too).

BEGIN;
DROP TRIGGER IF EXISTS invoices_link_documents_ins ON public.invoices;
DROP TRIGGER IF EXISTS invoices_link_documents_upd ON public.invoices;
DROP TRIGGER IF EXISTS document_inbox_link_documents ON public.document_inbox;
DROP FUNCTION IF EXISTS public.trg_link_invoice_documents();
DROP FUNCTION IF EXISTS public.link_invoice_documents();
DROP TABLE IF EXISTS public.invoice_documents;
COMMIT;
