-- How a freelancer is paid (Fred, 1 Dec 2026).
--
-- Onboarding only knew a UK bank account (sort code + account number), so
-- freelancers abroad improvised — an IBAN in "account number", a SWIFT code in
-- "sort code", or dummy values for Payoneer — and Shukrullo (Uzbekistan, paid
-- through Paysend) couldn't fill it in at all. Now they choose:
--   uk_bank             bank name, holder, sort code, account number (as before)
--   international_bank  bank name, holder, IBAN / account number, SWIFT / BIC
--   paysend             name on card + the card's last 4 digits only. The full
--                       card number is never stored here: it stays in Paysend,
--                       where the recipient is saved.
-- Purely additive: four nullable columns. NULL payment_method = a profile from
-- before this change (read as uk_bank).
ALTER TABLE public.freelancer_profiles
  ADD COLUMN IF NOT EXISTS payment_method text
    CHECK (payment_method IS NULL OR payment_method IN ('uk_bank', 'international_bank', 'paysend')),
  ADD COLUMN IF NOT EXISTS iban text,
  ADD COLUMN IF NOT EXISTS swift text,
  ADD COLUMN IF NOT EXISTS paysend_card_last4 text
    CHECK (paysend_card_last4 IS NULL OR paysend_card_last4 ~ '^[0-9]{4}$');
