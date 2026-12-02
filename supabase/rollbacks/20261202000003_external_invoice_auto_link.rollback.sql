-- Rollback for supabase/migrations/20261202000003_external_invoice_auto_link.sql
-- Run by hand through the Management API only. Links already made stay.

BEGIN;
DROP TRIGGER IF EXISTS invoices_external_auto_link_trg ON public.invoices;
DROP FUNCTION IF EXISTS public.invoices_external_auto_link();
DROP FUNCTION IF EXISTS public.norm_company_name(text);
COMMIT;
