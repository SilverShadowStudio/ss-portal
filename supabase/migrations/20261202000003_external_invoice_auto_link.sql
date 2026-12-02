-- Uploaded income invoices link to their client automatically.
--
-- Rollback: supabase/rollbacks/20261202000003_external_invoice_auto_link.rollback.sql
--
-- The income dialog pre-selects the client account and resolves it again on
-- save; this BEFORE INSERT trigger is the last safety net, so an uploaded
-- invoice (type 'external') is never saved unlinked when its client is known:
--   1. the invoice-number prefix against accounts.client_code (MAY009-A → MAY);
--   2. else the client name on the invoice (stored in notes) against
--      accounts.company_name, ignoring case, punctuation and legal-form words.
-- Only when exactly one non-team, non-archived account matches. Rows that
-- already carry an account_id are left alone. New rows only — no existing row
-- is touched.

BEGIN;

CREATE OR REPLACE FUNCTION public.norm_company_name(p text)
  RETURNS text
  LANGUAGE sql IMMUTABLE
AS $$
  SELECT btrim(regexp_replace(
           regexp_replace(lower(coalesce(p, '')),
             '\m(limited|ltd|plc|llc|inc|sarl|sas|sa|gmbh|studios?|designs?)\M\.?', ' ', 'g'),
           '[^a-z0-9]+', ' ', 'g'))
$$;

CREATE OR REPLACE FUNCTION public.invoices_external_auto_link()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $$
DECLARE
  v_code text;
  v_ids uuid[];
BEGIN
  IF NEW.type IS DISTINCT FROM 'external' OR NEW.account_id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  v_code := upper(substring(coalesce(NEW.invoice_number, '') FROM '^\s*([A-Za-z]{2,4})\s*-?[0-9]'));
  IF v_code IS NOT NULL THEN
    SELECT array_agg(id) INTO v_ids
      FROM accounts
     WHERE upper(client_code) = v_code
       AND coalesce(account_type, '') <> 'team'
       AND archived_at IS NULL;
    IF array_length(v_ids, 1) = 1 THEN
      NEW.account_id := v_ids[1];
      RETURN NEW;
    END IF;
  END IF;

  IF public.norm_company_name(NEW.notes) <> '' THEN
    SELECT array_agg(id) INTO v_ids
      FROM accounts
     WHERE public.norm_company_name(company_name) = public.norm_company_name(NEW.notes)
       AND coalesce(account_type, '') <> 'team'
       AND archived_at IS NULL;
    IF array_length(v_ids, 1) = 1 THEN
      NEW.account_id := v_ids[1];
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS invoices_external_auto_link_trg ON public.invoices;
CREATE TRIGGER invoices_external_auto_link_trg
  BEFORE INSERT ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.invoices_external_auto_link();

COMMIT;
