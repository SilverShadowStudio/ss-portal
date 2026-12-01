-- The studio sets a team member's rate, not the member (Fred, 1 Dec 2026).
--
-- Onboarding used to let freelancers type their own rate, which was then quoted
-- into the agreement they sign (clause 4) — Shukrullo's draft read "1186.00 GBP
-- per hour". Like the role (12 Nov), the rate now belongs to the account and is
-- set by an admin when inviting or editing a member; onboarding shows it
-- read-only and the signing functions take it from here, never the form.
-- Purely additive: three nullable columns.
ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS team_rate_amount numeric CHECK (team_rate_amount IS NULL OR team_rate_amount > 0),
  ADD COLUMN IF NOT EXISTS team_rate_currency text CHECK (team_rate_currency IS NULL OR team_rate_currency IN ('GBP', 'EUR', 'USD')),
  ADD COLUMN IF NOT EXISTS team_rate_period text CHECK (team_rate_period IS NULL OR team_rate_period IN ('hour', 'day', 'week', 'month'));
