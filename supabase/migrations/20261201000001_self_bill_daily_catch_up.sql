-- Self-bill catch-up (Fred, 1 Dec 2026).
--
-- The monthly run (01:00 UTC on the 1st) can only bill freelancers who have
-- already onboarded. Anyone who onboards later was simply skipped. This daily
-- job re-runs the last two months in catch-up mode: whoever has onboarded since
-- gets billed, filed and emailed; work already self-billed or already paid
-- another way is left alone; and the admin only hears about it when someone was
-- actually billed. Purely additive: one cron job. Secret read from Vault.
SELECT cron.schedule(
  'freelancer-self-bill-catch-up',
  '30 2 * * *',
  $cmd$
  SELECT net.http_post(
    url := 'https://oodhsoiwnqxcimzmzick.supabase.co/functions/v1/freelancer-self-bill-run',
    headers := jsonb_build_object(
      'X-Cron-Secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret'),
      'Content-Type', 'application/json'
    ),
    body := jsonb_build_object(
      'catch_up', true,
      'period_year',  extract(year  FROM date_trunc('month', now()) - make_interval(months => m))::int,
      'period_month', extract(month FROM date_trunc('month', now()) - make_interval(months => m))::int
    ),
    timeout_milliseconds := 120000
  )
  FROM generate_series(1, 2) AS m;
  $cmd$
);
