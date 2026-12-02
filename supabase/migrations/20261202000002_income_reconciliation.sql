-- Income reconciliation: match client payments in the bank feed to invoices
-- by the invoice numbers written in the bank reference, and mark them PAID.
--
-- Rollback: supabase/rollbacks/20261202000002_income_reconciliation.rollback.sql
--
-- Why: match_bank_transactions() only matches when the WHOLE bank reference
-- equals one invoice number, so "MAY008-B / MAY009-", "SILVERSHADOW ZAN003 B"
-- or "UNI 021-A  UNI 021" never match — 2 of 47 client payments were matched.
-- It also never marked the invoice paid. This adds, alongside it (untouched):
--
--   invoice_payments            — invoice ↔ bank line links (one payment can
--                                 settle several invoices).
--   invoice_ref_codes(text)     — pulls invoice codes out of free text:
--                                 "MAY008-B / MAY009-" → (MAY,8,B), (MAY,9,—).
--   _reconcile_income_core()    — the matcher (internal, not callable by users).
--   reconcile_income_invoices() — admin / service-role RPC; p_dry = preview.
--   triggers                    — run the matcher after bank lines arrive or
--                                 are classified, and after invoices are
--                                 created or their number/amount changes.
--
-- Matching rule, per unmatched client_income bank line (oldest first):
--   candidates = invoices (not draft/cancelled, same currency, not already
--     linked to a payment) whose code appears in the reference. A suffix in
--     the reference must agree ("KAT025 B" never matches KAT025-A); a bare
--     code ("MAY009-") matches any suffix.
--   pick the subset of candidates whose amounts add up to the payment
--     (±0.5% or 1p, for bank/FX fees), preferring exact-suffix matches. If
--     more than one subset ties, nothing is matched — left for a human.
--   A bank line the legacy matcher already linked is honoured as-is.
-- On a match: the invoice is set status 'paid' (paid_at = bank date, unless it
-- already had one — so a VAT quarter already reported never shifts), a
-- payment link is recorded, and the bank line is marked matched.
-- No email, no client notification. A matcher error never blocks the insert
-- or update that triggered it (caught and logged as a warning).

BEGIN;

CREATE TABLE IF NOT EXISTS public.invoice_payments (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id          uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  bank_transaction_id text NOT NULL REFERENCES public.bank_transactions(id) ON DELETE CASCADE,
  amount              numeric NOT NULL,
  currency            text,
  paid_on             date,
  matched_by          text NOT NULL DEFAULT 'reference',
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (invoice_id, bank_transaction_id)
);
CREATE INDEX IF NOT EXISTS invoice_payments_bank_idx ON public.invoice_payments (bank_transaction_id);

ALTER TABLE public.invoice_payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage invoice payments" ON public.invoice_payments;
CREATE POLICY "Admins manage invoice payments" ON public.invoice_payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE OR REPLACE FUNCTION public.invoice_ref_codes(p text)
  RETURNS TABLE (l text, d int, s text)
  LANGUAGE sql IMMUTABLE
AS $$
  SELECT m[1], m[2]::int, m[3]
    FROM regexp_matches(
           upper(coalesce(p, '')),
           '(?<![A-Z])([A-Z]{2,4})[ -]*([0-9]{2,4})(?:[ -]*([A-Z])(?![A-Z0-9]))?',
           'g') AS m
$$;

CREATE OR REPLACE FUNCTION public._reconcile_income_core(p_dry boolean DEFAULT false)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $$
DECLARE
  b record; c record;
  ids uuid[]; amts numeric[]; exact boolean[];
  claimed uuid[] := '{}';
  chosen uuid[];
  n int; mask int; i int; tot numeric; sc int;
  best_sc int; best_mask int; best_cnt int; tol numeric; paid numeric;
  matches jsonb := '[]'::jsonb;
  done int := 0;
BEGIN
  FOR b IN
    SELECT bt.*
      FROM bank_transactions bt
     WHERE bt.classification = 'client_income'
       AND coalesce(bt.orig_amount, bt.amount) > 0
       AND (bt.matched_id IS NULL OR bt.matched_type = 'income_invoice')
       AND NOT EXISTS (SELECT 1 FROM invoice_payments p WHERE p.bank_transaction_id = bt.id)
     ORDER BY bt.date_completed NULLS LAST, bt.id
  LOOP
    chosen := NULL;
    paid := coalesce(b.orig_amount, b.amount);

    IF b.matched_id IS NOT NULL THEN
      -- Linked by the legacy exact-reference matcher: honour it.
      IF EXISTS (SELECT 1 FROM invoices WHERE id = b.matched_id) AND NOT (b.matched_id = ANY (claimed)) THEN
        chosen := ARRAY[b.matched_id];
      END IF;
    ELSE
      ids := '{}'; amts := '{}'; exact := '{}';
      FOR c IN
        SELECT inv.id, inv.amount, bool_or(rc.s IS NOT DISTINCT FROM ic.s) AS ex
          FROM invoices inv
          CROSS JOIN LATERAL public.invoice_ref_codes(inv.invoice_number) ic
          JOIN public.invoice_ref_codes(b.reference) rc
            ON rc.l = ic.l AND rc.d = ic.d AND (rc.s IS NOT DISTINCT FROM ic.s OR rc.s IS NULL)
         WHERE inv.status NOT IN ('draft', 'cancelled')
           AND inv.amount IS NOT NULL
           AND upper(coalesce(inv.currency, 'GBP')) = upper(coalesce(b.orig_currency, 'GBP'))
           AND NOT EXISTS (SELECT 1 FROM invoice_payments p WHERE p.invoice_id = inv.id)
           AND NOT (inv.id = ANY (claimed))
         GROUP BY inv.id, inv.amount, inv.invoice_number
         ORDER BY inv.invoice_number
         LIMIT 12
      LOOP
        ids := ids || c.id; amts := amts || c.amount; exact := exact || c.ex;
      END LOOP;

      n := coalesce(array_length(ids, 1), 0);
      tol := greatest(0.01, paid * 0.005);
      best_sc := -1; best_cnt := 0; best_mask := 0;
      IF n > 0 THEN
        FOR mask IN 1 .. (1 << n) - 1 LOOP
          tot := 0; sc := 0;
          FOR i IN 1 .. n LOOP
            IF ((mask >> (i - 1)) & 1) = 1 THEN
              tot := tot + amts[i];
              IF exact[i] THEN sc := sc + 1; END IF;
            END IF;
          END LOOP;
          IF abs(tot - paid) <= tol THEN
            IF sc > best_sc THEN best_sc := sc; best_mask := mask; best_cnt := 1;
            ELSIF sc = best_sc THEN best_cnt := best_cnt + 1;
            END IF;
          END IF;
        END LOOP;
      END IF;

      IF best_cnt = 1 THEN
        chosen := '{}';
        FOR i IN 1 .. n LOOP
          IF ((best_mask >> (i - 1)) & 1) = 1 THEN chosen := chosen || ids[i]; END IF;
        END LOOP;
      END IF;
    END IF;

    CONTINUE WHEN chosen IS NULL;
    claimed := claimed || chosen;

    matches := matches || jsonb_build_object(
      'bank_id', b.id, 'date', b.date_completed, 'amount', paid,
      'currency', b.orig_currency, 'reference', b.reference,
      'invoices', (SELECT jsonb_agg(coalesce(invoice_number, reference_number)) FROM invoices WHERE id = ANY (chosen)));

    IF NOT p_dry THEN
      INSERT INTO invoice_payments (invoice_id, bank_transaction_id, amount, currency, paid_on, matched_by)
      SELECT inv.id, b.id,
             CASE WHEN array_length(chosen, 1) = 1 THEN paid ELSE inv.amount END,
             b.orig_currency, b.date_completed,
             CASE WHEN b.matched_id IS NOT NULL THEN 'reference_exact' ELSE 'reference' END
        FROM invoices inv
       WHERE inv.id = ANY (chosen)
      ON CONFLICT DO NOTHING;

      UPDATE invoices
         SET status = 'paid',
             paid_at = coalesce(paid_at, b.date_completed::timestamptz)
       WHERE id = ANY (chosen)
         AND (status IS DISTINCT FROM 'paid' OR paid_at IS NULL);

      UPDATE bank_transactions
         SET matched_type = 'income_invoice', matched_id = chosen[1],
             match_confidence = 'reference', status = 'matched', updated_at = now()
       WHERE id = b.id AND matched_id IS NULL;

      done := done + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object('dry_run', p_dry, 'matched', CASE WHEN p_dry THEN jsonb_array_length(matches) ELSE done END, 'matches', matches);
END;
$$;

REVOKE EXECUTE ON FUNCTION public._reconcile_income_core(boolean) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.reconcile_income_invoices(p_dry boolean DEFAULT false)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'admin only';
  END IF;
  RETURN public._reconcile_income_core(p_dry);
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_reconcile_income()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $$
BEGIN
  BEGIN
    PERFORM public._reconcile_income_core(false);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'reconcile_income failed: %', SQLERRM;
  END;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS invoices_reconcile_income_ins ON public.invoices;
CREATE TRIGGER invoices_reconcile_income_ins
  AFTER INSERT ON public.invoices
  FOR EACH STATEMENT EXECUTE FUNCTION public.trg_reconcile_income();

DROP TRIGGER IF EXISTS invoices_reconcile_income_upd ON public.invoices;
CREATE TRIGGER invoices_reconcile_income_upd
  AFTER UPDATE OF invoice_number, amount, currency ON public.invoices
  FOR EACH STATEMENT EXECUTE FUNCTION public.trg_reconcile_income();

DROP TRIGGER IF EXISTS bank_transactions_reconcile_income_ins ON public.bank_transactions;
CREATE TRIGGER bank_transactions_reconcile_income_ins
  AFTER INSERT ON public.bank_transactions
  FOR EACH STATEMENT EXECUTE FUNCTION public.trg_reconcile_income();

DROP TRIGGER IF EXISTS bank_transactions_reconcile_income_upd ON public.bank_transactions;
CREATE TRIGGER bank_transactions_reconcile_income_upd
  AFTER UPDATE OF classification, reference ON public.bank_transactions
  FOR EACH STATEMENT EXECUTE FUNCTION public.trg_reconcile_income();

COMMIT;
