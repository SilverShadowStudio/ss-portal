-- Rollback for supabase/migrations/20261202000002_income_reconciliation.sql
--
-- Kept outside supabase/migrations/ so no tooling ever applies it as a
-- migration. Run by hand through the Management API only.
--
-- Removes the triggers, functions and the invoice_payments table. Does NOT
-- undo what the matcher already wrote: invoices it set to 'paid' stay paid and
-- bank lines it marked 'matched' stay matched. To see those before rolling
-- back:  SELECT * FROM public.invoice_payments WHERE matched_by = 'reference';

BEGIN;

DROP TRIGGER IF EXISTS invoices_reconcile_income_ins ON public.invoices;
DROP TRIGGER IF EXISTS invoices_reconcile_income_upd ON public.invoices;
DROP TRIGGER IF EXISTS bank_transactions_reconcile_income_ins ON public.bank_transactions;
DROP TRIGGER IF EXISTS bank_transactions_reconcile_income_upd ON public.bank_transactions;
DROP FUNCTION IF EXISTS public.trg_reconcile_income();
DROP FUNCTION IF EXISTS public.reconcile_income_invoices(boolean);
DROP FUNCTION IF EXISTS public._reconcile_income_core(boolean);
DROP FUNCTION IF EXISTS public.invoice_ref_codes(text);
DROP TABLE IF EXISTS public.invoice_payments;

COMMIT;
