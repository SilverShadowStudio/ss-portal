-- Per-invoice "visible to client" switch, enforced in the database.
--
-- Rollback: supabase/rollbacks/20261202000001_invoices_client_visible.rollback.sql
--
-- 1. client_visible — defaults true, so every existing invoice and every new
--    one (portal-generated or uploaded income invoice) is visible to the
--    client exactly as today. An admin turns it off per invoice to hide one.
-- 2. A RESTRICTIVE policy. It is ANDed with the existing permissive policies,
--    so it can only take access away: a non-admin sees or edits an invoice
--    only when client_visible is true. Admins (is_admin()) are unaffected; the
--    service role bypasses RLS as before. Client-callable edge functions
--    (download-invoice-pdf, revolut-payment-link) read under the caller's
--    RLS, so they inherit the rule.
--
-- Purely additive: no existing row changes value, no existing policy is
-- altered.

BEGIN;

ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS client_visible boolean NOT NULL DEFAULT true;

COMMENT ON COLUMN public.invoices.client_visible IS
  'False = admin-only (enforced by the restrictive RLS policy "Hidden invoices are admin-only"). Default true.';

DROP POLICY IF EXISTS "Hidden invoices are admin-only" ON public.invoices;
CREATE POLICY "Hidden invoices are admin-only" ON public.invoices
  AS RESTRICTIVE
  FOR ALL
  USING (public.is_admin() OR client_visible)
  WITH CHECK (public.is_admin() OR client_visible);

COMMIT;
