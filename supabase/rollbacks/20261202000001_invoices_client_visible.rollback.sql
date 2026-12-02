-- Rollback for supabase/migrations/20261202000001_invoices_client_visible.sql
--
-- Kept outside supabase/migrations/ so no tooling ever applies it as a
-- migration. Run by hand through the Management API only.
--
-- Effect: removes the restrictive policy first, then the column. Every invoice
-- returns to the pre-migration rules: any invoice that was hidden
-- (client_visible = false) and linked to an account becomes visible to that
-- account's managers again. If that must not happen, unlink those first:
--   UPDATE public.invoices SET account_id = NULL WHERE client_visible = false;
-- Dropping the column discards every per-invoice "visible to client" choice.

BEGIN;

DROP POLICY IF EXISTS "Hidden invoices are admin-only" ON public.invoices;
ALTER TABLE public.invoices DROP COLUMN IF EXISTS client_visible;

COMMIT;
