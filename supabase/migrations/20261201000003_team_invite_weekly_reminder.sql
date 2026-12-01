-- Weekly invite reminder (Fred, 1 Dec 2026).
--
-- Every Monday at 09:00 London time, every team member who was invited but
-- still hasn't onboarded gets the invite again — until they do. The work is in
-- team-invite-send ({ reminder: true }); this only schedules it.
--
-- pg_cron runs in UTC, so the job wakes at 08:00 and 09:00 UTC on Mondays and
-- only fires when it is 9 o'clock in London (08:00 UTC in summer, 09:00 in
-- winter). Purely additive: one cron job. Secret read from Vault.
SELECT cron.schedule(
  'team-invite-weekly-reminder',
  '0 8,9 * * 1',
  $cmd$
  SELECT net.http_post(
    url := 'https://oodhsoiwnqxcimzmzick.supabase.co/functions/v1/team-invite-send',
    headers := jsonb_build_object(
      'X-Cron-Secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret'),
      'Content-Type', 'application/json'
    ),
    body := jsonb_build_object('reminder', true),
    timeout_milliseconds := 120000
  )
  WHERE extract(hour FROM now() AT TIME ZONE 'Europe/London') = 9;
  $cmd$
);
