# Handoff Log

## Resume (permanent — change only when the routine itself changes)

    cd ~/code/ss-portal
    git pull origin main

Then open a session and say:

    Read HANDOFF.md, check git status, and tell me where we are.

**Wait for the state summary before giving work.** That step is what catches
drift — a migration that never applied, a function that didn't deploy, work left
uncommitted on the other machine. It has earned its place more than once.

Closing: say **"close this session"**. The entry, the commit, the push and the
clean-tree check all happen from that.

TWO MACHINES (fc1 office, fc2 MacBook): git is the only sync, so the close
routine is not optional — git cannot carry what was never committed. Run one
session at a time; two agents committing to main in parallel is the one failure
this routine doesn't protect against.

Session titles match the handoff entry headings — date, then the through-line,
never the project name. "5 Aug — onboarding rescue", not "ss-portal work". One
scheme across both indexes, so a handoff entry and its conversation are findable
from each other.

---

# Session — 13 October 2026 (fc1 — Document Inbox, UNI code, Supabase plan) · recorded 2 Dec 2026

Entry written retrospectively, on 2 Dec, so the chat could be deleted. The closing routine was not run on 13 Oct.

## Completed
- `94efc75` Document Inbox (now the Dropzone): a drop zone that reads any document, classifies it, renames it to the studio
  convention and files it to Dropbox. It lives in `parse-document?action=inbox` (`inbox.ts`) because the project was at its
  100 edge-function ceiling. New table `document_inbox` (additive). Never writes to `/00_Production`.
- Rose Uniacke's `accounts.client_code` changed from `RUS` to `UNI` (one row; her existing UNI-021 / UNI-022 were already UNI).

## Open questions / watch (still open as of 2 Dec unless Fred has acted outside the repo)
- **Supabase plan.** The org was on the Free plan: 100/100 edge functions, spend cap on, no card on file. Fair Use has been
  enforced since 7 Oct 2026, so going over any quota means 402s portal-wide. Egress ran about 180 MB/day (5 GB/month limit),
  but ss-portal itself makes only a few MB/day; the suspect is the **clairecolomb** project, which shares the org quota.
  Decide: upgrade to Pro (~$25/mo, plus ~$10/mo compute for clairecolomb unless paused), or check per-project egress on the
  Usage page ("All projects" dropdown). Once on Pro, move the inbox out of `parse-document` into its own function.
- **Rose Uniacke quote numbering.** The portal will suggest `UNI-022` next (only UNI-021 is in `quotation_documents`), but
  Dropbox already holds `SilverShadowStudio_Quotation_UNI028.pdf`. Offered: make her numbering start at `UNI-029`. Not done.
- **Dropzone product decisions, never answered:** (1) keep the new `04_Studio-Records/REC001–004` tree for banking, tax,
  company and correspondence, or rename it? (2) should a dropped supplier invoice also create its money-out entry? It
  currently only files the document. (3) project briefs and drawings go to `00_To-Check` rather than Kieran's production
  tree: confirm.

---

# Session — 5 August 2026, later (fc1 — Director grown up, a PA, onboarding rescued)

Continuation of the same day. 58 commits, `be05d49`..`ce0454e`. Everything deployed and pushed.

## 1 · The Director became usable rather than merely built

- **Sees the client book.** It could not see a single client and would have drafted cold outreach to a
  company already paying. `list_clients` + an `already_a_client` flag on every lead lookup, matched
  FUZZILY on purpose — the pipeline says "Rose Uniacke Interiors", the books say "ROSE UNIACKE STUDIO
  LTD". `companyKey()` strips the legal and descriptive tail.
- **Web search + page fetch** (`web_search_20250305`, `web_fetch_20250910` — verified against the live
  docs, not assumed). Handles `pause_turn`; `server_tool_use` is NOT routed to the client tool
  executor. Findings are attributed ("per their website") and the brief refuses to store an
  unattributed web claim.
- **`recent_activity` tool.** Fred logged a debrief and the Director said nothing had come through:
  `get_lead` was the only tool reading interactions, so a debrief on a lead it wasn't already
  discussing was invisible. Rule added: "nothing has come through" is a claim about data and may not
  be made without looking.
- **`remember` tool.** It told Fred it couldn't retain anything — true, because it had a standing
  brief and no tool to write to it. Refuses silent duplicates; says what it would drop when full.
- **Context ring**, clickable, showing distance to the FOLD (not the model's window, which is never
  what bites) and the thread summary itself — its memory of the conversation, previously invisible.
- **Slide-over panel** at the left over the sidebar, page steps aside, no backdrop, both live.
- **Conversations can be deleted** — the confirmation says deleting frees NO context (the window is
  per thread; New is the button that does that) and that the Brief survives.

## 2 · LOGGING IS ASK-ONLY — do not revert this

It logged an email and a follow-up because Fred mentioned sending one. My authority model made
logging free on the reasoning that it was cheap to undo. It wasn't: nothing could undo it.
`log_interaction` and `set_commitment` are now ask-only; it says what it WOULD log and waits.
`sales_delete_entry` removes an interaction or commitment and writes an `entry_removed` lead_event —
deletion is NOT a Director tool. It writes; only Fred removes.

## 3 · Sales voice — one register for anything sent to a prospect

A draft went out reading like American sales copy ("Dear Mike" to a stranger of seventy, "simply my
favourite address in the world", "ultra high end"). The hole: the Director had NO drafting guidance —
its "how you write" governs how it talks to Fred. `_shared/salesVoice.ts` now carries it, used by
both drafters: surname by default, no superlatives, admire the work not the address, British idiom,
the telephone named as the telephone, a posted portfolio offered, VR out of a first approach,
conservation and listed building consent named as the sharpest hook, honest subject lines.

**The Director no longer writes copy at all** — `draft_email` briefs the copywriter and it shows the
result unrewritten. Two registers, one judgement. Fred agreed personas (Musk/Schmidt) are the wrong
frame; keep the trait, not the person.

## 4 · Calls recorded and graded (Fred's decision, legal flagged once)

`lead_calls` + `sales-call-assess`: a transcript is graded 0-100 on how Fred played it and 0-100 on
the chance of winning, independently — a well-played call against a hopeless lead is worth knowing.
Grading is deliberately harsh and banded (a cold call ending "send it to the general inbox" is under
25%). Its actions become real commitments with dates. `leads.win_probability` carries the latest
onto every row, sortable, writable ONLY through `sales_call_assess`.

`consent_note` is recorded per call, not assumed. I flagged that processing a recording to profile
someone engages UK GDPR and that France, Italy and Monaco are stricter; Fred reaffirmed, so it was
built. **Audio→text still needs a vendor** — Anthropic has no STT. Pasted transcripts work today.

`sales-email-ingest` splits a pasted thread into separate interactions at their REAL send times. A
message with no readable date is dropped, never stamped "now".

## 5 · The lead card is now the lead

Dossier at the company name (the icon was removed — the row's name is the door). Everything known,
the whole history oldest-first, calls and grades, the debrief inline, the call script. Delete asks
first and quotes what it will remove.

## 6 · Pocket assistant (new)

Bubble bottom-right on every page. `reminders` table + `pa-capture`. Bare form: "16:30 wednesday did
john call" — no "remind me". A bare weekday means the NEXT one. The alarm fills the screen with no
backdrop click, no Escape, no cross; only "Got it" stops it. Polls every 30s. The list of past and
future lives in the capture sheet. `google_event_id` exists so the calendar mirror is a fill-in.

## 7 · Onboarding rescued — this was the Shukrullo problem

- `password_set_failed` is now logged with its reason. It paid off within hours: Fiodor's trail shows
  "shorter than 8 characters" then success 15 seconds later. That is almost certainly what stopped
  Shukrullo three times.
- **The 8-character minimum was mine, not the system's.** Supabase's floor is 6 with no character
  rules. Now 6, stated under the field BEFORE it can be failed, error in a bordered block.
- Set-password sent everyone to `/sign-agreement`, which tells a team member it's for clients. Team
  members go straight to `/onboarding`.
- Three guide cards (password / details / welcome), once each, no click-outside. The welcome card is
  role-aware: a modeller is offered the calendar for unavailability, never "your days" — the portal
  cannot show a modeller's worked days, `team-calendar` has no modeller source at all.
- **Save and come back later**, plus a quiet autosave. Draft is device-local: half-entered bank
  details don't belong on the server against an unfinished account.
- Join the Studio brought onto the design system (it predated the redesign entirely).

## 8 · Two traps worth remembering

- **`npx tsc --noEmit` reported CLEAN on a file with eight undefined identifiers.** A bad splice had
  deleted half of DirectorChat; only `npm run build` caught it. **Build before trusting a refactor.**
- **`.ssr-panel` outranks Tailwind utilities.** Its `position: relative` beat `fixed` (panel rendered
  below the page), its `margin-left: 0` beat `mx-auto` (panel pinned left), and its padding stacked
  with added padding classes (insets doubled). Override anything `.ssr-panel` declares INLINE.

## Migrations applied
`20260805150000` leads_linkedin_url · `…170000` lead_calls · `20260806100000` lead_events
entry_removed · `…120000` reminders. Plus `sales_delete_entry`, `sales_commitment_update`.

## Deleted from prod
The empty "Silver Shadow Studio" partnership placeholder account (0 members/invoices/projects). Its
signed test agreement SURVIVED — the FK is ON DELETE SET NULL — and is now unattached. Five client
accounts remain.

## Still open
- **Google OAuth** — blocks Meet links AND the reminder calendar mirror. Needs Fred: Cloud project,
  consent screen, Calendar API, client ID + secret.
- **Xero** — still Fred's own re-flagged commitment, untouched today.
- **Speech-to-text vendor** for real call audio (~£0.005/min). Browser dictation only hears Fred.
- **Push to phone** — I recommended this over the calendar mirror; the portal is already a PWA, so
  web push needs no Google at all. Not built.
- Airtable Users `role` fix is deployed but UNVERIFIED — it reads the Role select's real options and
  leaves the field blank on no match. Kateryna and Timur are still tagged "Client" in Kieran's base.
- Fiodor reached `/onboarding` and stopped; no profile. Shukrullo never set a password at all.
- Edge functions at 99/100 — **the cap is PER PROJECT, not per organisation.** ss-portal has 99,
  clairecolomb has 4, same org. Work on clairecolomb costs ss-portal nothing. At the cap even
  REDEPLOYS 402, so the ceiling has to be cleared before the next new function: either raise it in
  Supabase (the error names the spend cap) or consolidate — four dead ones were deleted on 5 Aug and
  more could be merged.

## Closing notes (same session, after the entry above was written)
- **The edge-function cap is per PROJECT.** Verified against the API: ss-portal 99, clairecolomb 4,
  same org. Work on clairecolomb costs ss-portal nothing. ss-portal's own ceiling still needs
  clearing before the next new function — at 100 even redeploys 402.
- Resume block above rewritten for the desktop app (the `claude --dangerously-skip-permissions`
  launch line was terminal-only) and extended with the two-machine and session-naming conventions.
- Nothing else changed in the repo after `e12e666`; the rest of the session was working practice.

## Next step to resume from (as of 5 August 2026, evening)
1. **Chase Fiodor and Shukrullo** — Fiodor is one form from done; Shukrullo needs a fresh invite and
   will now be told the password rule up front.
2. **Google credentials** — the single thing unblocking two features.
3. Verify the Airtable role fix on the next invite, and correct Kateryna and Timur in the base.
4. Xero.

# Session — 5 August 2026 (fc1 — Sales Director built end-to-end, number typography, fixes)

Autonomous session under the standing build-it-end-to-end mandate, model Opus 5. 16 commits,
`736ec4c`..`dfc755d`. Every change: `npx tsc --noEmit` green → deployed → committed → pushed.

## 1 · Sales Director — the conversational CRM, built (this closes most of the 2 Aug "Queued" block below)

Fred chose the authority model himself ("option C") after being shown three: the Director acts
alone on cheap-to-undo things and asks before touching anything that feeds the forecast.

- **`03ef881`** — migration `20260804180000_sales_director_chat.sql`: `coach_threads`,
  `coach_messages` (stores verbatim Anthropic content blocks so a thread replays exactly),
  `coach_actions` (queued changes), all owner-scoped RLS. Six RPCs: `sales_coach_create_lead`
  (dedupes on company name), `…_log_interaction`, `…_set_commitment`, `…_update_lead`,
  `…_queue_action`, `…_resolve_action`. New edge fn **`sales-coach-chat`** (tool loop, 8 tools) +
  page `/admin/sales/director`.
- **THE AUTHORITY SPLIT IS ENFORCED IN SQL, NOT THE PROMPT.** `sales_coach_update_lead` physically
  cannot write `stage`, `value_estimate`, `outcome` or `owner_id` — those only move through a
  confirmed `coach_actions` row. A model ignoring its instructions still cannot move a deal to Won.
  **Do not "simplify" this by letting the function write those fields directly.**
- Verified with a rolled-back SQL transaction, 9/9: dedupe, gated-field leak, queue-doesn't-move,
  confirm-applies, audit row `coach / stage_change`, double-confirm no-op.
- **`b2f655d`** — migration `20260805090000_sales_director_memory.sql`: `coach_threads.summary` +
  `coach_brief`. A thread folds its old turns past 32 messages (cut on a clean user turn — cutting
  mid-exchange orphans a `tool_result` from its `tool_use` and the API rejects the whole
  conversation). Durable facts merge into one standing brief across threads. **The brief holds no
  pipeline figures by construction** — a cached number would have it quoting a stale forecast.
  Visible and editable at Director → Brief.
- **`32af23e`** — web search + page fetch (`web_search_20250305`, `web_fetch_20250910`; identifiers
  verified against the live docs, not assumed). Handles `pause_turn`; `server_tool_use` is not
  routed to the client tool executor. Web findings are attributed ("per their website") and the
  brief refuses to store an unattributed web claim. Fetched pages are data, never instructions.
  Cost: search $10/1,000; fetch is token-cost only. Capped 5 uses + 30k tokens/page.
- **`aff3bd6`** — voice dictation (browser SpeechRecognition). Auto-resumes across natural pauses;
  `no-speech` is a pause, not an error. Hidden where the API is absent.
- **`8186390`** — **Commitments page** `/admin/sales/commitments` + `list_commitments` tool +
  migration `20260805120000`. The Director itself reported it had no cross-pipeline view; this is
  both halves. Pushing a date increments `slip_count` and preserves `original_due_date` — a
  commitment that has moved four times is the strongest evidence a deal isn't real.
- **`cb783a0`** — Director as its own sidebar entry under Sales.

## 2 · Edge-function cap — was blocking ALL redeploys

Hit **100/100**, at which point even redeploying an existing function 402s (a fix sat committed but
undeployed until this was cleared). **`ec55359`** deleted four functions after verifying nothing in
`src/`, pg_cron or another function referenced them: `handle-email-suppression` (a **Mailgun**
webhook using the old Lovable library — this project sends via Resend, so it received nothing),
`resend-find-email`, `admin-batch-upload`, `generate-invoice-pdf-v2` (its shared
`_shared/documents/invoicePdf.ts` stays, used by two live functions). Fred approved.
**Now 96/100.** Source is in git history if any needs to come back.

## 3 · Number typography (`dfc755d`)

Audit finding worth keeping: the portal has **two fonts loaded (Cinzel, Montserrat)** but
`.ssr-panel .font-serif { font-family: var(--font-sans) }` forces every heading and every
`font-serif` back to Montserrat — and **both `AdminLayout` and `ClientLayout` wrap in
`.ssr-panel`**. So Cinzel never renders anywhere in either portal; ~249 `font-serif` classes are
inert. Fred was shown a real A/B of both faces and **chose Montserrat for all numbers.**
- `.ssr-panel table { font-variant-numeric: tabular-nums }` — fixes every digit column in both
  portals at once. 73 money renders were missing the class individually.
- Three figure roles replacing eight ad-hoc sizes + an inline `1.85rem`: `.ssr-figure-lg` (2.25rem),
  `.ssr-figure` (1.75rem), `.ssr-figure-sm` (1.25rem), tabular baked in.
- Migrated: Earnings, Sales, Commitments, Freelancer Payments, Reconcile, FinanceSummary,
  OutstandingCards, PayableDetail.

## 4 · Fixes

- **`736ec4c` / `9a88ba7` / `ecca320`** — Earnings expanded rows: gold matching the summary
  `--gold` token, oldest day first, and days/rate as their own columns before Fee (matching the
  self-billed invoice column order).
- **`9f164d0`** — self-bill invoice line dates now `Monday 05 January` (weekday, no year).
- **`f563732`** — leads sorting: a blank Next date now sorts as **oldest**, not furthest future — a
  lead with no planned action is the most neglected, not the least urgent. Added opt-in
  `nulls: "lowest"` to `useTableSort`; **default unchanged so the finance tables are untouched.**
- **`6008c8f` / `e3d0cd8`** — call-brief "draft came back unreadable". Root cause was **truncation**:
  `max_tokens` 1024 shared by both modes, and the call brief (5 sections + 3 objections) overran it,
  so valid output arrived as unterminated JSON. Call mode now 2500. Parser also tolerates raw
  newlines inside JSON strings and extracts fields from a truncated reply. Model id was a stale
  hardcoded `claude-sonnet-4-5` → now imports `SALES_MODEL`. Second commit fixed a real bug —
  `content[0].text` assumed the first block is the text block — and added failure logging.

## 5 · Send Later was silently dead — fixed after the handoff (`bde1b0d`-ish, see git log)

Fred asked whether Kateryna had received her invitation. She had not, and never would have.

`dispatch-scheduled-invites` called `requireCronOrAdmin(req, { corsHeaders })` but `secretEnvVar`
is REQUIRED — `Deno.env.get(undefined)` threw before any auth ran, so the function 500'd on every
5-minute tick and never read the queue. **The queue row therefore showed `attempts=0`,
`last_error=null`** — it looked pending, not failing, which is exactly why nobody noticed.
Scheduled invitations had never been delivered since the feature shipped.

Diagnosis path worth reusing: `cron.job_run_details` said "succeeded" (that only means the SQL ran)
— the truth was in **`net._http_response`**, which showed a 500 every 5 minutes. Probing a function
unauthenticated distinguishes the two failures cleanly: **401 = alive and gating, 500 = crashes at
boot.** All 9 cron targets were swept this way and the other 8 are healthy.

Fixed, deployed, and verified end-to-end: Kateryna's invite sent 09:00:10, attempts 1, no error.

**Gap left open:** there is no UI anywhere showing whether a scheduled invitation was sent. Fred had
to ask, and the answer only existed in Supabase. Offered: surface scheduled/sent/failed on the team
member's card with a resend button. Not built — awaiting his yes.

## Migrations applied to prod this session
`20260804180000` sales_director_chat · `20260805090000` sales_director_memory ·
`20260805120000` sales_commitments_update. All additive.

## Decisions made
- **Sales Director authority = option C** (free: create lead / log interaction / set commitment /
  contact fields. Gated: stage, value_estimate, outcome, owner). Enforced in SQL.
- **All portal numbers are Montserrat** (A/B shown; Cinzel rejected for long figures).
- Emailing a prospect must NOT be a free Director action when Google is connected — it drafts and
  books, Fred clicks send. Agreed in principle, not yet built.

## ⚠ NOT VERIFIED BY ME — Fred to confirm on production
Minting a session JWT was blocked by the sandbox this session, so I could not drive the UI myself.
The DB layer is tested (9/9 above); these are not:
1. **Call brief** — the `e3d0cd8` fix is deployed and untried. If it fails again the toast now names
   the reason, and `console.error` in `draft-sales-pitch` logs stop_reason / block types / a sample
   (readable via the Management API analytics endpoint — see the query used this session).
2. **Director web search + voice** — deployed, never exercised.
3. Director chat itself worked (Fred screenshotted a correct refusal to browse before web search
   was added), so the tool loop, auth gate and model access are all confirmed good.

## Still open / carried forward
- **Sales Director spec Tasks 3+ never built**: Brief screen, legacy Excel import, `qualify`
  function, `_shared/coachPrompt.ts`. Fred said "STOP after Task 2" and the scope moved to the chat.
- **The old per-lead Debrief screen** (`/admin/sales/:leadId/debrief`) now overlaps the Director,
  which logs interactions conversationally. Left in place deliberately — retiring it needs Fred's
  yes. `interactions`/`commitments` were still at 0 rows at session start.
- **Xero integration** — Fred re-flagged it this session as an open commitment ("we need to finish
  the integration to Xero"). Groundwork exists in the finance migrations + `dropbox-save-invoice-file`;
  it's a finish, not a greenfield build.
- **Google OAuth for Meet links** — Fred asked to be reminded. No Google integration exists at all
  (no `googleapis` usage, no Google secrets). Blocker is entirely his side: Cloud project, consent
  screen, Calendar API, client ID + secret. Then the callback/refresh/event/email mirror Dropbox.
- **Director company rename** — it can change sector/segment but not `company`. Offered, not taken up.
- **~249 inert `font-serif` classes** could be removed for code honesty; zero visual change, real
  regression risk across client pages I can't screenshot. Left alone deliberately.
- **`useTableSort` doc mismatch** — the comment claims nulls stay last "regardless of direction";
  they actually flip to the top on desc. Affects every table using the hook, so not changed
  unilaterally. Offered to Fred, no answer yet.
- The 1 Aug ⚠ freelancer-calendar rework has since been done (freelancer/employee differentiation,
  no paid holiday or allowance ring for freelancers, past-day lock, 2026 floor).

## Next step to resume from (as of 5 August 2026 — current priority)
No build is mid-flight; everything is committed, deployed and pushed.
1. **Fred confirms the three unverified items above** — call brief first, then Director web search
   and voice. Any failure now reports its own reason; read the function logs rather than guessing.
2. **Xero integration** — Fred's own re-flagged commitment; audit what exists before building.
3. **Google OAuth** — only once Fred supplies the client ID + secret; nothing to do before that.
4. **(quick, security)** Rotate the exposed Revolut `sk_`/`wsk_` secrets — still not done, see the
   1 Aug URGENT block below.
5. Decide the fate of the standalone Debrief screen, and whether to add Director `company` rename.

# Queued — 2 August 2026 (from the CC-Portal session, Fred's direct request)

## Sales Director tab (CRM) — new feature, not started
Fred is killing `silvershadowfuture.lovable.app` (a draft lead-chaser on Lovable, never populated — its data source was always his personal 10-year-old Excel spreadsheet). Rebuild the idea properly **inside ss-portal** as an admin tab, and make it **heavily AI-managed** ("Sales Director", not just a CRM):
- New `leads` table in ss-portal's Supabase (additive), admin-gated page `/admin/leads` (or similar), dark-redesign conventions.
- Core surfaces from the draft worth keeping: pipeline stages, a default "contact today / overdue" queue, follow-up scheduling, per-lead activity trail, dead-leads state.
- One-time importer for Fred's Excel spreadsheet (10 years of leads — dedupe, date normalisation, column mapping). **Blocked on: Fred supplying the spreadsheet.** Scope the schema from its real columns, don't invent one.
- AI-managed = Fred wants the tab to actively drive the pipeline (draft follow-ups, prioritise the day's contacts, summarise lead history). Exact scope is a product conversation to have when the spreadsheet arrives.
- Natural synergy: "promote lead → client account" action once it lives beside `accounts`.

## Marketing site (silvershadowstudio.com) — migration queued
Move off Lovable to Vercel; share ss-portal's Supabase project (contact form, portfolio images) — no new Supabase project, stays on free tier. Fred to connect the Lovable project's GitHub sync so the code lands in the SilverShadowStudio org first. (Context: Lovable is being cancelled entirely; clairecolomb already detached to its own Supabase project — see that repo's CLAUDE.md.)

---

# Session — 1 August 2026 (fc2 — Revolut payments/links, team calendar, Dropbox receipt reconciliation, cash position)

Long autonomous session on fc2 (MacBook), model Opus 4.8, under the standing build-it-end-to-end mandate. Every feature built → `npm run build` green → deployed (functions verified) → verified live against the DB → committed + pushed. **Fred resumes Monday from FC1 (office) — `git pull origin main` first to get all of the below.**

## Completed this session — grouped

### 1 · Revolut payment links on invoices + Stripe fully retired
- **004c86d** — Revolut Merchant payment links: new `revolut-payment-link` (mints a hosted checkout link per invoice, cached on the row) + `revolut-merchant-webhook` (signature-verified, marks invoice paid on ORDER_COMPLETED — the Stripe-webhook replacement) + `_shared/revolutMerchant.ts` (order-create + HMAC verify). Invoice PDF "PAY ONLINE" button now points at the Revolut link. Additive cols `invoices.revolut_order_id` + `revolut_checkout_url`. Frontend pay paths (client Documents/Invoices, AdminInvoices) repointed off Stripe. **Verified end-to-end** incl. a signed webhook flipping a throwaway invoice to paid.
- **c77127b** — `PAY_ONLINE_MAX_AMOUNT = £5k`: online-pay button hidden + no link generated on invoices ≥ £5k (card fees punitive; those pay by transfer). Deleted invoice Stripe: `create-invoice-checkout` + `stripe-webhook` functions + unset `STRIPE_SECRET_KEY/PUBLISHABLE_KEY/WEBHOOK_SECRET`.
- **315a527** — Removed the separate dead booking Stripe (`create-booking-checkout` + `stripe-booking-webhook` + `STRIPE_TEST_*` secrets) after Fred confirmed bookings are dead. **Stripe is now 100% gone from the project.** (Dead booking *frontend* components remain but are inert — nothing calls them; safe to delete in a future cleanup.)
- **edb9362** — Revolut card in Overview → Connections (`RevolutConnectionStatus`): txn count + last-sync + Sync button.

### 2 · Live cash position from Revolut
- **d6c8715** — `revolut-balances` edge fn: fetches Revolut `/accounts` pocket balances, converts foreign→GBP via `fx_rates`, stores a timestamped snapshot (`bank_balance_snapshots`). `CashPositionCard` at the top of the admin dashboard: total + per-pocket + as-of + refresh + sparkline. **Live figure at close: £6,118.85 (all in Revenue pocket).**

### 3 · Team availability calendar (new feature)
- **53f03c7 / 1bb38ed / ce8d90e / f5d14a5 / a0f8847 / 9c530b9** — full build + iterations.
- Model: employees = `accounts` (account_type='team'). Migrations added `bank_holidays` (gov.uk England&Wales, 2025-28 loaded), `accounts.annual_leave_allowance` (default 20), `team_leave_requests` (day-level holiday/unavailable, fraction, pending/approved/declined), `accounts.work_start_date`, `team_leave_allowances` (per-year override).
- `team-calendar` edge fn (get/request/review/cancel/set-allowance): worked days pulled **live from Airtable Scene-Manager day-logs** (fractional, matched by `payee_email`) for freelancers, **Mon–Fri derived** for salaried employees; bank holidays pre-marked; **request→approve workflow** (member requests, admin approves/declines); **20-day allowance countdown, now per-year** (set-allowance is year-scoped).
- UI = **year-planner** (12 month columns, day rows, weekday name, weekends greyed). Holiday language = slate blue **#6E8CA8** (bank-holiday label, paid-holiday dot, allowance ring). Each calendar **starts on the member's `work_start_date`** (days before = empty). **Kieran set to 2025-07-01.**
- Surfaces: team self-service `/calendar` (sidebar) + admin via a **Calendar button on each team-member card** (`/admin/team/:accountId/calendar`). New **"Start date at the studio"** field on the member edit card.
- Verified live (get/request/cancel round-trip, 403 gating, per-year isolation, workStartDate return). NOTE: Kieran's base allowance is **23** (from Fred's earlier live +/- clicks) — now just the fallback default; set any year explicitly via the +/-.

### 4 · Dropbox receipt reconciliation (new feature)
- **13243b1 (backend) / 8b077de (AI + rename + UI)** — reconcile `03_Portal_Admin_Docs/03_Invoices` ↔ Revolut.
- Migrations: `dropbox_invoice_files` catalog + `bank_transactions.receipt_dropbox_path`.
- `reconcile-receipts` edge fn: **scan** (recursively catalogs all 751 files, matches income by invoice-no-in-reference + expenses by amount+date via overheads); **ai-parse** (batch: reads each unmatched receipt via `parse-document` overhead extractor, matches on exact amount+date, **auto-renames** confident matches to the `AP_VENDOR…` standard via Dropbox move_v2, full old→new audit on the row); **list**. Hybrid matching (Fred's choice: AI only on leftovers), auto-rename on confident match (Fred's choice).
- **Reconciliation page** under Finance (`/admin/finance/reconciliation`): Scan + AI-reconcile buttons, summary tiles, missing-receipt list + orphan-receipt list.
- **Full AI pass run at close: 240 matched, 226 auto-renamed.** Residual: **647 Revolut entries missing a receipt + 303 orphan files** — these are largely legit near-misses (FX receipts where EUR≠GBP amount, instalment splits, pre-2025 files). A follow-up FX/instalment-aware matcher would close more (optional).

### 5 · Reconcile page — bank-truth chart
- **814983b** — `BankTruthChart` under "Bank-truth position · from Revolut": section-wide monthly SVG, income up / expenses down / net line, one £ axis, per-month hover. (Built to the dataviz skill; income green / expense terracotta matching the page.)

### 6 · Finance chart of accounts
- **657dde9** — Added expense category **`482 · Staff Welfare`** (standard VAT). Source was **(b) a Supabase table** `expense_categories` read at runtime (dropdown `ORDER BY code`), NOT hardcoded — so applied via **live INSERT** (migration file would not have taken effect) + recorded a migration. Sits between 481 Staff Training and 483 Medical Insurance.

## Migrations applied to prod this session
`20260731000004` invoice revolut cols · `…005` team_calendar · `…006` receipt_reconciliation · `…007` bank_balances · `…008` work_start_date · `…009` per_year_allowance · `…010` category 482. Plus data: gov.uk bank holidays loaded, Kieran work_start_date=2025-07-01, category 482 inserted. **All additive** (no destructive changes needed Fred sign-off this session).

## Edge functions this session
Deployed/new: `revolut-payment-link`, `revolut-merchant-webhook`, `revolut-balances`, `team-calendar`, `reconcile-receipts`; modified `download-invoice-pdf`. **Deleted:** `create-invoice-checkout`, `stripe-webhook`, `create-booking-checkout`, `stripe-booking-webhook`. Secrets set: `REVOLUT_MERCHANT_SK`, `REVOLUT_MERCHANT_WEBHOOK_SECRET` (Vault); Revolut Merchant webhook registered (id 4efcd6f6-0df1-4484-a37f-5fff565fd06d).

## URGENT / security — rotate exposed secrets (Fred parked "next time")
The **Revolut Merchant `sk_` key + webhook `wsk_` secret** (and, earlier this session, the Revolut refresh_token) **passed through the chat transcript.** They work in Vault, but should be **rotated**: regenerate `sk_` in the Merchant dashboard → re-vault; delete+recreate the webhook for a fresh `wsk_`. ~2 min. Not yet done.

## Decisions made
- Stripe fully removed (invoice + booking). Online card pay only for invoices < £5k.
- Calendar: worked=Airtable(freelancer)/Mon–Fri(employee); 20 base + 8 bank holidays on top; per-year allowance; slate-blue holiday language; starts on work_start_date.
- Reconciliation: hybrid match + auto-rename with audit.
- **Revolut salary payments (Roadmap Slice B): Fred wants the full Revolut-API route ("from revolut") but DEFERRED it — "we'll talk about it later."** When picked up: Fred must re-auth Revolut with **Make payments ON** (currently read-only) + add the payee as a Revolut counterparty; build admin-only `revolut-pay` with per-payment confirm + idempotency-per-payslip + amount ceiling (~£10k flag) + audit; **assistant will build but will NOT execute a real transfer** — first live payment is Fred's click.

## Watch / eyeball on production (none blocking)
- Team calendar year-planner + holiday colours, and the bank-truth chart — built but I can't screenshot the admin UI; Fred to eyeball and tweak marks/colours if wanted.
- Reconciliation lists (647 missing / 303 orphans) — sanity-check; decide if the FX/instalment matcher is worth building.

## CLAUDE.md promotion candidates (report only — not written)
- New "Revolut Merchant payments" section (payment-link + webhook + `_shared/revolutMerchant.ts`, £5k gate).
- New "Team calendar" section (tables, `team-calendar` fn, work_start_date, per-year allowance).
- New "Receipt reconciliation" section (`reconcile-receipts`, dropbox_invoice_files, AP rename standard).
- Note "Stripe fully removed"; refresh the stale "102 migrations" line.

## Testing-technique note (reusable; also saved to memory)
To live-test user/admin-gated edge fns from the CLI without a password: fetch anon+service_role via the Management API keys endpoint → `admin/generate_link` (magiclink) for the **test account `fred+testos`** → `verify` → real JWT. For admin-gated fns, temporarily granted that test account `user_roles.admin` and **always revoked** it after. See memory `test-user-gated-edge-fns`.

## ⚠ TO REWORK next session — calendar freelancer mode (Fred flagged 1 Aug)
The team calendar is **right for employees but wrong for freelancers.** The paid-holiday **allowance countdown (20 days), "paid holiday" booking, and paid bank holidays are employee concepts** — freelancers are paid per day worked, so they don't accrue paid leave and bank holidays aren't paid for them. Rework the freelancer variant: keep worked-days-from-Airtable + availability ("not available") marking, but **drop the allowance ring / paid-holiday / paid-bank-holiday framing** for `employment_type='freelancer'` (the calendar already knows `employmentType` and `workPattern`). Decide with Fred what a freelancer's calendar *should* show (likely: worked days + unavailability only; bank holidays shown but not "paid"). Do NOT ship the employee model to freelancers.

## Next step to resume from (as of 1 Aug 2026 — current priority)
No build is mid-flight; the session queue is clear. On resume, in order:
1. **Calendar freelancer rework** — see the ⚠ block just above (Fred's flag; highest-intent follow-up).
2. **(quick, security)** Rotate the exposed Revolut `sk_`/`wsk_` secrets — see the URGENT block above.
3. **Eyeball on production** the new team-calendar year-planner + the reconcile bank-truth chart; tweak colours/marks if Fred wants.
4. **Decide Revolut salary payments** (Slice B) — Fred deferred ("talk later"); if greenlit, he re-auths Revolut with Make-payments ON + adds counterparty, then assistant builds `revolut-pay` with the controls noted above (assistant never presses send).
5. Older Roadmap **Slice A** (Airtable payment-field write-back) remains a backlog candidate, unchanged.

# Session — 30 July 2026 (fc2 — security hardening, dead-code purge, email-flood fix + weekly finance summary)

Long autonomous session on fc2 (MacBook), first after pulling 175 commits of finance/payroll work from fc1. Model Fable 5. All work reviewed via Musk/Schmidt-persona surveys, then executed under the standing mandate.

## Completed (commit hash + one-liner)

- **6da1bed** — Gated 17 unauthenticated edge functions via `_shared/cronAuth.ts`. New `requireInternalOrAdmin` (cron-secret / service-role-bearer / admin JWT, constant-time) + `requireAdminUser`. Killed the `x-trigger-name` public-marker bypass on dropbox-save-invoice/overhead-file; `dropbox-webhook` now verifies Dropbox HMAC signature; OAuth state HMAC-signed (`_shared/signedState.ts`). CI gained a non-blocking `deno check` sweep. `scripts/sql.sh` (secret stripped) + `apply-migration.sh` committed (un-gitignored).
- **1924c73** — `invoiceUtils.formatCurrency` currency now required (removed EUR default trap); 4 local dupes replaced. 4 backend `===` secret compares → `constantTimeEqual`. Vitest + money-path tests (finance VAT/quarters, fx, invoice totals), blocking in CI.
- **8c3ca95** — Canonical date `01 January 2000` portal-wide (+ `formatDateTime`). Email transport moved off dead Lovable gateway → **Resend** (`process-email-queue`). `polish-task` internals rewritten Lovable→**Anthropic** (kept its contract; voice-dictation polish was silently broken in prod).
- **37498b1** — Deleted **44 files / ~4,900 lines** of verified dead code (design.ts, invoice-generator/, 28 unused ui/ primitives incl. 637-line sidebar.tsx, SignAgreement, agreementTerms.ts, etc.). Removed duplicate `motion` dep (→ framer-motion). Deleted `preview-transactional-email` + `airtable-schema-dump` from the remote (the latter was leaking the Airtable schema unauthenticated).
- **a5b91f2** — Gated `dropbox-scan-visuals` to admin (was cross-tenant: any authed client could scan+deliver on any sceneId via service-role). Stopped the overhead-reminder email flood + built `weekly-finance-summary`.
- **1592a16** — Finance summary: adviser commentary + email-safe graphs (aging segments, currency exposure, supplier concentration, reclaimable input VAT).

**Migrations applied to prod this session** (via `apply-migration.sh`, recorded in new `applied_migrations` ledger; 122-row historical backfill also loaded): `20260730000005` (trigger-header Vault secret, DESTRUCTIVE — Fred signed off), `20260730000006` (ledger), `20260730000007` (finance-summary config + cron).

**Edge functions deployed** (all verified byte-identical via download+diff, negative-tested anon→401): the 20 gated functions from 6da1bed + scan-visuals + weekly-finance-summary. Remote function count now 88 (was 90; 2 deleted).

## The email-flood incident (30 Jul, resolved)
Fred received ~100 "past due" emails at 8am. Cause: `send-overhead-reminder` (jobid 12, `0 7 * * *`) fires one email per overdue overhead × **142 unpaid rows**. **Stopped**: `overhead_reminder_config.enabled=false` + `cron.unschedule('overhead-reminders-daily')`. **Replaced** with `weekly-finance-summary` → one email, Mondays 07:00 UTC (jobid 20), recipient **fred@ only**, Deloitte-register: position/aging/historic/forecast + adviser advice + graphs. Fred signed off on the format (2 previews sent). Current live figures: **£40,976 total owed, £29,095 overdue (71%), £3,204 reclaimable input VAT, Workspace 12 Ltd = 55% supplier concentration, run-rate £2,620/mo**.

## Needs verification (next session — none blocking)
- **First real Airtable round event** — first live test of gated `airtable-auto-sync`. If a status change doesn't reach Airtable, check `net._http_response` for 401 (would mean CRON_SECRET env drift on that function).
- **First agreement-sign / team-invite** — first email through the new Resend transport (`send-transactional-email`→`process-email-queue`). Check `email_send_log`.
- **First voice dictation** — `polish-task` on Anthropic; confirm ANTHROPIC_API_KEY works there.
- **Vercel + GitHub Actions dashboards** — locally green (tsc, 39 tests, build) but dashboards are authoritative per house rule.
- **Monday 07:00 UTC** — first natural `finance-summary-weekly` fire; confirm 200 in `net._http_response` and the email arrives.

## Pending / backlog (from the post-hardening re-review; Fred deferred structural work while app evolves)
- **Deferred by decision** (do when app stabilises): decompose AssetViewer (4,675 lines), code-splitting (3.6MB bundle), `strict:true`, error boundaries, adopt-or-drop react-query.
- **Still open, smaller**: `finance.ts` + `invoiceUtils.ts` each still define their own `formatCurrency`/`formatDate` (consolidation half-done); cron-secret two-name split (`CRON_SECRET` vs `PAYABLES_CRON_SECRET`) — collapse to one; `fx_rates` table has no migration file; duplicate migration seq `20260515000001/2`; anon JWT hardcoded in 9 files (unrotatable without coordinated edit); no `cronAuth.ts`/`signedState.ts` tests; `dropbox-scan-visuals` still uses service-role (gated now, but candidate to narrow to RLS-scoped client).
- **Dead-code follow-up**: `handleApproval` + `asset_approvals` writes in AssetViewer are unwired (abandoned asset-level-approval feature) — safe to delete next cleanup.
- **CLAUDE.md is stale**: says "102 migration files" (actual 124) and `verify_jwt`/cronAuth guidance predates `requireInternalOrAdmin`/`requireAdminUser`. Worth a refresh.

## Decisions made
- Two-DB / Airtable boundary respected throughout; no Softr/Airtable-schema changes.
- Finance summary recipient = fred@ only (Fred's call); overdue flag acknowledged as real, not artefact.
- Deferred all structural frontend refactors per Fred ("do that when the app is fully built" — countered only for security holes + tests, which don't wait).

## Machine note
fc2 has **no SUPABASE_ACCESS_TOKEN** in shell/keychain historically — Fred added keychain item `supabase-ss-portal` this session; `sql.sh`/`apply-migration.sh` now read it automatically. deno installed via Homebrew (`/opt/homebrew/bin`).

---

# Roadmap — future slices (backlog)

Ordered. Each item is BACKLOG ONLY — do not build unprompted. Diagnose-first
discipline (schema audit → plan → per-pass sign-off) applies to both.

## Slice A — Payment-field write-back to Airtable (URGENT next candidate after payables-read merges)

Scope: when Fred records a payment in the portal, write ONLY the payment
fields back to the five payables tables in Kieran's Airtable base. That is:

- `Paid?` — singleSelect (🔴 NO / 🟢 YES / 🟠 PARTIAL where present)
- `Amount Paid` — currency
- A payment date field (to be resolved during the schema audit — Modeller /
  Scene Manager / Photographer may already have one; PS tables likely not)

**Never any other Airtable field. Never overheads.** Overheads are portal-
native and unrelated to Kieran's tracker.

Airtable token:
- Fred has read-only personal access to the base.
- The write token must have **edit permission independent of Fred's login**
  — Kieran creates a new scoped PAT with write access to only the five
  payables tables, stored as a Supabase Function Secret **separate from the
  existing `AIRTABLE_PAT`** (which stays read-only).
- Deploy secret name suggestion: `AIRTABLE_WRITE_PAT` + a config toggle
  `AIRTABLE_WRITES_ENABLED_PAYABLES=true` mirroring the existing pattern.

Discipline:
- Schema-audit re-run against the fresh base first — confirm the exact
  field IDs still exist and whether Kieran added a `Payment Date` column to
  the freelancer tables.
- Write function is a NEW edge function (`payables-write-payment` or
  similar), separate from `payables-sync` — read paths stay clean.
- Every write PATCH targets ONE record, only the mapped payment fields,
  never PUT (which would clear other fields).
- The `admin_alerts` mechanism from Pass 3 catches any drift on the write
  targets too (schema-guard re-uses the config manifest).

Foundation already in place from payables-read:
- `payables_snapshot` mirror with paid_status, amount_paid, balance_remaining
- Manual "Refresh from Airtable" flow to re-pull after a write
- `admin_alerts` + `AdminAlertBanner` for schema drift
- Field-ID-keyed config manifest in `app_settings.airtable_payables_field_config`

## Slice B — Freelancer payment execution via Revolut Business API (later / final; highest stakes)

Scope: in P&L → Payables, clicking an unpaid/partial row opens a payment
box with two options:

- **Pay all £X** — full outstanding balance
- **Pay custom amount** — arbitrary partial payment

Clicking either initiates a real payment to the freelancer via the Revolut
Business API, then marks the row paid in both the portal and Airtable
(the latter requires Slice A to be shipped first).

Hard requirements to design in:

- **Revolut Business API only.** Credentials in Supabase Vault. **Never
  in git**, never in a migration file, never in the deployed function
  source — fetched at runtime.
- **Propose → human-confirm → execute.** No silent one-click send —
  clicking "Pay" opens a confirmation dialog that shows: amount, recipient
  name, bank details, and a typed confirmation phrase before the API
  call fires. Payment is irreversible; this is the strictest gating we've
  built.
- **Bank details from `freelancer_profiles`.** The Pass-1 audit confirmed
  the table has sort_code, account_number, account_holder. The payment
  box must:
  1. Look up bank details by matching the payables_snapshot payee to
     `freelancer_profiles` (needs a linkage — TBD whether via email match,
     manual mapping, or a new column on payables_snapshot).
  2. Validate all bank fields are present + look plausible before
     enabling the Pay buttons. Missing details → button disabled with an
     "add bank details" prompt pointing to the freelancer's profile.
- **Depends on Slice A**: portal write to Airtable must be working before
  Slice B ships, otherwise the payment executes but Kieran's tracker
  doesn't update.

Open question to resolve BEFORE building:

- Confirm the Revolut Business plan Silver Shadow uses includes API access.
  Some tiers are UI-only. If API is not included, a plan upgrade is
  required before this slice is viable.
- Confirm Fred can generate scoped payment credentials (not the full-
  access certificate — narrower is safer). Revolut's API auth model needs
  a certificate + client_id + refresh_token per docs, all long-lived and
  extremely sensitive. Vault entries, per-environment, with rotation
  discipline.

Payment-audit table: introduce a new `payment_executions` table before
Slice B ships — one row per Revolut API call with amount, recipient,
initiator (auth.uid), Revolut transaction ID, status transitions, error
details. Immutable, admin-read-only. Required for compliance, dispute
resolution, and defensive re-issue prevention.

---

# Session — 24 July 2026 (late evening — auth-hardening pass verified live + reconciliation pushed)

Short close-out session, no new code. Verified end-to-end that the auth-hardening work documented in `f9ed88c` (written by a parallel Claude Opus 4.8 session) matches live prod, then pushed the one-commit-ahead reconciliation to origin.

## Completed this session

**Live-verified `send-overhead-reminder` auth model matches HANDOFF description.**
- Management API: `verify_jwt=true` at the platform layer (JWT gate) — but security is carried by the in-function `X-Cron-Secret` gate on top.
- Downloaded deployed source, `diff -q` against local = empty. Imports `requireCronOrAdmin` from `_shared/cronAuth.ts`, `secretEnvVar: "CRON_SECRET"`.
- `cron.job` jobid 12 command sends both `Authorization: Bearer <anon>` (for the JWT gate) AND `X-Cron-Secret: (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret')` — Vault reference, not embedded literal.
- Migration file on disk exactly matches the prod `cron.job.command` (X-Cron-Secret + Vault decrypt + `timeout_milliseconds := 30000`).

**Live-verified payables cron cadence.** `payables_sync_log` shows 6 consecutive `ok=true, records_upserted=40` runs at 17:00 / 17:15 / 17:30 / 17:45 / 18:00 / 18:15 UTC — extends the parallel session's "7 consecutive since 16:50:33" observation into the next hour.

**Pushed the outstanding reconciliation commit.** `c5379f2..f9ed88c main -> main`. `f9ed88c67 docs(handoff): reconcile Pass 4 notes against deployed auth state` (HANDOFF.md only, +34/−2, Fred + Claude Opus 4.8).

## Decisions made

- **Left the earlier "Cron-auth reconciliation pending" bullet in the evening session's Open Questions intact** rather than strike-through resolving it. The resolution is fully documented in the "Auth hardening pass" section immediately above it, and Fred's rule is to carry historical notes forward unchanged. Reading the two together, the record is coherent.
- **No new code, no redeploys, no DB writes** — this session was verification-and-push only.

## Pending / carry-forward (unchanged unless noted)

Everything from the evening 24 July session block still stands. One item resolved during that block (auth reconciliation), captured in the Auth hardening pass; the residual bullet is preserved for historical continuity.

**Ranked (updated):**
- **Slice A — payables payment-field write-back to Airtable** — still URGENT-next candidate.
- **Gate the four remaining service-role functions with no caller verification** — `expire-reservations`, `dispatch-pending-deliveries`, `airtable-sync-contact`, `airtable-sync-project`. New from the Auth hardening pass. Requires identifying each caller first (pg_cron vs DB trigger vs frontend) so gating doesn't break production. Same `cronAuth.ts` helper applies. Ranked below Slice A but above the older backlog.
- **Slice B — freelancer payment execution via Revolut Business API** — Roadmap, open questions unresolved.
- **`fix/lightbox-portals-in-fs`** — 5 commits at `aa0e89c`, awaiting sign-off + ff-merge.
- **CP115/SC02/R01 published-version pick** — v04 / v02 (current) / both. One `toggle_round_asset_visible` call.
- **Invoice-generator client + bank picker** — queued 15 July, never started.
- **Pin-delete own-only RLS migration** — drafted, not applied.
- **Legacy `service_role` / `anon` JWT rotation** — two Dashboard checks queued from 16-July-evening.
- **Three Management-API PATs exposed in 16 July transcripts** — rotate; keychain path working, still hygienic.

## Open questions / things to watch

- **25 July 07:00 UTC `overhead-reminders-daily` first natural tick.** Expected `total:0` — no unpaid rows have a due_date. Confirm via `cron.job_run_details` on jobid 12 or the `net._http_response` row for the send-overhead-reminder URL. If the vault reference somehow doesn't resolve at cron execution time, function returns 401 and the debug is visible in the response body.
- **accounting@ inbox eyeball** — three test emails from the evening session's Pass 2 test (Resend 200s recorded, actual arrival not confirmed).
- **Two-Claude-sessions-at-once process hazard** — Fred flagged after a near-miss where a stale redeploy could have shipped the ungated function. **Rule: one session at a time on this repo.** Worth promoting to CLAUDE.md alongside the `scripts/sql.sh` workflow change.

## Production state at session close

- **Live commit on main:** `f9ed88c`. This HANDOFF commit will move it forward by one; no code change.
- **Migrations applied to prod this session:** none.
- **Edge functions deployed this session:** none — verified byte-identical only.
- **Data writes this session:** none.
- **pg_cron state:** `overhead-reminders-daily` jobid 12 (X-Cron-Secret + Vault, `0 7 * * *`), `payables-sync` cron rolling `*/15` with rotated secret since 16:48:33 UTC.

## Next step to resume from

**First — 25 July 07:00 UTC `overhead-reminders-daily` first natural tick.** Expected `total:0` clean given no unpaid rows carry a due_date. If it fires 401 (vault reference failed to resolve inside pg_cron context), the response body will say so; falls back on rotating the secret and re-scheduling.

**Then — accounting@ inbox eyeball** for the three test emails from the evening session. Soft-bounce → sender strategy revisit for accounting@ specifically.

**Then — Slice A per Roadmap** (payables payment-field write-back to Airtable). Fresh Airtable schema audit → propose write function shape → STOP for sign-off before code.

**Then — gate the four remaining ungated service-role functions** with `cronAuth.ts`. Identify each caller before gating (pg_cron vs DB trigger vs frontend) — a DB-trigger caller can't pass an X-Cron-Secret header the same way a cron job can, so may need a different accepted-caller in the helper.

**Then — standing carry-overs**: `fix/lightbox-portals-in-fs` sign-off + merge, CP115/SC02/R01 version pick, invoice-generator client + bank picker, pin-delete own-only RLS migration, legacy JWT rotation Dashboard checks, PAT rotation.

---

# Session — 24 July 2026 (evening — payables debug drift closed + Overhead Drop Zone Pass 4: due-date reminders shipped)

Continuation of the earlier 24 July session's IN PROGRESS list. Two deliveries: the payables-sync debug drift is finally closed (drift discarded, redeployed byte-identical, prod = git), then Pass 4 of the Overhead Drop Zone shipped end-to-end — daily reminder cron, new edge function, sidebar badge, and OverheadTable urgency treatment. All Pass 4 code lands in this HANDOFF commit.

## Completed this session

**Payables-sync debug drift closed.** Cron confirmed working at 17:00:04 UTC (`payables_sync_log`: `ok=true`, 40 records). Debug branch's job done. `git restore supabase/functions/payables-sync/index.ts` locally → redeployed byte-identical from project root using the keychain token → verified via `functions download` + `diff -u` (exit 0). Working tree back to clean; the "prod-deployed but uncommitted" drift flagged in every HANDOFF since 16 July is now closed. No commit needed — drift was working-tree-only.

**Overhead Drop Zone — Pass 4 (due-date reminders).** Three passes, applied to prod + verified end-to-end. Code lands in this HANDOFF commit.

- **Pass 1 — migration** (`supabase/migrations/20260724000001_overhead_reminders.sql`, applied via `scripts/sql.sh`).
  - Column `overheads.last_reminder_sent_at timestamptz` — populated by send-overhead-reminder only; drives same-day guard (today / in_7d) and 7-day interval guard (overdue).
  - Partial index `overheads_due_reminder_idx` on `(due_date)` where unpaid + due_date not null.
  - `app_settings.overhead_reminder_config` seed (ON CONFLICT DO NOTHING): `{enabled:true, default_recipient:'accounting@silvershadowstudio.com', additional_recipients:[]}`.
  - pg_cron job `overhead-reminders-daily` @ `0 7 * * *` (UTC). Introspected the `cron` schema — pg_cron 1.6.4 exposes NO per-job timezone argument (only two- and three-arg `cron.schedule` signatures exist). DB-level `cron.timezone` GUC is `'GMT'`; left it alone rather than mutate a global setting that would affect every other scheduled job on this DB. UTC schedule drifts by an hour vs UK local twice a year — winter shift documented in the migration comment.

- **Pass 2 — edge function `send-overhead-reminder`** (deployed with default `verify_jwt=true`, byte-identical verified). **SUPERSEDED later the same evening — see "Auth hardening pass" below. The function is now gated on `X-Cron-Secret`; `verify_jwt=true` alone was not sufficient.**
  - Scan: `.eq('payment_status','unpaid').or('due_date.eq.{today},due_date.eq.{in_7d},due_date.lt.{today}')`.
  - Idempotence: today/in_7d = same-day guard on `last_reminder_sent_at::date >= today`; overdue = 7-day interval guard.
  - Recipients: `default_recipient` + `additional_recipients`, deduped + lowercased. `enabled:false` → early skip.
  - HTML modelled on `send-invoice-email`. Subject: `Payment due — {supplier}` or `Overdue — {supplier}`. CTA: `/admin/finance/expenses` (no per-row deep link this pass).
  - Manual test: 4 fires against one synthetic Workspace row (WS12-043778 — the invoice Fred referenced in his brief, but that didn't yet exist in the DB). All three buckets confirmed sent via Resend (email IDs `79f4e6b6-…`, `a31e283d-…`, `9ae36d16-…`), guard confirmed skip on immediate re-fire. Test row hard-deleted after; zero residue.

- **Pass 3 — sidebar badge + row treatment** (three files).
  - New hook `src/hooks/useDueOverheadsCount.ts` — count of unpaid overheads with `due_date IS NOT NULL AND due_date <= today+7`. 60s poll + realtime channel on `overheads` (already published to `supabase_realtime` from Pass 3 of the drop-zone).
  - `AdminSidebar.tsx` — extended the badge-attach map to include `/admin/finance/expenses` alongside the existing new-clients badge on `/admin/clients`.
  - `OverheadTable.tsx` — per-row `computeUrgency()` via `date-fns/differenceInCalendarDays`. Final visual language (after four Fred sight-checks against the charcoal ground):
    - Overdue: `border-l-2 border-l-gold` + `bg-gold/[0.12]` + `hover:bg-gold/[0.16]` (overrides neutral hover so signal survives mouseover). Status cell replaces "Unpaid" with `OVERDUE` in `text-xs font-medium uppercase tracking-[0.24em] text-gold`. Due-cell text in `text-gold`.
    - Due-soon (unpaid, 0 ≤ days ≤ 7): no border, no wash. Status + due-cell both `text-gold/70`.
    - Paid / normal-unpaid: unchanged.

**One-off data cleanup.** Fred hand-fed SQL to flip TEST + British Gas rows to `paid` + `payment_date=invoice_date` + `due_date=NULL`. Two rows updated; RETURNING confirmed. Now neither surfaces in the badge query.

## Auth hardening pass (late evening — reconciled against live prod)

Ran after the Pass 1–3 block above was written, so the notes above were stale on one point; corrected in place.

**The hole.** `send-overhead-reminder` was deployed with `verify_jwt=true` and no in-handler caller check. That is not a gate: `verify_jwt` accepts any valid JWT, and the anon key is a valid JWT published in the client bundle. Any reader of the bundle could POST `{}` and cause real reminder emails to `accounting@`, and each send stamps `last_reminder_sent_at` — so an attacker could also suppress genuine reminders by burning the idempotence guard.

**The fix.**

- **New shared helper `supabase/functions/_shared/cronAuth.ts`** — `requireCronOrAdmin(req, { secretEnvVar })`. Two accepted callers: a machine presenting `X-Cron-Secret` (constant-time compared), or an admin JWT for a manual run. Generalised from the `payables-sync` pattern; `payables-sync` itself was left untouched. **Fails closed** — if the secret env var is unset it 500s rather than falling open, so a half-configured deploy is never publicly reachable.
- **`send-overhead-reminder` gated** on `CRON_SECRET`, deployed, and verified byte-identical via `functions download` + `diff`.
- **Secret stored in Supabase Vault** as `cron_secret` (created 18:15:26 UTC), *not* hardcoded into the cron command. The job reads it by reference at run time:
  `'X-Cron-Secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret')`
  Confirmed live: `command LIKE '%decrypted_secrets%'` = true, hardcoded-secret regex = false. This keeps the migration file reproducible and carries nothing sensitive into git — a deliberate divergence from the payables job, which still embeds its secret literally.
- **Function env var `CRON_SECRET`** set 18:13:32 UTC. Vault value and function env var must match; **rotate the two together or the job 401s.**

**Verification (all live against prod, zero emails sent — no rows matched the scan window at the time).**

| Caller | Result |
|---|---|
| Anon key only (the actual attack) | `401 {"error":"Unauthorized"}` |
| Anon key + wrong secret | `401 {"error":"Unauthorized"}` |
| Anon key + correct secret | `200 {"ok":true,…,"sent":0,"failed":0}` |
| Stored cron command executed verbatim | `net._http_response` id 20710, `status_code 200` |

The last row is the one that matters: it proves the vault reference resolves inside pg_cron's execution context, so the 07:00 UTC run tomorrow will authenticate. First scheduled fire had not yet occurred at time of writing (`cron.job_run_details` empty for this job).

**Payables cron — broke 24 Jul 18:30, FIXED 25 Jul 12:33. ✓ Closed.** Env var `PAYABLES_CRON_SECRET` was pointed at the Vault value (digests confirmed matching), the stored cron command fired verbatim returned `200 ok=true`, and `payables_sync_log` logged a fresh 40-record run at 12:33:10 — first success since the 18:15 run the day before. Both cron and function now read the one Vault secret. Original diagnosis retained below for the record.

<details><summary>Original outage writeup (24 Jul)</summary>

**Payables cron — rotated today, then found BROKEN. ⚠️ ACTION REQUIRED.** `PAYABLES_CRON_SECRET` was rotated at **16:48:33 UTC** and looked healthy: `payables_sync_log` showed 7 consecutive `ok=true` runs from 16:50:33 to 18:15, 40 records each. That verification was accurate when written and is no longer true.

**From 18:30 UTC every tick returns `401`** (`net._http_response` ids 20713, 20717; `payables_sync_log` has had no row since 18:15). Cause, established by comparing SHA-256 digests rather than guessing: **the cron job's hardcoded `X-Cron-Secret` does not match the `PAYABLES_CRON_SECRET` function env var.** The rotation updated the env var and left the cron command carrying the old literal. The mismatch was masked for ~1.5 hours because warm function instances still held the pre-rotation env; it surfaced on the first cold start, which a `secrets set` on an unrelated variable at 18:13 most likely triggered. It would have surfaced by itself at the next cold start regardless.

Half-repaired: the cron job now reads from Vault by reference (`reads_vault: true`, no literal remains), matching the pattern used by the two other jobs. **The remaining step is to point the function env var at the same value** — one command, and the run at the next quarter-hour should log `ok=true` again:

```
cd /Users/fc1/code/ss-portal
printf 'PAYABLES_CRON_SECRET=%s\n' "$(cat <path-to-secret>)" > /tmp/p.env
npx supabase secrets set --env-file /tmp/p.env --project-ref oodhsoiwnqxcimzmzick
rm /tmp/p.env
```

Verify with: `select started_at, ok from payables_sync_log order by started_at desc limit 2`.

Lesson written into CLAUDE.md hard rules: **a cron secret lives in exactly one place — Vault.** Two copies in two systems is the bug; the drift is silent, and warm instances delay the symptom well past the change that caused it.

</details>

**Still open — four service-role functions with no caller verification at all** (service role, no `getUser`/`getClaims`, no secret): `expire-reservations`, `dispatch-pending-deliveries`, `airtable-sync-contact`, `airtable-sync-project`. `dispatch-pending-deliveries` is on a `*/5` cron carrying only an anon Bearer. Same `cronAuth.ts` helper applies; callers must be identified first (pg_cron vs DB trigger vs frontend) so gating them doesn't break production.

**Process hazard observed.** Two Claude sessions were live on this repo simultaneously — one with `--dangerously-skip-permissions` — and `OverheadTable.tsx` was edited by the other session mid-review (overdue wash `0.16` → `0.12`) while this pass was in flight. Nothing was lost because the working tree was re-read before committing, but the near-miss was a stale redeploy shipping the *ungated* function over the hardened one. **One session at a time on this repo.**

## Workflow change adopted this session

**Migrations now applied by the assistant via `scripts/sql.sh` (keychain token), not pasted into the dashboard.** Exception: anything touching RLS policies, permissions, storage buckets, or Dropbox write paths still gets pasted for Fred review first, applied only after approval. Everything else = apply, verify, report. Pass 4 migration was the first end-to-end use. **CLAUDE.md promotion candidate** — flagged for Fred at next opportunity (not written into CLAUDE.md this session without explicit approval).

## Decisions made

- **Cron time = 07:00 UTC**, not `Europe/London`. pg_cron 1.6.4 has no per-job timezone; DB-level GUC change too invasive. Winter drift comment in the migration.
- **Weekly overdue nudge = distinct branch inside the same daily cron**; no second job. Guard is a 7-day interval on `last_reminder_sent_at`, not a modulo calc — first fire happens whenever a row first meets the overdue criterion.
- ~~**Function auth = default `verify_jwt=true`** (matches `send-invoice-email` model), NOT `--no-verify-jwt` like `dispatch-pending-deliveries`. Cron carries the anon Bearer; random unauthenticated callers get 401.~~ **REVERSED same evening.** The premise was wrong: `verify_jwt=true` accepts *any* valid JWT, and the anon key is a valid JWT that ships in the client bundle. Anyone reading the bundle could fire the function, sending real email and burning the `last_reminder_sent_at` guard. Replaced with an `X-Cron-Secret` gate — see "Auth hardening pass" below.
- **Badge-count predicate = single query** `payment_status='unpaid' AND due_date IS NOT NULL AND due_date <= today+7`. Covers overdue + due-soon in one shot; matches visual treatment scope.
- **Overdue wash iterated four times against the actual dark ground**: 0.08 → 0.16 → 0.12; hover 0.12 → 0.20 → 0.16. Final: `bg-gold/[0.12]` + `hover:bg-gold/[0.16]`. OVERDUE label went to `font-medium` for weight against the wash.
- **Test-row policy for a live edge function with no matching real data**: insert a clearly-labelled synthetic row (mirroring the invoice Fred referenced), exercise every branch, hard-delete after. Flagged the invasive step in the report before performing it.

## Pending / carry-forward from prior sessions (unchanged)

- **Slice A — payables payment-field write-back to Airtable** — URGENT-next candidate now that both prior blockers (payables cron 401 + debug drift) are closed. Diagnose-first: fresh schema audit against Kieran's Airtable base + write function shape proposal; STOP for sign-off before code.
- **Slice B — freelancer payment execution via Revolut Business API** (Roadmap). Open questions unresolved.
- **`fix/lightbox-portals-in-fs`** — 5 commits at `aa0e89c`, awaiting sign-off + ff-merge off main.
- **CP115/SC02/R01 published-version pick** — v04 / v02 (current) / both. One `toggle_round_asset_visible` call.
- **Invoice-generator client + bank picker** — queued 15 July, never started.
- **Pin-delete own-only RLS migration** — drafted, not applied.
- **Legacy `service_role` / `anon` JWT rotation** — two Dashboard checks queued from 16-July-evening; not addressed this session.
- **Three Management-API PATs exposed in 16 July transcripts** — should be rotated (lower urgency now that keychain path is working, still hygienic).

## Open questions / things to watch

- **Actual email arrival at accounting@silvershadowstudio.com** — Resend returned 200 + email IDs for all three test fires (2 × `Payment due — The Workspace Group`, 1 × `Overdue — The Workspace Group`). Corporate-filter soft-bounce precedent on `portal@silvershadowstudio.com` per CLAUDE.md; eyeball needed at first opportunity.
- **First real 07:00 UTC cron fire (25 July 07:00 UTC)**: no natural rows in the DB match right now (all overheads paid or missing due_date after the TEST + British Gas cleanup). Expected `total:0` clean. If not, check `cron.job_run_details` filtered on the jobid of `overhead-reminders-daily`.
- **Overdue-row wash at 0.12** — Fred rolled back from 0.16 as too strong. If 0.12 later reads too subtle after eye-adjusting, one-line bump.
- **`overhead_reminder_config` has no admin UI** — recipients editable only via SQL until a follow-on slice. Fine for the current one-recipient default, but worth surfacing when a second recipient is first added.
- **Cron-auth reconciliation pending on `send-overhead-reminder`.** New shared helper `supabase/functions/_shared/cronAuth.ts` is checked in (generalises the payables-sync X-Cron-Secret + constant-time-compare + admin-JWT fallback pattern into a reusable `requireCronOrAdmin` gate). Migration comment also describes the target Vault-based X-Cron-Secret path. But the currently-applied `cron.schedule` and the deployed `send-overhead-reminder/index.ts` both still use the hardcoded anon-Bearer model. Reconciliation deferred — needs a fresh `openssl rand -hex 32` secret set as `<FUNCTION>_CRON_SECRET` on Function Secrets first, then function switched to use the helper, then migration re-applied so the schedule sends `X-Cron-Secret` instead of `Authorization: Bearer`.

## Production state at session close

- **Live commit on main pre-HANDOFF:** `2bdf081`. This HANDOFF commit will move it forward; Pass 4 code + this session log all in one commit.
- **Migrations applied to prod this session:** `20260724000001_overhead_reminders.sql`.
- **Edge functions deployed this session:** `payables-sync` (byte-identical redeploy — closes the debug drift), `send-overhead-reminder` v1 (new, byte-identical verified).
- **Data writes this session:** synthetic test row insert + hard-delete (single row, isolated verification), then TEST + British Gas paid-flip (Fred's hand-fed SQL). All state-verified via RETURNING.

## Next step to resume from

**First — eyeball accounting@ inbox** for the three test emails from this session (2 × "Payment due — The Workspace Group", 1 × "Overdue — The Workspace Group"). If any soft-bounced, revisit sender strategy for accounting@ specifically — the Resend webhook doesn't yet ingest bounce reasons.

**Then — watch the 25 July 07:00 UTC cron tick.** Expected `total:0` given no unpaid rows have a due_date. Confirm via `cron.job_run_details` filtered on `jobid` of `overhead-reminders-daily`.

**Then — Slice A per Roadmap** (payables payment-field write-back to Airtable) — URGENT-next candidate now that both cron issues are cleaned up. Fresh schema audit against Kieran's Airtable base first; propose write function shape; STOP for sign-off before code.

**Then — standing carry-overs**: `fix/lightbox-portals-in-fs` sign-off + merge, CP115/SC02/R01 version pick, invoice-generator client + bank picker, pin-delete own-only RLS migration, legacy JWT rotation Dashboard checks.

---

# Session — 24 July 2026 (Overhead Drop Zone shipped end-to-end + payables cron root cause found)

One continuous session spanning 20-24 July across date rollovers. Two big deliveries: the Overhead Drop Zone squash-merged to main and went live, and a live diagnosis of the payables cron that pinpointed the exact copy-paste bug (secret has literal "HERE" appended). Fix SQL provided; not yet applied.

## Completed this session — merged to main + live

**Overhead Drop Zone — full feature, squash-merged as `ce0ad8e`, live on Vercel.** Signed off by Fred after end-to-end testing (Deliveroo → Entertainment auto-pick with £0.35 VAT preserved on £21.09 gross; Workspace → Rent with £277.06 at 20% preserved through save; supplier normalization matches "Roofoods Limited" and "Roofoods Limited (Deliveroo)" to the same memory key).

Four passes:
- **Pass 1 — extraction + review gate** (`f2d97c5` on branch): parse-document overhead schema + prompt (TAX INVOICE section wins on multi-total docs). DocumentAutofillDropzone widened. OverheadForm gained additive `defaultValues` seeding. New OverheadUploadFlow (text CTA + dropzone). No storage, no Dropbox.
- **Pass 2 — staging storage + review-gate persistence** (`d73babf`): migration `20260720000001_overhead_invoices_storage.sql` (private bucket + admin RLS + `staging_storage_path` column). Upload BEFORE the review form opens so tab close mid-review doesn't lose the file. Ref-tracked orphan cleanup on cancel via `storage.remove([path])`.
- **Pass 3 — Dropbox filing + preview + realtime** (`0d02c6d`): migrations `20260720000002_overhead_dropbox_filing.sql` (lock columns + `overhead_dropbox_log` + AFTER trigger) and `20260721000001_overhead_realtime.sql` (adds `overheads` to `supabase_realtime`). Two new edge functions: `dropbox-save-overhead-file` (namespace-aware upload, atomic lock with 5-min cooldown, `keepTimestamp=true` on failure to prevent runaway retry loops) and `overhead-file-preview` (Dropbox `get_thumbnail_v2` → JPEG data URI + `get_temporary_link`, falling back to Storage signed URL for staged-not-yet-filed). Frontend: OverheadFileThumbnail component, "Retry Dropbox upload" admin link (calls function with `force: true` bypassing cooldown), muted "Filing…" indicator on OverheadTable, realtime subscription in AdminExpenses via ref-carried fetchAll.
- **Pass 4 — full-gross capture + smart categorization** (`7772358`): migrations `20260721000002_overheads_vat_mixed.sql` (CHECK expand to include `'mixed'`) and `20260721000003_supplier_category_map.sql` (memory table, admin RLS). Prompt updated: gross = FULL headline paid (£21.09), vat = actual VAT from tax invoice (£0.35), net = gross − vat. New `"mixed"` VatTreatment for partial-VAT invoices; form's auto-compute effect skips it so extracted VAT survives. AI category picker in the prompt with active chart of accounts passed via new `extraBody` prop. Paren-stripping added to `normalizeSupplier` so "Roofoods Limited (Deliveroo)" matches. Category precedence: saved supplier→category memory > AI's pick > blank; AI picks validated against active codes (bogus dropped silently).

Path fix mid-session: `DROPBOX_ROOT` was missing the `03_Invoices` level. Corrected + redeployed byte-identical. One misfiled Deliveroo test file at the wrong path; Fred moved by hand + updated the row's `dropbox_path` via SQL.

Migrations applied to prod this session: `20260720000001`, `20260720000002`, `20260721000001`, `20260721000002`, `20260721000003`.

Edge functions deployed byte-identical (all verified via `functions download` + `diff`): `parse-document` (v3, categories + full-gross), `dropbox-save-overhead-file` (path fix redeploy), `overhead-file-preview` (v1).

## Completed this session — non-code

- **macOS keychain token wiring.** `~/.zshrc:3` was a bare stale token that always won over the keychain read in the `cc()` function. Rewrote line 3 to run `security find-generic-password -a "$USER" -s ss-portal-supabase -w` on every shell start with a warning if empty. Fred generated a fresh Management-API PAT and stored via `security add-generic-password -U`. Every subsequent deploy/download this session used it without inline pasting. Rotation runbook: same `security add-generic-password -U -a "$USER" -s ss-portal-supabase -w` command re-prompts non-echoing.

## IN PROGRESS — payables cron re-schedule (Fred to run, SQL provided)

Live diagnosis via `cron.job`, `cron.job_run_details`, `net._http_response` confirmed the 401 stopped happening the moment `9d103cc` shipped; the failure changed shape to "HTTP 200 with debug body, real sync never runs".

**Root cause**: the cron schedule's `X-Cron-Secret` header value literally ends in the string `HERE` — 68 chars total, real 64-char secret + `HERE` placeholder tail. Function's `PAYABLES_CRON_SECRET` env var is the correct 64-char secret (debug branch confirms `cron_secret_present: true, cron_secret_length: 64`; `provided_length: 68`; `length_match: false`). Classic partial-replacement: Fred replaced `<PASTE_SECRET_...` in a placeholder but the `HERE>` suffix stuck.

**Fix delivered (not yet applied)**: drift-proof SQL snippet with ONE paste target (`<PASTE_FRESH_SECRET_HERE>` appears once, dollar-quoted with `$CRON$…$CRON$` so a `$$`-containing secret can't break outer quoting), idempotent `IF EXISTS`-guarded unschedule, plus two post-tick verification queries (fresh `payables_sync_log` row in the last 15 min AND no `"cron_secret_mismatch"` strings in `net._http_response` bodies since the re-schedule).

**Fred's remaining steps**:
1. `openssl rand -hex 32` to generate fresh 64-char hex secret.
2. Dashboard → Edge Functions → payables-sync → Secrets → set `PAYABLES_CRON_SECRET` to that value.
3. Dashboard → SQL editor → paste the snippet (in this session's chat log), replace the single `<PASTE_FRESH_SECRET_HERE>` token by highlighting the whole token including angle brackets and pasting over.
4. Wait for next quarter-hour tick.
5. Run the two verification queries.

**Then** — clean up the payables-sync debug drift: `git restore supabase/functions/payables-sync/index.ts` locally (discards the +20 diagnostic lines), redeploy byte-identical to main HEAD, verify via `functions download` + `diff`. Closes the "prod-deployed but uncommitted" drift flagged in every HANDOFF since 16 July. Kept the debug branch deployed until re-schedule is confirmed working — without it, we'd have been guessing at the mismatch this session.

## Pending / carry-forward from prior sessions (unchanged)

- **Slice A — payables payment-field write-back to Airtable** (see Roadmap above session log). URGENT-next candidate AFTER payables cron closes.
- **Slice B — freelancer payment execution via Revolut Business API** (Roadmap). Open questions unresolved (API plan tier, credential scoping).
- **`fix/lightbox-portals-in-fs`** — 5 commits at `aa0e89c`, awaiting sign-off + ff-merge off main.
- **CP115/SC02/R01 published-version pick** — v04 / v02 (current) / both. One `toggle_round_asset_visible` call.
- **Invoice-generator client + bank picker** — queued 15 July, never started.
- **Pin-delete own-only RLS migration** — drafted, not applied.
- **Legacy `service_role` / `anon` JWT rotation** — two Dashboard checks queued from 16-July-evening; not addressed this session.
- **Three Management-API PATs exposed in 16 July transcripts** — should be rotated. Lower urgency now that keychain path is working, but still hygienic.

## Decisions made

- Overhead file staging happens BEFORE the review form opens (not after Fred confirms) so the file survives tab close mid-review. Cleanup on cancel via ref-tracked orphan path.
- New `"mixed"` VatTreatment for partial-VAT invoices. Auto-compute effect skips this treatment so extracted VAT survives seeding.
- Category precedence: saved supplier→category memory > AI's pick > blank. AI picks validated against active codes (hallucinated codes silently dropped).
- **VAT invariant hard-locked**: category selection at seed time affects only `form.category_code`. `handleCategoryChange` (which touches treatment) fires ONLY from the user's cmdk picker. A Rent auto-pick can never wipe an extracted 20% VAT to Rent's exempt default.
- Payables cron debug branch STAYS deployed until the re-schedule is verified working. Removed only after Fred confirms a real `payables_sync_log` row lands from the cron path.
- Dropbox month-folder spelling ships with full English names (`January`…`December`) since Fred never confirmed exact spelling before deploy. First real filing to a non-July month will reveal mismatches — one `MONTH_NAMES` array edit + redeploy if wrong.

## Open questions / things to watch

- **Month-folder spelling** under `/03_Portal_Admin_Docs/03_Invoices/INV002_Payable/02_Overheads/` — unconfirmed against Kieran's convention beyond `July` (which worked). Watch first August filing.
- **Vercel bot challenge blocks curl-based live-site verification** — automated `curl` returns HTTP 403 with `x-vercel-mitigated: challenge` even with browser UA. Browser traffic passes. Live deploys must be verified in-browser going forward.
- **`feature/overhead-dropzone` branch still on origin** — safe to delete at Fred's discretion; all 4 branch commits are in `main` via squash.

## Production state at session close

- **Live commit on main:** `ce0ad8e` (this HANDOFF commit will move it forward by one; no code change).
- **Live bundle:** `index-dpXkO3ch.js` (verified via build; live-URL verification blocked by Vercel bot challenge).
- **Migrations applied to prod this session:** `20260720000001`, `20260720000002`, `20260721000001`, `20260721000002`, `20260721000003`.
- **Edge functions deployed this session:** `parse-document` (v3, byte-identical), `dropbox-save-overhead-file` (path fix redeploy, byte-identical), `overhead-file-preview` (v1, byte-identical).
- **Working tree pre-HANDOFF:** `payables-sync/index.ts` +20-line debug drift only (unchanged since 16 July evening; retained deliberately per IN PROGRESS above).

## Next step to resume from

**First — Fred applies the payables cron re-schedule SQL** from this session's diagnosis: generate fresh 64-char secret via `openssl rand -hex 32` → set as `PAYABLES_CRON_SECRET` function env var → paste into the provided SQL snippet's single `<PASTE_FRESH_SECRET_HERE>` token → wait for the next quarter-hour tick → run the two verification queries. Success = fresh `payables_sync_log` row in the last 15 min AND no `"cron_secret_mismatch"` strings in `net._http_response` bodies since the re-schedule.

**Then — clean up the payables-sync debug drift**: `git restore supabase/functions/payables-sync/index.ts`, redeploy byte-identical to main HEAD, verify via `functions download` + `diff`. Closes the deploy-but-uncommitted drift flagged in every HANDOFF since 16 July.

**Then — Slice A** (payables payment-field write-back to Airtable) per the Roadmap at the top of HANDOFF. Fresh schema audit against Kieran's Airtable base first; propose the write function shape; STOP for sign-off before code.

**Then — standing carry-overs**: `fix/lightbox-portals-in-fs` sign-off + merge, CP115/SC02/R01 version pick, invoice-generator client + bank picker, pin-delete own-only RLS migration, legacy JWT rotation Dashboard checks.

---

# Session — 16 July 2026 (evening — payables cron auth hardening; still unresolved + legacy service_role rotation planned)

Delta after the 15:44 Payables Read deploy. No further code merged to main; one uncommitted diagnostic patch deployed to prod. Legacy-key rotation planning started; two Dashboard checks queued before migration begins.

## (a) PAYABLES_CRON_SECRET rollout — `9d103cc` on main, deployed live

pg_cron was returning `401 {"error":"Unauthorized"}` at every quarter-hour tick because `token === serviceRoleKey` evaluated false on the isCron branch (verify_jwt confirmed OFF on the function; my handler was rejecting the cron caller). Root cause was either env-var drift or Bearer-strip whitespace — but string-equality on a 200+ char JWT is the wrong long-term auth mechanism regardless.

Replaced with a dedicated shared secret decoupled from the service-role key. Changes:
- `constantTimeEqual(a, b)` helper (XOR-accumulation over UTF-8 bytes; compare time depends only on length, not divergence point).
- New `PAYABLES_CRON_SECRET` function env var. cron passes it as an `X-Cron-Secret` custom header. `isCron = present + present + constant-time equal`. Not set → fall through to admin-JWT branch (existing manual-refresh path unchanged).
- `.trim()` on the extracted admin bearer as belt-and-suspenders.

Blast radius on cron-secret leak: cron-scope only ("run this function"). Rotating service_role no longer breaks cron; rotating cron secret doesn't touch service_role. Deployed byte-identical to local.

Fred generated the secret via `openssl rand -hex 32`, set `PAYABLES_CRON_SECRET` in Function Secrets, and re-scheduled the cron with the header — service-role bearer removed from the cron command. **BUT the cron still returns 401**, meaning the header value or env value has drift (whitespace, encoding, wrong secret pasted somewhere). See (b) — a debug branch was deployed but never fired.

## (b) Debug-branch DRIFT on deployed payables-sync — NOT in git

After `9d103cc`, a temporary diagnostic branch was added to `supabase/functions/payables-sync/index.ts` and deployed:

```ts
if (!isCron && providedCronSecret !== "") {
  return json({
    debug: "cron_secret_mismatch",
    cron_secret_present: cronSecret.length > 0,
    cron_secret_length: cronSecret.length,
    provided_present: providedCronSecret.length > 0,
    provided_length: providedCronSecret.length,
    length_match: cronSecret.length === providedCronSecret.length,
    header_names_received: Array.from(req.headers.keys()).sort(),
  }, 200);
}
```

**Live drift**: main HEAD = `9d103cc` (no debug); prod-deployed function = one revision further with the debug branch. No secret bytes returned — only presence booleans + lengths + header names — but it's diagnostic scaffolding shipped to prod that isn't in git.

**Fred never fired the diagnostic curl before session close** (moved on to legacy-key rotation planning). Next session:
1. **Option A**: fire the curl with the current `PAYABLES_CRON_SECRET` and read the JSON — presence/lengths reveal env-drift vs header-drop vs byte-level content mismatch → remove debug branch, redeploy clean.
2. **Option B**: remove debug branch blindly, redeploy, and retry the cron from scratch (may reproduce the mismatch anyway; slower).

Prefer A — it settles the mystery in one curl. Repro command in the prior turn.

## (c) Legacy service_role rotation — full audit done, two Dashboard checks queued

Legacy `service_role` JWT leaked into transcript (via the cron command in an earlier turn). Fred wants staged migration to the new `sb_secret_...` / `sb_publishable_...` key system, then legacy disabled.

**Audit done:**
- **Client bundle**: `src/integrations/supabase/client.ts:5` — variable named `SUPABASE_PUBLISHABLE_KEY` but the *value* is the legacy anon JWT. Must be replaced with the new `sb_publishable_...` BEFORE legacy anon is disabled, otherwise every browser session dies.
- **65 edge functions read `SUPABASE_SERVICE_ROLE_KEY`** (privileged RLS-bypass); **41 read `SUPABASE_ANON_KEY`** (for the admin JWT gate). Full function list captured in the earlier turn.
- **Vercel env**: confirmed no `VITE_SUPABASE_*` references; client.ts hardcode is authoritative.
- **Platform env vars currently populated**: legacy singular (`SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) + new plural (`SUPABASE_PUBLISHABLE_KEYS`, `SUPABASE_SECRET_KEYS`). Nothing in code reads the plural forms yet.

**Two Dashboard checks Fred owes before migration starts** — they pick the short vs long path:
1. **In Dashboard → Edge Functions env vars, is `SUPABASE_SECRET_KEY` (singular) already populated with the new `sb_secret_...` value, or empty?** If populated, migration collapses to a client.ts one-line change + Dashboard disable.
2. **Are `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_ANON_KEY` marked "system-managed" / read-only, or freely editable?** If editable, migration can skip a 65-function code change entirely (overwrite the legacy env values with the new key strings, keep the names).

Full migration plan (Phase 0–7, dual-read fallback in code first, verify, disable legacy in order service_role → anon) documented in the earlier turn — pick the path once the two checks come back.

**Three Management-API personal access tokens exposed in transcripts today** — rotate at session close via Dashboard → Account → Access tokens:
- `sbp_9ca0…521ec` (deploys during Payables Read Pass 2)
- `sbp_ef9d…5b7300` (Fred re-armed after the first leak)
- `sbp_d560…8a2c9` (accidentally pasted in Fred's next-session summary)

Also: legacy `service_role` JWT itself needs rotating too — it's the whole point of the migration.

## Production state at session close (updated)

- **Live commit on main:** `fda6213` from the earlier 15:44 close, PLUS `9d103cc` (payables cron secret) shipped after. Working tree clean; main = origin/main.
- **Live prod deployment of `payables-sync`**: one revision *past* `9d103cc` — includes the uncommitted debug branch (see (b)).
- **Manual refresh from `/admin/finance/pnl`** works normally (admin JWT path unchanged).
- **pg_cron at every quarter-hour**: still returning 401 until (b) is settled and the secret matches.
- **Migrations applied to prod**: unchanged (`20260716000001_finance_phase_1.sql`, `20260716000002_payables_read_phase.sql`).

## URGENT next session (revised)

1. **Answer the two Dashboard checks** (see (c) above) — 30 seconds; picks migration path.
2. **Resolve the debug drift on `payables-sync`** — fire the diagnostic curl, read the JSON, remove the debug branch, redeploy clean (see (b)).
3. Then choose: proceed with the key migration OR keep the cron-secret debugging until pg_cron writes a `payables_sync_log` row on schedule, whichever unblocks the other.

Slice A (payables write-back) still the URGENT-next candidate *after* the key rotation lands — the write-back function will use whichever key is current at that point, so getting the key migration done first avoids re-doing work.

---

# Session — 16 July 2026 (Finance Module Phase 1 + Payables Read — two full slices shipped)

Big session. Two full slices merged to main via squash and deployed to prod: Phase 1 Finance Module (overheads + expenses page + P&L VAT indicator) then Payables Read (Kieran's Airtable → portal mirror + P&L Payables tile + generic AdminAlertBanner + sortable finance tables). Two migrations applied. One edge function deployed. Live deploys verified end-to-end. Roadmap section added to HANDOFF for the two backlog slices that follow.

## Completed this session — merged to main + live

- **Phase 1 Finance Module → `48d65f2` squash-merge, live bundle `index-DdvRfy9-.js` at 11:40.** Three passes:
  - Pass 1 schema (`20260716000001_finance_phase_1.sql`): `expense_categories` (32-row Xero-aligned seed, active-bool soft-hide) + `overheads` (cash-basis ledger with `reverse_charge_vat` — notional self-accounted VAT stored per row so Lindsay reads the figure straight off the dashboard). Partial UNIQUE `(supplier_name, invoice_number) WHERE invoice_number IS NOT NULL` dedup guard. Seed runs BEFORE RLS enablement so it isn't gated by the admin-only INSERT policy at apply time. Applied to prod via Dashboard SQL editor.
  - Pass 2 `/admin/finance/expenses`: summary band + filterable OverheadTable + OverheadForm (create + edit, category autofills VAT treatment with soft deviation warning, reverse-charge toggle zeroes `vat_amount` and captures `net × 20%` as self-accounted VAT, payment-date flip drives `payment_status`). Refinements folded in: category picker replaced with a Popover + cmdk Command searchable combobox (types code OR name); date fields replaced with Popover + shadcn Calendar that closes on select.
  - Pass 3 `/admin/finance/pnl`: three-panel summary (Money out / Money in / VAT est.) + VAT indicator (current + just-closed quarters, cash basis, UK Stagger 1; reverse-charge items surfaced separately with self-accounted total; HMRC deadline as static text — Xero owns real filing later) + Money OUT table (reuses OverheadTable) + Money IN table (read-only from `invoices`).
  - Fixes shipped during preview: `SelectContent` given `z-[200]` inside Dialog (default `z-50` sat below Dialog overlay at `z-[90]` — dropdowns invisible AND Radix outside-click swallowed Cancel/Save clicks); VatIndicator was passing `QuarterVat` to `formatHmrcDeadline` instead of `Quarter` → crashed on empty state — **`tsc --noEmit` now paired with `npm run build` before every push** (Vite/SWC doesn't type-check on build).

- **Payables Read → `da83835` squash-merge, live bundle `index-BQTJNfQn.js` at 15:44.** Three passes:
  - Pass 1 schema (`20260716000002_payables_read_phase.sql`): `payables_snapshot` (mirror keyed on Airtable record ID; freelancer tables populate `amount_paid` + `balance_remaining`, PS tables NULL; three-state `paid_status` incl. `partial`; `vat_registered` defaults FALSE and NEVER sums into `computeQuarterVat`; `period_date` carries PS Contract Date Created), `payables_sync_log` (append-only observability), `admin_alerts` (generic surface, partial UNIQUE on `(kind, source, detail->>'field_id') WHERE resolved_at IS NULL` prevents drift re-raise per cycle). Config seed of `app_settings.airtable_payables_field_config` — field-ID-keyed manifest for all five payables tables, captured live from Airtable Metadata API 2026-07-16. Applied to prod via SQL editor.
  - Pass 2 `supabase/functions/payables-sync/index.ts`: two accepted callers — pg_cron via service-role bearer match / admin JWT for manual. Schema-guard runs BEFORE sync (metadata API + field-ID existence check; missing IDs land as `admin_alerts`, sync proceeds). Per-source: paginate with `pageSize=100`, hard cap 50 pages, `returnFieldsByFieldId=true` + `fields[]=fldXXX` so name drift is invisible. Normalize (Paid? emoji-select → paid/partial/unpaid; toNumber strips currency symbols defensively; extractPeriod falls back `period_date` → `period_formula` → `date_created` for PS Contract). Upsert on `airtable_record_id`; set-diff delete-on-sync per source (avoids URL-length limits on long NOT-IN clauses). Sync-log observability. Deployed with `--no-verify-jwt` (function does its own auth). First manual sync landed **35 records** across all five sources.
  - Pass 3 UI: fourth **Payables** tile on FinanceSummary between Money out and Money in (`Not part of your VAT return` subtitle + partial-count when >0). New Payables section (payee search + source + status + quarter filters + **"Refresh from Airtable"** text CTA + last-synced timestamp). `PayablesTable` enforces `outstandingFor()` — `COALESCE(balance_remaining, CASE WHEN paid_status='paid' THEN 0 ELSE invoice_total END)` — never `invoice_total` for a partially-paid freelancer. `PayableDetail` deep-links to Kieran's Airtable. `≈ created` marker on `partner_studios_contract` period. Generic **AdminAlertBanner** introduced (fixed top, RLS-gated so non-admin sessions get zero rows and banner never renders, 40 px offset stacked under GhostModeBanner, Details dialog + Acknowledge all).
  - **Sortable column headers across all four finance tables** (Payables / Money out / Money in / Expenses) — `src/hooks/useTableSort.ts` + `src/components/ui/SortableTh.tsx`. Click asc → click again desc. Nulls sink to end regardless of direction. Text/number/date accessors. Filters compose naturally. Defaults preserve prior natural ordering.
  - Diagnostic fix during preview: `amount_paid` NULL on every synced row — added a `debug` block to the sync response, confirmed with Fred that Kieran hasn't backfilled Amount Paid on most records (data reality, not code bug). `toNumber` hardened defensively (strips £/$/€/commas/whitespace, handles `{specialValue}`); no further action needed until Kieran populates.

## In progress / needs verification

- **pg_cron for payables-sync NOT enabled yet.** Snippet delivered as an SQL-editor paste (never in git); Fred to schedule when ready. Manual refresh from `/admin/finance/pnl` works; automatic 15-min cadence starts when Fred pastes the schedule with the real service-role key.

## Pending

- **Slice A** in Roadmap (see above the session log) — payment-field write-back to Airtable. **URGENT next session.**
- **Slice B** in Roadmap — freelancer payment execution via Revolut Business API. Final slice, highest stakes.
- Standing carry-overs from before this session (unchanged): `fix/lightbox-portals-in-fs` awaiting sign-off + merge (5 commits ready at `aa0e89c`), CP115/SC02/R01 version pick, pin-delete own-only RLS migration (drafted), `render-viewer-perf` inline-image regression, viewer-branch merge decisions.

## Decisions made

- **Payables strictly isolated from `computeQuarterVat`** — no cross-import. Signature stays `(invoices, overheads, quarter)`. Any attempt to sum payables into cash-basis input VAT would require a code change and light up in review. Payables live in a separate DB table with their own admin RLS.
- **Field-ID-keyed manifest** (`returnFieldsByFieldId=true` + `fields[]=fldXXX`) — Kieran renames columns freely; only true field deletions surface via schema-guard.
- **`admin_alerts` + `AdminAlertBanner` introduced as GENERIC surface**, not payables-specific. Extensible to Dropbox / Stripe drift later without another banner component. RLS naturally gates non-admin sessions to zero rows.
- **pg_cron snippet held OUT of git** — service-role key never touches the repo, Fred pastes in Dashboard SQL editor when ready. Snippet includes `cron.unschedule` guard for safe re-run.
- **Sortable-column defaults preserve prior natural ordering** (invoice_date desc for overheads, paid_at desc for invoices, period_date desc for payables) so first-load view looks unchanged; users opt into other sorts by click.
- **Diagnostic-first discipline paid off**: `amount_paid` empty across every row on the first manual sync — added a `debug` block to the sync response instead of guessing at a code fix. Two-turn resolution: Fred confirmed data reality, no unnecessary code churn.
- **`hideClose` prop on `ui/dialog.tsx`** — opt-in, default false so every existing Dialog is unaffected. Same non-breaking-extension pattern as popover.tsx / alert-dialog.tsx `container` prop.
- **`tsc --noEmit` paired with `npm run build`** on every finance-adjacent push going forward. Vite doesn't type-check on build; Phase 1 Pass 3 confirmed this class of miss can crash the page on load.

## Open questions / things to watch

- **Amount Paid populated on zero rows currently.** Kieran hasn't backfilled the newly-added column. When he starts, the hardened `toNumber` picks it up automatically. Not a code issue.
- **`sbp_9ca0…521ec` Management-API token exposed in this session's transcript** (pasted once via `!` for the Pass-2 deploy). **Fred should rotate.** Both `~/.zshrc:3` and the `ss-portal-supabase` keychain entry are still stale from earlier; persist a fresh one either way.
- **Photographer + freelancer tables gained Amount Paid / Remaining Balance / three-state Paid? between the earlier 06-17 schema snapshot and today's 07-16 fetch** — Kieran extended the pattern to Photographer to match Modeller and Scene Manager. Fresh schema audit in `/tmp/at-fresh.json` at session close.
- **Two stashes preserved as `keep/` branches at origin** (`keep/pass14-esc-backdrop`, `keep/v3-pdf-surface-refinements`) — still on origin, safe to delete at Fred's discretion.
- **`feature/finance-phase-1` and `feature/payables-read` branches** — both squash-merged to main, still on origin, safe to delete after this HANDOFF commit lands.
- **Slice B open question** (Roadmap): Revolut Business plan API access + scoped payment credentials. **Resolve BEFORE designing Slice B.**

## URGENT next session

- **Slice A — payment-field write-back to Airtable** (per Roadmap above the session log). Diagnose-first: audit the fresh Airtable schema for a Payment Date column on the three freelancer tables (may or may not exist yet); propose the write function shape; STOP for sign-off before code. Separate `AIRTABLE_WRITE_PAT` from the existing read token, PATCH-not-PUT throughout, reuses the existing schema-guard + admin_alerts.

## Production state at session close

- **Live commit on main:** `da83835` (this HANDOFF commit will move it forward by one; no code change).
- **Live bundle:** `index-BQTJNfQn.js` (verified 15:44:20).
- **Migrations applied to prod:** `20260716000001_finance_phase_1.sql`, `20260716000002_payables_read_phase.sql`.
- **Edge functions deployed:** `payables-sync` (verified byte-identical to main via `functions download` + diff).
- **DB writes this session:** two migrations + config seed populated + one manual payables sync (35 rows in `payables_snapshot`, one row in `payables_sync_log`).

## Next step to resume from

- **First — Slice A per Roadmap** (payment-field write-back to Airtable). Fresh schema audit against Kieran's base first; propose the function shape; STOP for sign-off.
- **Then — Slice B open question**: confirm Revolut Business plan API access + scoped credentials capability. Resolves before Slice B design.
- **Then — standing carry-overs**: `fix/lightbox-portals-in-fs` merge, CP115/SC02/R01 version pick, older-still-open items.

---

# Session — 15 July 2026 (read-only client_code uniqueness diagnostic; invoice-generator client + bank picker feature request queued, not started)

Short read-only session. Answered a definitive "can two clients share a client code" question from the applied schema; received a new admin-invoices-generator feature request (real-client dropdown + bank-account picker) and stopped before touching code. No writes, no code changes, no migrations, no edge deploys, no branch created.

## Completed — read-only

- **`accounts.client_code` uniqueness confirmed from schema.** Table `public.accounts`, column `client_code TEXT` (nullable, no `NOT NULL`, no default). Uniqueness enforced by partial unique index in migration `20260513000001_client_codes.sql:5-7`:
  ```sql
  CREATE UNIQUE INDEX IF NOT EXISTS accounts_client_code_unique_idx
    ON public.accounts(client_code)
    WHERE client_code IS NOT NULL;
  ```
  **Definitive answer:** two accounts CANNOT share the same non-null `client_code` — the partial index rejects it at insert/update time. Multiple accounts CAN share `NULL` (partial index deliberately excludes nulls; quotation numbering only fires when a code is present).
- **Live duplicate check + null-count NOT run** — Management-API token blocker unresolved. `~/.zshrc:3` = `sbp_…fc13d` (401), keychain `ss-portal-supabase` = `sbp_…99bd` (401); the working `sbp_1812…0319f` from 3 July was never persisted and isn't recoverable. Structural guarantee (partial unique index) means `GROUP BY client_code HAVING count > 1 AND client_code IS NOT NULL` is provably empty as long as the index is intact. Actual `NULL` count needs a fresh token to answer.

## New feature request received (NOT started this session)

- **Admin invoice generator — wire real-client dropdown + bank-account picker.** At `/admin/invoices` → Generator tab, the "Select a client…" dropdown currently doesn't populate the form. Fred wants it to (a) list real accounts in memory (from `accounts` table) and (b) autofill Client Name / Address / Contact / Project / Invoice Number on selection. Same pattern for the bank block on the right: the current single hardcoded option (Revolut / 04-00-75 / 75 91 35 42 / REVO GB21 / GB91 REVO 0099 6974 0692 71) should become a picker; other bank accounts to be added.
- **Not investigated yet:** which file holds the generator page (candidates: `public/generator/index.html` per CLAUDE.md standalone generator section, or `src/pages/admin/AdminInvoices.tsx`'s Generator tab per CLAUDE.md admin structure) — needs a quick look at start of next session to disambiguate. Where bank accounts should be sourced from is an open question (new `app_settings` key vs a new small table vs hardcoded array); no schema decision made.
- **Session stopped at /stop before code touched.** No branch, no commit, no changes to any generator file this session.

## DB writes / prod changes this session

- **None.** Read-only diagnostic queries only (all failed 401 at the API layer; schema answer came from the migration file, not the live DB).

## Decisions made

- **Reported client-code uniqueness as `NO — cannot collide` on structural grounds** rather than blocking on token to run the live GROUP BY. Migration is timestamped `20260513000001`, well before the latest applied per prior HANDOFFs (`20260626000002`), so it is definitely live; the schema answer is authoritative.
- **Did not start the invoice-generator work** despite the request arriving before the `/stop` — /stop takes precedence, and starting a real client-dropdown + bank-picker without first identifying whether the target is `public/generator/*.html` (static, standalone, no Supabase client) or `src/pages/admin/AdminInvoices.tsx` (React, has session) would have been guesswork. The two paths have very different data-fetch stories.

## In progress / needs verification — carried forward unchanged from 3 July

- **`fix/lightbox-portals-in-fs` — Fred sign-off + merge decision.** Tip `aa0e89c`, 5 commits on `origin/fix/lightbox-portals-in-fs`, all preview-verified at the point each landed. Cut off `b608e69` (which is on main). Restores auto-fullscreen + routes Radix portals into the FS subtree via forked `ui/alert-dialog.tsx` + `ui/popover.tsx` (opt-in `container` prop, non-breaking for every other call site). Toolbar `top-24`, cursor scoped to `<img>`, click-outside closes chat + empty-pin discard, Space-to-pan with blur/visibilitychange safety nets, PinChat autofocus. `npm run build` green at every commit. Full manual test plan in `aa0e89c`'s commit body. On `merge it`: ff-mergeable off main → `git checkout main && git merge --ff-only origin/fix/lightbox-portals-in-fs && git push origin main`. Frontend-only, no DB delta.
- **CP115/SC02/R01 published-version choice DEFERRED — needs Fred's pick.** Live state is **v02 only** (likely leftover from a preview publish-v02 test; was v04 at a prior close). Fred: say v04 / v02 (current) / both, one `toggle_round_asset_visible` call.

## Open questions / things to watch

- **Working Supabase Management-API token still in-session-only from 3 July** (`sbp_1812…0319f` — verified 200 that day but never written to disk). `~/.zshrc:3` + `ss-portal-supabase` keychain both still 401. Persist next session or the read-only diagnostics blocker keeps biting (it bit again this session on the duplicate check).
- **`fix/lightbox-fullscreen-controls` branch (with broken `711db37` on top) still on origin.** Safe to delete at Fred's discretion; good commit `b608e69` is on main.
- **Genuinely-open older carry-overs, unchanged this session:** pin-delete own-only RLS migration (drafted, not applied). `render-viewer-perf` inline-image regression. Viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`). Round-status derivation product decision.

## Production state at session close

- **Live commit on main:** `85e2bb6` (this session's HANDOFF commit will move it forward by one; no code change). **Live bundle:** `index-CVr9l1bG.js` (unchanged since 3 July). Edge functions unchanged. DB unchanged.
- Working tree clean pre-HANDOFF; `deno.lock` + `design-refs/` still untracked (pre-existing, unchanged).

## Next step to resume from

- **First — invoice-generator client + bank picker (top of queue: new stated Fred priority).** Start by identifying the target file: check `src/pages/admin/AdminInvoices.tsx` Generator-tab render vs `public/generator/index.html` — the URL is `/admin/invoices` so the React path is far more likely (static generator would live at `/generator/*`). Then: (a) client dropdown → query `accounts` (`company_name`, `address_line_1`, `city`, `postcode`, `country`, `contact_first_name` + `contact_last_name`, `client_code`) and autofill the six client-block fields on selection; keep manual edit as fallback; (b) bank picker — decide sourcing (recommend a small `app_settings` key `bank_accounts` = jsonb array of `{name, sort_code, account_number, swift, iban}`, seeded with the current Revolut record so nothing regresses on first load; new bank accounts editable via a small admin surface later). Do NOT touch the two paid-invoice pipelines (`create-invoice-checkout`, `stripe-webhook`) — this is generator-only.
- **Then — Fred's sign-off + merge of `fix/lightbox-portals-in-fs`** (tip `aa0e89c`). Ready to merge whenever Fred green-lights; full test plan in the branch's last commit body.
- **Then — Fred's CP115/SC02/R01 version pick** (v04 / v02 (current) / both). One `toggle_round_asset_visible` call.
- **Then — clean-up:** delete `fix/lightbox-fullscreen-controls` from origin; persist the working `sbp_1812…0319f` token into `~/.zshrc:3` + `ss-portal-supabase` keychain (both still 401).
- **Then — genuinely-open carry-overs:** pin-delete own-only RLS migration → `render-viewer-perf` inline-image regression → viewer-branch merge decisions → round-status derivation product decision.

---

# Session — 3 July 2026 (lightbox click-intercept saga: intermittent-click diagnosis → auto-FS-off shipped → portal-in-FS rework on new branch, 5 commits ready for sign-off + merge)

Frontend-only session, one file cluster (lightbox/AssetViewer + PinChat + two forked shadcn wrappers). Diagnosed the long-standing "top-right lightbox controls sometimes don't click" intermittent report, shipped a narrow first fix (**merged to main**), then reworked the whole approach on a new branch after Fred asked to preserve auto-fullscreen. New branch is preview-verified end-to-end but **NOT merged** — Fred's explicit "STOP for sign-off" gate at each turn was honoured. No DB writes, no edge deploys, no migrations.

## Completed — merged to main + live

- **`fix/lightbox-fullscreen-controls` (`b608e69`) → ff-merged to main, live.** Live bundle flipped `index-C4dVbx5-.js` → **`index-CVr9l1bG.js`** (still current at session close). Single file (`AssetViewer.tsx`), +72/−29. Removed the auto-`requestFullscreen()` on lightbox open, added a `Maximize2`/`Minimize2` opt-in toggle button in the toolbar; added `pointer-events: none` on the pin author `TooltipContent` so a tooltip overlapping the toolbar can't swallow clicks. Diagnosis had identified the FS **chrome-reveal band** at the screen top as the intermittent interceptor; removing auto-FS removed the trigger.

## Completed — on `fix/lightbox-portals-in-fs`, PUSHED, NOT merged (awaiting Fred's sign-off)

**Branch context:** after `b608e69` shipped, Fred asked to restore auto-fullscreen (the CGI-review UX) and solve the click-intercept positionally instead. First rework attempt (`711db37` on branch `fix/lightbox-fullscreen-controls`) added `top-16` reposition + auto-FS restore + `disableHoverableContent` — but **regressed** (toolbar + pin-DELETE dead in FS, chat typing + pin placement worked). Re-diagnosis identified **Radix portals rendering to `document.body`, OUTSIDE the browser-FS subtree** as the true cause: Popover/AlertDialog content became invisible + unclickable in FS. New branch `fix/lightbox-portals-in-fs` was cut **off `b608e69`** (NOT off the broken 711db37) and now carries five commits, each preview-verified by Fred at the point it landed:

- **`d047b37` — portals routed into FS subtree + auto-FS restored + toolbar top-24.** Forked `src/components/ui/alert-dialog.tsx` and `src/components/ui/popover.tsx` to accept an optional `container` prop forwarded to Radix's `Portal` (default unchanged for every other call site in the app — non-breaking). AssetViewer sets up a state-backed mirror of `containerRef` via a ref callback + `useState` (so portals resolve to the actual node after first render, not `null`). Passed `container={containerEl}` to: eye/visibility Popover, both `AlertDialog`s in AssetViewer (erase + pin delete), and forwarded down to `PinChat`'s delete-confirm dialog AND `NextRoundCTA`'s request-round dialog. Auto-FS restored with `autoCloseOnFsExitRef` decoupling — Esc/OS-exit of auto-entered FS closes lightbox (original UX), but once the toggle button is used, it clears the flag so toggle-out doesn't equal Close X. Toolbar bumped `top-5` → `top-24` (96 px) to clear the ~70–110 px macOS/Chrome FS chrome-reveal band; zoom indicator moved symmetrically. `disableHoverableContent` added on the pin-author TooltipProvider so Radix doesn't dismiss the tooltip when the `pointer-events: none` content can't fire the hover-grace enter event.
- **`f9d0719` — cursor scoped to img element.** After d047b37 the container's `cursor: none` (in `isOverImage && annotateMode`) cascaded to every descendant. Once a pin chat opened, the BlendedCrosshair (gated on `!openPinId`) stopped rendering but the container's `cursor: none` did not — invisible cursor everywhere. Moved cursor logic off the container onto the `<img>` element only; container keeps global states (`grabbing` / `grab` / `default`). Chat/toolbar/dialogs now inherit browser default, textarea shows caret.
- **`8ef5a23` — default cursor over image while chat open.** Cosmetic follow-up: added `openPinId → "default"` branch after `scale > MIN_SCALE → "grab"` so a zoomed pan still shows grab, and the zoom-in lens is suppressed only when clicking-the-image is no-op (chat owns interaction).
- **`c90ac40` — click-outside closes chat + empty-pin discard + space-to-pan.** New `closeChatDeleteIfEmpty(pinId)` helper: closes chat, queries `asset_pin_messages` count, calls existing `deletePinById` if zero — gated on user ownership (isAdmin ‖ userId === pin.created_by && !resolved_at) so RLS won't error-toast someone else's empty pin. Uses the user-auth `supabase` client, not service role (confirmed). Wired to `handleImageClick` (top bail + `e.stopPropagation()`), `onBackdropClick` (any bubbled click reaching container while chat open is click-outside), Esc key, AND a `useEffect([drawMode, openPinId])` that closes the chat when entering draw mode (covers both toolbar Draw button and the `d` shortcut without touching either). Space-to-pan: `spaceHeldRef` + `spaceHeld` state, set in the keydown handler **after** the existing textarea/input bail (so typing space in the chat still types a space). Container `onPointerDown` allows pan when space is held at any zoom AND overrides the drawMode bail; img `onPointerDown` bails on space so it doesn't `stopPropagation` the container's pan path. Cursor shows grab on both container + img while space held; BlendedCrosshair suppressed to avoid a double cursor.
- **`aa0e89c` — space-release safety nets + PinChat autofocus.** Diagnosed post-c90ac40 stuck-in-pan-after-space-release: state clearing was correct in code; the actual failure was that `window.keyup` for Space was **missed** whenever focus moved outside the document mid-pan (pointer-capture, alt-tab, Radix portal mount briefly stealing focus). Added `window` `blur` + `document` `visibilitychange` listeners that clear `spaceHeld`/`spaceHeldRef` — a missed keyup can't survive the round-trip back to the window. Second fix: PinChat now autofocuses its textarea on mount (`useEffect([])` + `textareaRef`), so the user can type immediately when a chat opens; the keydown handler's textarea bail already short-circuits before the space-pan branch, so this doesn't compromise space-to-pan.

**Branch state at close:** 5 commits on `origin/fix/lightbox-portals-in-fs` (tip `aa0e89c`), all preview-verified by Fred at the point each landed. 4 files touched in aggregate: `AssetViewer.tsx`, `PinChat.tsx`, `ui/alert-dialog.tsx`, `ui/popover.tsx`. `npm run build` green at every commit. Working tree clean on main after switching back for HANDOFF.

**Also on origin (abandoned):** `fix/lightbox-fullscreen-controls` — carries `b608e69` (merged) + `711db37` (the failed top-16 attempt that regressed). Safe to delete at Fred's discretion; `b608e69` lives on main independently.

## DB writes / prod changes this session

- **None.** No DB writes, no migrations, no edge functions redeployed. Only frontend + one merge to main.

## Decisions made

- **Merged the narrow first fix (`b608e69`) before the rework.** The opt-in-FS + tooltip-pointer-events change was orthogonal to the auto-FS-vs-portal-container question and independently correct; shipping it means the ORIGINAL intermittent-click bug is already off prod, regardless of when Fred signs off on the rework branch.
- **New branch off `b608e69`, NOT off `711db37`.** After 711db37 regressed, cutting a fresh branch off the last-known-good base and hand-picking only auto-FS + `disableHoverableContent` was cleaner than reverting a broken tip. `fix/lightbox-fullscreen-controls` is now abandoned.
- **Forked shadcn wrappers with an OPT-IN `container` prop, not rebuilt Portal at call sites.** Adds a backdoor to the UI components that defaults to Radix's `body` behaviour when unset — non-breaking for every other Popover/AlertDialog in the app. Only the lightbox call sites pass `container={containerEl}`.
- **Toolbar `top-24` (96 px), not `top-16` (which regressed in 711db37).** Diagnosis put the macOS/Chrome FS chrome-reveal band at 70–110 px; 96 px clears typical setups. Flagged in the commit message that a deeper chrome setup (persistent bookmark bar, other browser) may still touch top-24 — bump to `top-28`/`top-32` if Fred reports interception after merge.
- **Empty-pin discard gated on ownership, uses `deletePinById` (user-auth client, RLS-enforced).** Not service role. Won't error-toast for someone else's empty pin.
- **Marker delete X badge on top-of-letterboxed-image edge case flagged, NOT fixed.** Geometry-coupled to the bulb; only bites for pins near the top of letterboxed images. Flagged for follow-up if Fred sees it in practice.

## In progress / needs verification — OUTSTANDING

- **`fix/lightbox-portals-in-fs` — Fred sign-off + merge decision.** The full manual test plan from `aa0e89c`'s summary is the resume prompt: place-pin autofocus, empty-pin discard on outside-click / Esc / draw-mode, Space-to-pan in draw mode + release recovers, chat typing still inserts spaces. On Fred's `merge it`: this is a linear chain off main, so `git checkout main && git merge --ff-only origin/fix/lightbox-portals-in-fs && git push origin main`. No DB delta on merge (all frontend).
- **CP115/SC02/R01 published-version choice DEFERRED — needs Fred's pick.** Carried forward unchanged from the 26 June session: live state is **v02 only** (likely leftover from a preview publish-v02 test; it was v04 at a prior close). Fred: say v04 / v02 (current) / both, and it's one `toggle_round_asset_visible` call. NOT touched this session.

## Open questions / things to watch

- **Working Supabase Management-API token (`sbp_1812…0319f`) still in-session-only.** `~/.zshrc:3` + the `ss-portal-supabase` keychain entry still carry stale 401 tokens. Not persisted this session (no DB diagnostics were needed). Persist next session or the read-only diagnostics blocker returns.
- **`fix/lightbox-fullscreen-controls` branch (with the broken `711db37` on top) still on origin.** Safe to delete at Fred's discretion; the good commit `b608e69` is on main.
- **Genuinely-open older carry-overs, unchanged this session:** pin-delete own-only RLS migration (drafted, not applied) — note this became partly relevant to the empty-pin-discard flow but the discard uses ownership-gated user-auth delete, so the RLS tightening is still a separate work item. `render-viewer-perf` inline-image regression. Viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`). Round-status derivation product decision.

## Production state at session close

- **Live commit on main:** `b608e69`. **Live bundle:** `index-CVr9l1bG.js` (verified 200). Edge functions unchanged. DB unchanged.
- Working tree clean; main level with origin at close (this HANDOFF commit excepted).

## Next step to resume from

- **First — Fred's sign-off + merge of `fix/lightbox-portals-in-fs`** (tip `aa0e89c`). This is the top of the queue: 5 commits ready, all preview-verified, ff-mergeable off main. Full test plan is documented in the branch's last commit body. On Fred's `merge it`: `git checkout main && git merge --ff-only origin/fix/lightbox-portals-in-fs && git push origin main`. New live bundle expected; capture the hash post-Vercel-deploy.
- **Then — Fred's CP115/SC02/R01 version pick** (v04 / v02 (current) / both). One `toggle_round_asset_visible` call once he picks. Same deferred item since 26 June.
- **Then — clean-up decisions:** delete `fix/lightbox-fullscreen-controls` from origin (broken tip `711db37`, good commit `b608e69` already on main).
- **Then — persist the working `sbp_1812…0319f` Supabase Management-API token** into `~/.zshrc:3` + the `ss-portal-supabase` keychain entry, replacing the stale 401 tokens.
- **Then — genuinely-open carry-overs:** pin-delete own-only RLS migration → `render-viewer-perf` inline-image regression → viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`) → round-status derivation product decision.

---

# Session — 26 June 2026 (evening — webhook namespace+dedup fixes shipped; folder_mappings sweep; admin version-selector + multi-select publish; scene_token regex + toggle RPC applied to prod; editable delivery time)

Large frontend + edge + DB session, all on the working Management-API token Fred pasted in-conversation (`sbp_1812…0319f` — verified 200, used inline with `scripts/sql.sh`). Closes the asymmetric-ingest gap (webhook now safe + all scenes mapped), ships the admin version-selector through to a multi-select "show to client" model, and makes the admin delivery editor time-aware. Five merges to main, two prod migrations applied (Fred-authorised), one data collapse + a publish/restore verification cycle. Live bundle now `index-C4dVbx5-.js`.

## Completed (all merged to main + live unless noted)

- **`dropbox-webhook` silent-namespace fallback fixed → merged `1b76ce1`, deployed live.** Adopted `dropbox-api`'s persisted-then-lazy pattern: read `app_settings.dropbox_root_namespace` first, call `get_current_account` only on cache miss, **fail closed** (log loud + `return` before `list_folder`/cursor advance) so a re-trigger retries instead of silently listing the empty personal namespace. Helpers replicated verbatim. Download+grep verified live == source. (Branch rebased onto the remote's intervening `fix/scan-all-versions` merge; clean, no conflict.)
- **`dropbox-webhook` ingest dedup `is_current` hazard fixed → merged `1151352`, deployed live.** Dedup matched existing assets with `.eq(is_current,true)`, so after scan-all-versions left lower versions `is_current=false`, a re-event created duplicate rows + spurious `dropbox_file_received` logs. Now matches by file identity (`dropbox_file_id`, then `dropbox_path`+round) **regardless of is_current**, with `order(version desc).limit(1)` for multi-row safety; NULL-safe "unchanged" so scan-reconciled NULL-hash rows don't version-bump. Verified against live SC02 (old logic would have duplicated 3 of 4 files; new finds all 4).
- **`folder_mappings` sweep — 40 scene-only rows inserted (total now 41).** Every active-project scene with a populated `dropbox_folder` is now mapped (scene-only form: `project_id NULL`, `scene_id` set, `dropbox_folder_path` = `dropbox_folder` verbatim). 4 NULL-folder placeholder stubs correctly skipped. Webhook no longer silently drops events for any real scene. CHECK satisfied for all 40; spot-checked 3.
- **Admin version-selector + scene_token regex fix + multi-select → merged `8500bae` (branch `feat/admin-version-selector`).** Three stacked pieces:
  - Admin (own session, `isAdmin && !isGhostModeActive()`) sees ALL versions in the strip with gold dots on shown ones; clients/ghost see only `is_current` as tabs.
  - **`scene_token` regex migration `20260626000001` APPLIED to prod** (PG17 `SET EXPRESSION`, re-derives all rows): regex now accepts `[-_]` between project and scene code, so CP115's underscore filenames resolve to `SC01`/`SC02` instead of the full filename. 8 CP115 rows corrected, 126 unchanged; CP106 hyphenated sub-scene tokens (`SC01A`/`SC01B`) byte-identical. Replaced an earlier (rejected) group-by-`scene_round_id` migration that would have broken 15 CP106 multi-sub-scene rounds.
  - **Multi-select model:** `is_current` is now a per-version "show to client" toggle — multiple versions can be shown at once. **`toggle_round_asset_visible(p_asset_id, p_visible)` RPC migration `20260626000002` APPLIED to prod** (additive; old `set_current_round_asset` left intact, dead but harmless). UI = per-version Show/Hide toggle + "Client sees v2, v4" summary; no-zero-shown guard shows a "No version published yet" placeholder (recommended over fall-back-to-highest). Verified at the data layer on CP115/SC02 (toggle 2 on → both shown; off → one) and CP106/SC01A (2 shown within sub-scene, SC01B untouched), all restored.
  - **CP115/SC01/R01 collapsed** from 4 `is_current=true` (old-bug artifact) to v04 only via a single round-scoped UPDATE.
- **Editable admin delivery TIME (default 11:00) → merged `f91e46d`, live (bundle `index-C4dVbx5-.js`).** Added a `type="time"` input beside the date in `TaskDetail`'s admin editor; `parseDateTimeInput` combines date+time into `end_date` (replaces hard-forced 11:00). `validateDeliveryDate` already compares full datetimes — unchanged. Display de-forced 11:00 in `TaskDetail` RoundTimelineCard + `Portfolio` "time left" countdown. 2 files only.

## DB writes / prod changes this session

- Migrations APPLIED to prod (Fred-authorised, per the hard rule): `20260626000001_scene_token_accept_underscore` (SET EXPRESSION, 8 rows re-derived), `20260626000002_toggle_round_asset_visible` (new RPC).
- `folder_mappings`: +40 rows.
- `round_assets` data: CP115/SC01/R01 collapsed to v04-only; CP115/SC02 + CP106/SC01A toggle-verification writes (all restored to captured baseline).
- Edge functions redeployed: `dropbox-webhook` (twice — namespace, then dedup).

## Decisions made

- **Rejected group-by-`scene_round_id` RPC fix; fixed the `scene_token` regex instead** — the round-grouping approach would have un-published a sub-scene in 15 legitimate CP106 multi-sub-scene rounds. Root cause was the hyphen-only regex, not the grouping.
- **`toggle_round_asset_visible` added new, `set_current_round_asset` left in place** — purely additive, smallest blast radius; confirmed no remaining caller (src/edge/DB).
- **No-zero-shown → placeholder, not fall-back-to-highest** — never leak a version the admin deliberately withheld.

## In progress / needs verification — OUTSTANDING

- **CP115/SC02/R01 published-version choice DEFERRED — needs Fred's pick.** The `/stop`-style instruction to set SC02 arrived with the placeholder `[v04 / v02 / both — per Fred]` unfilled. Live state is **v02 only** (likely left from a preview publish-v02 test; it was v04 at a prior session close). I did NOT change live client-visible content on a guess. **Fred: say v04 / v02 (current) / both, and it's one `toggle_round_asset_visible` call.**

## Open questions / things to watch

- **Working token is in-session only.** `sbp_1812…0319f` works (200) but lives only in this conversation. `~/.zshrc:3` + the `ss-portal-supabase` keychain entry still carry stale tokens (401). Persist it next session or the read-only diagnostics blocker returns. (Supersedes the older `…35241` note below — different token, same unpersisted situation.)
- **Local feature branches now merged** (`feat/admin-version-selector`, `feat/delivery-time-picker`) and `feat/webhook-*` are safe to delete at Fred's discretion.
- Older carry-overs below partly superseded: the publish-flag/version-selector trajectory is now SHIPPED (multi-select). Genuinely still-open: pin-delete own-only RLS migration (drafted, not applied), `render-viewer-perf` inline-image regression, viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`), round-status derivation product decision.

## Production state at session close

- **Live commit on main:** `f91e46d`. **Live bundle:** `index-C4dVbx5-.js` (verified 200; flipped from `index-BVF1ebQ0.js` earlier this session). Edge functions `dropbox-webhook` redeployed (namespace + dedup); source == main verified.
- Working tree clean, main level with origin at close (this HANDOFF commit excepted).

## Next step to resume from

- **First — Fred's CP115/SC02 version pick** (v04 / v02 / both) → one `toggle_round_asset_visible` call, confirm the client-visible set. Only explicit pending decision.
- **Then — persist the working Management-API token** (`sbp_1812…0319f`) into `~/.zshrc:3` + the `ss-portal-supabase` keychain entry, replacing the stale 401 tokens.
- **Then — genuinely-open carry-overs:** pin-delete own-only RLS migration (drafted, not applied) → `render-viewer-perf` inline-image regression → viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`) → round-status derivation product decision. (The publish-flag preview sign-off chain referenced in older blocks is now effectively closed by the shipped multi-select model.)

---

# Session — 26 June 2026 (later — fix/scan-all-versions merged to main; deployed source on-disk == main)

Short follow-up to the earlier 26 June block. After Fred's pre-merge safety check came back clean (no collateral, no `is_current` flips, no dark rounds, only `dropbox-scan-visuals/index.ts` changed), merged `fix/scan-all-versions` (`450d210`) into main via merge commit `0539313` and pushed. Verified the live deployed function source matches `main` byte-for-byte. No DB writes, no function redeploy (function was already live from the earlier block).

## Completed

- **`fix/scan-all-versions` (`450d210`) merged to main** via `--no-ff` merge commit **`0539313`** (`Merge fix/scan-all-versions: ingest all versions per round (450d210)`). Fast-forward wasn't possible because the closing HANDOFF commit (`6d93373`) had already moved main forward — merge commit preserves the `450d210` SHA Fred approved on main's lineage without rewriting it. Matches the repo's established pattern (`964b18e`, `45ab7c8`).
- Merge diff scope (`6d93373..0539313`): only `supabase/functions/dropbox-scan-visuals/index.ts` (+81/-32). No other files touched.
- `npx supabase functions download dropbox-scan-visuals` → `git diff -- supabase/functions/dropbox-scan-visuals/` empty. **Live deployed function source matches main byte-for-byte.**
- Pushed `6d93373..0539313` to `origin/main`. Working tree clean; main level with origin (0 ahead / 0 behind) at session close (pre-this-block).

## Decisions made

- **`--no-ff` merge commit, not rebase.** Preserves the exact `450d210` SHA Fred approved in the pre-merge safety sweep on main's lineage. A rebase would have rewritten the SHA. Merge-commit shape matches `964b18e` / `45ab7c8` precedent.

## In progress / needs verification

- **Standing carry-overs (unchanged below):** publish-flag preview sign-off (URGENT) → Task #2–#5 chain; pin-delete own-only RLS migration (drafted, not applied); `render-viewer-perf` inline-image regression debug; viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`); round-status derivation product decision. Nothing new in flight from this closing turn.

## Open questions / things to watch

- **`fix/scan-all-versions` branch** still exists locally and at `origin/fix/scan-all-versions` (head `450d210`); safe to delete at Fred's discretion. The merge commit `0539313` is the durable anchor on main.
- **Token persistence still pending.** Working Management-API token (`…35241`) is in-session only; `~/.zshrc:3` and the `ss-portal-supabase` keychain entry both still carry stale tokens that return 401.
- Other items from the earlier 26 June block remain unchanged: `folder_mappings` sweep, `dropbox-webhook` namespace persistence, SC02 v01-v03 still `is_current=false` (client sees only v04).

## Production state at session close

- **Live commit on main:** `0539313` (merge of `450d210` + earlier HANDOFF `6d93373`). Live frontend bundle: `index-BVF1ebQ0.js` (unchanged). Edge function `dropbox-scan-visuals` deployed live + main source now in sync.
- **DB writes in this turn:** none.

## Next step to resume from

- **First — persist the working `…35241` Supabase Management-API token** into `~/.zshrc:3` (replace stale `…c13d`) and the `ss-portal-supabase` keychain entry (replace stale `…99bd`). Otherwise the next session repeats the 401 blocker on every read-only diagnostic query.
- **Then — `dropbox-webhook` namespace-persist + `folder_mappings` sweep.** Apply the same persisted-namespace pattern used in `dropbox-api` (24 June) to `dropbox-webhook` (`index.ts:282–297`), and insert scene-only `folder_mappings` rows for every scene with a `dropbox_folder` populated (CP115/SC02 included — webhook is silently dropping its events). Closes the last asymmetric ingest path; scan now ingests all versions but the webhook still doesn't.
- **Then — Fred's earlier-stated trajectory:** `publish-flag` preview sign-off (URGENT) → Task #2–#5 chain → pin-delete own-only RLS migration → `render-viewer-perf` regression debug → viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`) → round-status derivation product decision.

---

# Session — 26 June 2026 (scan-visuals fixed to ingest all versions; CP115/SC02/R01 reconciled via scan; branch pushed, NOT merged)

Edge-function-only session. Identified why CP115/SC02/R01 showed only v04 in the client viewer (and previously SC01) — `dropbox-scan-visuals` was collapsing to the highest version per round and silently dropping the rest. Patched, deployed live, verified across SC02 + SC01 + a prod-wide safety sweep. Branch `fix/scan-all-versions` (`450d210`) pushed but NOT merged — awaiting Fred's sign-off per the stated stop.

## Completed (function deployed live, source branch unmerged)

- **Diagnosis.** Collapse lived at `dropbox-scan-visuals/index.ts:270–277` — a Map keyed by round_number kept only the highest-version `VisualFile` and dropped every other version before the ingest loop ever ran. Compounded by a separate `[-]VS\d*_` filename filter (line 258) that rejected the bare `CPxxx_SCxx_R0N_0V.jpg` form even though `parseFilename` would accept it. The downstream insert was hard-coded `is_current: true`, which is why the lone surviving row appeared at all. `folder_mappings` is still empty for CP115/SC02 (and project-wide for most scenes that weren't part of the SC01 reconciliation) — the **`dropbox-webhook` path silently drops file events** for any scene without a mapping, so the scan was the only ingest route for SC02.

- **`fix/scan-all-versions` → `450d210`. One file changed: `supabase/functions/dropbox-scan-visuals/index.ts` (+81/-32). DEPLOYED live; download + grep verified deployed source matches branch.**
  - Removed the highest-version collapse Map (the bug).
  - Removed the `[-]VS\d*_` filename filter — VS_Visuals folder location is the gate; `parseFilename`'s trailing `_R{N}_{V}.{ext}` requirement is sufficient. Now accepts `CP115_SC02-VS_R01_03.jpg`, the documented `CP107-SC05-VS_R01_03.jpg`, AND the bare `CP115_SC02_R01_03.jpg` (previously rejected).
  - Per-`round_id` ingest loop: builds `visualsByRoundId: Map<string, VisualFile[]>` from every parsed file; per round, loads existing assets once into `existingByPath`, inserts every Dropbox version not already in the DB. Idempotency lookup `(scene_round_id, dropbox_path)` preserved — same matching semantics, just batched (one SELECT per round instead of one per file).
  - New inserts default `is_current = false`. **Existing rows never modified by the ingest loop** — any prior publish choice is preserved across re-scans.
  - **No-current fallback** (per round): after inserts, if no row in the round has `is_current = true`, promote the highest-version row so the client viewer never sees a dark round. Fires only on a freshly ingested round or if every row was manually un-published — to hide a round, use round status, not `is_current`.
  - Delivery branch (status→delivered, sibling review round upsert, `round_delivered` activity_log, `enqueueDeliveryNotification`) preserved verbatim — still gated by `!DELIVERED_STATES.includes(dbRound.status)`.
  - Response shape preserved (one entry per round, highest version) so the admin Dropbox preview UI in `DropboxVisualsPanel` is unchanged.

- **Verified live on the deployed function** (Fred's JWT minted via admin `generate_link` + OTP verify, then `/auth/v1/logout` → 204, all `/tmp/*` removed):
  - **SC02** (round `8ab69d5f-…`): BEFORE 1 row (v04, is_current=true). AFTER 1st scan: 4 rows — v04 untouched (`f90079df…` `created_at 2026-06-25 15:50:21` preserved) + v01/v02/v03 inserted with is_current=false. AFTER 2nd scan: identical ids and created_at; no dupes. **Idempotent.**
  - **SC01** (round `35288d32-…`, 4 rows from 24 Jun reconciliation): scan = no-op. All `created_at` from 2026-06-24, all `is_current=true` preserved.
  - **Dropbox `get-temporary-link` round-trip** via deployed `dropbox-api` for all 4 SC02 versions: 4/4 = 200, `link` returned each time. Namespace persist still working.

- **Pre-merge safety sweep across the whole prod DB** (read-only): zero `round_assets` rows created on any scene other than SC02 since deploy; zero existing rows had `is_current` or any other field flipped as a side effect (the fallback correctly skipped every round that already had an `is_current=true` asset); zero production rounds anywhere have assets-but-no-`is_current` (no "dark rounds" anywhere). Branch diff scope: ONLY `dropbox-scan-visuals/index.ts` — empty diff for everything else.

- **Supabase Management-API token rotated again.** Working token in this session ends `…35241` (Fred pasted in-session). Both stored locations are stale: `~/.zshrc:3` carries `…c13d`, the `ss-portal-supabase` keychain entry carries `…99bd` — both return 401. The HANDOFF block from 25 June recorded `…fcf9`, also dead. **`scripts/sql.sh` only works in this session via inline `SUPABASE_ACCESS_TOKEN=sbp_…35241 ./scripts/sql.sh "…"`; otherwise it inherits a stale token from the parent shell env.**

## Decisions made

- **`is_current = false` for new ingests + no-current safety net** — chosen over auto-publishing the highest version, because (a) it matches the unmerged `feat/round-asset-publish-flag` model where admin picks what the client sees, and (b) the fallback guarantees a round is never dark on the client even on a fresh ingest.
- **`-VS` filter dropped, not enforced on export.** The VS_Visuals folder location is the real gate; the trailing `_R{N}_{V}` regex is enough on its own. Avoids forcing a naming-convention change on Kieran's exports.
- **Response shape preserved** (one entry per round, highest version) — admin Dropbox preview UI not in scope; the `round_assets` table is the source of truth for the viewer.
- **Phase 2 manual insert for SC02 (planned earlier in the day) superseded by the scan fix.** The scan inserted v01-v03 with `is_current=false` (effectively Option A). If Option B (all is_current=true) is wanted, flip the 3 rows manually later or use the publish-flag UI when it merges.
- **No merge to main** — per Fred's stated stop. Branch pushed and verified; merge gated on his go.

## In progress / needs verification

- **`fix/scan-all-versions` (`450d210`) — PUSHED, NOT merged.** Awaiting Fred's sign-off + `merge it`. On his go: `git checkout main && git merge --ff-only origin/fix/scan-all-versions && git push origin main`. No DB delta on merge (changes are code-only, function already deployed). Source on main will then reflect the live deployed function.
- **Standing carry-overs (unchanged below):** `publish-flag` preview sign-off (URGENT) → Task #2–#5 chain; pin-delete own-only RLS migration (drafted, not applied); `render-viewer-perf` inline-image regression debug; viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`); round-status derivation product decision.

## Open questions / things to watch

- **`folder_mappings` is still empty for CP115/SC02** (and project-wide for most scenes that weren't part of the SC01 reconciliation). The scan path doesn't depend on it, but the **`dropbox-webhook` path still silently drops file events** for any scene without a mapping. Worth a sweep to insert scene-only `folder_mappings` rows for every `scenes` row with a `dropbox_folder` populated.
- **`dropbox-webhook` still has the silent-fallback namespace pattern** (`dropbox-webhook/index.ts:282–297`) — same fault class as the 24 June `dropbox-api` fix. Folding the persisted-namespace pattern into the webhook is the obvious follow-up.
- **Supabase Management-API token persistence** — the working `…35241` token needs to be written into `~/.zshrc:3` and into the `ss-portal-supabase` keychain entry, otherwise the same 401 blocker bites next session. (Even when zshrc is correct, the parent Claude process env can shadow it; the inline override is the reliable form during a running session.)
- **SC02 v01-v03 are currently `is_current=false`** — client sees only v04. If Fred wants Option B (all visible), the flip is one `UPDATE round_assets SET is_current=true WHERE id IN (...)`.

## Production state at session close

- **Live commit on main:** unchanged code-wise from session start (`d2e48b2`). This closing commit only updates `HANDOFF.md`. Live frontend bundle: `index-BVF1ebQ0.js` (unchanged).
- **Edge function `dropbox-scan-visuals` deployed live** with `fix/scan-all-versions` source (`450d210`) — verified by download + grep. Branch source not yet merged to main, so `main` and the live function diverge until merge.
- **DB writes this session:** 3 `round_assets` inserts on SC02 (v01-v03, is_current=false) via the deployed scan. No other writes. No migrations.

## Next step to resume from

- **First — Fred reviews `fix/scan-all-versions`** on the deployed function (admin viewer + ghost-mode client view on SC02 — confirm v04 is still the only version the client sees; decide whether to leave v01-v03 unpublished or flip them via SQL/publish-flag UI). On his `merge it`: `git checkout main && git merge --ff-only origin/fix/scan-all-versions && git push origin main`. Function already deployed; merge is source-truth-on-main only.
- **Then — persist the working `…35241` Supabase Management-API token** into `~/.zshrc:3` (replace stale `…c13d`) and the `ss-portal-supabase` keychain entry (replace stale `…99bd`). Otherwise the next session repeats today's 401 blocker on every read-only diagnostic query.
- **Then — apply the same persisted-namespace pattern to `dropbox-webhook`** (`index.ts:282–297`) — same fault class as `dropbox-api` from 24 June; lower hit rate but same silent-fallback risk. Sweep `folder_mappings` for empty scenes in the same pass so the webhook can actually fire for them.
- **Standing carry-overs (unchanged, still live below):** `publish-flag` preview sign-off (URGENT) → Task #2–#5 chain; pin-delete own-only RLS migration; `render-viewer-perf` inline-image regression debug; viewer-branch merge decisions (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`); round-status derivation product decision.

---

# Session — 25 June 2026 (later — admin delivery-date editor + per-account pin colours/tooltip shipped; Management-API token fixed; round-status-derivation diagnosed)

Two frontend-only features built, previewed, signed off, and merged to main; one diagnose-only investigation. Also fixed the stale Supabase Management-API token that had been blocking all live DB diagnosis. No migrations, no DB writes (only read-only diagnostic queries).

## Completed (all merged to main, live)

- **Supabase Management-API token refreshed.** The `Unauthorized` blocker from prior sessions was a stale token hardcoded in `~/.zshrc:3` (`sbp_…c30525`) that re-sourced on every shell and overrode interactive exports. Updated `~/.zshrc` to the valid token (`sbp_…fcf9`, verified `200` on `/v1/projects` and the `database/query` endpoint). **Caveat:** the Bash tool subshell still inherits the *old* `c30525` from the parent Claude process env, so `scripts/sql.sh` must be run with an inline override `SUPABASE_ACCESS_TOKEN=sbp_…fcf9 ./scripts/sql.sh "…"` until the session is relaunched. Token also belongs in the password manager; revoke `…c30525` if dead. (`scripts/sql.sh` still carries its own stale hardcoded fallback — env override wins.)

- **`feat/admin-delivery-date` → merged `6d8e4ea` (ff). Prod bundle `Bfmjq4e5` → `index-17Pnxcg9.js`.** Admin-only delivery-date editor + impossible-date validation. 3 files (+167/−3): new `validateDeliveryDate(deliveryDate, requestDate)` + `MIN_DELIVERY_LEAD_MS` (1 day) in `reviewWindow.ts`; editor in `TaskDetail.tsx` in-production view (where the buggy `RoundTimelineCard` renders) — native date input, **direct `update({ end_date }).eq("id", roundId)`** scoped to one round, stored at **11:00 local** (matches `computeRoundSchedule` + display), local `endDateState` re-renders the timeline instantly, logs `round_rescheduled` (actorRole admin). Guard also wired into `Index.handleCreateCorrections` (vs new round start_date, only when a delivery date is given) and `Index.handleRequestNextRoundDirect` (vs schedule.start). Fixed CP115/SC02/R01 delivery (corrected to 26 Jun) on preview before merge.

- **`feat/pin-colours-tooltip` → merged `44e818b` (ff, 2 commits). Prod bundle `17Pnxcg9` → `index-BVF1ebQ0.js` (current live).** Lightbox per-account pin colours + reliable author tooltip + auto-contrast initials. 3 files: new `src/lib/accountPinColours.ts` (fixed fluo palette + read-only `fetchAccountPinColourMap`), `AssetViewer.tsx`, `PinChat.tsx`.
  - **Colours now assigned by per-account member ORDER** (`account_members.created_at` ASC → `ACCOUNT_PIN_COLOURS`): 1st=green `#00E676`, 2nd=blue `#2979FF`, 3rd=red `#FF1744`, 4th+ orange/violet/cyan/yellow/pink. Deterministic for all viewers, **no DB write** — diagnosed that ZAN's two members (Virgile owner, Thomas invitee) both had `pin_colour = NULL`, so the old stored-column scheme rendered everyone gold. Stored `pin_colour` now ignored by the lightbox (left intact for `Team.tsx`). Same map applied to pins, strokes, and `PinChat` author dots.
  - **Reliable tooltip:** each pin wrapped in a radix `Tooltip` (portaled to body, hover+focus, transform-safe) showing the author's full name — replaces the absent author tooltip (only `aria-label`/`title="Delete pin"` existed; identity was conveyed solely by colour+initials that popped in late).
  - **Auto-contrast initials:** WCAG relative-luminance split at 0.5 → dark initials on light fills (green/cyan/yellow), white on dark; outline flipped to complement the text.

## Diagnoses delivered this session (no fix applied)

- **Round status model → DERIVED (diagnose-only, no code/writes).** Mapped the full blast radius of making `scene_rounds.status` derived rather than admin-set, plus a separate stored "Approved":
  - **Schema:** status CHECK = 9 values (`draft, reserved, pending, in_production, delivered, approved, client_review, awaiting_review, cancelled`); columns `delivered_at` + `approved_at` already exist. Live data: `delivered_at` is **not reliably set** (2 of 7 `client_review` rounds lack it); `approved_at` written **only** by `import-legacy-rounds` (no live app writer/reader — dormant column).
  - **Writers (11):** admin pills (`TaskDetail`), Index correction/next-round paths, `reviewWindow.deliverRoundAndStartReview`, R01 creation, `BookingModal` (reserved), + edge: `dropbox-webhook`/`-scan-visuals`/`-api` (delivered/client_review/in_production), `airtable-sync` pull-status (`🟢 DONE→approved` etc.), `stripe-booking-webhook`, `expire-reservations`, `import-legacy-rounds`.
  - **Readers:** `Index:487` review-hero `.in("status",[client_review,awaiting_review,delivered])`; `Portfolio` `canRequestNext`/`hasRoundInProduction`; Dropbox `DELIVERED_STATES` idempotency gate; **Airtable push/pull mapping**; `scenePhase.ts` already derives the phase label. RLS does **not** reference status, but a `airtable_status_changed` trigger fires `net.http_post` on **every** status change.
  - **Signals:** "delivered" → `round_assets.is_current` exists is most authoritative (delivered_at unreliable); "next round requested" → a `kind='production'` row with `round_number+1` whose status ∉ {draft,reserved,cancelled}.
  - **Approved conflict:** `approved` is **bidirectionally Airtable-coupled** — a client button writing `status='approved'` fires the Airtable trigger AND fights `pull-status` (round-trip can revert it). Recommended keeping Approved as a **separate stored flag** (`approved_at`/`is_approved`, gated by a net-new admin "For Approval" toggle that doesn't exist yet), out of the synced `status` literal.
  - **Recommendation:** render-derive In-Production/Awaiting-Review from the signals above (low risk; extend `scenePhase.ts` + migrate the operational readers to one shared helper) rather than writing the column back (fires the trigger, fights pull-status). Nothing built — awaiting scope decision.

## Decisions made

- **Direct `update` over a reschedule handler** for the admin delivery editor — smallest blast radius, scoped to one round id.
- **Compute pin colours by member order, no DB write** — chosen over backfilling the null `pin_colour` column, so colours are deterministic without a migration.
- **No code for the round-status change** — diagnose-only as requested; surfaced the Airtable bidirectional-`approved` conflict before any implementation.

## Open questions / things to watch

- **Round-status derivation scope** is the open product decision: render-derive (recommended) vs write-back; and how to model the client "Approved" button + admin "For Approval" toggle without colliding with Airtable `pull-status`.
- **`scripts/sql.sh` inline-token caveat** (above) until the CLI session is relaunched with the refreshed `~/.zshrc`.
- Standing carry-overs below remain unchanged: publish-flag preview sign-off (URGENT), pin-delete own-only RLS migration (drafted, not applied), `render-viewer-perf` inline-image regression, and the unmerged viewer branches (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`).

## Production state at session close

- **Live commit on main:** `44e818b`. **Live bundle:** `index-BVF1ebQ0.js`. Edge functions unchanged this session.
- **DB:** no writes (read-only diagnostic queries only).

## Next step to resume from

- **Round-status model — get the scope decision, then build.** Default to the diagnosed low-risk path: render-derive In-Production/Awaiting-Review from `round_assets.is_current` + successor-row existence, routing the operational readers (Index review-hero filter, Portfolio `canRequestNext`, `scenePhase.ts`) through one shared helper; keep Approved as a separate stored flag behind a new admin "For Approval" toggle, decoupled from the Airtable-synced `status`. Do NOT write derived status back (fires `airtable_status_changed`, fights `pull-status`).
- **Pin-delete own-only RLS** is now unblocked (token fixed): read the LIVE `asset_pins` DELETE policies and repro as Thomas/Virgile; with Fred's go, apply the own-only DELETE migration drafted earlier.
- **Sign-off + merge decisions still open:** `feat/admin-version-tab-labels` (admin Version-0N labels) and timer-loader vs `feat/cached-blob-reuse`.
- **Standing carry-overs (unchanged, still live below):** `publish-flag` preview sign-off (URGENT) → its Task #2–#5 chain; `render-viewer-perf` inline-image regression debug.

---

# Session — 25 June 2026 (round-viewer performance stack shipped: Version-0N labels, URL cache + neighbour prefetch, shared-blob instant lightbox, honest loader; pin-delete diagnosed as already-built)

A frontend-only viewer session: relabelled asset tabs, then layered three performance fixes onto the client/admin round viewer and merged the stack to main. Closed with two diagnose-only investigations (Request-Round button, pin delete). No DB writes, no migrations.

## Completed (all merged to main, live)

- **`feat/client-version-tab-labels` → merged `a2f0888`.** Asset strip tabs now render `Version 01`..`Version 0N` (zero-padded `version` column, not filename) and sort ascending by `version`. Gated to the client/non-admin render path via the `isAdmin` prop threaded `TaskDetail → AssetViewer`. Prod bundle flipped `ZlylWlyP` → `CwHOiovj`.
- **`feat/round-version-preload` (`0d58cfc`) + `feat/lightbox-blob-reuse` (`f7d5b47`) → fast-forward merged to main (`a2f0888..f7d5b47`).** Brought BOTH commits (linear chain). Prod bundle flipped `CwHOiovj` → **`Bfmjq4e5`** (current live). Contents:
  - **URL cache + neighbour prefetch** — `assetUrlCache` (keyed by dropbox_path, 3h TTL, fail-safe re-mint) so tab selection serves resolved URLs with zero edge calls; after the selected version loads, immediate strip neighbours prefetch (max 2 concurrent `get-temporary-link`, hard cap 5 eager total).
  - **Shared decoded blob** — `blobUrlCache` (keyed by source URL); the lightbox reuses the strip pane's already-streamed blob (no re-fetch/re-stream/re-decode), so opening is instant. Cache owns blob lifetime; `useStreamedImage` never revokes on unmount (closing the lightbox can't pull the URL from under the strip pane); blobs revoked only on stale re-mint.
  - **Honest delayed loader** — `useDelayedFlag(!fullResLoaded, 200ms)`; cached/instant versions never flash the wing-logo loader, genuine cold loads still show it with real byte progress.
  - All scoped to `AssetViewer.tsx`; labels/sort/DELIVERED/dimensions/size/JPG badge/download untouched. Applies to admin + client.

## In progress / needs verification (carried forward)

- **`feat/admin-version-tab-labels` (`ebf49a9`) — PUSHED, NOT merged.** Drops the `isAdmin` label branch so admin asset tabs also show `Version 0N` (ascending). Build green, preview pushed; awaiting Fred's sign-off before merge. Admin download still saves the real filename (verified in code).
- **`feat/cached-blob-reuse` (`67662e5`) — PUSHED, NOT merged. Genuine alternative, do NOT delete.** The no-timer twin of the merged blob-reuse fix: instead of the 200ms `useDelayedFlag`, it skips the `fullResLoaded` reset entirely when a decoded blob is already in hand (short-circuits `useStreamedImage` on `blob:` URLs; lightbox starts `fullResLoaded=true` for cached blobs). Confirmed via read-only diff that it contains real changes NOT in main (and removes `useDelayedFlag`), so it was NOT deleted. Open decision: keep main's timer approach, or swap to this one.

## Diagnoses delivered this session (no fix applied)

- **"Request Round" button missing.** Render block (`AssetViewer.tsx` NextRoundCTA, lightbox-only, `bottom-6` bar) and `Portfolio.tsx` `canRequestNext` are BOTH unchanged since the initial commit — not a code regression. Cause is data/state: `canRequestNext = isLatestRound && (status ∈ {delivered,approved}) && !hasRoundInProduction` — it EXCLUDES `client_review`. A round under active review carries `client_review` → button hidden on the Portfolio path. (Index path passes `onRequestNextRound` unconditionally.) Could not read CP115/SC01/R01 live status — Management-API token Unauthorized.
- **Round status lifecycle.** Two `scene_rounds` rows per round_number: production row (`pending`→`in_production`→`delivered`, `approved` only via Airtable sync/legacy import) + sibling `kind='review'` row at `client_review`. KEY: `client_review` is set at DELIVERY (window opens, `reviewWindow.ts`), NOT on client submit. **There is NO status value meaning "client submitted feedback for review"** — submit and request-next are fused (Index flips current→`in_production` + inserts next `pending`; Portfolio/BookingModal inserts next as `reserved`). Client feedback artifacts live in `asset_approvals` / `asset_pins` / `asset_drawings`, not on `scene_rounds.status`.
- **Pin delete — already fully built, not missing.** `deletePinById` (optimistic + 8s Undo + confirm dialog), ownership gate `canDeletePin = isAdmin || (own && !resolved_at)`, × badge on `PinMarker`, and a delete control in `PinChat` are all wired in the lightbox. RLS per committed migrations ("Members can delete account pins", unchanged by the latest gate migration) lets a `client_invitee` delete — but checks only `is_account_member`, NOT `created_by`, so it does NOT enforce own-only server-side (UI hides others' × but a crafted delete would pass). Could not verify LIVE policy (token Unauthorized) — if live drifted to a missing/restrictive DELETE policy, deletes would be a silent no-op that reappears on reload (matches the symptom). Proposed own-only DELETE migration written to SHOW (not applied). No redundant UI added.

## Decisions made

- **Merged the timer-based blob-reuse branch (`f7d5b47`), kept the no-timer alternative (`feat/cached-blob-reuse`) unmerged** rather than deleting it — it is a distinct implementation, not a duplicate.
- **Did not implement pin-delete UI** — it already exists; the real lever is server-side RLS, which is a migration to show, not apply. Surfaced the contradiction instead of building redundant code.
- **No migration applied** for the pin-delete own-only tightening — awaiting Fred's confirmation per the hard rule.

## Open questions / things to watch

- **Management-API token (`scripts/sql.sh` hardcoded `sbp_…`) is `Unauthorized`.** Blocks ALL live DB diagnosis (round status, live RLS, client-vantage repro). Fred to refresh (Dashboard → Account → Access tokens). This gates pin-delete verification and the Request-Round status confirmation.
- **`asset_pins` DELETE policy is permissive** (any account member can delete any teammate's pin). Own-only enforcement needs the proposed migration.
- **"Request Round" gate** needs a product decision: should the gate accept `client_review`, or should a new "feedback submitted" signal be introduced (none exists today)?
- Several local viewer branches remain unmerged (`feat/admin-version-tab-labels`, `feat/cached-blob-reuse`, plus older `feat/render-viewer-perf`, `feat/round-asset-publish-flag`).

## Production state at session close

- **Live commit on main:** `f7d5b47`. **Live bundle:** `index-Bfmjq4e5.js`. Edge functions unchanged this session.
- **DB:** no writes this session.

## Next step to resume from

- **First — refresh the Supabase Management-API token** (`scripts/sql.sh` / `SUPABASE_ACCESS_TOKEN`). It's the blocker for pin-delete live verification, the Request-Round status confirmation, and any client-vantage repro.
- **Then — pin delete:** with a working token, read the LIVE `asset_pins` policies + repro as Thomas/Virgile. If live RLS is the cause, apply (with Fred's go) the own-only DELETE migration already drafted in this session's diagnosis.
- **Then — sign-off + merge decisions:** `feat/admin-version-tab-labels` (admin Version-0N labels), and choose between the merged timer loader vs `feat/cached-blob-reuse`'s no-timer approach.
- **Standing carry-overs (unchanged, still live below):** `publish-flag` preview sign-off (URGENT) → its Task #2–#5 chain; `render-viewer-perf` inline-image regression debug.

---

# Session — 24 June 2026 (late evening — CP115/SC01/R01 reconciliation Phases 2+3 executed; folder_mappings inserted scene-only after CHECK pre-flight)

Completed the data reconciliation that was paused at the Phase 1 boundary in the previous block. CP115/SC01/R01 canonical scene_round now carries exactly `_01`–`_04` (versions 1/2/3/4, all `is_current=true`, all `source='dropbox'`); the duplicate empty scene_round is gone; the `folder_mappings` row for this scene is in place. End-to-end 8/8 = 200 verified via deployed `dropbox-api` under Thomas's JWT (4 assets × `get-thumbnail` + `get-temporary-link`). No code changes — DB writes only.

## Completed

- **Phase 2 executed in 4 ordered steps, with pre/post checks bracketing each write.** Predicted vs actual:
  - **DELETE** 3 phantom `round_assets` by id (`1c7871a6-…` _05, `155b0def-…` _06, `1ff4b269-…` _07) — predicted 3, actual 3 ✓.
  - **INSERT** 2 `round_assets` for `_02` (v2, size 11128136) and `_03` (v3, size 10689260), mirroring `_01`/`_04` shape exactly — predicted 2, actual 2 ✓ (`dfde25cd-…`, `62757feb-…`).
  - **DELETE** duplicate `scene_rounds.id = 3b8169a4-…` with `NOT EXISTS` precondition on `round_assets` — precondition passed, predicted 1, actual 1 ✓.
  - **INSERT** `folder_mappings` (scene-only, after Fred's go) — predicted 1, actual 1 ✓ (`d37d691d-f6ba-425f-9d72-957eb1168b4f`).

- **Two schema surprises discovered + resolved cleanly mid-execution:**
  - `round_assets.scene_token` is **`GENERATED ALWAYS`** (`COALESCE((regexp_match(filename, '^(.+?)-(SC[0-9]+…)…'))[2], filename)`). First INSERT was rejected (`cannot insert a non-DEFAULT value into column "scene_token"`); retried without it. Generated value resolves to the full filename (`CP115_SC01-VS_R01_02.jpg`, `…_03.jpg`) — byte-identical to the existing `_01`/`_04` rows for Fred's filename convention (regex expects a hyphen between project and SC; Fred's files use an underscore, so the regex fall-through path applies).
  - `folder_mappings.folder_mapping_target` is a CHECK constraint requiring **exactly one** of `project_id` / `scene_id`: `((project_id IS NOT NULL) AND (scene_id IS NULL)) OR ((project_id IS NULL) AND (scene_id IS NOT NULL))`. Phase 1 plan had both set — would have been rejected. Per the directive "do not force a constraint violation", **did NOT attempt the insert with the planned shape**; stopped, reported the constraint, and waited. On Fred's "scene-only OK" reply, inserted with `project_id=NULL`, `scene_id=5ccd9759-…`, `dropbox_folder_path=/00_Production/PRD01_Client-Projects/CP115_Mas-dArtigny/SC01_Bedroom` (the scene folder — `dropbox-webhook/index.ts:261,346-347` lowercases on compare and appends `/vs_visuals`).

- **Phase 3 verified end-to-end** via the deployed `dropbox-api` under Thomas's JWT — minted via `generate_link → verify`, used for the run, then logged out (`HTTP 204`) and `/tmp/thomas_jwt.txt` removed:
  - `_01.jpg`/`_02.jpg`/`_03.jpg`/`_04.jpg` × `get-thumbnail` + `get-temporary-link` = **8/8 = 200**. Zero non-200.

## In progress / needs verification

- **publish-flag preview sign-off** — UNCHANGED from prior session blocks. Fred mid-test on `b5d7df-…vercel.app`; still highest-priority URGENT carry-over. Not touched this session.
- **render-viewer-perf inline-image regression debug** — UNCHANGED. Origin branch (`a5b7c94`) intact; still needs reproduction on its existing preview deploy.

## Decisions made

- **Inserted folder_mappings scene-only, not project-only.** Project-only would be schema-valid but the webhook's `mappedPath + "/vs_visuals"` matcher (`dropbox-webhook/index.ts:346-347`) needs the mapped path to be the scene folder, not the project root. Scene-only is the only schema-valid form that actually wires this scene to the webhook. Side effect: `matchedMapping.projectName` lands as `null` in `round_created` / `dropbox_file_received` activity-log rows for this scene (the function tolerates with `?? null`). Acceptable cosmetic cost.
- **Stopped at the constraint, did not silently switch shapes.** Even though the scene-only form is the only viable resolution, mid-execution autonomous deviation from a documented plan is exactly what Fred told me not to do for inserts ("do not force it"). Routed the call back through Fred → got explicit "scene-only OK" → executed.
- **No commit recorded for the data changes** — DB-only operations don't produce a git diff. The HANDOFF block in this commit is the durable record.

## Open questions / things to watch

- **`folder_mappings` is still empty for every other scene project-wide.** Only CP115/SC01 has a row now. Every other scene without a row will silently drop future Dropbox file events. Worth a sweep: insert a scene-only row for each `scenes` with a `dropbox_folder` populated. Not done this session.
- **`dropbox-webhook/index.ts:282-297` still has the silent-fallback namespace pattern** that the previous session fixed in `dropbox-api`. Same risk class, lower hit rate. Folding the persisted-namespace pattern into the webhook is the obvious follow-up; not done this session.
- **`activity_log` for CP115/SC01 will carry `project_name=NULL`** on auto-generated rows (`round_created`, `dropbox_file_received`) until either: (a) `folder_mappings.project_id` becomes settable alongside `scene_id`, which requires relaxing the CHECK constraint (migration, schema change — explicit go required), or (b) the webhook is patched to resolve project info via the scene's FK (`scenes.project_id`) instead of `folder_mappings.project_id`. Option (b) is cleaner.
- **Filename convention drift** — carry-over. `scene_token` generation regex requires a hyphen between project and SC codes; Fred's actual files use an underscore, so the regex falls through and `scene_token` equals the full filename. This makes each file its own publish-group for Task #5 (client lock) purposes. Confirmed by inspection of the generated values on the new `_02`/`_03` rows.

## Production state at session close

- **Live commit on `main`**: `06d321d` (the previous session's HANDOFF entry). No code changes this session.
- **DB writes this session**: 3 phantom `round_assets` deleted, 2 `round_assets` inserted, 1 duplicate `scene_rounds` deleted, 1 `folder_mappings` inserted. All on CP115/SC01.
- **Edge function unchanged from the previous session.** `dropbox-api` still serving `c885f10`'s code.
- **CP115/SC01/R01 client viewer state**: 4 assets `_01`–`_04`, all is_current=true, all resolve to real Dropbox files via the deployed function with the persisted-namespace fix. Portal will render this round cleanly.

## Next step to resume from

- **First** — `publish-flag` preview sign-off completion (carry-over, still URGENT/IN PROGRESS). On Fred's "merge it": `git checkout main && git merge --ff-only origin/feat/round-asset-publish-flag && git push origin main`. Then proceed straight into Task #2 (four-path `is_current=false` flip) → Task #3 (partial unique index migration — explicit migration go required) → Task #4 (scanner collapse removal) → Task #5 (client lock).
- **Then** — debug `feat/render-viewer-perf` against CP115/SC01/R01 (now that data + namespace are healthy, the inline 2048 regression can be reproduced cleanly on the existing branch preview).
- **Lower-priority follow-ups** — apply the persisted-namespace pattern to `dropbox-webhook` (same fault class as the `dropbox-api` fix); sweep `folder_mappings` to add a scene-only row for every scene with a `dropbox_folder` (prevents the silent-drop class of bug from biting other scenes); consider patching the webhook to read project info from `scenes.project_id` instead of `folder_mappings.project_id` so scene-only mappings don't lose `project_name` in activity logs.

---

# Session — 24 June 2026 (evening — dropbox-api namespace-persist fix shipped; CP115/SC01/R01 reconciliation Phase 1 verified, Phases 2+3 paused)

Fixed the intermittent client-viewer blanking on CP115/SC01/R01 (and structurally everywhere else). Root cause was `dropbox-api`'s per-request namespace detection silently dropping the `Dropbox-API-Path-Root` header on any transient `get_current_account` glitch, resolving paths in the personal namespace and 404/500ing for files that exist in the team namespace. The function now persists `root_namespace_id` in `app_settings`, only calls `get_current_account` on cache miss, and fails closed with HTTP 503 + `Retry-After` rather than silent header-less degradation. Merged via fast-forward to main and verified live. Data reconciliation paused at the Phase 1 boundary — verify-only complete; Phase 2 writes await Fred's "proceed".

## Completed

- **Diagnosed CP115/SC01/R01 viewer blanking — two distinct faults.**
  - **Data drift.** Canonical scene_round `35288d32-d30f-45e3-a7e3-d588c4d5e3fa` carries 5 `is_current=true` `round_assets` (versions 1/4/5/6/7) but Dropbox holds only `_01`..`_04`. `_05/_06/_07` are phantom rows left by past `dropbox-scan-visuals` runs; `_02/_03` were never recorded because `dropbox-webhook` silently drops files for any scene with no `folder_mappings` row (and CP115/SC01 had none — table empty project-wide). Plus a duplicate empty scene_round `3b8169a4-9f2f-4604-8381-abe572dade43` created ~120ms after the canonical row's `delivered_at`.
  - **Namespace fault.** Even the legitimate `_01`/`_04` failed in the portal because `dropbox-api` was issuing `get_temporary_link` / `get_thumbnail_v2` without `Dropbox-API-Path-Root`. Proved by replicating both calls with and without the header against the same path/token: with → 200, without → 409 `path/not_found/` (then translated by the function to 404/500). Verified `get_metadata` independently confirms `_01`..`_04` exist (`id:gmhQ5gc4SSEAAAAAABDtJA` etc.) and `_05`..`_07` are gone.

- **Shipped `fix/dropbox-namespace-persist` (commit `c885f10`)** — fast-forward merged to main (`2b29d02..c885f10`); Vercel `Deployment has completed` ✓ success (`5eXNnnzy2n4xhafbQz8X8owebvn2`).
  - One file changed: `supabase/functions/dropbox-api/index.ts` (+74/-17). New helpers `readStoredNamespaceId` / `storeNamespaceId` / `fetchFreshNamespaceId`. Replaced the silent try/catch detection with read-cache → lazy-populate → fail-closed 503 (`Retry-After: 2`). All 7 Dropbox file-API call sites in the function still spread the same `pathRootHeader`, uniformly.
  - Cache lives in `app_settings` key `dropbox_root_namespace` (value `{namespace_id, updated_at}`). **No DB migration** — `app_settings` is the pre-existing jsonb K/V table; revert is code-only.
  - Steady-state requests no longer call `get_current_account` at all; the lazy populate runs once per cache miss (currently: once total since deploy).

- **Verified live on the deployed function (Thomas's JWT, real client path):**
  - 10/10 `get-thumbnail` for `_01.jpg` → 200.
  - 10/10 `get-temporary-link` for `_01.jpg` → 200.
  - First call lazy-populated `app_settings.dropbox_root_namespace = {"namespace_id":"3242807155"}`.
  - 503 path proven via controlled simulation: cleared cache + invalidated `dropbox_connections.access_token` → function returned `503 {"error":"Dropbox namespace unavailable, retry shortly"}` with `Retry-After: 2`. Token + cache restored in the same Bash invocation (~sub-second prod degradation); post-restore call returned 200 and rebuilt the cache. Thomas's session logged out (`204`), temp JWT file removed.

- **Phase 1 of CP115/SC01/R01 data reconciliation — verify only, no writes.** Plan documented in-thread, awaiting "proceed":
  - **DELETE 3 phantom `round_assets`** on `35288d32`: `1c7871a6-…` (_05), `155b0def-…` (_06), `1ff4b269-…` (_07).
  - **INSERT 2 `round_assets`** mirroring `_01`/`_04` shape (lowercase `dropbox_path` + same string in `dropbox_file_id`, `content_hash=null`, `source='dropbox'`, `is_current=true`, `scene_round_id='35288d32-d30f-45e3-a7e3-d588c4d5e3fa'`): `_02.jpg` (version 2, file_size 11128136) and `_03.jpg` (version 3, file_size 10689260).
  - **DELETE `scene_rounds.id = 3b8169a4-…`** (duplicate empty round) after re-confirming `asset_count=0` immediately before; abort if non-zero.
  - **INSERT `folder_mappings`** row: project_id=`d7b6f104-13cb-411f-88cb-35941d0e5548`, scene_id=`5ccd9759-3133-477c-9246-e65f35112a46`, dropbox_folder_path=`/00_Production/PRD01_Client-Projects/CP115_Mas-dArtigny/SC01_Bedroom` (scene folder, not VS_Visuals — `dropbox-webhook/index.ts:261,346-347` lowercases on compare and appends `/vs_visuals` at match time).

## In progress / needs verification

- **CP115/SC01/R01 reconciliation Phases 2 + 3 paused awaiting Fred's "proceed".** Phase 2 = the 4 DELETEs + 3 INSERTs above. Phase 3 = re-verify all 4 assets return 200 for both `get-thumbnail` and `get-temporary-link` via the deployed function under Thomas's JWT (then logout + remove temp file). **Execute exactly the documented plan — do not improvise.**
- **publish-flag preview sign-off** — UNCHANGED from earlier session blocks. Fred mid-test on `b5d7df-…vercel.app`; still highest-priority URGENT carry-over. Not touched this session.
- **render-viewer-perf inline-image regression debug** — UNCHANGED from earlier today's revert. Origin branch (`a5b7c94`) intact; still needs reproduction on the existing preview deploy.

## Decisions made

- **Persist namespace in `app_settings`, not on `dropbox_connections`.** Fred offered either; picked `app_settings` because no schema change on shared prod DB → smallest blast radius, trivial revert. Team `root_namespace_id` is stable across token rotations and reconnects-to-same-team, so caching indefinitely is correct; if the team is ever migrated, manually `DELETE FROM app_settings WHERE key='dropbox_root_namespace'` to force re-detect.
- **Fail closed with 503, not 404.** The prior silent header-less fall-through was the actual root cause of the intermittency. Returning a retryable 503 + `Retry-After: 2` when both cache and live detection are unavailable forces a retry rather than reporting a real file as missing.
- **Reconciliation paused at Phase 1 boundary.** Even with the namespace fix shipped, the canonical scene_round still carries 3 phantoms + 2 missing rows + a duplicate empty round + a missing `folder_mappings`. Fred wants a hard stop between verify and write — phased approach respected.

## Open questions / things to watch

- **`dropbox-webhook/index.ts:282-297` still has the same silent-fallback pattern** as the old `dropbox-api`. It also calls `get_current_account` per invocation and silently degrades on failure. Far less hot (only fires on change events), but the same fault would surface during a Dropbox event in a hiccup window. Worth applying the same persisted-namespace pattern in a follow-up; not in scope this session.
- **`folder_mappings` is empty project-wide.** Only CP115/SC01 is being inserted in the planned Phase 2. Every other scene without a row will silently drop future Dropbox events — separate audit task.
- **The intermittent `get_current_account` failure itself remains uncharacterised.** Fix removes its blast radius (steady-state never calls it), but the lazy-populate path still does on first miss. Acceptable trade-off.
- **Filename convention drift** — carry-over from earlier session. `scene_token` regex requires hyphen between project/SC codes; Fred's actual files use underscore. No action this session.

## Production state at session close

- **Live commit on `main`**: `c885f10` (namespace-persist fix). Frontend bundle unchanged from previous session (no `src/` diff in this commit).
- **Edge function deployed**: `dropbox-api`. `npx supabase functions download dropbox-api` + `git diff` = empty.
- **DB writes this session**: only `app_settings.dropbox_root_namespace` (populated by first call, wiped + restored across the 503 sim). **No data reconciliation writes** — Phase 2 explicitly paused.
- **Branch `fix/dropbox-namespace-persist`** still exists locally (head `c885f10`, merged to main); can be deleted at Fred's discretion.

## Next step to resume from

- **First** — Reply "proceed" to execute Phase 2 of the CP115/SC01/R01 reconciliation (4 DELETEs + 3 INSERTs, plan above), then Phase 3 (4 assets × `get-thumbnail` + `get-temporary-link` = 8 × 200 via deployed `dropbox-api` under Thomas's JWT, then logout + cleanup).
- **Then** — Resume the carry-over: `publish-flag` preview sign-off → on Fred's "merge it" fast-forward to main → Task #2 (four-path `is_current=false` flip) → Task #3 (index migration, explicit migration go required) → Task #4 (scanner collapse removal) → Task #5 (client lock design).
- **Watch** — Apply the persisted-namespace pattern to `dropbox-webhook` in a follow-up branch if it shows the same silent-fallback symptom; sweep `folder_mappings` project-wide for other empty scenes.

---

# Session — 24 June 2026 (late afternoon — viewer-branch merge sweep: logo-white + zoom-jank IN, render-viewer-perf merged-then-reverted)

Three of the four viewer branches taken to main per the merge map. **render-viewer-perf reverted same-session** after Fred saw CP115/SC01/R01 visuals stuck on the wing-logo loading state on the live admin viewer right before a meeting — production is back to the post-zoom-jank state (`index-ZlylWlyP.js`).

## Completed

- **Merged `fix/export-logo-white`** — `beccd71` via merge commit `964b18e`. Vercel production deploy `5178384227` ✓ success @ 08:52:38 UTC. Live bundle flipped baseline `index-Cn9hv7Xl.js` → `index-eZydco68.js`.
- **Merged `fix/zoom-jank`** — `febc1b7` via merge commit `45ab7c8`, with an empty-commit `b20b2b3` to wake Vercel (see next bullet). Production deploy `5178785056` ✓ success @ 09:26:43 UTC. Live bundle flipped `index-eZydco68.js` → `index-ZlylWlyP.js`. **This is the current live bundle.** Auto-merge with logo-white's AssetViewer change resolved cleanly (ort).
- **Diagnosed + worked around Vercel webhook silent miss on `45ab7c8`.** Push went to GitHub at 08:57 UTC; ~23 min later, no Vercel deployment had been registered (GitHub Deployments API returned no entry for that SHA, while merge #1 had registered within ~90s). Logged the problem to Fred rather than force-trigger blindly; on Fred's go pushed empty commit `b20b2b3 chore: trigger deploy for 45ab7c8 (zoom-jank)` to wake the webhook — deploy queued immediately and succeeded. **New failure class to watch**: Vercel can silently skip a push without surfacing anything in GitHub. **Detection signal that worked**: GitHub Deployments API (`/repos/.../deployments?per_page=N`) — if a merge commit doesn't appear there within ~5 min of push, the webhook missed it.
- **Merged `feat/render-viewer-perf`** — `a5b7c94` via merge commit `c9a5a30`. Production deploy `5178808625` ✓ success @ 09:28:46 UTC. Live bundle flipped to `index-BstX2z4i.js`. **REVERTED — see next bullet.**
- **Reverted render-viewer-perf** — `9f22349 Revert "Merge feat/render-viewer-perf: …"` (revert of merge commit `c9a5a30`, parent `-m 1`). Production deploy `5178914756` ✓ success @ 09:37:41 UTC. Live bundle back to `index-ZlylWlyP.js`. **Reason**: Fred opened CP115/SC01/R01 in the admin viewer immediately after the deploy and the inline image stayed on the wing-logo loading frame with progress bar — Dropbox showed all 4 visual files present, chips rendered in the round bar, but the main viewer never resolved an image. Meeting imminent, so reverted first, debug later. `origin/feat/render-viewer-perf` untouched on GitHub, ready to investigate.

## In progress / needs verification

- **publish-flag preview sign-off** — UNCHANGED from earlier today's session block below. Fred's mid-test on `b5d7df-…vercel.app`; still the highest-priority next step. Not touched this session.
- **render-viewer-perf inline-image regression debug** — origin branch (`a5b7c94`) intact. The change "inline image at Dropbox 2048, lightbox stays native" introduced the 2048 tier + `PREVIEW_2048_CACHE` (cap 24) + `fetchPreview2048` / `previewUrl` / `w2048h1536`. On CP115/SC01/R01 the inline render never appeared on the live admin viewer; needs reproduction on the existing preview deploy of that branch to confirm the regression is in the branch and not in the post-merge resolution with zoom-jank. Touched regions per the earlier merge map (main-relative): 163, 255–292, 322–342, 423–430, 816 in `AssetViewer.tsx`.

## Decisions made

- **Revert immediately, diagnose after.** Visuals broken on the admin viewer with a meeting starting is a live-production incident, not a sign-off failure — `git revert -m 1 c9a5a30` then push, before the meeting. No attempt to forward-fix or debug while clients were waiting.
- **Use empty-commit to wake a missed Vercel webhook**, only after confirming via Fred's dashboard that the deploy was genuinely missing (not just queued/building). Empty commit changes no bundle content but reissues the push event.
- **Bundle-hash change on `portal.silvershadowstudio.com/` is the authoritative green signal** when neither `vercel` nor `gh` CLI is installed. Vercel's local-vs-prod hashes diverge (different build env), so only the *change* relative to the previous live bundle is reliable — not a match with local. Confirmed by curling the SPA index and grepping `assets/index-[A-Za-z0-9_-]+\.js`.

## Open questions / things to watch

- **Why did Vercel's webhook silently miss `45ab7c8`?** It accepted the immediately-preceding `964b18e` and the immediately-following empty commit. Worth a quick check whether anything is logged on the Vercel side (project → Git → recent events) — if this is a one-off it's noise; if it recurs, the GitHub Deployments API poll becomes a required post-push check.
- **render-viewer-perf rollback is code-only.** No DB delta, no env var, no edge function deploy involved — safe to re-merge once the regression is understood and patched on the branch.
- **Merge order downstream of this session** (per the earlier merge map, still valid): flick-cache is still blocked on render-viewer-perf landing; until render-viewer-perf is re-merged, flick-cache cannot branch from main.

## Production state at session close

- **Live commit on `main`**: `9f22349` (revert of c9a5a30). Bundle `index-ZlylWlyP.js`.
- **Effective merged branches**: `fix/export-logo-white` ✓, `fix/zoom-jank` ✓. `feat/render-viewer-perf` reverted (revert lives in main; original feature branch untouched on origin).
- **No DB changes, no edge function deploys, no migrations this session.** All work was code-only on `main` plus reverts.

## Next step to resume from

- **First** — finish `publish-flag` preview sign-off (carried forward from earlier today's session block, still URGENT/IN PROGRESS). On Fred's "merge it": `git checkout main && git merge --ff-only origin/feat/round-asset-publish-flag && git push origin main`, then proceed with Task #2 (four-path `is_current=false` flip), Task #3 (index migration — explicit migration go required), Task #4 (scanner collapse removal), Task #5 (client lock).
- **Then** — debug `feat/render-viewer-perf` against CP115/SC01/R01 on its existing preview deploy. Goal: identify why the inline 2048 preview never resolved on the admin viewer despite all 4 files being present in Dropbox. Once fixed and signed off, re-merge to main — the revert in `9f22349` will not interfere (a forward merge of a fixed branch supersedes it).

---

# Session — 24 June 2026 (afternoon — publish-flag sign-off in progress + 5-task stack queued)

No merges to main this session. publish-flag preview sign-off is mid-test on Fred's machine; the stack of follow-on work is queued (TaskList #1–#5) gated on his explicit go.

## Completed

- **Diagnosed CP115/SC01 VS_Visuals scanning gap.** Files in `/CP115_Mas-dArtigny/SC01_Bedroom/VS_Visuals` weren't appearing in the portal. Two filters in `dropbox-scan-visuals/index.ts` both rejected the files:
  - Round/version regex (`:39`) requires `_R{N}_{V}.{ext}` at end → `CP115_SC01_R01_02_View01.jpg` fails (`_View01.jpg` suffix).
  - VS-segment filter (`:258`) requires `[-]VS\d*_` → `CP115_SC01_R01_01.jpg` fails (no `-VS` marker, underscores between codes).
  Fred renamed files to `CP115_SC01-VS_R01_01..04.jpg` to match. After rename, only 2 of 4 surface in the portal — explained below.
- **Diagnosed why only 2 of 4 chips appear after rename.** Two disagreeing ingestion paths:
  - `dropbox-scan-visuals` (`:270–277`) collapses to highest version per round → inserts 1 row only.
  - `dropbox-webhook` (`:363–369`) inserts 1 per file but skips files whose `dropbox_file_id` it has seen (Dropbox preserves file_id across renames).
  Net: 2 chips from mixed-path race. Real fix is downstream — Task #4 (remove scanner collapse), gated on the publish/flip/index chain landing first.
- **Reframed publish/lock design onto existing `feat/round-asset-publish-flag` branch.** Fred articulated the model:
  - Admin sees all versions of all rounds.
  - Admin picks which version(s) the client sees (1, some, or all).
  - Client picks one by a structured "this is the one" action — locks future rounds to that version.
  Maps directly onto the branch's `is_current`/`scene_token`/`set_current_round_asset` design.
- **Queued 5-task stack (TaskList).** Each blocking the next:
  1. publish-flag visual sign-off + merge (Fred's per-branch go).
  2. Flip 4 insert paths to `is_current=false` (`dropbox-scan-visuals:312`, `dropbox-api:447,460` + lookup `435-447`, `dropbox-webhook:462,477` + lookup rework `423-463`, `import-legacy-rounds:235,282`); deploy + download-verify each.
  3. Partial unique index `(scene_round_id, scene_token) WHERE is_current` migration (Fred's explicit migration go).
  4. Remove version-collapse in `dropbox-scan-visuals` so admin sees all versions.
  5. Design + build "I choose this one" client lock (new — likely `chosen_asset_id` on `scene_rounds` + RPC + activity_log entry).
- **Confirmed publish-flag branch state.** 3 commits ahead of main (`467323f` code + 2 HANDOFF docs). Both migrations (`20260623000003`, `20260623000004`) already applied on prod DB — merge is now code-only, no DB delta. Single frontend file changes (`src/components/client/AssetViewer.tsx`): admin sees all versions (gated `isAdmin && !isGhostModeActive()`), per-chip publish button, "Client sees this version" / "Client currently sees v[N]" / "Newer v[N] not yet published" labels.
- **Observed scene_token regex fall-through for Fred's naming.** The stored `scene_token` regex requires hyphen between project code and SC (`CP107-SC05-...`). Fred's files use `_` (`CP115_SC01-VS_...`), so the regex doesn't match → `scene_token` = full filename. **Practical effect**: each file is its own publish group, so multiple versions can be published simultaneously without unpublishing each other. The planned unique index becomes structurally trivial for this convention but still correct. Worth Fred deciding whether to standardise on the hyphen convention (true shot-grouping) or accept filename-as-token (every file independent).

## In progress / needs verification

- **publish-flag preview sign-off** (`b5d7df-...vercel.app`). Fred is mid-test on CP115/SC01/Round 01 — has the preview open, hit confusion when he clicked the already-published chip (no publish button — by design, the chip is already current). Test plan: click each unpublished chip → "Publish this version" button appears → click; repeat for both chips; then ghost-mode as Virgile Louis (Charles Zana) and confirm both versions are visible client-side with no admin controls. On pass → say "merge it" → run `git checkout main && git merge --ff-only origin/feat/round-asset-publish-flag && git push origin main` (no co-author, no force, no `--no-verify`).

## Pending — gated on publish-flag merge

Stack (strict order, each blocks the next — see TaskList for IDs):
1. Flip 4 insert paths to `is_current=false`.
2. Partial unique index migration.
3. Remove scanner version-collapse.
4. Design + build client "I choose this one" lock.

Optional UX follow-up once stack lands: "Publish all" / multi-select shortcut on the admin AssetViewer (today is per-chip clicks). Not a blocker.

## Decisions made

- **Publish/unpublish is per `scene_token`, NOT per round.** The branch's unique index, RPC, and UI all assume `(scene_round_id, scene_token)` grouping. For Fred's current filename convention, scene_token = full filename = each file is its own group.
- **"I choose this one" = structured action, not comment-as-side-effect.** Fred's explicit call. New button surfaces when multiple versions are published; clicking it locks the round to that version for future work. Data model still to design.
- **Stack ordering is strict.** Index can only ship after the four-path flip — otherwise the next auto-publishing insert violates the index and silently drops a delivered render (per the 24 June morning HANDOFF note).
- **Sign-off testing uses existing 2 rows on CP115/SC01/R01 — no fresh upload needed.** Both rows are legitimate; the publish toggle is independent of how they got there.

## Open questions / things to watch

- Filename convention drift: CLAUDE.md codifies `CP107-SC05-VS_R01_01.jpg` (hyphens between project/SC). Fred's actual files use `CP115_SC01-VS_R01_01.jpg` (underscore between project/SC). The scene_token regex only matches the former. Either standardise the convention or accept filename-as-token semantics. **No action this session.**
- The 2 chips for CP115/SC01/R01 are legitimate, but after Task #4 lands and a re-scan runs, expect them to become 4. The publish state on the existing 2 will persist (they keep their `is_current` values).

## Next step to resume from

- **publish-flag preview sign-off completion.** Fred resumes by publishing each unpublished chip on the preview, ghost-mode-verifying client view, and saying "merge it". On his go, run the fast-forward merge + push, then immediately start Task #2 (four-path `is_current=false` flip — own PR, no migration). That unblocks Task #3 (index migration, needs explicit migration go) → Task #4 (scanner collapse removal) → Task #5 (client lock design).

---

# Session — 24 June 2026 (viewer-branch reconciliation + zoom-jank built)

No merges to main this session except this HANDOFF. All viewer work is on branches awaiting Fred's per-branch sign-off. Nothing uncommitted.

## Completed

- **zoom-jank built + pushed** — `febc1b7` on `fix/zoom-jank` (off main `b76565a`, build green, NOT merged). Lightbox zoom/pan jank was per-wheel-tick / per-pan-move `setState` reconciling every stroke polyline + every pin's counter-scale — NOT GPU compositing. Fix: wheel + pan write the surface `transform` imperatively during the gesture and commit `scale/tx/ty` to React state once on gesture end (debounced ~140ms for wheel, pointer-up for pan). Pin counter-scale moved from per-pin inline `scale(1/scale)` to one inherited `--pin-cs` CSS var (one write → all pins). `transform`/`transition`/`willChange` owned imperatively + reconciled at rest via `useLayoutEffect`, so the crosshair's cursor-pos state during a pan can't clobber a mid-gesture DOM write; crosshair hidden + grab cursor shown while panning. Annotation coords, resolution, full-res surface, zoom math, pan-bound clamping all unchanged.
- **Viewer-branch confusion reconciled.** Earlier "no 2048 tier / no PREVIEW_2048_CACHE in the repo" was a branch-scoping error — that investigation read `fix/export-logo-white` (= main + logo tint), not `feat/render-viewer-perf`. render-perf **does** contain the 2048 inline tier + bounded cache (`PREVIEW_2048_CACHE` cap 24, `fetchPreview2048`, `previewUrl`, `w2048h1536`). Confirmed by grep on that branch.

## Viewer branch MERGE MAP (all four off main `b76565a`, independent — none built on another)

| Branch | State | AssetViewer regions (main-relative) | Migrations |
|---|---|---|---|
| `feat/render-viewer-perf` (`a5b7c94`) | pushed, awaiting sign-off | 163, 255–292, 322–342, 423–430, 816 | none |
| `feat/round-asset-publish-flag` (`467323f`+2) | pushed, awaiting approvals | 36, 47, 263–275, 585–591, 780–810 | **2 (live on prod)** |
| `fix/zoom-jank` (`febc1b7`) | pushed, awaiting feel-test | 1080–3190 (gesture/transform only) | none |
| `fix/export-logo-white` (`beccd71`) | pushed (separate, logo tint) | none | none |

- **Merge order:** render-perf → publish-flag → flick-cache (after render-perf) → zoom-jank (isolated, mergeable anytime).
- **Overlaps:** render-perf ↔ publish-flag collide only at the state/effect block **~255–292** (resolve at whichever merges 2nd). flick-cache overlaps render-perf heavily (same loading path) → must sit downstream. **zoom-jank is isolated** (gesture region 1080+, touched by no other branch) → conflict-free.

## Pending sign-offs (per-branch, Fred)

- **render-perf** — visual sign-off on its existing preview: click-through speed, 2048 quality, pins aligned, no swap-twitch. On pass → merge to main.
- **publish-flag** — needs BOTH DB approval AND the 37-group visual sign-off. Merge when both done; resolve the ~255–292 overlap with render-perf at whichever merges second.
- **zoom-jank** — feel-test on preview: smooth zoom+pan with many pins/strokes, pins screen-constant + strokes aligned DURING the gesture, placement accuracy unchanged.
- **Standing rule reaffirmed:** do not merge any branch to main without Fred's explicit go, per branch.

## flick-cache (queued, NOT started — gated on render-perf merging)

- After render-perf merges: branch from main, **native/lightbox blob cache only** (render-perf already solved the inline tier), **reuse the `PREVIEW_2048_CACHE` Map/cap/LRU idiom** (one cache pattern, not two), and **fix the misleading `dropbox-api` Cache-Control comment** (it claims POST temp-link responses are browser-cached "so repeat lightbox opens skip the round-trip" — browsers don't cache POST, so it's a no-op). Review as its own piece. Combined memory ceiling if both land: 2048 cache ~14–24 MB + native cache (cap 6) ~108 MB ≈ ~132 MB; different resolutions, no double-hold.

## Operational items (concrete pending actions)

1. **Thomas `pin_colour`** — still NULL on `account_members.d9f187d8-…`; set to `#5B7C99` (cool blue, Invitee). One-liner pending Fred's go: `update account_members set pin_colour = '#5B7C99', updated_at = now() where id = 'd9f187d8-673c-41b7-beea-2d6f888d6628';`
2. **`REVOKE EXECUTE … FROM anon`** on `account_has_signed_agreement` — one-line follow-up migration (defends in depth already via `is_account_member()`; this is hygiene).
3. **publish-flag COUPLED step** (URGENT, deliberately not done): add the partial unique index `ON round_assets (scene_round_id, scene_token) WHERE is_current` **only after** the four insert paths stop writing `is_current=true` (`dropbox-scan-visuals:312`, `dropbox-api:447,460`+flip `435-447`, `dropbox-webhook:462,477`+lookup rework `423-463`, `import-legacy-rounds:235,282`). Index-before-rework would make the next auto-publishing insert violate it and silently drop a delivered render. Until then, NEW uploads still auto-publish.
4. **flick-cache Cache-Control comment fix** — see flick-cache block above (fold into that PR).

## Prod state (shared DB — read before touching prod)

- **Thomas Zana is IN** — `account_members` on ZAN (client_invitee), agreement gate RPC live; final prod smoke-test (lands on `/` not `/sign-agreement`) still the one open verification from the 23 June block.
- **publish-flag backfill is LIVE on prod** — `scene_token` + `is_current` backfill applied (37 published / 89 not), default flipped to `false`. The **already-deployed** prod frontend filters `is_current=true`, so prod clients already see only the published (highest) version. Headline images unchanged — no content regression (verified by Fred on 660 Madison).
- **Admin republish UI is BRANCH-ONLY** — the publish control + "client sees this" badge live only on `feat/round-asset-publish-flag`, NOT merged. **Until merge, republishing a prod group requires `set_current_round_asset(uuid)` (or the equivalent group-scoped single UPDATE) run directly against the prod DB — not the UI.** Path confirmed working in a rolled-back txn this session.

## Close-out integrity (24 June)

- Working tree clean; no stashes; no untracked files.
- All six local branches in sync with their `origin/*` upstreams — nothing unpushed, nothing will be lost on close.

---

# Session — 23 June 2026 (round-uploads storage RLS drift fix)

## Completed this session

- **round-uploads storage RLS drift fixed** — `e87996b` (merge of `fix/round-uploads-member-storage-read`, migration `20260623000002_round_uploads_storage_member_select.sql`). The `round_uploads` TABLE SELECT was re-scoped to `is_account_member` in `20260424104042`, but `storage.objects` was never re-scoped — so client_invitees could read the file list (table rows) yet not `createSignedUrl` for manager-uploaded objects (image thumbnails fell back to a generic file icon in `TaskDetail.tsx`). Added a THIRD, additive `storage.objects` SELECT policy `"Members can view account round files"` (`bucket_id = 'round-uploads'` AND `is_account_member` via object→scene→project→account, keyed on `(storage.foldername(name))[2]` = sceneId, text-equality join to avoid uuid-cast errors on malformed paths). Existing `"Users can view their own round files"` (uploader) and `"Admins can view all round files"` policies left untouched. **Migration applied to prod DB and merged to main** (DB and `supabase/migrations/` now in sync). Verified under real JWTs (NOT service_role): Thomas (client_invitee `871ad934…`) 0→5 visible limestone objects; Virgile (owner/uploader `f319ba48…`) 5 unchanged; non-member 0. Confirmed live by Fred (thumbnails render for Thomas).

## Pending — AUDIT CLASS (do NOT action tonight; logged 23 June)

- **Table-vs-storage RLS drift audit (whole class).** This is the THIRD table-vs-policy drift surfaced today (agreements RLS account-scope, per-user vs account-scoped gate check, now storage-vs-table on round-uploads). **One deliberate pass: audit EVERY account-scoped re-scoping migration for a matching `storage.objects` policy, and vice versa.** Other buckets likely carry the same latent gap — check at minimum `agreements`, and any `documents` / `avatars` / `freelancer-*` / `scene-*` / `pin-attachments` buckets: does each have a SELECT policy consistent with the account-scope of its backing table? Close the class in one sweep rather than per-incident.
- **Surface swallowed signed-URL RLS denials.** `TaskDetail.tsx` (signed-URL enrichment ~`:201–206`) discards the `createSignedUrls` error and sets `signedUrl: undefined` → generic icon, with no log. Add logging (and ideally lightweight monitoring) for denied signed-URL attempts so the NEXT storage-RLS gap surfaces in telemetry instead of via a client noticing missing thumbnails.

---

# Session — 23 June 2026 (agreement gate fix + Thomas onboarding)

## Completed this session

- **CP116 cleanup** — orphan portal project "Mas d'Artigny" (`7f24c46e-…`, `account_id NULL`, `airtable_project_id NULL`, created 19 June) deleted; two-phase: full FK cascade chart verified first, then single-UUID `DELETE FROM projects WHERE id = '7f24c46e-…'`. **14 rows total removed**: 1 projects + 6 scenes (test data, names like `dfsgdfg`, `fghdj`) + 7 scene_rounds (2× SC01 reserved, 5× SCxx pending; zero assets). CP115 / ZAN untouched. Dropbox folder `CP116_Mas-dArtigny` left intact on disk. 15 orphan refs remain in `activity_log` by design (no FK from activity_log to projects.id; immutable production log).
- **Thomas Zana onboarding (portal-side)** — manual `account_members` INSERT (id `d9f187d8-…`) on the ZAN account, profile linked (`profiles.account_id` set), active invitation `10acd5cd-…` marked accepted. Role originally `'user'` (schema default), then flipped to `'client_invitee'` per the invitation's intent. `pin_colour` still **NULL** — see Pending.
- **Agreement gate — two-phase fix, both live** —
  - `23a8d2f` — Extracted `checkAccountAgreementForUser` (`src/lib/agreementStatus.ts`) as the single source of truth and swapped all three setters of `hasSignedAgreement` / gate status (`AuthContext` initial fetch, `refreshAgreementStatus`, `useAgreementGate`). Made `ProtectedRoute`'s per-user check agree with `AgreementGate`'s account-scoped check — fixes the Manager-not-personally-signed redirect loop case. **No-op for client_invitees** in production, see phase two.
  - `fc83c80` — Migration `20260623000001_account_has_signed_agreement_rpc.sql` applied to production DB. New `SECURITY DEFINER` RPC `public.account_has_signed_agreement(p_account_id uuid) → boolean`, `STABLE`, `search_path=public`, hardened with internal `is_account_member()` guard so arbitrary accounts cannot be probed; returns boolean only, never row contents. `agreementStatus.ts` now calls the RPC via `supabase.rpc()`. **Verified under Thomas's JWT** (not service_role): RPC returns `true` for him on ZAN, `false` for a random uuid, `false` for anon. Production live, bundle flipped to `index-Cn9hv7Xl.js`.
- **Diagnosed why phase one was not enough**: `public.agreements` SELECT policy is `(auth.uid() = user_id OR is_account_manager(account_id))`. A client_invitee whose Manager signed cannot SELECT the row — every prior gate trace this session that returned Virgile's row had used service_role and bypassed RLS. **Lesson codified**: always verify gate / RLS-touching behaviour under the real caller's JWT before declaring a fix done.

## In progress / needs verification

- **Live smoke test on production**: sign in as Thomas (`thomas@zana.fr`) fresh on `portal.silvershadowstudio.com` and confirm he lands on `/`, not `/sign-agreement`. Preview branch was verified by Fred before the merge; this is the final prod confirmation. ~1 minute.

## Pending

- **Thomas `pin_colour`** — still NULL on `account_members.d9f187d8-…`. Falls back to gold via `Team.tsx:278` (`m.pin_colour || GOLD`), which clashes with the Manager-gold convention now that he's an Invitee. Next free palette colour `#5B7C99` (cool blue, since Virgile's NULL is Manager-by-role). One-liner: `update account_members set pin_colour = '#5B7C99', updated_at = now() where id = 'd9f187d8-673c-41b7-beea-2d6f888d6628';` — pending Fred's go.
- **`SignAgreement.tsx` (legacy, unrouted)** — `src/pages/SignAgreement.tsx` is dead code per the `App.tsx:103` comment, but still contains the old per-user `if signed → navigate("/")` pattern. Worth deleting in a focused cleanup PR — both because it's dead and because keeping it around invites someone to wire it back up.
- **`AdminClientProfile.tsx:201`** — admin "Resend invitation" button visibility checks per-owner-user agreement state (`where user_id = account.owner_user_id`). Same drift shape as the gate but on a different state variable (`hasSigned`, not `hasSignedAgreement`); admin sees "not signed" if the owner hasn't personally signed even when a Manager has. Out of scope tonight; needs its own decision (probably switch to the same RPC, account-scoped).
- **`REVOKE EXECUTE … FROM anon`** on `account_has_signed_agreement` — Supabase's default `ALTER DEFAULT PRIVILEGES` auto-granted EXECUTE to `anon`. The function defends in depth via `is_account_member()` (returns false because `auth.uid()` is null for anon — verified in check D), but a clean explicit `REVOKE` is the right hygiene. One-line follow-up migration.
- **Version-string duplication ledger** — `'SSS-CA-PROJECT-v3.0'` / `'SSS-CA-PARTNERSHIP-v3.0'` are now in two places: `src/lib/agreements/index.ts` constants (single TS source of truth, picked up by `accept-agreement/index.ts:24` via import) AND `supabase/migrations/20260623000001_account_has_signed_agreement_rpc.sql` literal strings. When v3.1 ships, BOTH must be bumped. Documented in the migration comment block ("DUPLICATION — change together").
- **Charles Zana Airtable onboarding** — UNCHANGED. Still URGENT (preserved block below). Mid-session, `airtable-find-matching-clients` was invoked server-side as fred (via magic-link → verify dance, fully cleaned up afterwards: session globally signed out, `/tmp/*.json` deleted with `rm -P`, grep-verified no token residue on disk). **Confirmed match**: exactly one Airtable Clients row for "Charles Zana" — `recXuTLCE9Sq16b1G`, address `13 Rue De Seine · Paris · 75006`, no client_representative, has_projects = 0. The "link vs. create" decision is now mostly answered: **link to `recXuTLCE9Sq16b1G`** rather than blind-create. Still requires fresh Airtable PAT + controlled `AIRTABLE_WRITES_ENABLED` flip per the URGENT plan.
- **Team-member invite** (separate, Airtable-clean) — UNCHANGED. Still pending.
- (Earlier-session backlog from 21 / 20 / 19 / 18 June blocks below — unchanged.)

## Decisions made

- **Option B over A or C** for the agreement-gate invitee bug (Fred's call after critical RLS finding): a `SECURITY DEFINER` RPC for the boolean check, not loosening RLS on the table and not rolling back. Privacy preserved (only boolean leaves the DB; signatory_name / contents stay restricted to the existing policy).
- **Branch + preview**, not main-direct, for any change involving a DB migration. Even though the migration was applied to prod *first* (so the RPC call would not 404), the code change still went through `fix/agreement-gate-rpc` preview before Fred verified Thomas's flow and authorised the merge.
- **Always verify under the real caller's JWT** (not service_role) before declaring an RLS-touching fix done. This session's first deploy (`23a8d2f`) was technically green-on-bundle-flip but semantically a no-op for invitees because every diagnostic had been service_role. Codified above.
- **Manual `account_members` INSERT for Thomas** (rather than invoking `accept-invitation`) was the chosen tradeoff — it skipped the function's pin_colour assignment but avoided clobbering the `accepted_at` timestamp. The pin_colour follow-up is logged in Pending.

## Current state

- Working tree clean; only pre-existing untracked items (`deno.lock`, `design-refs/`).
- Local `main` will be level with `origin/main` after this commit pushes.
- Production serves `fc83c80` — agreement gate + RPC live; verified live by bundle flip + Thomas-JWT RPC check.
- **Charles Zana Airtable onboarding remains the active URGENT / IN PROGRESS item** — block preserved unchanged below.

## Next step to resume from

- **First**, the 1-min prod smoke test of Thomas on `portal.silvershadowstudio.com` (covered in "In progress").
- **Then**, the **Charles Zana Airtable onboarding** (URGENT block below). The Clients-table candidate is now known (`recXuTLCE9Sq16b1G`) so the decision is mostly resolved: **link, don't create**. Pull a fresh **Supabase access token** and the **Airtable PAT** from the password manager, flip `AIRTABLE_WRITES_ENABLED=true` with digest verification (`b5bea41b…12b`), update `accounts.airtable_client_id = 'recXuTLCE9Sq16b1G'` for ZAN before triggering, re-trigger the project sync, verify one clean Projects row created (no duplicate Clients row), then re-pause the flag.

---

# Session — 22 June 2026 (late evening — /stop refinement)

## Completed this session

- `47f1ade` — `.claude/commands/stop.md`: replaced the "update HANDOFF.md" instruction. `/stop` now **prepends** a new dated session entry at the top of the area below the first `---` (rather than replacing the session section), **explicitly preserves** any section marked URGENT / IN PROGRESS or otherwise unfinished (carry forward unchanged), and updates the **"Next step to resume from"** to reflect the true current priority. Commit-message convention (`Session <date>: <summary>`) and the clean/level git verification step are unchanged.

## Current state

- Working tree clean; only pre-existing untracked items (`deno.lock`, `design-refs/`) — unchanged.
- Local `main` will be level with `origin/main` after this commit pushes.
- **Charles Zana Airtable onboarding remains the active URGENT / IN PROGRESS item** — block preserved unchanged below.

## Next step to resume from

- Charles Zana Airtable onboarding (see URGENT block below). Pull a fresh **Supabase access token** and the **Airtable PAT** from the password manager, run the three read-only Airtable GETs to decide *link vs. create*, then a controlled re-enable of `AIRTABLE_WRITES_ENABLED=true` with digest verification (`b5bea41b…12b`) before re-triggering the sync; re-pause after.

---

# Session — 22 June 2026 (evening — tooling)

## Completed this session

- `6b57d31` — HANDOFF.md: added permanent **Resume (permanent, do not edit)** block immediately under the `# Handoff Log` title and above the first `---`. Contains the session-startup recipe: `cd`, `git pull`, `claude --dangerously-skip-permissions`, first command `cat HANDOFF.md && git status`, then ask for the state summary before acting. The block is fixed — never edit, reword, or remove it. End-of-session updates only rewrite content below the divider. (Memory entry `feedback_handoff_resume_block.md` codifies this for future sessions.)
- `4698059` — Added `.claude/commands/stop.md` (project-scoped slash command). `/stop` rewrites the session section below the first `---` (leaving the Resume block alone), commits as `Session <date>: <summary>`, pushes to `origin main`, and verifies the working tree is clean and `main` is level with origin.

## Current state

- Working tree clean; only pre-existing untracked items (`deno.lock`, `design-refs/`) — both unchanged since the start of the day.
- Local `main` is level with `origin/main` after this commit pushes.
- **The earlier-today Charles Zana Airtable onboarding remains URGENT / IN PROGRESS** — see the block immediately below. Nothing in that workstream changed this session.

## Next step to resume from

- Pick up the Charles Zana Airtable onboarding exactly where it was paused. Concretely: pull a fresh **Supabase access token** and the **Airtable PAT** from the password manager, then run the three read-only Airtable GETs described in the URGENT block below to decide *link vs. create*. Re-enable `AIRTABLE_WRITES_ENABLED=true` only with the digest-flip confirmation (`b5bea41b…12b`), re-trigger the sync, then re-pause. Do **not** trust `secrets set` without digest proof.

---

# Session — 22 June 2026

## URGENT / IN PROGRESS — Charles Zana Airtable onboarding (half-done)

Client onboarded **portal-side only**: account `ZAN` (`22db25ac`), project Mas d'Artigny / `CP115` (`d7b6f104`). Both `airtable_client_id` and `airtable_project_id` are **NULL** — the Airtable write was **SKIPPED** because `AIRTABLE_WRITES_ENABLED` was `false` the whole time (an earlier flag-flip silently failed on an expired Supabase token). Flag currently **CONFIRMED false** (live digest = `sha256('false')` = `fcbcf165…f8aa`).

**NEXT STEPS, in order:**
1. With the **Airtable PAT**, run the three read-only GETs to confirm whether a Charles Zana client/contact **ALREADY exists** in Kieran's Airtable — the Add-Client matcher suggested one ("Charles Zana, no projects").
2. **If he exists:** link the portal account to his existing Airtable client id **before** syncing (`airtable-sync-project` blind-creates — must not duplicate). **If absent:** clean create.
3. **Controlled re-enable:** set `AIRTABLE_WRITES_ENABLED=true`, then **CONFIRM** the digest changed to `sha256('true')` = `b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b`. Do **not** trust `secrets set` without digest proof — that's what silently failed.
4. **Re-trigger** the Charles Zana sync; verify **one clean** Users/Clients row + **one** Projects row, no duplicate.
5. **Re-pause:** set `AIRTABLE_WRITES_ENABLED=false`.

**CREDENTIALS NEEDED** (both from password manager — both expire / aren't on disk): fresh **Supabase access token**, **Airtable PAT**.

**Also pending:** team-member invite (separate, Airtable-clean) still to send — not started.

### Reference — verified this session (read-only, no writes, no flag change)
- `airtable-sync-contact` **upserts** Users by email (`findUserByEmail` → PATCH if found, POST if not) — safe against duplicates, **except** the email match lowercases (`:303`) while Airtable `filterByFormula =` is case-sensitive; a mixed-case stored email would still duplicate. Use `LOWER({Email})` when checking.
- `airtable-sync-project` is **match-or-link for the company/Clients record** (stored-id-first via `airtable_client_id`, then by-name search-or-create) but **BLIND-CREATES the Projects row** (unconditional POST, never reads `airtable_project_id`) — same flaw as `push-scene`. One clean create only if not already in Airtable.
- Flipping `AIRTABLE_WRITES_ENABLED` does **NOT** replay skipped writes — all paths early-return/skip-in-place, nothing is queued. No backlog flood; conversely, paused events are gone and won't auto-appear.

---

# Session — 21 June 2026 (evening)

## Completed this session

- `fb1eaed` — CLAUDE.md: codified two React component rules under "React component patterns". (1) Centre modals with a `fixed inset-0 flex items-center justify-center` wrapper, never `-translate-x/y-1/2` — a framer-motion `animate` writes an inline `transform` that overrides the translate centering classes, dropping the element bottom-right. (2) Effects that `setState` mid-async must not list that state in their own deps — the write tears the effect down (cleanup, `cancelled=true`) and a post-await guard then skips the rest. Both rules were learned the hard way this session (see next two items).
- `f81fa73` — `TaskDetail` brief panel: centred via flex wrapper (was rendering off bottom-right from the motion-transform-vs-translate bug); fixed a self-cancelling effect that left attached files stuck on "Retrieving files…" forever (the effect depended on state it set mid-flight).
- `18a267c` — `TaskDetail`: link attached files to their Dropbox shared URL (signed-URL fallback); fixed dead `getPublicUrl` links and a broken image preview.
- `a319f59` — `Portfolio`: show time-left to delivery on in-production scene cards.
- `cbca04a` — `TaskDetail`: replaced the requested/delivery text lines with a boarding-pass `RoundTimelineCard` showing live progress.
- `ac4d3b7` — `RoundTimelineCard`: smaller discreet dates (30px); moved the progress bar below the dates.
- `874be83` — `NewRoundModal`: intro copy → "Three pieces open the round." (white).
- `8079a85` — `NewRoundModal`: whole delivery-date row now toggles the calendar; show two months (supersedes the single-month picker collapse from `0ffb008` earlier today).

## In progress / needs verification

- **Vercel deploy of `main` (`8079a85`)** — confirm green in the Vercel dashboard; all evening UI changes live on `portal.silvershadowstudio.com`.
- **Browser-verify** the boarding-pass `RoundTimelineCard` live progress, the Portfolio time-left readout, and the attached-file Dropbox links (shared URL + signed-URL fallback, image preview).

## Pending

- (Unchanged — see the 21 June daytime block and the 20 June block below for the full backlog.)

## Decisions made

- **Delivery-date picker reverted to two-month layout** (`8079a85`) — the single-month collapse landed earlier today in `0ffb008` was superseded; the whole row is now the toggle target and two months render.

## Open questions / things to watch

- None new this session.

## URGENT next session

- Confirm the evening `main` deploy is green on Vercel before further frontend work.

---

# Session — 21 June 2026

## Completed this session

- Deployed `dropbox-create-scene-folder` edge function (fresh token) — download-verified byte-identical to local; `PP_Post-Production` correctly nested inside `VS_Visuals` (`:276`). Clears the carried-over URGENT deploy item.
- `c9deda4` — CLAUDE.md trimmed from 54,760 → ~33.3k chars (under the 40k context limit, was being silently truncated). All rules preserved; tree-only rules surfaced into prose (`send-transactional-email` legacy, `admin-delete-account` preserves fred@, generator SVG copy-manually, AdminActivity 2000-row limit). Previously-truncated sections (Dropbox path-root header, Airtable boundary rules, Local tooling, Activity log) now load.
- `64c1d9a` — HANDOFF: absorbed 4 backlog items that lived only in the old CLAUDE.md Pending section (Brief field in Airtable, quotation/invoice PDF generation, sidebar nav customisation, email from-address verification).
- `ebd5c4b` — CLAUDE.md: codified two linked modal rules under Design system → Rules: (1) modals close via CANCEL + ESC, never a top-right X; (2) CANCEL is always available, never gated behind form completion. The CANCEL-only convention was real intent but had never been written down — that gap is why the X slipped in on 20 June.
- `73215a8` — `NewRoundModal`: reverted the header X (`ec530e6`) and ungated the footer so CANCEL always renders. Diagnostic confirmed the trap was real — the entire footer (incl. Cancel) was gated behind `hasFloorPlan && hasCgiPackage && hasDeliveryDate`, so a mouse-only user with incomplete fields had no visible exit (ESC worked; click-outside disabled per 19 June). lucide `X` import kept (still used by the file-remove button at `:294`); Submit stays disabled via `isSubmitDisabled` + tooltip; Save Draft now reachable before completion. ESC + no-onClick backdrop unchanged. Visually approved on preview, merged to main.
- `0ffb008` — `NewRoundModal` intake refactor: (1) collapsed the delivery-date field to a single "Select ⌄" row that expands a single-month picker inline (animated height ~0.35s, reuses `renderPickerMonthGrid`, drops the two-month layout, lining+tabular numerals) — scoped to delivery mode only, booking/buffer/Monday-grid untouched; (2) added a mode-aware `N/3` progress counter beside the (unchanged) "Required —…" intro + ring→check `StateMarker` on each of the three required rows; (3) PDF-only enforcement on the CGI row (`accept="application/pdf"` + drag-drop filter with toast); (4) relabeled the Submit primary action to "Begin Round 01" (same handler, same `isSubmitDisabled` gating, same tooltip). Zero new hex/colour/font (verified: only pre-existing `#1A1814`/`#2A2820`/`#B89A6A`, `font-sans`/`font-serif`); two new lucide icon imports (`Check`, `ChevronDown`). `npm run build` green. Visually approved on preview, merged to main.

## In progress / needs verification

- **Vercel deploy of `main` (`0ffb008`)** — confirm green in the Vercel dashboard; both NewRoundModal changes are now live on `portal.silvershadowstudio.com`.

## Pending

- **Possible follow-up: divider inset + tighter vertical trim in `NewRoundModal`** — deferred from the intake refactor by design. The required rows use full-bleed negative margins (`-3rem`) to bleed the active-row gold fill to the modal edge; insetting the hairline dividers fights that fill, so it was left for a focused follow-up after seeing it rendered. Fred to decide on preview whether the inset is even wanted.
- (See 20 June block below for the rest — unchanged.)

## Decisions made

- **CANCEL-only modal close is the standing convention**, now codified in CLAUDE.md. The 20 June `NewRoundModal` X button (`ec530e6`) is reverted as superseded — it fixed a real trap, but the correct fix is ungating CANCEL, not adding an X.
- **"Begin Round 01" replaces (relabels) the existing Submit button** — not a second primary, not an inline-below-rows action. This keeps CANCEL ungated automatically and avoids two competing submit actions.
- **Landed as two clean commits on a linear history** (`73215a8` then `0ffb008`, fast-forward, no merge commits) so each change reads separately in `main`'s log. Branch stacking (`feat` on `fix`) resolved by fast-forwarding `fix` first, then `feat`. Both branches deleted local + remote.

---

# Session — 20 June 2026

## Completed this session

- `912cd8a` — Timeline Gantt: today marker (1px gold vertical line), "Today" label in date header, smart initial scroll (`MAX_AUTO_COLS=130`), shimmer skeleton loading state, empty state rule lines, right-edge fade affordance (Stage 4 of 4)
- `79440eb` — Remove `ReservationBasket` from `ClientLayout` (deferred — component preserved, just unmounted)
- `ec530e6` — `NewRoundModal`: add X close button to header — always visible, not gated behind the three required fields (Cancel was invisible until all three filled). **⚠️ REVERTED 21 June (branch `fix/newround-cancel-ungate`)** — superseded by the codified CANCEL-only + ungated-CANCEL design rules; the X solved a real trap (Cancel was gated), but the correct fix is ungating CANCEL, not adding an X. See 21 June notes below.
- `a2dc2f2` — Timeline Gantt: full-column hover highlight, top to bottom including date header; DOM-driven (no React re-render per mousemove)

All four commits are on branch `stage4/timeline-polish` — **not yet merged to main**. Awaiting Fred's visual approval on the Vercel preview before merging.

## In progress / needs verification

- **Visual approval of `stage4/timeline-polish`** — check the Vercel preview URL for this branch. Verify: today marker line, "Today" label, column hover highlight spanning date header, shimmer skeleton on load, jump-to-today button, smart initial scroll. Merge to main once approved.
- **Deploy `dropbox-create-scene-folder` edge function** — still undeployed from last session. Code is in `main` (`b482649`); live function is wrong. Needs fresh Supabase access token. Command: `SUPABASE_ACCESS_TOKEN=<fresh> npx supabase functions deploy dropbox-create-scene-folder --project-ref oodhsoiwnqxcimzmzick --no-verify-jwt`

## Pending

- **Merge `stage4/timeline-polish` → main** after visual approval.
- **Refresh Supabase access token** — expired (`~/.zshrc` token 401s). Get from Supabase Dashboard → Account → Access tokens.
- **Browser-verify the full Round Request Modal refactor** — walk through floor plan upload, CGI package upload, delivery date selection, new X close button at top-right, Cancel, ESC.
- **Browser-verify legacy round import** (SC09, SC05, empty VS_Visuals) — URGENT before using Add Scene in production.
- **Kieran reconciliation (Airtable)** — 25 portal `airtable_record_id` stubs need linking to Kieran's real `SC{N}-R{round}` rows. Three options: (A) Kieran fills stubs, (B) re-link record IDs manually, (C) overlay matches by name pattern. Decision pending Kieran meeting.
- **Re-enable Airtable writes** — after reconciliation only. Set `AIRTABLE_WRITES_ENABLED=true` in Supabase Dashboard → Settings → Edge Functions → Secrets.
- **Test Client account** ("Test Client Company", `5faeeafa`) — not cleaned up.
- **Quotation number auto-generation** — `WIN-001` style from `client_code` + sequence.
- **Clean up test invoices** before going live.
- **Client correction flow** — pins → submit corrections → auto-create Round 02.
- **New commission brief flow** — 3-step overlay from idle state.
- **Airtable inbound webhook** — `pull-status` is manual only.
- **Pre-launch ghost mode test** — walk full client flow before invites go out.
- **`ReservationBasket`** — preserved in `src/components/client/ReservationBasket.tsx`, deferred.
- **Brief field in Airtable** — Kieran needs to add a `Brief` field to the Tasks table for instructions sync to work. _(migrated from CLAUDE.md Pending)_
- **Quotation + invoice PDF generation** — edge functions using `_shared/pdfUtils.ts` design config not yet built; PDFs currently client-side only. _(migrated from CLAUDE.md Pending)_
- **Sidebar nav customisation** — finalise which nav items appear per user type; hide admin-only/unbuilt routes from clients. _(migrated from CLAUDE.md Pending)_
- **Email from-address** — confirm `portal@silvershadowstudio.com` (used by `airtable-auto-sync`) is verified in Resend. _(migrated from CLAUDE.md Pending)_

## Decisions made

- **Stage 4 Gantt on preview branch** — convention confirmed: all Gantt polish work stays on `stage4/timeline-polish` until Fred approves visually on Vercel.
- **Hover highlight is DOM-driven** — `hoverColRef` updated via direct `.style` writes in `onMouseMove`, not React state, to avoid re-renders at 60fps.
- **`NewRoundModal` X button always visible** — overrides the previous design where Cancel was gated behind completing all three required fields. Escape still works as secondary exit. **⚠️ SUPERSEDED 21 June** — see below.

## Open questions / things to watch

- **`stage4/timeline-polish` hover highlight covers sticky date header** — the overlay is `zIndex: 9`, one above the sticky header (`zIndex: 8`). The semi-transparent gold highlight blends with the header background. Looks good in theory but needs visual confirmation on the preview.
- **Supabase token still expired** — blocks edge function deploys and `scripts/sql.sh`. Refresh before any backend work.

## URGENT next session

1. Visual-approve `stage4/timeline-polish` on Vercel preview → merge to main.
2. Deploy `dropbox-create-scene-folder` with a fresh Supabase token.

---

## ⚠️ AIRTABLE WRITES PAUSED (AIRTABLE_WRITES_ENABLED=false)

push-scene was creating duplicate Task stubs in Kieran's base (25 confirmed: 9 real CP107 scene stubs + 16 test/junk rows, all with null deadline + null manager, shadowing Kieran's real `SC{N}-R{round}` production rows). All Airtable writes disabled pending reconciliation with Kieran.

**What is paused:** airtable-sync (push-scene, push-status), airtable-auto-sync (round_created / status_changed / instructions_submitted Airtable writes), airtable-sync-contact, airtable-sync-project. Emails and Slack from airtable-auto-sync still fire.

**What still works:** All reads — timeline-airtable-overlay, pull-status, probe-records, get-fields, get-config. Timeline Gantt reads Airtable normally.

**Re-enable only after:** push-scene is fixed to match Kieran's existing `SC{N}-R{round}` rows instead of creating new stubs (requires reconciliation strategy agreed with Kieran). To re-enable: set `AIRTABLE_WRITES_ENABLED=true` in Supabase Dashboard → Settings → Edge Functions → Secrets. No redeploy needed.

---

# Session — 19 June 2026

## Completed this session

- `3644402` — Round request modal: horizontal rule + 64px padding above button row (Pass 13)
- `89877b4` — Round request modal: disable click-outside dismissal; ESC key added (Pass 14)
- `b482649` — dropbox-create-scene-folder: nest PP_Post-Production inside VS_Visuals
- `477fa09` — Merge `refactor/round-request-clarity` into `main` (all modal passes now in production)

## In progress / needs verification

- **Deploy `dropbox-create-scene-folder` edge function** — the code fix is in `main` (`b482649`) but the Supabase access token in `~/.zshrc` is returning 401. The live edge function still has the old structure (PP_Post-Production at scene root). Needs a fresh token to deploy. Command: `SUPABASE_ACCESS_TOKEN=<fresh> npx supabase functions deploy dropbox-create-scene-folder --project-ref oodhsoiwnqxcimzmzick --no-verify-jwt`

## Pending

- **Refresh Supabase access token** — expired (`~/.zshrc` token 401s). Get a new one from Supabase Dashboard → Account → Access tokens. Update `~/.zshrc` for future sessions.
- **Browser-verify the full Round Request Modal refactor** — all 14 passes are now in production. Walk through: floor plan upload, CGI package upload, delivery date selection, progressive disclosure revealing footer, ESC to close, Cancel button, backdrop click (should do nothing).
- **Browser-verify legacy round import** (SC09, SC05, empty VS_Visuals) — URGENT before using Add Scene in production.
- **Timeline Gantt build** — diagnostic done last session, bar-mapping strategy clear.
- **Test Client account** ("Test Client Company", `5faeeafa`) — still exists, not cleaned up.
- **Quotation number auto-generation** — `WIN-001` style from `client_code` + sequence.
- **Clean up test invoices** before going live with real clients.
- **Client correction flow** — pins → submit corrections → auto-create Round 02.
- **New commission brief flow** — 3-step overlay from idle state.
- **Airtable inbound webhook** — `pull-status` is manual only.
- **Pre-launch ghost mode test** — walk full client flow before invites go out.

## Decisions made

- **Modal refactor on a feature branch, merged to main at end** — `refactor/round-request-clarity` carried Passes 1–14; merged cleanly. Pattern to reuse for future multi-pass visual work.
- **Click-outside dismissal disabled** — modal holds state across accidental misclicks. ESC is the no-UI exit; Cancel is the explicit UI exit (visible once Required is complete).
- **PP_Post-Production nests inside VS_Visuals** — confirmed from Dropbox screenshot. Edge function updated; awaiting deploy.

## Open questions / things to watch

- **Supabase token expired** — blocks any edge function deploy or `scripts/sql.sh` queries. Refresh before any backend work next session.

## URGENT next session

1. Deploy `dropbox-create-scene-folder` with a fresh Supabase token — the code is right but the live function is still wrong.
2. Browser-verify the full modal refactor and legacy round import.

---

# Session — 18 June 2026

## Completed this session

### Timeline Gantt — scheduling data diagnostic (no code)

Full audit of all scheduling date data across Supabase and Airtable before building the new admin horizontal Gantt view. No code was written.

**Key findings — Supabase `scene_rounds`:**

- `start_date` / `end_date` — set ONLY on BA-mode booked rounds and Dropbox-triggered review rounds. Legacy rounds (`is_legacy=true`) have NULL for both. The existing timeline already filters `.not("start_date", "is", null)` so legacy rounds are invisible there.
- BA-mode booking: `start_date` = chosen Monday midnight UTC, `end_date` = Monday + 7 days. On Dropbox delivery, `end_date` is overwritten to the computed Friday 14:00 review deadline for the production round. The sibling review round (`kind='review'`) gets its own `start_date` (delivery timestamp) and `end_date` (same Friday 14:00).
- `delivery_due_at` — pulled from Airtable's Deadline field via `pull-status`; also written by `airtable-auto-sync` if Deadline is already set when round_created fires. Sparse.
- `delivered_at` / `approved_at` — point-in-time milestones; populated for all delivered/approved rounds including legacy.
- `booking_payments` — only financial dates (`created_at`, `paid_at`). No production scheduling dates.
- Non-BA manually-created rounds: `start_date` / `end_date` are NULL unless Dropbox delivery fires or admin sets them manually.

**Key findings — Airtable Tasks:**

- `Deadline` (YYYY-MM-DD) — only date field on Tasks. No start date exists anywhere in Airtable. Airtable can supply a deadline milestone or a forward-looking bar (today → deadline), but not a true start→end bar.
- `Last Modified Time Status` — auto-timestamp of last status change; closest proxy to "went DONE at."
- `Accountable to` — linked record to Airtable Users table. Manager/freelancer assignment. NOT read by any portal code today. Resolution requires a second API call (or a one-shot Users table list) to get the name string.
- `Round` single-select field exists in Airtable but `field_round` is blank in the config — not mapped.
- Scene Manager Day Logs: NOT wired to the portal at all. Would need a new table ID secret and read path. Buildable but a separate work item.

**Join path confirmed:** `scenes.airtable_record_id` → direct GET `/v0/{baseId}/{tableId}/{recordId}`. For bulk timeline load: one paginated LIST of the Tasks table (1–2 API calls for a typical base), join client-side. Rate limit (5 req/s) is not a concern with a 5-minute cache matching the `airtable-list-models` pattern.

**Write-pause flag:** Does not exist. The question is moot — no such gate is in the codebase.

**CP106 (660 Madison) side-by-side:**
- Supabase: `start_date=2025-09-15, end_date=2025-09-22, delivered_at=2025-09-22, status=approved` for both SC09 and SC05 R01 — set manually via migration `20260505093341`. Timeline can already draw this bar.
- Airtable: Deadline date unknown (may or may not match Sep 22), Status = "🟢 DONE", manager via `Accountable to` linked record. No start date.

**Supabase token expired:** The hardcoded token in `scripts/sql.sh` returned 401 — live SQL count queries couldn't run. Token needs refreshing from Supabase dashboard → Account → Access tokens before next SQL diagnostic.

**Bar-mapping design conclusion:**
| Source | Can draw | Missing |
|---|---|---|
| Supabase BA-mode | True start→end production + feedback bars | Nothing |
| Supabase non-BA / Dropbox-delivered | Point-in-time milestones only | No production start |
| Supabase legacy | Delivered/approved milestones | NULL start_date/end_date |
| Airtable Tasks | Deadline milestone, DONE timestamp, manager dot | No start date |
| Airtable Day Logs | Days-worked bars | Not wired to portal yet |

## In progress / needs verification

Carried from 12 June session:

- **Browser-verify AssetViewer perf + interaction fixes** (`73899d5`) — thumbnail during load, no lag at scale=1, close/pin-delete at zoom > 1.
- **Browser-verify legacy round import** (SC09, SC05, empty VS_Visuals) — URGENT before using Add Scene in production.

## Pending

### New — Timeline Gantt
- **Build the horizontal Gantt view** — design reference exists; diagnostic done. Bar-mapping strategy now clear.
- **Airtable Tasks bulk-fetch for timeline** — new edge function or extension of existing pattern; 5-min cache; returns deadline + manager + status for all scenes with an `airtable_record_id`.
- **Manager name resolution** — needs Airtable Users table one-shot fetch to map linked-record IDs to names. Cache alongside Tasks fetch.
- **Day Logs integration** — deferred; separate work item.

### Carried forward
- **Browser-verify legacy round import** (SC09, SC05, empty VS_Visuals) — URGENT before using Add Scene in production
- **Test Client account** ("Test Client Company", account `5faeeafa`) — still exists, not cleaned up
- **Quotation number auto-generation** — `WIN-001` style from `client_code` + sequence
- **Clean up test invoices** before going live with real clients
- **Client correction flow** — pins → submit corrections → auto-create Round 02
- **New commission brief flow** — 3-step overlay from idle state
- **Airtable inbound webhook** — `pull-status` is manual only
- **Pre-launch ghost mode test** — walk full client flow before invites go out

## Decisions made

- **Gantt toggle design confirmed:** Supabase toggle = duration bars (where `start_date` non-null); Airtable toggle = deadline pins and manager dots overlaid. Independent per source.
- **Legacy rounds excluded from Gantt by design** — they have NULL `start_date`/`end_date` and only milestone data. Could add a separate "legacy milestone" layer later if needed.
- **Do not use `supabase.functions.invoke` for Airtable timeline fetch** — same rule as `dropbox-api`: use direct `fetch` with explicit headers if query params are needed.

## Open questions / things to watch

- **What is Airtable's actual Deadline coverage?** The token expiry prevented live SQL + we can't inspect Airtable directly. Once the Supabase token is refreshed, run: `SELECT COUNT(*) FROM scene_rounds WHERE delivery_due_at IS NOT NULL` to see how many rounds have a synced Deadline.
- **CP106 Airtable Deadlines** — unknown whether Kieran entered Sep 22 2025 or something else. Pull-status on SC09/SC05 would reveal this.
- **Manager dot feasibility** — `Accountable to` linked records require a Users table lookup. Verify the Airtable PAT has read access to the Users table (it's a system table — may require explicit permission).

## URGENT next session

1. Refresh the Supabase access token (`scripts/sql.sh`) — expired this session.
2. Browser-verify AssetViewer fixes and legacy round import before any client-facing use.

---

## How to use this file

This is the rolling session log. Each session appends a new block at the top. `CLAUDE.md` carries the stable rules, architecture, and migration history; `HANDOFF.md` carries the moving parts: what shipped, what's mid-flight, what's pending, and what was learned.

**Promotion policy.** At the end of each session, review findings in HANDOFF.md. When a finding has stabilised into a durable rule, architectural decision, or piece of stable context, promote it to `CLAUDE.md`. HANDOFF.md should not accumulate rules — it is for state in motion. CLAUDE.md should not accumulate session noise — it is for rules at rest.

---

# Session — 17–18 June 2026

## Completed this session

### AccountList: JSX syntax fix — teamAddMode ternary (`d38d823`)
Missing `: null` else-arm in the four-way `teamAddMode` ternary was causing Vite/esbuild to fail silently. Vercel was serving the previous successful build with no visible error. Fix: added `: null` at line 1166 of `AccountList.tsx`. `npm run build` confirmed clean before push.

### CLAUDE.md: Vercel silent fallback rule codified (`628f834`)
Added hard rule: "Always run `npm run build` locally before pushing major frontend changes." `tsc --noEmit` does not catch all esbuild syntax errors; `npm run build` is authoritative. Rule also notes Vercel silently serves stale build on failure.

### Airtable base schema audit — full boundary map completed (`af009cc`)
Fetched full schema via `airtable-schema-dump` diagnostic function (deployed `--no-verify-jwt`, read-only). Raw JSON saved to `airtable-schema.json` (gitignored); human-readable summary at `airtable-schema-summary.md` (gitignored). Key findings:
- 22 tables / 552 fields
- Portal writes to 3 tables: **Tasks**, **Clients**, **Projects**
- Portal reads from 2 more: **Users**, **Models**
- 17 tables completely untouched (Kieran's exclusive domain)

### Airtable corruption root cause identified — `airtable-sync-contact`
The original audit misclassified `airtable-sync-contact` as read-only on Users. It **writes** to Users (PATCH or POST) on every invocation. Specifically: hardcodes `role: "Client"` unconditionally, sets `Clients` and `Company` linked fields. No guard against overwriting production team members.

`admin-create-client` fires `airtable-sync-contact` fire-and-forget in both `invite` and `provision` modes. Yesterday at 15:31 UTC, `admin-create-client` ran for `mvstudioarq@gmail.com` (activity log: `invite_sent`), which triggered `airtable-sync-contact`, which found Maycon's existing Airtable Users record by email and corrupted it: Role → "Client", Clients/Company fields → client company record ID.

## In progress / needs verification

- **All three add-member flows need browser verification** — the gear icon, 3-option modal, template picker, and pre-signed upload were blocked by the now-fixed JSX syntax error. They have never been live. Verify each path works end-to-end before real use.
- **AssetViewer perf + interaction fixes** — still unverified in browser (carried from 12 June session).

## Pending — URGENT before next action

- **`airtable-sync-contact` fix: awaiting Kieran meeting** — DO NOT SHIP until Fred returns with agreed guard behaviour. The corruption mechanism (`role: "Client"` unconditionally overwriting any matched Users row) is fully understood. Fix is straightforward but Kieran must approve the guard logic (e.g. skip if matched record's Role is a team role; or never write Role at all; or require explicit opt-in flag).
- **Airtable writes remain paused** — do not re-enable `airtable-sync-contact` calls until the fix is live.
- **Maycon's Users record in Airtable** — Kieran and Fred to fix manually together. Do not touch from the portal.

## Pending (ongoing)

- **Scene drag-reorder removed from Timeline in Gantt rebuild** — only controlled display order, no data loss. Scenes now display in creation order. Revisit if needed.
- **Browser-verify legacy round import** (SC09, SC05, empty VS_Visuals)
- **Test Client account** ("Test Client Company", account `5faeeafa`) — still exists, not cleaned up
- **Quotation number auto-generation** — `WIN-001` style from `client_code` + sequence
- **Clean up test invoices** before going live with real clients
- **Client correction flow** — pins → submit corrections → auto-create Round 02
- **New commission brief flow** — 3-step overlay from idle state
- **Airtable inbound webhook** — `pull-status` is manual only
- **Pre-launch ghost mode test** — walk full client flow before invites go out

## Decisions made

- **`airtable-sync-contact` must not write `role: "Client"` unconditionally.** Guard logic to be agreed with Kieran before implementing. Options: (a) skip write if matched row has a non-client Role; (b) remove Role write entirely; (c) require explicit `overrideRole` flag from caller.
- **`airtable-schema-dump` function stays deployed** — it is read-only, requires anon key, returns only schema metadata. Acceptable as a permanent diagnostic endpoint.
- **Vercel silent fallback is a standing risk** — confirmed with a real incident. `npm run build` must be run locally before every frontend push from now on.

## Open questions / things to watch

- Is `mvstudioarq@gmail.com` Maycon himself (accidentally onboarded as client) or a different person whose email happened to collide with Maycon's Airtable row? The 33+ login retries suggest password confusion — consistent with an unexpected invite.
- The `airtable-sync-contact` Users write also creates NEW Users rows if no email match found. When a real client is onboarded, this adds them to Kieran's Airtable Users table (which is his team roster). That may be intentional (Kieran wants clients visible there) or may pollute the table. Confirm intent with Kieran during the fix meeting.
- `fred+testteam2@silvershadowstudio.com` was invited via the resend mode (no Airtable write). Password set correctly. This test user exists in the DB — clean up if no longer needed.

## URGENT next session

1. Receive Kieran-agreed fix spec for `airtable-sync-contact` guard and implement it.
2. Browser-verify the three add-member flows (gear icon → template modal, invite with template, pre-signed upload).
3. Browser-verify AssetViewer fixes.

---

# Session — 12 June 2026

## Completed this session

### AssetViewer: fullscreen centring fix confirmed working (`28752df`)
Fred confirmed commit `28752df` fixed the image position (was pushed-right with black void on left at 4K). Root cause was the `will-change-transform` wrapper div being sized by the in-flow placeholder (~640px), not the full-res image (3055px). Fix: full-res img promoted to in-flow (`block`), placeholder became `absolute` overlay. Confirmed working.

### AssetViewer: performance + interaction regression diagnosed and fixed (`73899d5`)
`28752df` introduced a performance regression (lag, broken close/pin-delete). Four fixes shipped:

1. **Conditional `will-change: transform`** — `will-change-transform` class removed. `willChange` style now set to `"transform"` only when `isPanning || scale > 1`; otherwise `"auto"`. Prevents browser promoting the full 3055×2160 image (~26 MB at DPR=1, ~105 MB at DPR=2) to a permanent GPU compositor layer that forced recomposition on every cursor move.

2. **Button click pass-through at scale > 1** — `onPointerDown` on the container called `e.preventDefault()` when `scale > 1`, which suppressed the `click` event on child buttons (close button, pin delete). Fix: bail early with `if ((e.target as HTMLElement).closest("button")) return` before `e.preventDefault()`. Covers close button, pin marker buttons, toolbar — anything inside a `<button>` element.

3. **Placeholder restored during streaming load** — After `28752df`, the placeholder was `absolute inset-0 m-auto` inside the `will-change-transform` div, which was 0×0 when `fullRes.src = undefined` (during download). The placeholder collapsed to 0×0 and was invisible. Fix: placeholder reverted to `block` (in-flow) while `!fullResLoaded`, keeping the div at 640×480 and showing the thumbnail. Full-res is `absolute inset-0 m-auto opacity-0` while loading with a placeholder (out-of-flow, invisible, `onLoad` still fires). On load, placeholder unmounts, full-res switches to `block opacity-100` (correct dimensions, 300ms fade).

4. **Debug console.log removed** — `useEffect` that logged `[LightboxDebug]` on every `fullscreenchange` removed.

## In progress / needs verification

All four AssetViewer fixes need browser testing in sequence:
- Open lightbox → low-res thumbnail visible during streaming load
- Move cursor at scale=1 → no lag
- Zoom in → drag pan → smooth
- Zoom in → click ✕ close → closes (was broken at scale > 1)
- Zoom in → drop a pin → click × delete → confirm dialog appears (was broken at scale > 1)
- Zoom back out → image correctly centred

The legacy round import browser tests from the previous session remain unverified (carried forward).

## Pending

(Carried forward — unchanged from previous session)
- **Browser-verify legacy round import** (SC09, SC05, empty VS_Visuals) — URGENT before using Add Scene in production
- **Test Client account** ("Test Client Company", account `5faeeafa`) — still exists, not cleaned up
- **Quotation number auto-generation** — `WIN-001` style from `client_code` + sequence
- **Clean up test invoices** before going live with real clients
- **Client correction flow** — pins → submit corrections → auto-create Round 02
- **New commission brief flow** — 3-step overlay from idle state
- **Airtable inbound webhook** — `pull-status` is manual only
- **Pre-launch ghost mode test** — walk full client flow before invites go out

## Decisions made

- **`will-change-transform` should be conditional, not permanent** on large image wrappers. At scale=1 idle the compositor layer is the full decoded image size. Only promote on `isPanning || scale > 1`.
- **`e.preventDefault()` on container `onPointerDown` must not fire when target is a `button`**. The container-level pan gesture intercept must always exempt interactive children. Use `closest("button")` as the guard — it covers icon children inside buttons too.
- **Placeholder must be in-flow (block) while loading** to correctly size the wrapper div, keeping GPU layer small during download. Full-res transitions from `absolute opacity-0` (out-of-flow, loading) → `block opacity-100` (in-flow, loaded). This is the correct three-state structure; avoid collapsing it to a two-state.

## Open questions / things to watch

- The `closest("button")` guard on `onPointerDown` means panning can't START from a button element when scale > 1. This is intentional and correct — buttons should always be clickable. If a future draggable control is added inside the lightbox that is not a `button`, this guard won't cover it.
- The placeholder `absolute inset-0 m-auto opacity-0` during loading is inside a 640×480 div — it renders at 640×480 (not 3055×2160) with `object-contain`. Invisible due to opacity. `onLoad` fires correctly regardless of rendered size. The div resizes to full image dimensions when `fullResLoaded` flips; this is an instant layout change under a 300ms opacity transition, so the user never sees the jump.

## URGENT next session

Browser-verify AssetViewer perf + interaction fixes (zoom-in close, zoom-in pin delete, no lag at scale=1) and legacy round import browser tests before any client-facing use.

---

# Session — 10 June 2026 (operational cleanup)

## Completed this session

### AdminProjects: new scene navigates immediately on create/link (`3c371d2`)
After creating or linking a scene, the UI now navigates into the new scene immediately — no manual click required. `fetchData` gained a `{ silent?: boolean }` flag; background refreshes after scene creation skip the full-page loader. `handleCreateScene` now also returns the round ID from the INSERT so Round 01 is visible in the scene view straight away.

### CP106 duplicate scenes deleted (direct SQL, no migration)
Three duplicate scenes under "660 Madison" (CP106) removed via `DELETE FROM scenes WHERE id IN (...)`. Cascade cleaned scene_rounds + round_assets.

- `601b47fc` — "Master Bedroom" (0 rounds, no Airtable record) — clear junk
- `760248de` — "Living-Kitchen" (0 rounds, no Airtable record, SC05 code conflict) — abandoned link attempt
- `a0848776` — "Master Bedroom" (1 round, 2 assets identical Dropbox paths to canonical `1df3bd04`) — duplicate import

Canonical scene retained: `1df3bd04` "09 - Master Bedroom" (SC09, Airtable `recqkNUUI2ryDdt3M`, SC09_Master-Bedroom, 1 approved round, 2 assets).
No Dropbox files touched. No Airtable Tasks touched. No triggers fire on scenes DELETE.

### Test/junk projects deleted (direct SQL, no migration)
Four junk projects removed via `DELETE FROM projects WHERE id IN (...)`. Cascade cleaned all child scenes, rounds, and assets.

- CP118 "660 Madison Avenue" (`09149f39`) — no scenes, stub owner
- CP119 "660 Madison Avenue" (`30d2644f`) — no scenes, stub owner
- CP120 "Madison" (`6c5eb276`) — junk scenes "54654", "dfgdsdf", "sdfqsd"; one orphaned Airtable record `rec5B734LTJyXnAx6` left in Airtable (acceptable)
- CP115 "Madison Residence" (`56658b44`) — test seed data from 26 May session; 6 scenes, 13 rounds, 1 asset, all test

## Pending

- **Test Client account not cleaned up.** "Test Client Company" (account `5faeeafa`, user `f7ec90ec`) still exists with 1 signed test agreement and auth user. The project (CP115) is gone but the account remains. Delete via `admin-delete-account` edge function or retain for future UI testing — your call.
- **Inline scene delete on AdminProjects** — delete capability currently only exists on AdminScenes page via SceneCard.tsx:341. Adding it to the AdminProjects drill-down view is a separate future task.
- **CP120 "dfgdsdf" Airtable record** (`rec5B734LTJyXnAx6`) is now orphaned in Airtable — no portal scene points to it. Can be deleted manually from Airtable if Kieran wants to tidy up.

## Decisions made

- Hard DELETE (not soft archive) is the right approach for duplicate/junk scene cleanup. No triggers fire, no Dropbox or Airtable side effects. The existing "Admins can delete scenes" RLS policy covers it.
- `activity_log.scene_id` has no FK constraint — log entries for deleted scenes remain as dangling references (by design; the log is append-only and immutable).

---

# Session — 10 June 2026 (continued)

Continuation of the same calendar day. PWA promotion + Add Scene diagnostic + legacy round import build.

## Completed this session

### CLAUDE.md: PWA session learnings promoted (`f84c7d1`)
Candidates 1–4 from the 25 May PWA session applied to CLAUDE.md: new `## PWA (installable portal)` section, Vercel afterFiles routing note, `scripts/generate-pwa-icons.mjs` local tooling bullet, project structure tree additions.

### Add Scene zero-match diagnostic + fix
Root cause 1: `dropbox-api` had `search-scene-folders` in source but was never deployed after `9efe651`. Deployed; download-verified.
Root cause 2: CP106 project rows stored `dropbox_folder = CP116_660-Madison` (wrong folder). CP116_660-Madison does not exist in Dropbox (phantom path). Deleted duplicate row `ff69f879`, updated `18547558` to `project_code='CP106', dropbox_folder='/00_Production/PRD01_Client-Projects/CP106_660-Madison'`.
Dropbox audit: full PRD01_Client-Projects listing shows CP088–CP115 as real project folders; no CP116–CP128 phantom folders exist. CP113 and CP115 have portal `dropbox_folder` mismatches (documented in Pending).

### Decision: Option B — legacy round import (`13f313b`)
Historical rounds from VS_Visuals imported as read-only delivered history on scene-link. Option A ("don't import") retracted.

### Migration `20260610000001_scene_rounds_legacy.sql` (applied + committed)
`ALTER TABLE scene_rounds ADD COLUMN is_legacy BOOLEAN NOT NULL DEFAULT FALSE, ADD COLUMN legacy_source_path TEXT`

### Edge function: `import-legacy-rounds` (new, deployed, download-verified)
Takes `{ scene_id }`. Uses `scenes.dropbox_folder` directly (no prefix search). Lists `<dropbox_folder>/VS_Visuals/`, parses filenames via `/_R(\d+)_(\d+)\.(jpg|jpeg|png|tiff|tif)$/i` (no `-VS` gate — trust folder location). Groups by round number. Inserts `scene_rounds` rows: `kind='production', status='approved', is_legacy=true, delivered_at/approved_at = min(server_modified) across round files`. Inserts one `round_assets` row per JPG. Idempotent per `(scene_id, round_number, is_legacy=true)`. Returns `{ rounds_created, assets_created }`. Skips cleanly when VS_Visuals doesn't exist.

### Edge function: `dropbox-scan-visuals` — VS variant filter fixed (`13f313b`)
`includes("-vs_")` → `/[-]VS\d*_/i.test(...)`. Previously silently skipped files with variant-numbered suffixes (`VS01_`, `VS02_`). Deployed, download-verified at line 258.

### Frontend: legacy badge treatment (`13f313b`)
- `Portfolio.tsx`: `is_legacy` added to `SceneRound`, included in scene_rounds SELECT, threaded into `siblingRounds` mapping and as `isLegacy` prop on `TaskDetail`.
- `TaskDetail.tsx`: `isLegacy` prop + `is_legacy` on sibling tabs type. "· Legacy" badge (`text-[9px] text-foreground/35`) on in-production sibling tabs. "Delivered before portal · {d MMM yyyy}" eyebrow above `AssetViewer` when `isLegacy && deliveredAt`.
- `AssetViewer.tsx`: `is_legacy` on sibling tabs type, `isLegacy` prop. "· Legacy" badge on delivered-view round tabs.

### Fire-and-forget wired in `handleLinkSceneDropbox` (`13f313b`)
`import-legacy-rounds` called after `airtable-sync push-scene`. Same `.catch()` pattern. Admin links a scene → legacy rounds import silently in background.

## In progress / needs verification

- **Browser test — 660-Madison → SC09 (Master Bedroom)**: Link scene, wait ~5s, refresh. Expect Round 01 with `· Legacy` tab badge and "Delivered before portal" header. 8 `.max` files should produce zero assets (extension filter); 2 R01 JPGs should produce 1 round row + 2 asset rows.
- **Browser test — 660-Madison → SC05 (Living Kitchen)**: Expect Round 03 + Round 04 with all JPG variants as separate `round_assets` (SC05A-VS01, SC05A-VS02, SC05B-VS01, SC05B-VS02, SC05B-VS_). The SC04A-prefixed file in SC05's VS_Visuals should import under Round 04 (trust folder location).
- **Browser test — scene with empty VS_Visuals**: Expect no rounds created, no error.
- **New Project modal parallel search**: Still not browser-tested (carried from earlier today).

## Pending

### Known gotchas / operational debt

- **CP113 / CP115 `dropbox_folder` drift**: Portal projects table may drift from Dropbox folder reality. CP113 (`CP113_Test-Project` in DB vs `CP113_Park-Modern` in Dropbox) and CP115 (`CP115_Madison-Residence` in DB vs `CP115_unnamed` in Dropbox) both have portal rows pointing at folder paths that don't match real Dropbox folders. These rows will silently return zero matches in the Add Scene flow. Worth a future audit script: `SELECT` every `projects.dropbox_folder`, check via Dropbox API if the folder exists with that name, surface mismatches. Not urgent — just operational debt from earlier test data.

(Carried from previous sessions)
- **Quotation number auto-generation** — `WIN-001` style from `client_code` + sequence; currently manual
- **Clean up test invoices** in DB before going live with real clients
- **Stripe webhook HMAC verification** — tech debt; currently trusts all `checkout.session.completed` events
- **Client correction flow** — round review with pins, submit corrections, auto-create Round 02
- **New commission brief flow** — 3-step overlay from idle dashboard state
- **Airtable inbound webhook** — `pull-status` is manual only
- **Pre-launch ghost mode test** — walk through full client flow as each active client before invites go out

## Decisions made

- **Option B: legacy rounds imported as read-only history on scene-link.** `is_legacy=true, status='approved'`. No booking/payment state. Naturally excluded from ReservationBasket, expire-reservations, and booking checkout by their status/NULL fields. Option A (don't import) was trialled and retracted — empty round list on a scene with real delivered work creates a misleading client experience.
- **No Round 01 for Dropbox-linked scenes**: Scenes onboarded from Dropbox already have historical VS_Visuals content. Auto-creating Round 01 would set `status: pending` against work that may already be delivered. Admin adds rounds manually via the existing booking flow.
- **Historical round import — Option A RETRACTED**: The "don't import legacy rounds" decision is reversed. Option B (import as read-only delivered history) is inbound. Rationale: empty rounds list on a scene with real delivered work in Dropbox creates a misleading client experience. See Option B implementation.
- **`supabase.functions.invoke` can't pass URL query params**: `dropbox-api` routes via `?action=...`. Dropbox search actions in AdminProjects.tsx use direct `fetch` with explicit `Authorization` + `apikey` headers derived from `supabase.auth.getSession()` + `SUPABASE_URL` + `SUPABASE_PUBLISHABLE_KEY` exports.
- **Linked-project bypass requires no migration**: `project_code` or `dropbox_folder` non-null on INSERT is the skip signal. Both trigger guards check both fields.

## Open questions / things to watch

- `import-legacy-rounds` uses `scenes.dropbox_folder` (the Dropbox API path). If this column is NULL on a linked scene (shouldn't happen via the new link flow, but possible for older scenes), the function skips cleanly and returns `skipped: no_dropbox_folder`. Watch for this on any older scenes.
- Legacy rounds get `delivered_at` = earliest `server_modified` across files in the round. This is the file's last-modified time in Dropbox, not necessarily when it was first delivered to the client. Close enough for historical display purposes; not reliable as an audit timestamp.
- Dropbox Business team accounts may require a different web URL format — `https://www.dropbox.com/home` works for personal; team accounts sometimes need the namespace path. Verify before shipping the URL to clients.
- `airtable-find-matching-projects` reads up to 200 Airtable records (2 pages) to find the max project number. If the base grows beyond 200 projects, the highest-number detection will silently undercount. Not a problem today but worth noting.
- All scene/project Dialogs are now mounted unconditionally in AdminProjects.tsx — minor render cost but avoids the "button inert" class of bug. Prefer this pattern for all admin modal triggers going forward.

## URGENT next session

Browser-verify the three legacy round import scenarios (SC09, SC05, empty VS_Visuals) before using Add Scene in production.

---

# Session — 10 June 2026

## Completed this session

### CLAUDE.md: session routines codified (`fdb2574`)
Added `## Session Routines` section to CLAUDE.md: startup sequence (launch command, first shell command, first prompt) and closing procedure (git status, prepend HANDOFF.md, CLAUDE.md promotion review, final git status). These were being done ad-hoc; now canonical.

### Airtable project fuzzy-match edge function (`138cc6d`)
New `supabase/functions/airtable-find-matching-projects/index.ts`. Admin-gated. Accepts `{ query }`, reads `airtable_project_field_config` from app_settings, runs a coarse Airtable `filterByFormula` on first-word narrowing + JS-side bidirectional substring match. Batch-resolves company names from linked Client records. Returns up to 5 matches with `{ airtable_project_id, display_name, project_code, account_name }`.

### dropbox-create-project-folder: linked-project skip guard (`138cc6d`, `31b94e6`)
INSERT trigger guard added at line 149: if `record.project_code` or `record.dropbox_folder` is already set, logs and returns `{ skipped: true, reason: "linked_project" }`. Prevents Dropbox from creating a new CP folder when the admin is onboarding an existing project.

### airtable-sync-project: honour pre-set project_code (`31b94e6`)
If `project.project_code` is already set on the row at sync time, use it directly instead of auto-incrementing from Airtable. Prevents code duplication when a Dropbox-onboarded project (where `project_code` was parsed from the folder name) is synced to Airtable.

### dropbox-api: search-project-folders action (`31b94e6`)
Admin-only action on the existing `dropbox-api` edge function. Lists `/00_Production/PRD01_Client-Projects/`, extracts CP/RUP codes via regex, fuzzy-matches against a `query`, returns up to 8 results with `{ folder_name, path_display, project_code, display_name, dropbox_folder_url }`. `dropbox_folder_url` is `https://www.dropbox.com/home` + `path_display`.

### Admin New Project: parallel Airtable + Dropbox search with merged match cards (`31b94e6`)
`AdminProjects.tsx` New Project modal now runs parallel fuzzy searches — Supabase invoke for Airtable, direct fetch (with `?action=search-project-folders`) for Dropbox. Results merged via `combinedMatches` useMemo:
- Dropbox folders whose CP/RUP code matches an Airtable result → `source: "both"` card
- Unmatched Dropbox → `source: "dropbox"` card
- Unmatched Airtable → `source: "airtable"` card

Three submit handlers depending on match source:
- Airtable-only: INSERT with `airtable_project_id + project_code`, Dropbox URL captured manually in step 2
- Dropbox-only: INSERT with `dropbox_folder + dropbox_folder_url + project_code`; calls `airtable-sync-project` afterwards
- Both: INSERT with all fields pre-populated; no Airtable sync needed (code already in AT)

### Admin Projects: Dialog lift fix — button inert on per-client view (`dde8557`)
Root cause: `<Dialog open={isAddDialogOpen}>` was inside `{!selectedClient && (...)}`. When `selectedClient` was set, the Dialog unmounted; `setIsAddDialogOpen(true)` had no mounted consumer. Fixed by lifting both project and scene Dialogs unconditionally to the component root.

### Admin Projects: Add Project button on per-client view (`3344054`)
The global "New Project" button was inside the `{!selectedClient && (...)}` block, invisible when drilling into a client. Added a `<Button>` to the `selectedClient && !selectedProject` header block.

### dropbox-api: search-scene-folders action (`9efe651`)
New action on `dropbox-api`. Accepts `{ project_id, query }`. Self-resolves the project's Dropbox folder from DB (`dropbox_folder`) or falls back to a prefix-search in `PROJECTS_ROOT` using `project_code`. Lists `SC{NN}_*` subfolders, fuzzy-matches. Returns `{ folder_name, path_display, scene_code, display_name, dropbox_folder_url }`.

### dropbox-create-scene-folder: linked-scene skip guard (`9efe651`)
Parallel to the project guard: if `record.scene_code` or `record.dropbox_folder` is already set on INSERT, skip Dropbox folder creation silently.

### Admin Projects: Add Scene button + link-to-existing Dropbox flow (`9efe651`)
`selectedProject && !selectedScene` header block: `+ Add Scene` button opens a two-step modal:
- Step 1: enter scene name → triggers `search-scene-folders` against the project's Dropbox folder → match cards with `SC` badges (source: dropbox)
- Step 2 (new scene): INSERT scene + INSERT Round 01 + logActivity — identical to AdminScenes flow
- Step 2 (linked scene): INSERT scene with `scene_code + dropbox_folder + scene_slug` pre-set; **no Round 01** (historical work exists in the folder); calls `airtable-sync push-scene` fire-and-forget

## In progress / needs verification

- **New Project modal — parallel search**: Not browser-tested. Try typing a known project name (e.g. "660" or "Madison") and confirm a merged `both` card appears with AT + DB badges.
- **Add Scene — link flow**: Not browser-tested. Drill into a project, click `+ Add Scene`, type part of an existing SC folder name, confirm it appears as a `dropbox` match card.
- **Dropbox web URL**: `https://www.dropbox.com/home` + `path_display` — verify this resolves correctly for the Dropbox Business team account. May need `/home/Team%20Space` prefix instead.
- **airtable-sync-project for Dropbox-only projects**: Verify end-to-end that when a Dropbox-only project is onboarded (project_code set from folder name), the Airtable sync creates the record with the correct pre-set code, not a newly incremented one.

## Pending

### Known gotchas / operational debt

- **CP113 / CP115 `dropbox_folder` drift**: Portal projects table may drift from Dropbox folder reality. CP113 (`CP113_Test-Project` in DB vs `CP113_Park-Modern` in Dropbox) and CP115 (`CP115_Madison-Residence` in DB vs `CP115_unnamed` in Dropbox) both have portal rows pointing at folder paths that don't match real Dropbox folders. These rows will silently return zero matches in the Add Scene flow. Worth a future audit script: `SELECT` every `projects.dropbox_folder`, check via Dropbox API if the folder exists with that name, surface mismatches. Not urgent — just operational debt from earlier test data.

(Carried from previous sessions)
- **Quotation number auto-generation** — `WIN-001` style from `client_code` + sequence; currently manual
- **Clean up test invoices** in DB before going live with real clients
- **Stripe webhook HMAC verification** — tech debt; currently trusts all `checkout.session.completed` events
- **Client correction flow** — round review with pins, submit corrections, auto-create Round 02
- **New commission brief flow** — 3-step overlay from idle dashboard state
- **Airtable inbound webhook** — `pull-status` is manual only
- **Pre-launch ghost mode test** — walk through full client flow as each active client before invites go out

## Decisions made

- **No Round 01 for Dropbox-linked scenes**: Scenes onboarded from Dropbox already have historical VS_Visuals content. Auto-creating Round 01 would set `status: pending` against work that may already be delivered. Admin adds rounds manually via the existing booking flow.
- **Historical round import — Option A RETRACTED**: The "don't import legacy rounds" decision is reversed. Option B (import as read-only delivered history) is inbound. Rationale: empty rounds list on a scene with real delivered work in Dropbox creates a misleading client experience. See Option B implementation.
- **`supabase.functions.invoke` can't pass URL query params**: `dropbox-api` routes via `?action=...`. Dropbox search actions in AdminProjects.tsx use direct `fetch` with explicit `Authorization` + `apikey` headers derived from `supabase.auth.getSession()` + `SUPABASE_URL` + `SUPABASE_PUBLISHABLE_KEY` exports.
- **Linked-project bypass requires no migration**: `project_code` or `dropbox_folder` non-null on INSERT is the skip signal. Both trigger guards check both fields.

## Open questions / things to watch

- Dropbox Business team accounts may require a different web URL format — `https://www.dropbox.com/home` works for personal; team accounts sometimes need the namespace path. Verify before shipping the URL to clients.
- `airtable-find-matching-projects` reads up to 200 Airtable records (2 pages) to find the max project number. If the base grows beyond 200 projects, the highest-number detection will silently undercount. Not a problem today but worth noting.
- All scene/project Dialogs are now mounted unconditionally in AdminProjects.tsx — minor render cost but avoids the "button inert" class of bug. Prefer this pattern for all admin modal triggers going forward.

## URGENT next session

None. New Project + Add Scene flows are deployed; browser verification is the first step.

---

# Session — 5 June 2026

## Completed this session

### Invoice PDF PAYMENT_HEIGHT guard fix (`3504de8`)
`PAYMENT_HEIGHT` constant in `supabase/functions/_shared/documents/invoicePdf.ts` was `60` — the actual block requires `70.4 mm` (14 pre-hairline gap + 14 hairline-to-heading + 8.5 heading + 33.9 left-column fields). On short invoices (1–2 line items), `ty` after TOTAL DUE lands around `197 mm`; `197 + 60 = 257 ≤ 261` passed the guard, the block started on page 1, and Account Number was clipped at the bottom. Fixed to `72` (70.4 + 1.6 breathing room). `TEMPLATE_VERSION` bumped `tmpl-v5 → tmpl-v6` to invalidate cached PDFs. Cache also manually wiped (see below).

### Storage cache wipe (post-deploy race condition)
After the tmpl-v6 deploy, Fred's first download hit a warm Supabase Edge Runtime instance still running the old code. It saw the fingerprint mismatch (`tmpl-v5 → tmpl-v6`), regenerated a broken PDF with the 60 mm guard, and wrote it to storage under the tmpl-v6 fingerprint. All subsequent requests served the broken cached file. Deleted 4 stale files from the `agreements` bucket:

- `invoice-pdfs/229db31a-…/latest.pdf` (UNI-022, written 2026-06-05T10:17 by stale runtime)
- `invoice-pdfs/229db31a-…/fingerprint.txt`
- `invoice-pdfs/e1355c47-…/latest.pdf` (KAT025-A, pre-deploy tmpl-v5)
- `invoice-pdfs/e1355c47-…/fingerprint.txt`

Both invoices will regenerate cleanly on next download.

## Technical debt / known gotchas

### Edge Runtime race condition on PDF template deploys
Supabase Edge Function deploys can race with warm runtime instances. If a deploy changes PDF generation logic, the first download request after deploy may execute against stale in-memory code, regenerate a broken artifact, and write it to the storage cache — locking in the broken file even after the new code is fully warm. The fingerprint mechanism works correctly; the race is at the runtime layer, not the cache logic.

**Mitigations to consider for future PDF template deploys:**
1. Wait ~60 seconds after deploy before any test download (gives runtime instances time to drain)
2. Manually wipe `invoice-pdfs/*/latest.pdf` and `invoice-pdfs/*/fingerprint.txt` from the `agreements` bucket after any `TEMPLATE_VERSION` bump — the storage delete API call takes 10 seconds and is safer than relying on timing
3. Longer term: implement a post-deploy first-run cache buster (e.g. a separate admin endpoint that deletes all fingerprints so the next natural download always regenerates)

The fastest safe pattern today: deploy → wait 60s → wipe all cached PDFs via storage API → test.

---

# Session — 26 May 2026

**Multi-user Phase 1** (Maybourne backlog 2/4, scoped to Phase 1: invites, role-based filtering, per-user pin colours/initials — Phase 2 live collaboration is a separate future task). Approach confirmed with Fred: **extend the existing `account_invitations` / `send-team-invitation` / `accept-invitation` / `TeamManagement` system — do not build a parallel one.** Role model: **`owner` stays the Client-Manager role** (UI labels it "Manager"); only `client_invitee` was added to the enum — no role backfill, no `is_account_owner` change.

## Completed this session

### Migrations applied + verified
- `20260526000001_client_invitee_role_and_pin_colour.sql` — `ALTER TYPE app_role ADD VALUE 'client_invitee'`; `account_members.pin_colour TEXT`; scoped backfill of 4 existing client owners (project/partnership) to gold `#B89A6A` (the 1 freelancer/team owner left NULL).
- `20260526000002_account_manager_read_gate.sql` — `is_account_manager(uuid)` SECURITY DEFINER (`role <> 'client_invitee'`); 5 `ALTER POLICY` swaps to it: agreements/invoices/quotation_documents SELECT + **orders SELECT + orders UPDATE** (accepting an order is a billing commitment → Manager-only).

### Commit 1 (`5ec82b9`) — invite path
- New `src/lib/clientMemberColours.ts` + byte-identical `supabase/functions/_shared/clientMemberColours.ts` (8-colour invitee palette + `CLIENT_MANAGER_PIN_COLOUR` gold + `nextInviteeColour`); `_shared/clientMemberInvite.ts` email template.
- `send-team-invitation`: client-account branch creates a `client_invitee` pending invite, pre-provisions the invitee auth user + profile (names/position), sends a portal-domain magic link via Resend → `/accept-invite?token=`. Freelancer/team path unchanged.
- `accept-invitation`: assigns next palette `pin_colour` on join + logs `client_member_joined`.
- 5 `client_member_*` activity events + generated types updated.

### Commit 2 (`86577c1`) — role management + UI
- Edge fns `client-promote-member` (invitee→owner, gold), `client-demote-member` (owner→invitee, next palette colour; guards last manager), `client-remove-member` (blocks self + last manager; revokes pending invite; auth.users untouched). All manager-gated + deployed + download-verified.
- `AuthContext` exposes `memberRole` + `isClientManager`. New `/team` page + `ManagerOnlyRoute`. Sidebar shows Team to Managers of project/partnership accounts.

### Sidebar reorder (`62fdee7`)
- Team moved from main nav into the account menu, **between Documents and Settings** (Portfolio → Documents → Team → Settings). Same Manager-only gating.

### Test data seeded (Test Client Company `5faeeafa…`, Manager `f7ec90ec…`)
- Project "Madison Residence" (`56658b44…`, code TCC101, status `active`), scenes Kitchen (`066054c5…`, delivered) + Living Room (`2905c5f3…`, pending). Delivered Kitchen round (`b6935c50…`) with 3 pins + 1 comment each ("Can we soften the lighting here" / "Wood grain feels too uniform" / "Love this composition"); pending Living Room round (`332b5fe5…`). Paid invoice INV-TCC-001 £5000 (`e4e7fd29…`), signed quotation TCC-001 (`0faf3ee5…`), round_upload brief (`c7ceb34c…`). Kitchen asset (`36ccca56…`) repointed to the **CP113 Test Bedroom Dropbox render** so the lightbox shows a real image with pins overlaid.

### Commit 3 (`95dbfad`) — role-based filtering + per-user pin colours ✅ (was "not started")
- Sidebar (`ClientSidebar`): Documents + Orders gated on `isClientManager`; `ManagerOnlyRoute` wraps `/documents`, `/invoices`, `/orders`. Per-user pin + stroke colours in `AssetViewer` (Manager gold `#B89A6A`, Invitee palette) via a `created_by → pin_colour` map; `PinChat` renders per-author colour + initials.
- **RLS verified (report only):** all four tables (agreements, invoices, quotation_documents, orders) block Invitees — the only non-admin SELECT path on each is `is_account_manager()` (excludes `client_invitee`); admin paths use `is_admin()`.
- Follow-up (same commit as this note): partnership **Overview** (`/dashboard`) also gated — sidebar item + `ManagerOnlyRoute` — since it surfaces financials/contractual state.
- Earlier the same day (`9a9cfe8`): round-detail + lightbox **byte-progress loading** via a shared `useStreamedImage` hook + `ImageLoadOverlay`.

## Pending / in progress
- **Tech debt — `stripe-webhook` does not verify the Stripe signature.** The existing invoice webhook (`supabase/functions/stripe-webhook`) parses and trusts the payload as-is (no HMAC verification). Pre-existing gap from the earlier invoice-flow build. The new `stripe-booking-webhook` (BA-mode Commit 2) verifies properly; fix the invoice webhook as a separate technical-debt commit before `sk_live_` traffic increases.
- **Browser verification of the full Invitee experience** — invite a real Invitee → accept → confirm Team / Documents / Invoices / Orders / Overview are hidden + route-guarded, finance/legal data is RLS-blocked, and their pins/comments render in a distinct palette colour. Multi-user Phase 1 code is complete, deployed, and builds clean.
- **Client Overview page card reorder (Awaiting Comments / In Production / Messages)** — paused mid-task. Original Change 2 of the rename task wasn't applied because the client Overview page doesn't have all three cards in the expected form. Needs re-investigation: either populate the missing cards first, or define what the existing client Overview should look like.

## Decisions / things to watch
- **Real client deliveries are Dropbox-served, not Supabase Storage.** Client image deliveries come from Dropbox temp links (cross-origin, no `Content-Length` header), so the byte-progress numeric readout in the lightbox + round detail page will rarely fire in production — the indeterminate pulse-bar fallback is the actual production UX. Full byte readout works for future Supabase Storage deliveries with proper CORS. (Design decision unchanged — logged only.)
- **Schema has no standalone account-level documents table** (backlog). Client documents are only: `agreements`, `quotation_documents`, `invoices`, and `round_uploads` (the last is scene/round-scoped briefing files). The Documents page is composed of agreements + quotations + invoices only. If clients ever need to upload generic, non-project account documents, that requires a **new `account_documents` table** (+ RLS + Documents-page surface). Not now — backlog.
- `account_members.user_id` UNIQUE left in place (Phase 1): a user can belong to one account; cross-account invite returns a clean 409. Drop is a future migration if cross-account membership is needed.
- `scripts/sql.sh` hardcoded fallback token is **stale** (CLI 401s with it); the valid token comes from the env `SUPABASE_ACCESS_TOKEN`. Deploy with the env token, not an inline override.

---

# Session — 25 May 2026

Single-thread session: added **Progressive Web App (PWA) support** so clients can install the portal to their home screen (mobile) or as a chromeless desktop window. Strictly additive — no existing routes, components, auth flow, business logic, or styling were changed. One commit (`2a71aed`), three existing files touched (additively) plus five new files. No schema changes, no migrations, no edge functions, no new committed dependencies. Head: `2a71aed` on `origin/main`. Working tree clean; `git diff origin/main..HEAD` empty.

## Completed this session

### 1. PWA support — manifest, service worker, install prompt (`2a71aed`)
- **`public/manifest.json`** (new) — `name` "Silvershadow Studio", `short_name` "Silvershadow", `display: standalone`, `background_color: #EDE8E0` (cream), `theme_color: #1A1814` (warm charcoal), `orientation: any`, two icons (192 + 512) with `purpose: "any maskable"`.
- **`public/service-worker.js`** (new) — minimal worker for install eligibility only. `install` → `skipWaiting()`; `activate` → `clients.claim()`; empty `fetch` handler (no caching). **Online-only by design** — the fetch listener exists purely because browsers require a registered SW with a fetch handler before offering an install prompt.
- **`public/icons/icon-192.png` + `icon-512.png`** (new, committed) — white Silvershadow wing mark composited onto solid `#1A1814` at 14% inset (maskable-safe; edge-to-edge opaque background). Generated from `src/assets/ss-icon.png` (2307×2102, white-on-transparent) via the local gitignored `scripts/generate-pwa-icons.mjs`.
- **`src/components/PWAInstallPrompt.tsx`** (new) — branded bottom banner. Captures `beforeinstallprompt` (preventDefault + store deferred event), shows only after `useAuth().user` is signed in **and** a 30s dwell timer elapses **and** the browser signalled eligibility. Gold `Install` button calls `deferredPrompt.prompt()` then awaits `userChoice`; `Not now` sets sticky `localStorage["pwa-prompt-dismissed"]="1"`; hides on `appinstalled`; never shows when already running standalone (`display-mode: standalone` / iOS `navigator.standalone`). iOS Safari (no `beforeinstallprompt`) gets a separate "tap share → Add to Home Screen" variant. Styled with existing tokens (`glass-pill`, `text-gold`, `bg-gold`, cream surface) + a Framer Motion slide-up; bottom-centred mobile (safe-area aware), bottom-right desktop.
- **`index.html`** (modified, +3 lines in `<head>`) — `<link rel="manifest">`, `<meta name="theme-color" content="#1A1814">`, `<link rel="apple-touch-icon" href="/icons/icon-192.png">`.
- **`src/main.tsx`** (modified, +SW registration) — feature-guarded `navigator.serviceWorker.register("/service-worker.js")` on `window` `load`, `.catch()`-logged.
- **`src/App.tsx`** (modified, +2 lines) — imports and mounts `<PWAInstallPrompt />` once, inside `BrowserRouter` and the auth/brand providers, beside `<ActivityTrackerMount />`.

## In progress / needs verification

- **Chrome DevTools / Lighthouse PWA audit — not run (manual browser step).** All programmatic prerequisites are met; confirm on desktop Chrome at `portal.silvershadowstudio.com`: Application → Manifest (fields + icons load), Application → Service Workers (registered/active), Lighthouse → PWA "Installable" green check.
- **Install prompt — not visually QA'd in a browser.** Timing (30s dwell after sign-in), `beforeinstallprompt` capture, and gold styling in both light and dark themes verified only by code review + build, not by eye.
- **iOS Safari "Add to Home Screen" variant — not tested on a device.** The heuristic (UA contains iPhone/iPad, not standalone) and the instruction copy are unexercised on real iOS.

## Pending

- All carried-forward items from earlier sessions are unchanged by this session — Team Contract Send+Accept browser test, lightbox fullscreen live verification, sidebar contrast client-side QA, Stripe key-mode check, studio-account cleanup, agreements-bucket DELETE policy, Maybourne backlog 2/4 + 4/4, `/onboarding` self-registration, Katharine Pooley deliverability re-test, Manual Invite live test, quotation number auto-generation, test-invoice cleanup. See prior session blocks for detail.

## Decisions made

- **Online-only PWA, no offline support.** The service worker registers a fetch handler solely to satisfy install eligibility; it intentionally does no caching. (If caching is ever added, a versioning/update story is needed; `skipWaiting` + `clients.claim` are already in place.)
- **Icons bake the charcoal background in** (not transparent) so maskable cropping on Android/iOS renders a clean solid-backed mark rather than a transparent cut-out. 14% inset keeps the glyph inside the circular/squircle safe zone.
- **No new committed dependency.** `sharp` was installed transiently (`npm install sharp --no-save --legacy-peer-deps`) only to generate the icons; `package.json` / `package-lock.json` are untouched. The generator and the deploy-verify scripts live in gitignored `scripts/` (`generate-pwa-icons.mjs`, `verify-pwa-deploy.sh`). Only the output PNGs are committed.
- **No `vite-plugin-pwa`, no `vercel.json` change.** Stock Vite `public/` serving copies all four assets to the `dist/` root; Vercel serves real static files from the filesystem *before* applying the SPA catch-all rewrite, so `/manifest.json`, `/service-worker.js`, and `/icons/*.png` are not swallowed. Confirmed live via `scripts/verify-pwa-deploy.sh`: manifest → `application/json`, SW → `application/javascript`, icons → `image/png`, all HTTP 200.
- **Install prompt is gated and non-nagging** — signed-in + 30s dwell + sticky `localStorage` dismissal. Strictly additive: no existing route/component/auth/styling changed.

## Open questions or things to watch

- **`localStorage["pwa-prompt-dismissed"]` is permanent once set** — there is no re-surface path. If we ever want to re-prompt (e.g. after a long interval or a new feature), the key needs to be versioned or cleared.
- **Splash screen will be cream.** `manifest.background_color` is `#EDE8E0` (light) while `theme_color` is `#1A1814` (charcoal) — the launch/splash background is the cream value. Confirm that reads correctly against the charcoal status bar on install.
- **14% icon inset on aggressive circular masks** — eyeball the installed icon on a real Android home screen to confirm the wing mark isn't clipped or too small.
- **Local-only reproducibility.** Regenerating the icons on another machine requires re-running the transient `sharp` install + `scripts/generate-pwa-icons.mjs` (script is gitignored). The committed PNGs are the source of truth in-repo.

---

# Session — 22 May 2026

Build-out session focused on two large threads plus a UI refinement pass. Thread one: the **Team Contracts** feature (admin-driven engagement contracts for freelancers/subcontractors) shipped end-to-end across Commits 1–5 (`fa724c0` → `ca15da5`), with a clause-strengthening pass (`eebafa1`) and a "Save for later" draft action (`fede602`). Thread two: the **lightbox round-review** experience moved to OS-level monitor fullscreen and then through a multi-step debugging chain (`8324a14` → `d712d47`) to fix zoom-to-fit centring, pan clamping, and a fullscreen-sizing bug rooted in the UA stylesheet. Thread three: a **four-tier text contrast** token system applied to the admin dashboard and shared sidebar (`32fc27d`), with a gold sub-label restoration follow-up (`a1ed729`). Head: `d712d47` on `origin/main`. Working tree clean.

## Completed this session

### 1. Team Contracts feature — Commits 1–5 (`fa724c0`, `a3c4cf5`, `b204c1b`, `66d7473`, `b7580dd`, `ca15da5`)
- **Commit 1 — centralised PDF design tokens + primitives.** Extracted shared document-design tokens and low-level PDF drawing primitives into `supabase/functions/_shared/documents/` so all server-side document generators share one visual language (cream `#EDE8E0` background, warm charcoal ink, warm grey muted, gold accent, A4 margins). Foundation for the team-contract generator and reusable by future document types.
- **Commit 2 — `team_contracts` table + RLS (migration `20260520000001`).** New table holding one row per engagement contract: status (`draft` / `pending` / `signed` / `declined`), contract type (individual / company), recipient identity, `profile_id` + `account_id` linkage (nullable until Send-to-portal), signed metadata, storage path. RLS: admins manage all rows; a recipient can `SELECT` their own contract via a join through `freelancer_profiles`. No `is_draft` column — draft vs sent is expressed through `status` (`draft` → `pending`).
- **Commit 3 — admin form + "Register Them" flow.** Engagement-contract creation integrated into the existing `AdminTeamContracts.tsx` (per decision D3 — no separate page). "Register them" provisions a subcontractor record directly, bypassing the existing client onboarding flow (NDA + FSA stacking not required — see Decisions).
- **Commit 4 — PDF generator + admin download path + `recipient_email` (migration `20260520000002`).** `supabase/functions/_shared/documents/teamContractPdf.ts` generates the contract PDF server-side with **two variants** (Individual and Company), driven by contract type. **Tinos fonts** (regular/bold/italic) bundled at `supabase/functions/_shared/fonts/` for clean Latin Extended-A diacritic coverage (e.g. `Srđan`, `Bogdanović`) — replaces the macOS-Georgia approach and its licensing concern. Migration `20260520000002` adds `recipient_email TEXT` to `team_contracts`, persisted on the draft. Admin download path renders + returns the PDF via `preview-team-contract-pdf`.
- **Commit 5 — Send to portal for signature (`ca15da5`).** The big one. `team-contract-send` performs **reuse-aware atomic provisioning**: if `recipient_email` already has an `auth.users` row, reuse it; if the recipient already has a different `account_type`, create a new team-type account; if an existing `freelancer_profile` is individual and the new contract is company, link via `profile_id` to the existing personal profile. `profile_id` + `account_id` linkage is established atomically at Send time (compensating-transaction pattern — supabase-js has no multi-statement transactions). `team-contract-accept` records signature, generates the signed PDF, and stores it. Acceptance is gated. Edge functions: `team-contract-create`, `team-contract-send`, `team-contract-accept`, `preview-team-contract-pdf` (all deployed).

### 2. Strengthened Team Contract clauses (`eebafa1`)
- `supabase/functions/_shared/documents/teamContractPdf.ts`: extended **Clause 6 (IP)** to explicitly assign working files; inserted new **Clause 10 (Non-Disparagement)**; fixed cross-references (Late Delivery → Clause 13; Termination → "Clauses 6 to 11 survive"). Contract is now 13 clauses.

### 3. Save for later action on Team Contract form (`fede602`)
- Three-action draft pattern on the form: Save for later / (send) / (download). "Save for later" persists a `draft`-status row; `AdminTeamContracts.tsx` can re-open drafts for editing.

### 4. Lightbox monitor-fullscreen + UX fixes (`8324a14`, `a4b72e0`, `c44cd3e`, `5218dc2`, `d712d47`)
- **`8324a14`** — `src/components/client/AssetViewer.tsx` `Lightbox`: replaced app-level fullscreen with OS-level monitor fullscreen. On open, `containerRef.current.requestFullscreen()` (mobile skipped via `matchMedia("(max-width: 768px)")`); a `fullscreenchange` listener closes the lightbox on exit; `exitFullscreen()` on unmount.
- **`a4b72e0`** — zoom-to-fit centring + click-drag pan: clamp `tx`/`ty` to viewport edges in `onPointerMove`; widened image cap from `96vh/96vw` to `100vh/100vw` in fullscreen.
- **`c44cd3e`** — re-clamp pan offset on wheel-zoom to prevent edge gaps (closed the wheel-zoom edge case left open by `a4b72e0`).
- **`5218dc2`** — fullscreen surface not filling the screen: added `.lightbox-fullscreen-target:fullscreen { width:100vw; height:100vh; inset:0 }` in `src/index.css` and the class on the lightbox root container. Diagnostic established the React state was correct (`tx=ty=0`, `scale=1`, flex-center parent present, `object-position` center) — root cause was fullscreening a `position:fixed; inset:0` element with no `:fullscreen` sizing rule.
- **`d712d47`** — the `:fullscreen` rule had no visible effect because the UA stylesheet applies `:fullscreen { width:100% !important; height:100% !important }`, and a normal author declaration loses to a UA `!important`. Added `!important` to all three properties (`width:100vw !important; height:100vh !important; inset:0 !important`) so the author rule outranks the UA rule; `vw`/`vh` sidestep the buggy `position:fixed` containing-block resolution.

### 5. Four-tier text contrast tokens + sidebar (`32fc27d`, `a1ed729`)
- **`32fc27d`** — introduced a four-tier contrast token system (`strong` / `standard` / `label` / `recessive` + `divider`) in `src/index.css` (`:root` + `.dark`) and `tailwind.config.ts`. Applied to the admin dashboard and the **shared `src/components/Sidebar.tsx`** (option a — both admin and client sidebars get the contrast improvement together). The existing app-wide `.text-label` composite utility was recoloured to `var(--text-label)` rather than removed. Used class name `text-strong` (not the spec's `text-primary`) to avoid collision with the existing gold-accent `.text-primary`.
- **`a1ed729`** — restored the gold accent on the sidebar sub-label in `Sidebar.tsx` (both modes) after the contrast pass had neutralised it.

## In progress / needs verification

- **Team Contract Send + Accept — browser end-to-end test not yet run.** The mechanical chain is built and deployed, but the full provision → invite → accept → signed-PDF flow has not been exercised in the browser. Deferred from earlier today.
- **Commit 6 (activity events) was folded into Commit 5.** Verify that `team_contract_sent` / `team_contract_signed` / `team_contract_declined` events render correctly in `/admin/activity` (badge + actor role).
- **Lightbox fullscreen fix — live verification.** `d712d47` deployed; reopen a delivered round's image and confirm the surface fills the monitor and the image lands dead-centre at 1.0× with pan/zoom unchanged.
- **Sidebar contrast (client side) — visual QA.** The four-tier pass applies to both admin and client sidebars via the shared component; client-side appearance not yet eyeballed.
- **Operational instrumentation gaps** — some pieces shipped earlier; verify in browser.

## Pending

- **Multi-user live collaboration (Phase 1 + Phase 2).** Proper spec session still required before any code (carried in the Maybourne backlog alongside multi-user commenting).
- **Sabrina update email** — drafted (Maybourne 3 of 4 features live), not yet sent.
- **All carried-forward items from earlier sessions** — Stripe key-mode check, studio-account architectural cleanup, agreements-bucket admin `DELETE` policy, Maybourne backlog 2/4 (multi-user commenting) and 4/4 (Isabelle button), `/onboarding` self-registration path, Katharine Pooley deliverability re-test, Manual Invite live test, quotation number auto-generation, test-invoice cleanup. See prior session blocks for detail.

## Decisions made

- **Reuse design for Team Contracts.** Draft vs sent is expressed via `status` (`draft` / `pending`) — no `is_draft` column. `profile_id` + `account_id` linkage is established atomically at Send-to-portal time, not at draft creation.
- **Engagement contract is legally self-sufficient.** It does not require NDA + FSA stacking; the subcontractor path bypasses the existing client onboarding flow via "Register them".
- **Server-side PDF generation** (in `supabase/functions/_shared/documents/`), not client-side jsPDF (decision D1).
- **Tinos font (Apache 2.0 / OFL) bundled** at `supabase/functions/_shared/fonts/` for Latin Extended-A diacritic support, replacing the Microsoft Georgia approach and its licensing concern. (Licensing note: Tinos is distributed under OFL in `google/fonts`, not Apache — flagged and accepted.)
- **Storage reuse.** The `freelancer-documents` bucket holds team-contract signed PDFs at `{user_id}/team-contracts/{contract_id}.pdf`, covered by the existing `fd_storage_own` RLS policy (decision D4 — no new bucket).
- **Lightbox auto-enters OS-level monitor fullscreen on open**, with `!important` CSS to outrank the UA stylesheet's `:fullscreen { width:100% !important }` rule.
- **Text token naming.** `text-strong` used in code instead of the spec's `text-primary` to avoid collision with the existing gold-accent `.text-primary`. The four-tier system is global via the Tailwind theme.

## Open questions or things to watch

- **Recipient email deliverability.** The portal-domain verify-link + portal-hosted-image fix is verified for general clients, but the **Katharine Pooley corporate filter** behaviour beyond the initial fix is not yet validated (depends on Resend webhook bounce ingestion — still backlog).
- **The recoloured `.text-label` composite is global.** Sub-perceptible shift, but it changes every `.text-label` usage app-wide, not just the dashboard/sidebar.
- **Sidebar contrast applies to both admin AND client sidebars** (option a, shared `Sidebar.tsx`). If admin/client need to differ later, that requires a variant prop on the shared component.

---

# Session — 19 May 2026 (post-Maybourne demo)

Long follow-up session immediately after the Maybourne Hotels demo. Ten commits (`db723c0` → `e9d4e72`), plus one local-only artefact (subcontractor letter PDF on Desktop). Six threads: (1) shipping the first piece of the Maybourne feature backlog (Reschedule + Round buffer), (2) Airtable sync architectural cleanup (stable record-id link + separate address fields), (3) phantom-login diagnostic → multi-part fix, (4) Airtable pre-flight match check on Add Client, (5) email deliverability fix after Katharine Pooley bounce (portal-domain verify links + portal-hosted images), (6) Manual Invite admin feature for clients blocked by corporate mail filters. Head: `e9d4e72` on `origin/main`. Working tree clean. `SUPABASE_ACCESS_TOKEN` rotated again mid-session; new token stored in the password manager, not committed.

## Completed this session

### 1. Reschedule feature — Maybourne 1 of 4 (`db723c0`)
- **Migration `20260519000003`-pre / actually no migration.** Reuses existing `scene_rounds.start_date` and `scene_rounds.end_date` — no schema change.
- **New component**: `src/components/client/RescheduleRoundModal.tsx`. Renders a 3-column grid of the next 12 Mondays starting from `(today + 7d, rounded forward to the next Monday)`. Current delivery shown above. Gold confirm button reads `Reschedule to [date]`, disabled until a different Monday is selected. Mobile-safe (collapses to 2 cols, `max-h-[90vh]` scroll, 520 px width cap).
- **`src/components/client/TaskDetail.tsx`**: optional `onReschedule` prop wired in. When provided, a "Reschedule" link renders inline next to "View Instructions" using the same 11 px tracked warm-grey style. Hidden when not provided.
- **`src/pages/Portfolio.tsx`**: `handleRescheduleRound` updates `scene_rounds.end_date` to a new Monday at 11:00 and `start_date` to `(end - 7 days)`, syncs local `sceneRounds` map + `selectedRound`, logs `round_rescheduled` with project/scene/round context. `onReschedule` is wired only when the round is `pending` / `in_production` / `in_progress` AND `daysUntilStart > 7` — otherwise the link is hidden entirely (chose hidden over disabled tooltip per "what reads cleanest").
- **`src/lib/activityLog.ts`**: added `round_rescheduled` to `ActivityAction` union and `ACTION_LABELS` as badge `"Reschedule"`.

### 2. Airtable architectural fixes — stable record-id link (`c469277`) + separate address fields (`46f16b2`)
- **Migration `20260519000003_accounts_airtable_client_id.sql`** applied: `ALTER TABLE accounts ADD COLUMN IF NOT EXISTS airtable_client_id TEXT;` + `CREATE INDEX idx_accounts_airtable_client_id ...`. Verified column present.
- **Behaviour change**: pre-fix, every sync re-resolved Airtable Clients by `company_name` equality, which forks the link when names diverge (rename in Airtable, typo in either system) — duplicate Clients rows silently created. Post-fix, the stored `airtable_client_id` is the canonical hard link; name lookup is the fallback for first-ever sync, then writeback persists the id.
- **`supabase/functions/airtable-sync-contact/index.ts`** and **`supabase/functions/airtable-sync-project/index.ts`** both gained `resolveAndStoreCompanyRecordId` (stored-id-first lookup, 404-check on stored id, name fallback + writeback). Plus `airtableRecordExists` and `searchOrCreateCompanyByName` helpers. `airtable-sync-project` reads `accounts.airtable_client_id` alongside `company_name`/`account_type`.
- **Backfill**: only Maybourne had an owner; `accounts.airtable_client_id = recUIVIGQue3NSwa2`. Silver Shadow Studio account intentionally skipped (still on the studio-account architectural-cleanup Pending list).
- **Six-field address mapping (`46f16b2`)**: after Kieran added six new Clients columns (`Building number`, `Street name`, `City`, `Postcode`, `Country`, `Registration number`) and deleted the freeform `Address` field, `app_settings.airtable_contact_field_config` got six new keys merged via `jsonb` concat (`field_client_building_number`, `field_client_street_name`, `field_client_city`, `field_client_postcode`, `field_client_country`, `field_client_registration_number`). `composeAddress` helper was deleted; `patchClientProfileFields` now uses a `setIf(airtableField, portalValue)` helper that fires one PATCH field per portal column / Airtable column pair. Empty portal values never overwrite Airtable — sync is additive only.
- **First-deploy gotcha caught**: `npx supabase functions deploy` ran as a background task without explicit CWD didn't pick up the updated source — it deployed a stale version. Caught it via `npx supabase functions download` (deployed source missing the new helper names), redeployed from project root, verified again. Same gotcha recurred each subsequent function deploy session; documented here for future automation.

### 3. `password_set` activity events (`fd26b08`)
- New `ActivityAction` `password_set` + `ACTION_LABELS` badge `"Password"`.
- **`src/pages/SetPassword.tsx:55-56`**: fires after `supabase.auth.updateUser({ password })` succeeds, description `"Set initial password"`, before navigating to `/sign-agreement`.
- **`src/pages/Account.tsx:439`**: fires after the user-initiated password change in the client Settings → Password section succeeds, description `"Changed password"`.
- Actor role resolved by existing `getActor()` (`user_roles` row → `"admin"`, otherwise `"client"`). No `actorRole` override needed.
- Verified no CHECK constraint on `activity_log.action` (queried `pg_constraint` — empty), so the new value inserts cleanly.

### 4. Round buffer field — Maybourne 3 of 4 (`4ed6a35`)
- **Migration `20260519000004_round_buffer.sql`** applied: `ALTER TABLE scene_rounds ADD COLUMN IF NOT EXISTS buffer_weeks INTEGER DEFAULT 1;`. Default 1 reproduces pre-buffer cadence (1 week of idle between delivery and next round start). Verified `column_default = '1'`.
- **`src/lib/roundSchedule.ts`**: `computeRoundSchedule(from, options?)` now accepts `{ previousRoundEnd, bufferWeeks }`. When `previousRoundEnd` is provided, the next round's start anchors to `rollToNextMonday10am(previousEnd + bufferWeeks * 7d)`, clamped against the default "next slot from now" so a delayed request never lands in the past. New private helper `rollToNextMonday10am`. Default no-args behaviour is unchanged.
- **`src/components/client/NewRoundModal.tsx`**: new `bufferWeeks` state (default 1), prefilled from `existingDraft.buffer_weeks` when reopening a draft. Stepper (`−` / numeric input / `+`) + single-option `weeks` dropdown sits between the file-fields section and the Delivery summary, with the italic 11 px muted helper text the spec asked for. `onCreate` / `onCreateWithDate` / `onSaveDraft` props all gained `bufferWeeks` as a new parameter.
- **`src/pages/Portfolio.tsx`**: `SceneRound` and `editingDraft` types gained `buffer_weeks`; `fetchProjects` SELECT and reschedule SELECT both include it; `openRoundModalForScene` loads it for the draft preview; `handleSaveDraft` accepts + persists it; `handleCreateRound` accepts optional `bufferWeeks` (default 1) and persists on both submit-from-draft and fresh-insert paths; `handleRequestNextRoundDirect` reads the previous round's `buffer_weeks`, passes `previousRoundEnd` + `bufferWeeks` to `computeRoundSchedule`, and writes the same `buffer_weeks` on the new round (inheritance).
- No edge function changes — admin timeline + `AdminProjects` pick up the new dates automatically since they read `start_date` / `end_date`.

### 5. Phantom login fix + admin-delete cascade + session_end pairing (`f377071`)
- **Diagnostic findings** (logged separately, no code changes during triage): Margaux Delacroix's auth row (`8ab1e7a0-755c-4e66-a213-5b689c85bcc0`) was still alive (`deleted_at=NULL`, `banned_until=NULL`) despite an admin delete. Six `client_login` rows for her appeared between 09:08 and 15:10 UTC on 19 May while `auth.users.last_sign_in_at` stayed frozen at `09:05:45 UTC`. Two rows fired 15 ms apart — physically impossible as real logins. Cross-check on `client_activity`: 3 `session_start` vs 8 `session_end`, with `page_view` spanning the entire 6-hour window — one continuous tab session, not multiple sign-ins.
- **Fix 1 — `src/contexts/AuthContext.tsx`**: `SIGNED_IN` handler now reads `auth.users.last_sign_in_at` via `supabase.auth.getUser()` and the most recent `client_login`/`client_registered` row's `created_at` from `activity_log`. Insert is skipped unless `last_sign_in_at > lastLog.created_at + 10s` (10 s skew tolerance per spec). Synthetic SIGNED_IN events (token refresh, cross-tab storage sync, tab focus regain on some `@supabase/supabase-js` versions) silently no-op.
- **Fix 2 — `supabase/functions/admin-delete-account/index.ts`** (new edge function, deployed, admin-gated): enumerates members, captures email + other-membership count before deleting, then deletes the account row, then deletes `auth.users` for any member whose only membership was this account. Preserved sentinel: `fred@silvershadowstudio.com`. Returns `auth_users_deleted` / `auth_users_preserved` (with reason) / `auth_users_failed`. **`src/components/admin/AccountList.tsx:handleDeleteAccount`** rewired from inline `.from('accounts').delete()` to `supabase.functions.invoke('admin-delete-account', ...)`.
- **Fix 3 — `src/hooks/useClientActivityTracker.ts`**: new `sessionEndedRef` (initialised `false`). `session_end` now fires at most once per session lifetime — both the auth-change path and the `pagehide` / `visibilitychange` beacon path are guarded. Reset on new `session_start`.
- **Cleanup applied after push**: 7 orphan `auth.users` rows deleted via `scripts/delete-auth-users.sh` (gitignored) — Margaux included, `fred@silvershadowstudio.com` confirmed intact. One sweep deleted 135 orphan `activity_log` rows across 9 distinct `actor_user_id`s (the 18 pre-existing orphans + the rows that became orphan after the auth deletes + a handful of older historical strays). Remaining orphans: 0.

### 6. Airtable pre-flight match check on Add Client (`75bb7d0`)
- **`supabase/functions/airtable-find-matching-clients/index.ts`** (new, deployed, JWT + admin-gated): takes `{ company_name }`, returns up to 5 matches. Strips `Limited` / `Ltd` / `Inc` / `LLC` / `Studios?` suffixes from both sides, runs bidirectional `query ⊆ candidate OR candidate ⊆ query`. Coarse Airtable filter via stripped query's first word; precise rule enforced in JS so suffix divergence (e.g. `Maybourne Ltd` ↔ `Maybourne Limited`) isn't lost. Batched Users-table fetch resolves `Client Representative` linked-record IDs to full names. Batched Projects-table fetch with a single OR formula counts projects per matched client.
- **`supabase/functions/admin-create-client/index.ts`**: now accepts optional `airtableClientId` in the body; when present, written onto the new `accounts` row at insert time, *before* the downstream `airtable-sync-contact` fan-out — so the stored-id-first resolution kicks in and PATCHes the chosen row instead of creating a duplicate.
- **`src/components/admin/AccountList.tsx`**: new state `airtableMatches` + `matchesLoading` + `linkedAirtableId`. Debounced (300 ms) `useEffect` on `form.companyName` invokes the match function when length ≥ 3, dialog open, not team-only. Match panel renders above submit only when loading or matches exist. Each row: `Name — address — representative — N projects` with `Link to this` / `Linked ✓` toggle. `Create new anyway` button (active only when a link is selected). Toast branch on submit: linked → `"Created and linked to existing Airtable record"`; unlinked → `"Created (new Airtable record)"`. `resetForm` clears the three new states.

### 7. Email deliverability fix — portal-domain verify links + portal-hosted images (`2a318c3`)
- **Trigger**: Resend domain audit flagged the invite emails — verify link host was `oodhsoiwnqxcimzmzick.supabase.co` (no DMARC alignment with the `silvershadowstudio.com` sender), and image hosts were on `silvershadowstudio.s3.eu-central-1.amazonaws.com` (shared-tenant `amazonaws.com` host scored down-rank by some filters).
- **`vercel.json`**: added rewrite `{"source":"/auth/verify","destination":"https://oodhsoiwnqxcimzmzick.supabase.co/auth/v1/verify"}` **before** the SPA catch-all (`/(.*) → /index.html`). Vercel rewrites are evaluated in order and the SPA catch-all would otherwise swallow `/auth/verify`. Vercel forwards the request server-side; the visible link in the email is on the portal domain, the browser never sees `supabase.co`. Probed live with a dummy token → final URL was `portal.silvershadowstudio.com/set-password#error=otp_expired` (Supabase rejected the dummy, redirected back to `redirect_to`, browser stayed on portal domain throughout).
- **`supabase/functions/admin-create-client/index.ts`**: new helper `buildPortalVerifyUrl(properties, fallback)` composes `${APP_BASE_URL}/auth/verify?token=${hashed_token}&type=${verification_type}&redirect_to=${encoded redirect}` from `generateLink()` response. Falls back to `action_link` when token components missing. Applied to all three modes (`resend`, `magiclink`, `invite`).
- **PNGs committed at `public/email-assets/`**: `silvershadow-wordmark.png` (was 23 KB on S3, oxipng lossless → 8 KB), `portal-invite-illustration.png` (was 147 KB, lossless → 139 KB, lossy not used — file is CDN-fetched, doesn't pressure Gmail's 102 KB body clip). Optimised with `npx oxipng-bin -o 4 --strip safe`.
- **`supabase/functions/_shared/emailTemplates.ts`**: `LOGO_URL` and `EMAIL_INVITE_DEFAULTS.illustrationUrl` swapped to `https://portal.silvershadowstudio.com/email-assets/*`. Four other edge functions had their own hardcoded `LOGO_URL` copies (`accept-agreement`, `send-quotation-email`, `send-delivery-notification`, `send-invoice-email`) — all swapped too.
- **Deployed**: `admin-create-client`, `send-quotation-email`, `send-invoice-email`, `accept-agreement`, `send-delivery-notification`, `preview-email`, `admin-impersonate-client` (the latter two via chained deploy). Verified via `functions download` that `buildPortalVerifyUrl` appears 4× in deployed `admin-create-client` (1 def + 3 callsites).

### 8. Manual Invite admin feature (`e9d4e72`)
- **Trigger**: even after the deliverability fix, the Katharine Pooley corporate filter continued to soft-bounce `portal@silvershadowstudio.com` mail. Need a path for blocked recipients without resorting to disabling clients.
- **`supabase/functions/admin-generate-manual-invite/index.ts`** (new, deployed, admin-gated): `{ account_id }` → resolves owner from `accounts.owner_user_id`, looks up email via `admin.auth.admin.getUserById`, calls `admin.auth.admin.generateLink({ type: 'magiclink', redirectTo })`, threads token through the same `buildPortalVerifyUrl` helper as `admin-create-client`, renders `buildInviteEmailHtml` with `app_settings.email_invite_config` + `loadBrand()` so the rendered HTML is **byte-identical** with what the system sends. No email send — neither Supabase native nor Resend. Returns `verify_url`, `recipient_email`, `recipient_first_name`, `subject`, `email_html`, `email_text`.
- **`src/components/admin/ManualInviteModal.tsx`** (new): 600 px-max responsive `Dialog` with two sections. Section 1 — sandboxed `iframe srcDoc` of the actual email HTML with the cream `#EDE8E0` body background; `Copy email` button uses `navigator.clipboard.write([ClipboardItem])` with `text/html` + `text/plain` blobs (pre-built via `useMemo` so the click handler has zero awaits before `.write()` — Safari accepts as a user-gesture call). Fallback to `clipboard.writeText(text)` if `ClipboardItem` undefined. Helper text: `Subject:` + `Send to:` + 10 px italic "expires in 24 hours" disclaimer (intentionally conservative — real Supabase TTL is 7 days, but the disclaimer nudges admins to forward promptly). Section 2 — IT whitelist message in a pre-styled block, `Copy message` button via plain-text `writeText`. `Activity_log` logs `manual_invite_generated` ("Manual" badge) once per accountId on modal open, ref-guarded against re-fires.
- **`src/pages/admin/AdminClientProfile.tsx`**: new "SEND MANUALLY →" button in the same `mt-5` row as "RESEND INVITATION →", styled `text-foreground/60` to match the warm-grey 11 px tracked aesthetic. `flex-wrap gap-x-7 gap-y-2` row so they reflow on narrow widths. Modal mounted at bottom of tree with `clientLabel` derived from `[firstName, lastName].filter(Boolean).join(' ')` (falls back to company name, then `"client"`).
- **`src/lib/activityLog.ts`**: added `manual_invite_generated` to `ActivityAction` + `ACTION_LABELS` badge `"Manual"`.

### 9. HANDOFF entry: `resend-find-email` diagnostic + Resend webhook backlog (`e9706fe`)
- Committed the diagnostic edge function `supabase/functions/resend-find-email/index.ts` built during the Katharine Pooley bounce triage. Admin-gated (with service-role bearer accepted for shell-side use). Two modes: list-by-recipient-with-time-window, and Resend-endpoint probe. Deployed with `--no-verify-jwt` because the platform JWT layer rejects the new `sb_secret_*` service-role format.
- Added HANDOFF entries: "Email deliverability — Katharine Pooley invite bounce (20 May 2026)" + "Pending — Resend webhook ingestion + deliverability admin UI". Both entries sit inside the prior 19 May session block.

### 10. Subcontractor letter PDF generated to Desktop (local-only, no commit)
- `scripts/generate-subcontractor-letter.ts` (gitignored — `scripts/` is in `.gitignore`). Reuses `agreementPdfV3.ts` visual conventions: cream `#EDE8E0` background, warm charcoal `#1A1814` ink, warm grey `#8A8070` muted, gold `#B89A6A` accent, A4 portrait 28 mm side margins. Cover, body (clauses 1–13), signature page; footer with `Engagement letter · Silvershadow Studio Limited · Page N of M`. **Unicode handling**: jsPDF's built-in fonts are WinAnsi-only and would mangle `Srđan` / `Bogdanović` / `Braće`; the script reads `/System/Library/Fonts/Supplemental/Georgia*.ttf` (regular + bold + italic) at runtime, base64-encodes and registers them via `addFileToVFS` + `addFont`. Latin Extended-A coverage clean. Output: `~/Desktop/silvershadow-subcontractor-letter-alicetech-2026-05-20.pdf` (103 KB, 7 pages, valid PDF 1.3), auto-opened with `open`.

## In progress / needs verification

- **Katharine Pooley deliverability re-test.** A second invite to `emilyg@katharinepooley.com` was queued via Resend at `2026-05-20 14:36:25 UTC` (id `c0601bba-670b-4b57-90b1-52af69978212`) — `last_event` was `queued` when last checked. Status not re-verified after the email-deliverability fix shipped (commit `2a318c3` came later). Worth a fresh `resend-find-email` lookup to confirm whether the corporate filter still bounces post-fix.
- **Manual Invite live test.** The feature shipped but Fred hasn't yet generated a manual invite end-to-end through the admin UI. Mechanical chain verified via `functions download` (deployed source has `buildPortalVerifyUrl` 4× and pulls from `_shared/emailTemplates.ts` with portal-hosted URLs) and live URL probes (200 on both images, `/auth/verify` proxy passes through). In-browser visual check pending.
- **Maybourne backlog 2 of 4 and 4 of 4 — untouched.** Multi-user commenting with coloured pens (deferred — schema-heavy) and the Isabelle button (future-dated project booking with live countdown) are both still unstarted.
- **`/onboarding` self-registration path remains broken** since `86f161a` last session. Not touched.

## Pending

### Maybourne demo backlog (1 of 4 shipped; 3 remaining)
- **Isabelle button — Maybourne 4 of 4.** Future-dated project booking. Client reserves a production slot for a future Monday delivery, keeps editing brief/files/comments until the cutoff (Friday midday before production week), countdown timer visible throughout. Schema impact: probably `scenes.booking_status` or a new `scene_bookings` row, and a way to gate the brief-editable window. When live, notify Sabrina at Maybourne.
- **Multi-user commenting with coloured pens — Maybourne 2 of 4.** Per-user pin/sticky/pen colour + signature, multi-designer-per-account, designer-level role hiding Documents/Agreements/Quotations/Invoices, quotation+invoice recipients routed to admin + signatory not the requesting designer. Largest of the four — schema (per-user pin colour, `account_members.role` enum), RLS, UI permissions on Documents page, role-based filtering. Opt-in per-account so Kieran's "one point of contact" policy is preserved for everyone else.
- **Multi-user live collaboration on scenes (expanded scope — Maybourne backlog).** Expansion of the item above. Originally specced as multi-user commenting with coloured pens (feature 4/4). Fred has expanded the ask to include Miro-style real-time collaboration: multiple users from a client team viewing the same scene at the same time, seeing each other's cursors live, and watching each other's comments appear as they're typed.
  - **Phase 1 — Multi-user foundation (original ask):**
    - Multiple users per account (lift the `account_members_user_id_key` UNIQUE (`user_id`) constraint — currently 1 user per account).
    - Per-user pin/pen/sticky colour stored on `account_members`.
    - Per-user comment attribution on `asset_pins`.
    - All invited users can comment, draw, upload, request rounds.
    - Account-level toggle so multi-user mode is opt-in (Maybourne-only initially).
    - Role-based filtering: designers (non-signatory members) hidden from Documents / Agreements / Quotations / Invoices.
    - Quotations + invoices route to admin + designated signatory only.
  - **Phase 2 — Live collaboration (new ask):**
    - Real-time cursor sync via Supabase Realtime channels (one per scene).
    - Presence indicator: small avatar/badge of each user currently viewing the scene.
    - Live comment streaming (see other users' comments appear as they type).
    - Stable performance at 4K zoom and on mobile.
  - **Estimated effort:** Phase 1 alone is ~1-2 weeks of proper spec + build. Phase 2 adds another 3-5 focused days. Total: 2-3 weeks. Not a fit for incremental shipping.
  - **Required before starting:**
    - Dedicated spec session (Fred + Claude) — sketches, decisions, trade-offs documented.
    - Schema design: how `account_members` evolves, what's stored on `asset_pins`, RLS plan.
    - Realtime channel architecture: subscription lifecycle, presence, cursor broadcast rate.
    - UX decisions: cursor styling, conflict resolution on simultaneous edits, mobile cursor strategy.
    - Toggle architecture: how account-level multi-user mode is enabled, what defaults look like for non-Maybourne accounts.
  - **Build order:** Phase 1 first (multi-user foundation without realtime), shipped to Maybourne, used for at least one real round of work. Then Phase 2 (realtime layer) on top.
  - **Trigger to start:** When Fred has a clear week-long block of focused time AND Maybourne (or another opt-in client) is actively requesting it. Not before — this is the kind of feature that breaks if built in interruptions.

### Resend webhook ingestion + deliverability admin UI
Both items together — the UI is useless without the data.
- **`supabase/functions/resend-webhook/index.ts`** (not built): signature-verified webhook endpoint. Receives `email.sent` / `email.delivered` / `email.bounced` / `email.complained` / `email.opened` / `email.clicked` events. Writes rows to `email_send_log` including the full `bounce` sub-object (`bounce.type` Permanent/Transient, `bounce.message` with the bouncing SMTP server's response, recipient diagnostics, SMTP response code). Register endpoint in Resend dashboard. After this lands, future bounce triage is a SQL query instead of a Resend-dashboard manual lookup.
- **Admin UI: bounce status + retry/override on `/admin/clients/<id>`** (not built). Surfaces per-recipient deliverability: latest `last_event` per email, bounce reason inline, "Resend invitation" (exists), "Override to known-good email" (calls `auth.admin.updateUserById`, then re-invites). Hooks into the new `email_send_log` rows.

### Operational instrumentation backlog (post-Maybourne)
Of the five components from the 19 May backlog, only one shipped this session. The other four:
- Time-to-sign metric on admin Agreements page — Invite-to-signed delta + new `password_set`-to-signed delta — admin-only, muted-text per row.
- Last connection summary on admin Clients list — "Last seen 3h ago · 18m session" pulled from `client_activity`.
- Expandable connection history (last 10 sessions) on the Clients list — accordion style.
- `client_activity` table audit before building the two above — verify `ended_at` / `duration_ms` populate reliably, confirm `kind = 'session'` is the right anchor.

### Other carry-overs
- **Studio account architectural cleanup.** Silver Shadow Studio account row (`a09b2cdd-2c98-4415-a58d-ec6420d69bd6`) still misclassified as a client; `AccountList.tsx` client-side filter still hides it. Proper fix not done this session.
- **Account-aware storage RLS for `agreements` bucket (Option A).** v3 PDFs still at `agreements/{user_id}/{agreement_uid}.pdf`. Pair with admin DELETE policy on the same bucket.
- **Existing test/dummy quotations and invoices in DB** — not cleaned.
- **Quotation number auto-generation** — still manual (Quotation v2.0 would subsume).
- **PDF generation for quotations and invoices via `_shared/pdfUtils.ts`** — still client-side only.
- **Brief field in Airtable** — Kieran still needs to add it to Tasks table.
- **SVG logo in invoice generator** — `public/generator/images/SS - Logo 2019.svg` still not in git.

## Decisions made

- **Reschedule lock signal: hidden, not disabled-with-tooltip.** Inside the 7-day production cutoff the Reschedule link disappears entirely. Cleaner with the in-production view's rhythm than a greyed/tooltipped button.
- **Reschedule date picker UI: Monday-chip grid, not native `<input type="date">`.** The future-Mondays-only constraint can't be enforced visually by the native picker. A 3-col chip grid of the next 12 Mondays is unambiguous and mobile-friendly.
- **Round buffer applies via `max(default-start, RollToNextMonday10am(previousEnd + buffer*7d))`.** This reproduces today's effective gap when buffer=1, clamps against the past for delayed requests, and pushes start later when the client picks buffer > 1. Default buffer = 1 = today's pre-buffer behaviour exactly.
- **Round buffer prompted on every round, not just Round 01.** UI explicitly says "buffer between each round of work" — admin spec was implicit on this; chose per-round because the modal already exists at every round-creation point, and inheritance to subsequent rounds happens automatically via `handleRequestNextRoundDirect` reading the previous round's value.
- **Studio account intentionally not backfilled with `airtable_client_id`.** It's on the Pending list for architectural removal; creating a Clients row for it would leave Airtable debris to clean up later.
- **Manual invite "expires in 24 hours" disclaimer is conservative, not literal.** Real Supabase TTL is 7 days. The 24-hour line nudges admins to forward promptly rather than telling the recipient the link will work for a week.
- **No DialogClose customisation in `ManualInviteModal`.** shadcn's `DialogContent` already renders a top-right X with an `sr-only` "Close" label. Adding a labelled "Close" button would duplicate the affordance.

## Open questions or things to watch

- **Katharine Pooley corporate mail filter.** Still soft-bouncing `portal@silvershadowstudio.com` mail at last check, even after the verify-link + image-host fix. Emily Gooda was onboarded via a one-shot magiclink generated through direct `auth.admin.generate_link` and forwarded by Fred from his own inbox. The IT whitelist message was sent to her separately. Watch whether the second queued invite (`c0601bba-670b-4b57-90b1-52af69978212`) ever delivers — if not, the filter is sender-blocking us regardless of authentication. Possible follow-ups: add `silvershadowstudio.com` to Resend's "warm-up" pool, switch sender to a per-client subdomain alias (`portal-maybourne@silvershadowstudio.com`), or route critical mail through a different provider as fallback. Don't act until the Resend webhook is ingesting bounce reasons — without those we're guessing.
- **First-deploy stale-source recurrence.** `npx supabase functions deploy` ran in background without explicit CWD has now twice deployed pre-edit source despite returning exit-code 0 and `Deployed Functions on project ...`. Confirmed via `functions download` each time. Worth investigating whether the npx cache resolves a different temp directory, or whether the supabase CLI bundles from a stale tree when launched from `/`. Workaround for now: always deploy from project root, verify with `functions download` + `grep`.
- **`profiles.first_name` lookup silent failure.** Greetings on quotation and invoice emails (and now manual invite) pull `profiles.first_name` keyed by `user_id`. If a row is missing the greeting line silently drops. Not investigated this session.
- **`activity_log` actor-role caching.** The `cachedActor` map in `activityLog.ts:getActor()` is keyed by `userId` for the session lifetime. If an admin changes role mid-session (e.g. role granted via SQL), they keep the cached `"client"` role until refresh. Edge case, not urgent.
- **Manual Invite link single-use risk.** Some corporate mail scanners (Outlook Safe Links, Mimecast) pre-fetch URLs to scan them — burns the token before the recipient clicks. Manual Invite copy-flow encourages plain-text paste which mitigates this, but the failure mode is silent. Worth a one-line warning in the modal when we have an active deliverability ticket open.

---

# Session — 19 May 2026

Marathon session, 40 commits (`2f2e2ab` → `1d1492b`). Five major threads: (1) Client Agreement v3.0 from schema to route-gate to live email cascade, (2) admin sidebar restructure by audience with a shared `AccountList`, (3) Round modal Save Draft lifecycle end-to-end with sync gates, (4) email template visual system unification (invitation, services agreement, quotation, invoice), (5) Documents page status vocabulary + Round 01 nav fix + contract cover logo. Head: `1d1492b` on `origin/main`. Working tree clean. SUPABASE_ACCESS_TOKEN rotated mid-session (previous token returned 401 against `api.supabase.com`); new token is stored in the password manager — do not paste it into committed files.

## Completed this session

### 1. Client Agreement v3.0 — schema, gate, content, fixes (`86f161a`, `6eb8bb5`, `e803c49`, `5020d73`, `4d77b22`, `a47de30`, `f0b8ea8`, `6142812`, `e6a8469`)
- **Migration `20260518000002_agreement_v3.sql` applied.** `ALTER TABLE agreements ADD COLUMN IF NOT EXISTS agreement_version` (default `'SSS-CA-PROJECT-v3.0'`), `schedule_type CHECK IN ('project','partnership')`, plus forensic columns `scrolled_to_end_at`, `time_on_page_seconds`, `pdf_downloaded_before_signing`. Indices on `agreement_version` and `schedule_type`. `signatures_audit_log` needed no schema change — `document_type` accepts free-text but `CHECK` constraint enforces existing values; the v3 path now writes `'client_agreement'` (commit `4d77b22` fixed the initial `'client_agreement_v3'` rejection).
- **Route-level gate (`6eb8bb5`).** New `ProtectedClient.tsx` wraps client routes in `App.tsx`. Reads `agreements.account_id` for the authenticated user via `account_members`, gates on `status = 'signed'`. Admin/team/ghost bypass via `useAuth().accountType` and the role check. `e803c49` fixed the bypass — `app_role` enum has no `'super_admin'` value; query now `.eq('role', 'admin')` only with explicit error logging.
- **Acceptance gate page (`a47de30`, `f0b8ea8`).** Lives at `/sign-agreement` (route `/contract` deprecated; still exists but redirects). Dark portal surface; long-form agreement scroll; signature pad; minimum-time + scroll-to-end gates. `5020d73` fixed `street → street_name` column reference on `accounts` insert.
- **Storage path Option B (`6142812`).** v3 PDFs now stored at `agreements/{user_id}/{agreement_uid}.pdf` so the existing RLS policy (`auth.uid()` matches first path segment) works unchanged. Brief specified `{account_id}/...` but that requires an account-aware policy that doesn't exist yet — deferred to post-launch cleanup window (see Pending).
- **Storage delete RLS gap (`e6a8469`).** `agreements` bucket has only admin SELECT, no admin DELETE. `AdminDocuments.tsx handleDelete` now surfaces the storage failure as a destructive toast ("Storage cleanup failed — DB row removed but PDF blob remains in storage.") so admins know the gap exists. One-line migration deferred to same post-launch window.

### 2. Admin sidebar restructure + shared `AccountList` (`26a43d6`, `84c73d9`, `f48d0da`, `c2e0a7b`, `2fd05f6`, `2e335c5`, `704b7da`)
- **Sidebar grouped by audience.** `AdminSidebar.tsx` reorganised into Clients / Team / Finance sections with placeholder Team Invoices page added.
- **Orders hidden from sidebar (`2fd05f6`).** Partnership model paused; `/admin/orders` route still reachable by direct URL so the code isn't lost.
- **`AccountList.tsx` extracted (`84c73d9`).** `AdminClients` and `AdminTeam` now share the same row component (ghost / name / company / actions). Visual parity guaranteed.
- **Action prop split (`f48d0da`, `c2e0a7b`).** `showAccountActions: boolean` replaced with `headerNavigatesToProjects?: boolean` + `accountActions?: { editProfile?: boolean; delete?: boolean }`. AdminClients passes all three; AdminTeam passes only `{ delete: true }`. Delete-confirmation toast wording neutralised ("Account deleted") so the same handler serves both pages.
- **Silver Shadow studio account hidden from Clients page (`f48d0da`).** Temporary client-side filter in `AccountList.tsx` — the studio's own account row (`a09b2cdd-2c98-4415-a58d-ec6420d69bd6`) is misclassified as a client; proper fix in studio-account cleanup (Pending).
- **`SectionAccordion` shared component (`704b7da`, `2e335c5`).** Extracted from Documents page accordion logic, applied to admin Settings page. Single-section-open invariant + 200ms height/opacity transition. `AccordionHeader` count formatting changed today — see Documents page section below.

### 3. Round modal Save Draft lifecycle (`6c3430c`, `2827659`)
- **Migration `20260519000001_scene_rounds_draft_status.sql` applied.** Adds `'draft'` to `scene_rounds.status` CHECK constraint; partial unique index `idx_scene_rounds_one_draft_per_scene ON scene_rounds(scene_id) WHERE status = 'draft'` enforces one draft per scene.
- **Sync gates (`6c3430c`).** `airtable-auto-sync/index.ts` early-returns when `record.status = 'draft'`; same in `dropbox-save-round-files/index.ts`. Both deployed. Draft → non-draft transition routes through the existing `status_changed` branch with `isDraftSubmit` flag so Airtable + notification email fire at submit time, not at draft creation.
- **Modal wiring.** `NewRoundModal.tsx` accepts `onSaveDraft`, `onDiscardDraft`, `existingDraft` props. `Portfolio.tsx` queries for an existing draft on open via `openRoundModalForScene(sceneId)`, persists via INSERT/UPDATE on `scene_rounds(status='draft')`, promotes to `'pending'` on submit and explicitly invokes `dropbox-save-round-files` (the INSERT trigger doesn't fire on UPDATE).
- **Polish (`2827659`).** File restoration on draft reopen — `round_uploads` rehydrates the upload widgets, X-button deletion cleans up storage object + DB row. Draft visual treatment on scene + round cards (10px sans uppercase, `#8A8070` tracking 0.15em, 2px left border same colour). Admin read-only banner on TaskDetail when `roundStatus === 'draft'` + Dropbox sync panel hidden. Two-step discard button ("Discard draft" → "Confirm discard") wired to `handleDiscardDraft` which deletes only the `scene_rounds` row (uploads stay on the scene). `getSceneEffectivePhase` extended to bucket drafts as `'Awaiting Brief'`.

### 4. Email template visual unification (`679ffd3`, `2e445cc`, `f02eb6b`, `964b6a9`, `a45e260`, `843733c`, `c3e0c77`, `d5e6278`, `d1ce5ac`, `8aec1d3`, `c02866c`, `fc2305d`)
- **Trading name correction (`679ffd3`).** All client-facing email copy uses "Silver Shadow Studio" (trading); "Silvershadow Studio Limited" reserved for legal blocks only. Services Agreement email redesigned to invitation-email visual system (`#EDE8E0` background, 520px column, centred logo, Georgia serif body, gold-underline 11px sans CTA).
- **Invitation email (`843733c`, `c3e0c77`, `d5e6278`, `d1ce5ac`, `2e445cc`, `8aec1d3`).** Subject finalised as `Your portal is ready` (no trailing period). Body: `[First name],` greeting + two-sentence copy with hard line breaks + `ENTER` CTA. Footer removed.
- **Services Agreement email (`964b6a9`, `a45e260`, `8aec1d3`, `c02866c`).** PORTAL CTA matching invitation styling. Subject `Your Services Agreement`. `silvershadowstudio.com` footer line removed; architectural illustration removed in `c02866c` — wordmark sits 48px above body copy.
- **Quotation notification (`c02866c`).** Subject pattern `[Project Name] / Quotation / [Quotation Number]`. Heading: project name 32px serif (primary identifier) with quotation number 13px serif 55% opacity below at 8px gap. Gold `#B89A6A` hairline. First-name greeting pulled from owner `profiles.first_name`. "Your quotation includes:" + line-item names from `quotation_documents.line_items` rendered centred serif italic 14px, 8px spacing, no prices. `VIEW QUOTATION` CTA with 1px `#B89A6A` bottom border. Footer removed.
- **Invoice notification (`fc2305d`).** Subject pattern `[Project Name] / Invoice / [Quotation Number]` — pulled from the linked quotation via `invoice.quotation_id`. Same layout as quotation email: project name large, invoice number small. Line items pulled from linked quotation when available; fall back to `invoice.line_items` for standalone invoices. `PAY INVOICE` CTA matching style. Footer removed. Standalone fallback: subject becomes `Invoice / [Invoice Number]`.
- **Acceptance gate logo tint (`f02eb6b`).** Submit-state pulsing logo tinted to match the eyebrow above it.

### 5. Documents page status vocabulary + Round 01 nav + contract cover logo (`157fede`, `1d1492b`, `b89d555`)
- **Documents page (`157fede`).** Strict two-word status palette per section: Quotations show `Pending` (gold) for `status='sent'` and `Signed` (warm grey, `text-foreground/40`) for `signed`/`accepted`; any other DB status filtered out of the row render. Invoices fetch now `.in('status', ['sent','partially_paid','paid'])` so drafts/voided/credited never reach the list; rows render `Outstanding` (gold) or `Paid` (warm grey). Overdue treatment when `status='sent'` AND `due_date < today`: italic reference + italic date eyebrow, second eyebrow line `[N] Day(s) Overdue` in warm grey beside the status word (no new colour introduced). All status eyebrows tracked 0.24em at 9px. Subtitle copy changed to `Your agreement, quotations, and invoices`. `SectionAccordion.tsx` count formatting: `· 0` instead of `· None`. Alignment: explicit `margin:0; padding-left:0` on both reference `<p>` and date eyebrow inside the flex column; status column wrapped in `flex-col items-end` with `minWidth:96` so stacked eyebrows right-align cleanly.
- **Round 01 returns to scenes view (`1d1492b`).** `Portfolio.tsx handleCreateRound`: when the round just created/submitted has `round_number === 1`, clear both `selectedScene` and `selectedRound` so the page returns to the scenes overview instead of drilling into TaskDetail. Round 02+ keeps existing auto-drilldown behaviour. Applies to both fresh-round path and submit-from-draft path.
- **Contract cover logo (`b89d555`).** `Contract.tsx CoverBlock` H1 `SILVERSHADOW STUDIO` text replaced with the S3 logo (`https://silvershadowstudio.s3.eu-central-1.amazonaws.com/Silvershadow/SilvershadowStudio.png`) at `height:28px; filter:brightness(0)` centred, matching the email/document treatment. Same 48px gap below it.

### 6. Client portal redesign cascade (`5b5289e`, `44279b1`, `c2834b1`, `c4e3bab`)
- **Restored project/scene/round creation with text-only gold-underline CTAs (`5b5289e`).** Replaced rectangular buttons with the same `border-bottom:1px solid #B89A6A` 11px sans uppercase pattern used throughout emails.
- **Agreement preview modal + sign-agreement page (`44279b1`).** Dark ground; minimal top bar; icon-only download. Sidebar compact view: icons-only bottom utility nav.
- **Client portal modals redesign (`c2834b1`).** New Project / New Scene modals refactored to match Round-modal language. Dictation review panel (raw transcript vs LLM-formatted brief) added via `format-brief` edge function — client always picks one before it enters the textarea, never auto-submits.
- **Empty state minimal text-only (`c4e3bab`).** Client-side "New Project" CTA removed from empty portfolio view.

### 7. Agreement v2.1 — 50/50 split (`2f2e2ab`)
- Net 7 deposit, Net 14 balance terms baked into Client Agreement v2.1 content. v3 inherits these.

### 8. Airtable schema canonicalisation in CLAUDE.md (`ad2070d`, `5df53f1`)
- Full Tasks table mapping documented in CLAUDE.md (table id `tbleHaU9DxHyvixdL`, field names, status enum). REVIEW status colour corrected to 🟠 (was 🔵). Portal ↔ Airtable rules clarified: portal reads Tasks only (no Day Logs / Cost / Holiday / Invoices); writes one-way for studio operations.

## In progress / needs verification

- **Quotation v2.0 implementation paused at migration stage.** Migration file `supabase/migrations/20260519000002_quotation_v2.sql` written and committed to repo BUT NOT APPLIED — awaiting Fred's confirmation on naming + scope. Proposes new tables `quotation_orders` + `quotation_order_line_items` (additive — legacy `quotation_documents` and the unused-but-extant `quotations` singular table both untouched). Open question: use `quotation_orders` name (current draft) or drop unused legacy `quotations` and recreate it as the v2 table? Once approved, the rest of the brief (admin compose UI at `/admin/quotations/new`, `_shared/pdf/quotation.ts` cream-paper render, `/quotations/{id}` dark portal accept page, `accept-quotation` edge function with PDF stamping + audit log + activity log, three emails, route gating, post-acceptance 320ms fade → 1500ms hold → `/documents` transition with 2000ms gold-underline highlight) is sized at ~8 phases per the brief's own sequencing.
- **Email greeting fallback.** Quotation + Invoice templates pull `profiles.first_name` keyed by `user_id` for the greeting line. If that column/table is named differently in the schema, the line silently doesn't render. Not verified live this session.
- **End-to-end live test of v3 acceptance gate.** Migration + gate + email cascade all shipped. Needs a fresh test client invited through `admin-create-client` to walk the full path: invite → set-password → `/sign-agreement` → sign → confirmation email lands → `/` accessible. Test account not yet created this session.
- **Round 01 navigation behaviour.** Confirmed via build only; not verified in browser. Hard-refresh required to bust the cache on Vercel.

## Pending

- **Quotation v2.0 full implementation (above).** Awaiting migration approval before phases 2–8 start.
- **Account-aware storage RLS for `agreements` bucket (Option A).** Move v3 PDFs back to `agreements/{account_id}/{agreement_uid}.pdf` once a `storage.objects` policy exists that allows any `account_members` row holder to read files prefixed with their account id. Pair with admin DELETE policy for the same bucket. One-line migration each. Group with studio-account architectural cleanup.
- **`/onboarding` self-registration path broken.** Still broken since `86f161a`. The legacy state-based `formData` flow that routed `/onboarding → /contract` no longer works with the v3 gate (now at `/sign-agreement`). Reaching it shows "We couldn't load your account". Either remove `/onboarding` from `App.tsx` or rebuild as a v3-aware self-registration flow if self-serve sign-up is wanted back.
- **Studio account architectural cleanup (post-Maybourne).** Silver Shadow Studio account row (`a09b2cdd-2c98-4415-a58d-ec6420d69bd6`, `account_type='partnership'`) still misclassified as a client; client-side filter in `AccountList.tsx` hides it. Proper fix: move studio company-level fields to `app_settings.studio_profile` JSONB or a `studio_profile` singleton, edit via AdminSettings, delete the accounts row, remove the temporary filter. Pair with the agreement-bucket RLS work above.
- **Existing test/dummy quotations and invoices in DB.** Several test rows from development. Delete or archive before going live with real clients. CLAUDE.md flags this.
- **Quotation number auto-generation.** Still manual. Logic should live in `QuotationFormDialog` or DB trigger: `account.client_code` + sequence (e.g. `WIN-001`). Pending — note that Quotation v2.0 work will subsume this if approved.
- **PDF generation for quotations and invoices via `_shared/pdfUtils.ts`.** Edge functions still not built. Currently PDFs are generated client-side only.
- **Pre-launch ghost mode test.** Walk through each active client's full flow before any real client is invited.
- **Brief field in Airtable.** Kieran needs to add a `Brief` field to the Tasks table for instructions sync to work.
- **SVG logo in invoice generator.** `public/generator/images/SS - Logo 2019.svg` not in git (spaces in filename); copy manually to that path on any new machine.
- **Other admin contract surfaces still using typeset wordmark.** Today's `b89d555` only swapped `Contract.tsx`. `AgreementViewer` modal preview, `accept-agreement` PDF generation, `preview-agreement-pdf` edge function, and freelancer documents PDFs all still render text wordmarks. Match the logo treatment if/when consistency wanted.

### Maybourne demo — feature backlog (19 May 2026)

Four feature requests surfaced during the Maybourne Hotels portal demo. None block Maybourne's Friday upload deadline or Monday production start. Build order and specs to be finalised by Fred this week.

**1. The "Isabelle button" — future-dated project booking with live countdown.** Client can book a project for a future delivery date and keep refining instructions until cutoff. The countdown timer is preserved throughout. Useful when a client knows they'll need 3 scenes mid-July but doesn't have all the information yet — they reserve the production slot, save as draft, and continue adding briefs/files/comments until the cutoff (Friday midday before production week). Named after Isabelle (Maybourne, who asked for it). When live, notify Sabrina at Maybourne.

**2. Reschedule / postpone delivery date.** Client can push a delivery back, up to one week before production starts (after that, the cutoff is locked because resources have been allocated). Real-world need: client-side delays, scope changes from upstream, internal sign-off bottlenecks. Cannot be used to bring delivery forward. When live, notify Sabrina at Maybourne.

**3. Round buffer field — time between rounds.** At the moment of new-scene booking, client chooses how much time they want between rounds (today: weeks; eventually: days). Default would be one week. Use case: clients with multiple stakeholders need 2-3 weeks between rounds to consolidate feedback. Affects scheduling math and the timeline rendering. When live, notify Sabrina at Maybourne.

**4. Multi-user commenting with coloured pens (Maybourne-only initially).** Maybourne wants several designers per account, not one point of contact. Specification:

- Maybourne admin can invite multiple users to the account
- Each user has their own pin/sticky/pen colour and signature on the document
- All invited users can comment, draw, upload references
- All invited users can request rounds (no single sign-off bottleneck)
- Invitees do not see Documents, Agreements, Quotations, or Invoices (designer-level role)
- Quotations and invoices generated by any user are sent to the admin + signatory/finance person, not the requesting designer

Kieran's "one point of contact" policy is preserved for other clients. The multi-user mode is opt-in per-account and must be toggleable in admin so it doesn't appear by default for non-Maybourne clients. The invitation button on the client side should be hidden unless multi-user is enabled for that account. Largest of the four — affects schema (per-user pin colour, `account_members.role` enum), RLS, UI permissions on the Documents page, role-based filtering on quotations/invoice recipients, and the invitation flow. When live, notify Sabrina at Maybourne.

---

**Internal — Operational instrumentation: onboarding funnel + connection visibility.** Not a Maybourne request. Internal tooling for studio visibility into client/team onboarding behaviour and engagement. Build after the four Maybourne features. Five components:

1. **`password_set` activity event.** New `ActivityAction` type. Fires from `SetPassword.tsx` on successful password mutation, for both client and team users. Captures `actor_role` correctly. Goes into `activity_log` like every other event.
2. **Time-to-sign metric on admin Agreements page.** On `/admin/documents` Agreements tab, display two computed time deltas per row:
   - Invite-to-signed (from `auth.users.email_confirmed_at` or `account_invitations.created_at` to `agreements.created_at`)
   - Password-set-to-signed (from the new `password_set` activity event to `agreements.created_at`)
   - Both rendered as a small line: e.g. "Signed 4h 12m after password set" in muted text.
   - Admin-only metric. Never expose to clients.
3. **Last connection summary on admin Clients list.** Each client account card in `/admin/clients` shows a small line at the bottom of the per-user row: "Last seen 3h ago · 18m session" or similar. Reads from existing `client_activity` table (`started_at`, `duration_ms`, `kind = 'session'`).
4. **Expandable connection history.** Clicking the last-connection summary line expands to show the last 10 sessions for that user: timestamp, duration, page count. Subtle accordion, same style as the rest of the admin UI. Closeable.
5. **Existing `client_activity` table audit.** Before building 3 and 4, verify the existing heartbeat / session-tracking logic captures what we need:
   - Are sessions actually closed reliably (do `ended_at` and `duration_ms` get populated when the user navigates away, or only on explicit logout)?
   - Is the `kind`-based filter (e.g. `kind = 'session'` vs `kind = 'page_view'`) the right anchor for "session duration"?
   - The existing `/admin/client-activity` route already renders this data — confirm whether building 3 + 4 means duplicating that view at smaller scale on `/admin/clients`, or refactoring shared components.

Honest caveats to revisit before building:

- Tab-focus time is a noisy proxy for engagement. Long-running background tabs inflate duration. Decide whether to filter sessions over a threshold (e.g. cap at 30 minutes) or accept the noise.
- "Time to sign" is interesting but not actionable as a single metric. Useful only in aggregate or as a trigger for follow-up ("they got the invite 3 days ago and haven't signed").
- Consider whether a "stuck in onboarding" admin alert (auto-generated when a client has set password but not signed within N days) is more useful than just exposing the raw delta. Possibly the real product.

No code changes from this entry — captured for future implementation. Build order: after all four Maybourne features ship.

### Portal → Airtable sync architecture (decided 19 May 2026)

One-way push from portal to Airtable for entities the portal owns: **Clients** (`accounts`), **Users** (`account_members` + `auth.users`), **Projects**.

Airtable owns production entities: **Tasks**, **Scene Manager Day Logs**, **Modeller Invoices**, **Scene Manager Invoices**, **Cost/Budget table**, **Team Holiday Tracker**. Portal does not read or write these.

Bidirectional sync explicitly rejected. Reasons: conflict resolution complexity, schema drift, data type translation. Portal defines the canonical schema for shared entities; Kieran can add Airtable-only columns for his operational use without the portal touching them.

Field mapping is declarative via `app_settings.airtable_contact_field_config` and `app_settings.airtable_project_field_config`. Adding a new portal field surfaced to Airtable: (1) Kieran adds the column to the Airtable table, (2) admin adds the field config key in `app_settings`, (3) sync code maps the portal column to the Airtable column. No schema sync, no auto-column creation.

### Email deliverability — Katharine Pooley invite bounce (20 May 2026)

Invitation email to `emilyg@katharinepooley.com` sent at 18:24 BST on 19 May 2026 (Resend id `e5b8dccf-383a-4ebf-b06e-a7af8dcadb2b`, from `portal@silvershadowstudio.com`, subject "Your portal is ready", tag `category: invite`) hard-bounced. Resend's REST API returns only `last_event: "bounced"` for this message — the SMTP response code, bounce category (hard/soft/policy/transient), and DNS/auth detail are not exposed via `GET /emails/{id}` or `GET /events?email_id=…` (the latter returns an empty list for this account). Probed `/emails/{id}/events`, `/emails/{id}/bounce`, `/bounces`, `/suppressions` — all 405 Method Not Allowed. That detail only ships via webhook (`email.bounced` payload with `bounce.type`, `bounce.message`), and no webhook is configured today, so `email_send_log` has zero rows for this message.

All other portal invites sent the same evening (`fred+demo2@`, `lpetak@maybourne.com`, `fred+testteam@`) delivered cleanly, so this is not a domain-wide SPF/DKIM/DMARC failure on `silvershadowstudio.com`. Most likely recipient-side: mailbox no longer exists, mailbox over quota, or corporate mail filter blocking the `portal@` sender. Without Resend's webhook payload there's no programmatic way to distinguish. The Resend dashboard at `https://resend.com/emails/e5b8dccf-383a-4ebf-b06e-a7af8dcadb2b` shows the SMTP reason in the web UI for manual triage.

A second invite to the same address was queued at 2026-05-20 14:36:25 UTC (id `c0601bba-670b-4b57-90b1-52af69978212`) — likely an admin retry; not investigated further.

The `resend-find-email` edge function deployed this session (admin-gated + service-role bearer for shell triage) is the tool for this kind of lookup. Two modes — list-by-recipient-with-time-window, and Resend-endpoint probe.

### Pending — Resend webhook ingestion + deliverability admin UI

- **Resend webhook ingestion to `email_send_log`.** Add a `resend-webhook` edge function (signature-verified via Resend webhook secret) that receives `email.sent`, `email.delivered`, `email.bounced`, `email.complained`, `email.opened`, `email.clicked` events and writes rows to `email_send_log` with the full bounce sub-object (`bounce.type`, `bounce.message`, SMTP response code, recipient diagnostics). Register the endpoint in the Resend dashboard. After this lands, future bounce triage is a SQL query rather than a Resend dashboard manual lookup.
- **Admin UI: bounce status on client profile + retry/override.** On `/admin/clients/<accountId>`, surface per-recipient deliverability: latest `last_event` per email, bounce reason inline, "Resend invitation" button (already exists for unsigned agreements), and an "Override to known-good email" button that updates `auth.users.email` via `supabase.auth.admin.updateUserById` then re-invites. Hooks into the new `email_send_log` rows added by the webhook above — both items should ship together so the UI has data to render.

## Decisions made

- **Quotation v2.0 — new tables, not in-place migration.** Brief proposed refactoring `quotation_documents` OR a successor table; chose successor (`quotation_orders` + `quotation_order_line_items`). Additive, preserves all signed historical quotations under the legacy code path, no destructive DDL. Awaiting Fred's confirmation on the specific name.
- **Money stored as INTEGER minor units.** New quotation tables use `net_total_minor / vat_total_minor / gross_total_minor INTEGER` columns (pence/cents), dodging floating-point.
- **No drawn signature on the on-portal Quotation acceptance.** Per the v3 Agreement's clause 10, portal-click is the act. Brief Section 4.2 explicitly says no signature pad — the click is contractual. Migration omits the `accepted_signature_png BYTEA` column the original brief listed.
- **Draft polish: scene-level uploads stay when a draft is discarded.** `handleDiscardDraft` deletes only the `scene_rounds` row. Files persist on the scene via `round_uploads`; the client can X-remove them individually before discarding if they want them gone. Reasoning: uploads are scene-scoped, not round-scoped, in the existing schema.
- **Submit-from-draft path: explicit Dropbox sync invocation.** The `dropbox_round_created` trigger fires on INSERT only. The submit-from-draft path is an UPDATE (status: draft → pending), so `Portfolio.tsx handleCreateRound` explicitly invokes `dropbox-save-round-files` after the UPDATE returns.
- **Round 01 lands on scenes overview, not round detail.** No assets to view yet; the scenes grid is the more useful place to land. Round 02+ keeps the auto-drilldown.
- **Status vocabulary on Documents page: two words per section, two colours total.** Gold for action, warm grey for at-rest. No red / green / orange ever. Drafts/expired/withdrawn quotations and drafts/voided/credited invoices are filtered out of the client list entirely (still reachable by direct URL).
- **Overdue invoice signal: italic + suffix only.** No new colour. The italic on reference + date eyebrow, plus the `[N] Day(s) Overdue` warm-grey suffix beside the gold `Outstanding` word, carries the entire signal.
- **Contract cover uses image logo, not typeset wordmark.** Matches email + document treatment. `Contract.tsx` only this session; other surfaces left untouched intentionally (see Pending).
- **`SUPABASE_ACCESS_TOKEN` rotated mid-session.** The previous token returned 401 against `api.supabase.com`. New token stored in the password manager (Supabase dashboard → Account → Access tokens); not committed to the repo. Used today to deploy airtable-auto-sync, dropbox-save-round-files, accept-agreement, send-quotation-email, send-invoice-email.
- **Agreement v3 storage path: Option B (user_id), not Option A (account_id).** RLS on `storage.objects` for `agreements` bucket matches `auth.uid()` to first path segment; Option A requires a new account-aware policy that's deferred. Option B was the unblock.

## Open questions or things to watch

- **`profiles` table schema for first-name greeting.** The new quotation + invoice email templates assume `profiles.first_name` keyed by `user_id`. If this lookup silently fails (no row, wrong column name), the greeting line just doesn't render — graceful but worth verifying.
- **Quotation v2.0 table-name collision.** The unused `quotations` (singular) table is in the schema but has no `.from("quotations")` callers anywhere in code. Could safely be dropped to free the canonical name, but that's a destructive DDL; chose additive path. Revisit if naming bothers anyone.
- **`agreements` bucket admin DELETE RLS gap.** Surfaces as a destructive toast today; the PDF blob is orphaned when an admin deletes an agreement. Audit-trail-safe but a hygiene issue. One-line migration: `CREATE POLICY "Admins can delete agreement files" ON storage.objects FOR DELETE TO public USING (bucket_id = 'agreements' AND is_admin())`.
- **Quotation `line_items` JSON shape variance.** Both email templates support `description`, `name`, and `title` keys when extracting line-item names from quotation `line_items`. If older rows use a different key, the names just won't render — also graceful. Not investigated this session.
- **v3 acceptance gate live email cascade unverified.** The Services Agreement confirmation email (rebuilt twice today, latest in `c02866c` without the illustration) was wired via `accept-agreement` edge function but no real signing happened this session.



Long session, 19 commits. Two major threads: (1) plumbing the delivery-notification email queue end-to-end and wiring it into the actually-active scan path, and (2) a sweep of UI polish — image performance, unified loader, sidebar/menu tightening, and a documents-page accordion. Head: `dc960e3` on `origin/main`.

## Completed this session

### 1. Documents / HANDOFF split (`74a0f2b`)
- Replaced `CLAUDE.md` (rules at rest) and `HANDOFF.md` (state in motion) per the agreed split. Promotion policy now documented at the top of HANDOFF.md.

### 2. AdminClients header → filtered Projects view + `account_id` fix (`04e2afb`, `0edb8e9`, `1462c6e`)
- `AdminClients.tsx`: header card click now navigates to `/admin/projects?client=<account_id>` instead of the profile page; the existing "Edit profile" dropdown item still routes to `/admin/clients/<account_id>` so the profile stays reachable.
- `AdminProjects.tsx`: the `?client=` query param was being treated as `user_id`; now resolved as `account_id` via `account_members` lookup, mapped to the set of user_ids on that account, and matched against the project list. Synthetic empty entry built when no projects exist for any user on the account. Renamed local `clientParam → accountParam`.
- `Client` interface extended with `account_id: string | null`. Header now renders a 10px uppercase **"View profile →"** link when `selectedClient && !selectedProject && selectedClient.account_id` — routes back to `/admin/clients/<account_id>`. Live SQL sanity-checked the data path.

### 3. Per-client email history in admin profile (`224bedb`)
- New edge function `list-client-emails` (admin-gated, deployed). Resolves all `auth.users.email` for an account via `account_members`, paginates Resend `GET /emails` (cap 5 pages × 100 = 500), filters server-side by recipient, returns `[{ id, to, from, subject, created_at, last_event }]` plus a `warning` field on Resend errors.
- New edge function `get-client-email` (admin-gated, deployed). Calls Resend `GET /emails/{id}`; returns full HTML + metadata. `events: []` is a single-entry array derived from `last_event` — Resend doesn't expose a per-email event timeline via API.
- `AdminClientProfile.tsx`: new "Emails" section below Account-owner. Row format: date / recipient / subject / status badge (tone-coloured by `last_event`). Click → 4xl Dialog with sandboxed `iframe srcDoc={html} sandbox=""` preview.

### 4. `.catch()` on PostgrestBuilder sweep (`42b5913`)
- Same class of bug fixed earlier today for `sign-quotation` / `sign-freelancer-documents`. Found four more in `dropbox-scan-visuals/index.ts:353` and three in `dropbox-webhook/index.ts:66, 367, 452` — all on `supabase.from("activity_log").insert(...).catch(...)`. Rewritten with `await ... destructure { error }` + `if (error) console.warn`.
- Audited all 36 `.catch(` call sites in `src/` and `supabase/functions/`. The four above were the only PostgrestBuilder targets; rest are correctly on real Promises (`fetch`, `resp.json`, `storage.createBucket`, `auth.admin.deleteUser`, `functions.invoke`, `navigator.clipboard.writeText`, `downloadWithDrawings`). Documented in HANDOFF.

### 5. Dropbox team namespace headers in `dropbox-api` (`4bf5c53`) + `dropbox-webhook` (`361357f`)
- Same fix landed in two passes. Both functions now call `/2/users/get_current_account` after token refresh, read `root_info.root_namespace_id`, and pass `Dropbox-API-Path-Root: {".tag":"namespace_id","namespace_id":"<id>"}` on every subsequent path-based call.
- `dropbox-api`: threaded into all four call sites — `get-temporary-link`, `get-thumbnail`, `list-folder`, `rescan-folder`. Live verified: same team path returns `409 path/not_found` without the header, `200` with it.
- `dropbox-webhook`: added in `processChanges` before the initial recursive `list_folder({path: "", recursive: true})`.

### 6. Delivery-notification email queue end-to-end (`04fddac`, `47fbab0`, `66d9489`)
- **Migration `20260518000001_delivery_notification_queue.sql` applied.** New table `pending_delivery_notifications` (id, scene_round_id → scene_rounds, account_id → accounts, send_at, sent_at, payload jsonb, attempts, last_error, created_at). Partial index `(send_at) WHERE sent_at IS NULL` for cron lookups; partial unique index `(scene_round_id) WHERE sent_at IS NULL` as the idempotency guard. RLS admin-only via `is_admin()`. pg_cron job `dispatch-pending-deliveries` scheduled `*/5 * * * *` calling `https://oodhsoiwnqxcimzmzick.supabase.co/functions/v1/dispatch-pending-deliveries` (jobid 1, active).
- New edge function `send-delivery-notification` (deployed). Takes `{ pending_id }`, resolves recipients (preferring the payload snapshot, falling back to live `account_members → auth.users.email`), builds HTML matching `_shared/emailTemplates.ts` (logo, `#EDE8E0` background, Georgia serif body, 11px uppercase CTA), sends via Resend, stamps `sent_at` on success or `attempts + 1, last_error` on failure.
- New edge function `dispatch-pending-deliveries` (deployed). Cron target. Pulls up to 50 due-but-unsent rows ordered by `send_at` asc, calls `send-delivery-notification` for each via server-to-server fetch with the service-role bearer. Live smoke-tested: empty queue returns `{"processed": 0}`.
- `dropbox-webhook/index.ts`: added `computeUkSendAt(now)` (Europe/London 09:00–20:00 send-immediate, else next 09:00 UK via Intl + offset iteration to handle BST/GMT) and `enqueueDeliveryNotification` helper. Called inside `deliverRound` right after the activity_log insert.
- **Deep-link CTA** (`47fbab0`): payload now carries `project_id / scene_id / round_id`; `send-delivery-notification` assembles `https://portal.silvershadowstudio.com/portfolio?project=…&scene=…&round=…`. `Portfolio.tsx` auto-drill `useEffect` extended to read `useSearchParams()` (URL params take precedence over `location.state`; cleared via `navigate(location.pathname, { replace: true })` after consume). `ProtectedRoute.tsx` redirects to `/auth` with `state={{ from: location }}`; `Auth.tsx` reads `state.from` and uses `${pathname}${search}` as the post-login target so email clicks survive the login round-trip.
- **Helper extracted to shared file** (`66d9489`): `supabase/functions/_shared/deliveryNotification.ts` now owns `computeUkSendAt` + `enqueueDeliveryNotification`. Both `dropbox-webhook` and `dropbox-scan-visuals` import from it.
- **Wired into the actually-active path**: `dropbox-scan-visuals/index.ts` now calls `enqueueDeliveryNotification` inside its `if (!DELIVERED_STATES.includes(dbRound.status))` block, right after the activity_log insert. The gate enforces "only on actual delivery transitions"; the DB unique index protects against duplicate enqueues from repeat scans.

### 7. Round 2+ requested directly from annotations (`c42a762`)
- `Portfolio.tsx` + `Index.tsx`: new `handleRequestNextRoundDirect()` helper. When `selectedRound.round_number > 1` (or `focus.round.round_number > 1` on the dashboard), clicking "Request Round NN" now skips the NewRoundModal entirely. Directly inserts `scene_rounds` row with `status: "pending"`, `start_date` + `end_date` from `computeRoundSchedule(now)`, `instructions: "See annotations on Round NN"`. Logs activity (`round_created`, `actorRole: "client"`, `"Round NN requested via annotations"`). Round 1 still uses the brief modal.
- Dashboard path also updates the prior round to `status: "in_production"` so it leaves the review filter (mirrors existing `handleCreateCorrections`).

### 8. ClientSidebar — team sub-label + project menu (`a692535`, `946af3c`)
- `accountSubLabel={accountType === "team" ? "Team" : (profile?.company ?? null)}` — team users now see the literal "Team" under their name.
- Account menu split: partnership keeps `Overview / Orders / Documents / Settings / Compact / Theme / Log off`. Project clients no longer see Overview or Orders. Team menu unchanged. `/dashboard` and `/orders` routes preserved in `App.tsx` for partnership clients + admin ghost mode.

### 9. Unified pulsing SS BrandLoader across 99 sites (`b6dd250`, `c1a3bca`)
- New `src/components/ui/BrandLoader.tsx` — renders `@/assets/ss-icon.png` with `brightness-0 dark:invert`, sized `sm/md/lg` (`h-4/h-6/h-10`), animated via custom Tailwind keyframe `brand-pulse` (1800ms ease-in-out, opacity 0.3 ↔ 1.0, scale 0.95 ↔ 1.05). Keyframe + `animate-brand-pulse` utility added to `tailwind.config.ts`.
- Replaced every `<Loader2 ... animate-spin>` and every ad-hoc gold-border-spinner div across 42 files. RefreshCw with `animate-spin` toggles converted to `{isRefreshing ? <BrandLoader /> : <RefreshCw />}` so the static refresh icon affordance is preserved when idle. `Loader2` imports removed where no other usage remained.
- `LoginSplash.tsx` deliberately untouched (signature entry experience).
- Cleanup commit `c1a3bca` removed an accidentally-staged 0-byte stray file named `....` that `git add -A` swept up.

### 10. Three-layer image strategy (`491ecd4`)
- **Layer 1 — Cache headers.** `dropbox-api` `get-temporary-link` and `get-thumbnail` responses now return `Cache-Control: private, max-age=3600`. 1-hour TTL stays safely under Dropbox's ~4-hour temp-link lifetime; browser-cached JSON means repeat grid renders and repeat lightbox opens skip the round-trip.
- **Layer 2 — Thumbnails in browsing views.** Portfolio.tsx and Index.tsx dashboard-hero Dropbox-preview resolution switched from `get-temporary-link` to `get-thumbnail` at `w640h480`. Storage-uploaded files keep their public URL (no thumbnail service available, per the constraint). AdminProjects only fetches `source: "upload"` assets so no Dropbox-thumb path to swap there.
- **Layer 3 — Lightbox progressive load + adjacent preload.** `AssetViewer.tsx` now keeps two URLs: `lowResUrl` (thumbnail, typically a browser-cache hit from the grid) and `thumbnailUrl` (full-res, despite the legacy name). In-page preview renders low-res in flow then full-res absolute on top, fading in via `transition-opacity duration-300` on `onLoad`. `Lightbox` component gained `placeholderSrc` prop + internal `fullResLoaded` state (resets on `src` change). New `useEffect([selectedAsset, siblingRounds, sceneRoundId])` queries `round_assets` for ±2 neighbouring round IDs, resolves their full-res URLs, fires `preloadImages(urls)` — arrow-key flicks land on already-loaded images.

### 11. Documents page polish (`6f51a03` earlier today, `0f895f9`, `dc960e3`)
- Sidebar section labels replaced with horizontal rules (`6f51a03`).
- **`SectionHeader` introduced (`0f895f9`)**: gold uppercase label flush-left, 1px `#2A2820` rule fills remaining width, optional inline action button (e.g. Orders' "View all →") replaces the rule's right end. Italic serif empty states (`EmptyState`) at `text-foreground/45`.
- **Promoted to accordion (`dc960e3`)**: each of the four categories (Client Agreement / Orders / Quotations / Invoices) is now collapsible. Single-section-open invariant; 200ms ease height + opacity animation via framer-motion's `AnimatePresence`. Header now shows `LABEL · count` (`· None` at 40% opacity when empty), with a `ChevronRight` rotating 90° on open. Default-open priority: unpaid invoice → Invoices; else missing agreement → Client Agreement; else first non-empty section; else all collapsed. 24px between collapsed headers, 48px below an expanded section.

## In progress / needs verification

- **Live end-to-end test of the delivery email queue.** Dispatcher cron is active and returns `{"processed":0}` against an empty queue. Needs a real delivery transition (admin Rescan on a scene that flips from non-delivered to delivered) to exercise the full path: enqueue → cron picks up → Resend send → row stamped `sent_at`. The `pending_delivery_notifications` table is empty as of session end.
- **CP117/SC01 round 02 image.** Dropbox file `CP117-SC01-VS_R02_10 .jpg` has a **trailing space before `.jpg`** which the scan-visuals regex `/_R(\d+)_(\d+)\.(jpg|jpeg|png|tiff|tif)$/i` correctly rejects. Round 02 row exists in DB (`29a2ec74-…`, status `pending`, kind `production`) from the Round 2+ direct flow but has zero `round_assets`. **User action required**: rename the file in Dropbox to remove the space.
- **`folder_mappings` empty across all scenes.** Diagnosed: only writer is `FolderMappingManager.tsx:116` (manual admin step); no scene was ever set up via that legacy workflow. `dropbox-webhook` returns early at line 365 with "No folder mappings configured" on every fire — the webhook is structurally dead for the current scene-code workflow. Mitigation: `dropbox-scan-visuals` now also fires the email enqueue, so email notifications work via admin Rescan. Webhook fix landed (namespace header) but functionally idle until the path is migrated or `folder_mappings` populated.

## Pending

- **v3 agreement storage path uses `user_id` (Option B) — revisit when studio-account cleanup is done.** The v3 acceptance brief specified `agreements/{account_id}/{agreement_uid}.pdf`, but the existing storage RLS policy `"Users can view their own agreement files"` matches `auth.uid()` against the first path segment. The account-keyed layout left signed clients unable to read their own file. Tonight's fix: `handleV3Acceptance` now writes to `{user_id}/{agreement_uid}.pdf` — same first-segment shape as v2.x, so existing RLS works unchanged. **Proper end state is Option A**: an account-aware RLS policy on `storage.objects` that allows any `account_members` row holder to read files prefixed with their account id. Move the v3 path back to `{account_id}/...` at that point. Best done alongside the studio-account architectural cleanup, since both touch account-level ownership semantics. No migration required for the current state.
- **Agreements storage bucket — admin DELETE RLS policy missing.** Sibling buckets (`round-uploads`, `scene-assets`, `scene-images`, `pin-attachments`, `freelancer-agreements`) each have an admin DELETE (or full `ALL`) policy on `storage.objects`. The `agreements` bucket only has admin SELECT (`"Admins can view all agreement files"`). When an admin deletes an agreement from `/admin/documents`, the storage remove call is rejected by RLS; the DB row deletes successfully but the PDF blob is orphaned. Affects v2 and v3 rows equally — not a v3 regression. Tonight's mitigation: `AdminDocuments.tsx handleDelete` surfaces the failure as a destructive toast ("Storage cleanup failed — DB row removed but PDF blob remains in storage.") so admins know the gap exists. Proper fix is a one-line migration: `CREATE POLICY "Admins can delete agreement files" ON storage.objects FOR DELETE TO public USING (bucket_id = 'agreements' AND is_admin())`. Group with the Option A storage-RLS work above and the studio-account architectural cleanup — same migration window.
- **`/onboarding` self-registration path broken.** The legacy state-based `formData` flow that routed `/onboarding → /contract` no longer works after the v3 gate landed (commit `86f161a`). The new `Contract.tsx` is a post-login acceptance gate that expects an authenticated user with an `account_members` row, not a freshly-collected company form in `location.state.formData`. The `/onboarding` route still exists in `App.tsx` but reaching `/contract` from it shows "We couldn't load your account". Currently dormant — admin-invite is the production onboarding path and the DB wipe earlier today confirmed no in-flight self-registrations. Next session: either remove `/onboarding` from `App.tsx` entirely, or rebuild it as the v3-aware self-registration flow if self-serve sign-up is wanted back.
- **Studio account architectural cleanup (post-Maybourne).** The studio's own account row (Silver Shadow Studio, `account_type = 'partnership'`, id `a09b2cdd-2c98-4415-a58d-ec6420d69bd6`) is currently misclassified as a client. Temporary fix in place: client-side filter in `AccountList.tsx` hides it from the Clients page. Proper fix to be done after the Maybourne launch:
  - The studio is not a customer of itself — it shouldn't have an `accounts` row at all.
  - Move company-level fields (company name, registration number, address, country) from the account row to a new `app_settings.studio_profile` JSONB column or a dedicated `studio_profile` singleton table.
  - Add a "Studio Information" section to the admin Settings page (`AdminSettings.tsx`) where these fields are edited.
  - Migrate the data, then delete the Silver Shadow Studio account row.
  - Remove the temporary client-side filter in `AccountList.tsx`.
  - Decide whether the existing signed agreement for Silver Shadow Studio (id `9eb1277e-7080-4556-bcf7-b2661fd9ba4a`, signed 2026-05-06) needs to be migrated, archived, or deleted as part of this.
- **`AccountList` action props split for Team delete (shipped this session).** `showAccountActions: boolean` replaced with `headerNavigatesToProjects?: boolean` + `accountActions?: { editProfile?: boolean; delete?: boolean }`. AdminClients passes all three (header nav, edit, delete); AdminTeam passes only `{ delete: true }`. The delete-confirmation toast/dialog wording is now neutral ("Account deleted", not "Client deleted") so the same handler works for both pages.
- **Partnership / subscription model — paused, to be revisited.** The Orders system (`/admin/orders`, `Orders.tsx` for partnership clients, the `orders` table, the subscription and project order types in code, and the Lane subscription content in clauses 2 and 6 of the Client Agreement) is dormant infrastructure for a commercial model that is not currently active. All real Silvershadow clients today are project-based and use the quotation flow. Orders entry hidden from `AdminSidebar.tsx` this session; route + page kept reachable by direct URL so the code isn't lost. When the partnership / subscription model is finalised, revisit:
  - Re-enable the Orders sidebar entry in `AdminSidebar.tsx`.
  - Confirm the Orders menu item is correctly shown only to partnership clients in `ClientSidebar.tsx`.
  - Review the contract's clauses 2 and 6 around Lanes and subscriptions to confirm they still match the intended model.
  - Decide whether subscription billing automation is needed (currently no automatic invoice on subscription orders).
  - Decide whether the Orders system should be unified with Quotations or remain a separate commercial track.
- **`STRIPE_SECRET_KEY` is `sk_live_`.** Verified live earlier today via a one-shot diagnostic function (deployed, invoked, deleted). Any payment smoke-test still risks real money on real cards. Decision parked from previous session — recommendation: swap to `sk_test_` for dummy account flow, or use a card you control with a £1 test + refund. `INV-202605-4769`'s cached `cs_live_...` URL also still in DB and will resolve via the cache shortcut.
- **Sidebar visual diff check.** The `dca01c3` tightening landed yesterday; no live browser sweep this session. Recommend a 60-second eye-on-the-screen check at next opportunity.
- **`is_super_admin()` SQL helper + `useIsSuperAdmin` React hook.** Both implemented (`a0496f3`) but no caller / RLS policy uses them yet. Available when needed.
- **`handleMakeAdmin` in `AdminClients.tsx`** — defined but unwired (per-user actions dropdown not yet built). Re-attach when adding it.

## Decisions made

- **`dropbox-webhook` stays in code but is structurally dead** until either (a) `folder_mappings` is populated for active scenes, or (b) the webhook is migrated to scene-code resolution mirroring `dropbox-scan-visuals`. Option (b) is the recommended end-state when picked up — eliminates a manual admin step and unifies the two sync paths. Today's path-root fix is forward-compatible with either choice.
- **`scene_rounds.image_url` is and remains DEPRECATED.** Migration `20260201213741` marked the column deprecated. The actually-functional client image pipeline is `round_assets → dropbox-api/get-temporary-link` (or storage public URL for uploads). The earlier brief's framing "the webhook should populate `scene_rounds.image_url`" was rejected; the real bug was `dropbox-api` missing the team namespace header.
- **Delivery-notification queue uses option 1 (proper table + cron)**, not option 2 (one-shot cron). Trade-off: pays a schema cost for retry visibility, idempotency, and debuggability. The partial unique index `(scene_round_id) WHERE sent_at IS NULL` is the idempotency lock.
- **Recipients are snapshotted at enqueue time** in the payload. If membership changes between delivery and send (delayed by quiet hours), the email reflects who was on the account at delivery, not at send time. `send-delivery-notification` falls back to live resolution only if the payload snapshot is empty.
- **CTA deep-links use query params, not `location.state`.** `location.state` doesn't survive external HTTP clicks. Portfolio reads `?project=…&scene=…&round=…` and clears them after consume.
- **Round 2+ skips the brief modal.** Previous round's `asset_drawings` + `asset_pins` are the brief. Production reads them in place on the previous round; no copy/move. Round 1 still uses the full brief modal (initial brief is still needed).
- **Three CP107 duplicate `project_code` rows** (Eiffel Tower, 10 Downing St, Parc des Princes — all `project_code = "CP107"`): legacy from before scan-by-name existed; deliberately not addressed per the previous-session instruction. Worth a cleanup pass before more production codes are issued.
- **BrandLoader replaces `Loader2 + animate-spin` everywhere except `LoginSplash`.** Dual opacity + scale pulse (1800ms ease-in-out, opacity 0.3↔1.0, scale 0.95↔1.05). RefreshCw remains for idle refresh icons; only the spinning state swaps to BrandLoader.
- **Documents accordion default-open priority**: unpaid invoice → missing agreement → first non-empty section → all collapsed. Picks the section the client is most likely to need to act on.

## Open questions or things to watch

- **Resend list-emails pagination cap** is 5 pages × 100 = 500 emails per account in `list-client-emails`. If volume grows past that, older emails roll off. Trivial to raise `MAX_PAGES`.
- **`pending_delivery_notifications` retry semantics**: `attempts` field is bumped on failures but never blocks retries. Effectively: cron will keep trying every 5 minutes until either the row is `sent_at`-stamped or manually cleaned up. No exponential backoff. Acceptable for current volume; revisit if Resend starts rate-limiting.
- **`SmartImage.loadedSrcs` is session-scoped** (module-level `Set`). Cross-session caching now relies on the `Cache-Control` header added to `dropbox-api` JSON responses — adequate but means a hard refresh re-warms the cache.
- **Edge function source for `_shared/deliveryNotification.ts`**: both callers pin different `supabase-js` versions (`@2.89.0` in webhook, `@2` floating in scan-visuals). The helper's supabase param is typed `any` deliberately; behaviourally compatible at runtime. If a future caller wants tighter typing, pin a single version in the shared file.
- **Documents accordion: smart-default heuristic only fires once per page load.** Subsequent data refetches (mutations from inside the page) don't re-trigger it. Acceptable; if the user signs an agreement inline and expects the accordion to flip to Invoices, that's a future enhancement.
- **Three-layer image perf**: not benchmarked. The thumbnail-vs-temp-link swap is conceptually large (640×480 jpg ≈ 30 KB vs full-res 4K render ≈ 10 MB) but actual savings depend on how many rounds are visible in a typical grid. Worth a quick devtools network sweep.
- **`folder_mappings` decision** (see above) — needs to land before the webhook is reconnected to anything. Until then, every delivery is admin-initiated via Rescan.

---

# Session — 17 May 2026 (evening)

Pre-launch session before the Katharine Pooley project starts tomorrow morning. Focus: Stripe payment loop end-to-end.

## Completed this session

### Stripe deposit + balance invoice loop closed

- **`1497770`** — Pre-generate Stripe URL on quotation signing; cache + on-demand Pay now.
  - `sign-quotation` (edge function, deployed): when the deposit invoice is created on signing, immediately calls Stripe to create a checkout session and stores `stripe_checkout_url` on the invoice row. Fails soft if `STRIPE_SECRET_KEY` missing.
  - `create-invoice-checkout` (edge function, modified, deployed): returns cached `stripe_checkout_url` if present; writes new URLs back via service-role client (clients can't UPDATE via RLS on quotation-linked invoices, so server-side caching is required).
  - `Documents.tsx`: Pay now button always shows for non-paid, non-draft invoices; opens cached URL if present, otherwise calls `create-invoice-checkout` on demand. `{ pending: true }` triggers "Payments not configured yet" toast.
- **`e6857c4`** — Add `create-balance-invoice` function + AdminProjects L5 button.
  - `create-balance-invoice` (NEW edge function, deployed): admin-gated; takes `scene_id`, resolves scene → project.account → most recent signed quotation; balance = `gross_total * (1 - deposit_percentage / 100)`; creates invoice with `type: 'balance'`, pre-generates Stripe URL, dispatches `send-invoice-email`.
  - `AdminProjects.tsx`: Level 5 round detail shows a gold "Create balance invoice" button when `selectedRound.status === "approved"`. Admin decides when to click (no auto-detection of "final" round).

## Pending verification before going live

- **Stripe key mode check.** Confirm whether `STRIPE_SECRET_KEY` in Supabase secrets is `sk_live_*` or `sk_test_*`. If live, either swap to test for dummy account flow, or do a £1 live test on a card you control and refund.
- **End-to-end deposit flow** with dummy account: sign quotation → deposit invoice appears → Pay now → Stripe checkout → webhook marks paid.
- **INV-202605-4769** has a cached `stripe_checkout_url` from the previous key. If keys are swapped, clear it: `update invoices set stripe_checkout_url = null where invoice_number = 'INV-202605-4769';`

## Decisions made this session

- **Balance invoice trigger is manual, not automatic.** The system cannot reliably know which round is the "final" one. Admin clicks the button when ready. Documented in `create-balance-invoice` function header.
- **Stripe URL caching lives server-side, not client-side.** RLS prevents clients from updating quotation-linked invoices. The first time a client clicks Pay now on an uncached invoice, `create-invoice-checkout` (running as service-role) generates and caches the URL.
- **Stale `Clients in database` table removed from CLAUDE.md.** Client list is operational data, not architecture. Source of truth is the `accounts` table. Query it when needed.

## Carried forward, not addressed tonight

- Client correction flow (item 7 in pre-session brief) — handled manually via email for the Katharine Pooley job; build properly this week.
- Client instructions submission flow (item 3) — same, manual via email this week.
- Uber/Deliveroo-style soft delete + denormalisation architectural brief — parked for post-launch strategic conversation.
- CLAUDE.md / HANDOFF.md split applied this session: migrations stay in CLAUDE.md, promotion policy added here, stale client table dropped.

---

# Session — 17 May 2026 (morning)

Picks up directly from the morning-of-16-May session. This session shipped five separate commits plus one in-session data cleanup (no commit). Head: `23b11f2` on `origin/main`.

## Completed this session

### 1. Role architecture cleanup (`a0496f3`)
- **Migration `20260516000003_role_team_and_super_admin.sql` applied.**
  - Added `'team'` to the `app_role` enum (applied as a standalone statement first — `ALTER TYPE ADD VALUE` can't run in the same transaction as code that references the new value).
  - Added `profiles.is_super_admin BOOLEAN NOT NULL DEFAULT false`.
  - Seeded `is_super_admin = true` for `fred@silvershadowstudio.com`.
  - Migrated `user_roles.role 'client' → 'team'` for users whose membership is exclusively on team accounts. Guarded by an `EXISTS / NOT EXISTS` pair so dual-account users (a real client who also holds a team account) would keep `'client'` as their primary — but the UNIQUE(user_id) constraint on `account_members` means no users were ever actually dual-account, so the guard is now belt-and-braces.
  - New `is_super_admin()` SQL helper (SECURITY DEFINER).
- **`src/hooks/useUserRole.ts`**: `AppRole` now includes `"team"`. Multi-role precedence: admin > client > team. New `isTeam` boolean alongside `isAdmin` / `isClient`.
- **`src/hooks/useIsSuperAdmin.ts`** (new): reads `profiles.is_super_admin` for Fred-only feature gates.
- **`supabase/functions/admin-create-client/index.ts`** (deployed): the invite-mode `user_roles` upsert now writes `'team'` when `accountType === 'team'`, `'client'` otherwise. Provision mode kept as `'client'` upsert with `onConflict: 'user_id,role'` (no-op for users who already have a row).
- **Post-migration DB state verified**: Fred is `admin`, canecht is `client`, nicolas + claire + home@colomb are `team`. Fred is the only `is_super_admin = true`. Live smoke test of nicolas@: `user_roles` returns `[{role:'team'}]` and `account_members → accounts` returns `account_type='team'`.

### 2. Per-user listings on AdminClients + AdminTeam (`da8ed14`)
- New **`supabase/functions/admin-list-account-users`** edge function (deployed). Service-role-backed listing of every user across every account. Auth-gated on `is_admin()`. Query params: `?accountTypes=partnership,project` (AdminClients) or `?accountTypes=team` (AdminTeam). Returns one row per `account_members` entry with `email` resolved from `auth.users`, `last_login_at` taken from `account_members.last_login_at` falling back to `MAX(client_activity.started_at)`.
- **`src/pages/admin/AdminClients.tsx`** (893 → 786 lines): replaced per-account row layout with grouped cards. Each account renders a header (company + type + client_code + dropdown) followed by per-user rows showing name, position, email, last-seen relative timestamp, and a Ghost button keyed to that specific user_id. The old inline "last 10 connections" expansion is gone; the activity drill-down still lives at `/admin/client-activity`.
- **`src/pages/admin/AdminTeam.tsx`** (369 → 290 lines): same grouped layout. Replaced the `.limit(1).maybeSingle()` hack that silently dropped every non-first team member. Now lists everyone via the same edge function.
- `handleMakeAdmin` in `AdminClients.tsx` is **retained but currently unwired** (the per-user dropdown menu it belonged to was removed). Re-attach when adding the per-user actions dropdown in a future pass.

### 3. Shared `Sidebar.tsx` primitive (`e534cfd`)
- New **`src/components/Sidebar.tsx`** (357 lines) owns all visual rendering: `<aside>` shell, logo, section-aware nav, active gold left-bar, hover account menu, mobile bottom-tab-bar, account row.
- The hover-account-menu animation block (staggered `transitionDelay: (length - 1 - idx) * 40ms` with separator fades) is **a verbatim copy** of the original — do not rewrite without re-confirming visual behaviour.
- **`src/components/AdminSidebar.tsx`** (344 → 124 lines): builds the `SECTIONS` array (Overview / Production / Operations / Finance + a headerless "Clients" row), attaches `useNewClientsCount()` badge to the Clients item.
- **`src/components/ClientSidebar.tsx`** (308 → 103 lines): picks `PARTNERSHIP_NAV` / `PROJECT_NAV` / `TEAM_NAV` from `accountType`, supplies company name as the gold sub-label, requests `showMobileTabBar`.
- **One small motion diff worth flagging**: ClientSidebar items previously used `transition-all duration-300 ease-out`. The shared primitive uses `transition-colors duration-quick` (180ms, colors only). Matches what AdminSidebar adopted in the prior sidebar refactor and is closer to the Part 1 motion-language directive ("sidebar items don't animate except the active gold underline").

### 4. Sidebar typography tightening (`dca01c3`)
- Section headers (OVERVIEW / PRODUCTION / OPERATIONS / FINANCE): `letter-spacing` `0.28em → 0.25em`, opacity `text-sidebar-foreground/45 → /35`. Font size stays 9px.
- Vertical rhythm: items within a group now have `gap-2` (8px); titled sections get `mt-7` (28px) instead of `mt-6` (24px) above each header. Item internal padding (`py-3`) deliberately untouched per "do less".

### 5. Structured invite-error codes + forgot-password route (`23b11f2`)
- **`admin-create-client`** (deployed) now returns structured 409s on already-registered users:
  - Same category → `{ code: "ALREADY_REGISTERED", error/message: "User already registered — direct them to use the forgot password flow" }`
  - Different category → `{ code: "WRONG_CATEGORY", error/message: "User already registered in another category. Each user can only belong to one category (client or team)." }`
  - Category = `team` vs (`client/project/partnership`) via the new `categoryOfAccountType()` helper. Both invite and provision modes covered.
- **`AdminClients.tsx` + `AdminTeam.tsx`**: switched from `supabase.functions.invoke` to direct `fetch()` so the response body is reachable on non-2xx (the supabase-js wrapper hides it). On the two known codes the page shows a friendly toast; ALREADY_REGISTERED toasts include a muted sub-line "They can recover access via the Forgot password link on the login screen."
- **Live verification**: nicolas@ as team → ALREADY_REGISTERED; canecht@ as team → WRONG_CATEGORY; canecht@ as project → ALREADY_REGISTERED. All return HTTP 409.
- **`/forgot-password` route added** in `App.tsx`. It mounts the existing `Auth` page; `Auth.tsx` checks `location.pathname.startsWith("/forgot-password")` on mount and pre-selects the recovery form. Reuses `supabase.auth.resetPasswordForEmail()` (no duplicate code).
- **Login screen UX**: "Forgot password?" link moved from below the submit button to **directly below the password input** (right-aligned, 11px, 50% opacity). "Back to login" link in recovery mode stays.

### 6. Mid-session DB cleanup (no commit)
- **Orphan team account deleted**: `5b76f33b-5ee3-4fc7-8011-5e95b9b63cbc`, `company_name = 'canecht@gmail.com'`, `account_type = 'team'`. Had 0 linked rows across all 10 child tables (account_members, projects, invoices, quotation_documents, orders, agreements, lane_tasks, subscriptions, freelancer_documents, account_invitations). canecht@ is now single-category-clean: one row in `account_members` for Katharine Pooley Limited (project, owner), `user_roles.role = 'client'`.

## In progress / needs verification

- **Visual sidebar identical-to-before check** has not run in a real browser this session. Build passes; JSX structure preserved; hover-menu animation copy-pasted character-for-character. Worth an eye-on-the-screen check next time you're in the portal — the one cosmetic diff to watch for is the slightly faster item hover transition on the client side (300ms → 180ms, colors only) noted above.
- **`AdminInvoices.tsx` tab-routing**: `/admin/quotes` and `/admin/invoices` both mount the same component; the page reads `useLocation().pathname` and picks `defaultValue` for the Tabs. There's a `key={defaultTab}` on the Tabs element so navigating between the two sidebar items forces a remount onto the correct tab. Working but slightly hacky — proper fix is a URL-controlled tab state, not a remount-on-key.
- **`useIsSuperAdmin()`** is implemented but **no caller uses it yet**. The function exists for future Fred-only feature gates. No UI surfaces super-admin-only behaviour today.
- **`handleMakeAdmin`** in `AdminClients.tsx` is defined but **currently unwired**. It used to live on a per-account dropdown that's no longer rendered. Re-attach when adding per-user actions.

## Pending

### Carried forward, untouched this session
- **Stripe payment link debugging** — secrets set, webhook registered, functions deployed; payment link creation from the invoice table still not confirmed working. Check `create-invoice-checkout` logs after triggering from the portal.
- **Quotation number auto-generation** — should be derived from `accounts.client_code` + sequence (e.g. `WIN-001`); currently entered manually.
- **Studio signature upload** — Fred needs to upload his actual signature PNG via `AdminSettings → Studio Signature`. The signing edge functions fall back to text-only sig blocks if the file is missing. **Bonus context**: the recent PDF size fix (commit `e1b3c78`) downscales the studio signature to 600×400 in memory at PDF generation time, so an over-large upload no longer balloons the output.
- **Clean up test invoices and team accounts** — historical test rows in `invoices`; two `Jean Dujardin` team accounts (id `9c3d7be1-…` and `cbde4d4f-…`).
- **Client correction flow** — not built. Client clicks Review → full-screen pin overlay → Submit → Round 02 created.
- **New commission brief flow** — not built. The IdleView's "send us a brief" link currently just `console.log`s.
- **Pre-launch ghost mode test** — ghost as Simon Tomlinson (Winch) and Marie Soliman (Bergman). **Note**: those accounts don't exist in the live DB yet; the names in CLAUDE.md are stale. Actual non-team client accounts today are Katharine Pooley Limited and Silver Shadow Studio (Fred's own).
- **Airtable inbound webhook** — `pull-status` is still manual only.
- **Brief field in Airtable** — Kieran needs to add it to the Tasks table.
- **Apply `20260516000002_studio_showcase_images.sql`** — wait, this one was applied earlier; the table + RLS + 3 seeded rows are in production. Confirmed not pending.

### New, surfaced this session
- **`account_members_user_id_key UNIQUE (user_id)` constraint** — already in production. It permanently restricts a user to **one** account. The current AdminClients / AdminTeam UI is designed to render N users per account (group + indent layout) but can never actually show more than 1 today. If the design intent is genuinely "multiple users per account", that constraint needs to be lifted. If the intent is "one user, one account" (current behaviour), the grouped-by-account UI is somewhat decorative — a flat user list would convey the same.
- **`canecht@gmail.com` and team accounts**: now that the orphan is gone and the structured WRONG_CATEGORY error returns 409, attempting to invite an existing client to a team account will be rejected cleanly. Worth a real-flow check from `AdminTeam` to confirm the toast renders correctly (the live curl smoke test passed).

## Decisions made this session

- **`'team'` is a real semantic role** distinct from `'client'`. It joins `admin / client / owner / user / team` in `app_role`. The `owner` and `user` enum values remain declared but unused.
- **Single-category membership** is the model: a user belongs to **either** the `client` category (covering `partnership` / `project`) **or** the `team` category. Never both. Enforced at the DB by the pre-existing UNIQUE constraint; enforced at the app by structured 409 errors from `admin-create-client`.
- **`is_super_admin` is a `profiles` column, not a role.** Both Fred and Kieran will be `user_roles.role = 'admin'` for RLS purposes (Kieran isn't promoted yet); the super-admin flag distinguishes Fred-only feature gates. RLS doesn't read this column.
- **Sidebar visual rendering is single-sourced in `src/components/Sidebar.tsx`.** Both `AdminSidebar` and `ClientSidebar` are now config-only wrappers. Future visual changes to *any* sidebar should be made in `Sidebar.tsx`, not the wrappers.
- **`/forgot-password` is a deep link into `Auth.tsx`**, not a separate page. Auth.tsx reads `location.pathname` on mount. This avoids duplicating the recovery form code.
- **`AdminClients` / `AdminTeam` use direct `fetch()` against edge functions** (not `supabase.functions.invoke`) so the response body is reachable on non-2xx. Same pattern was already in use for `admin-list-account-users`. Trade-off: explicit auth header threading; benefit: error-code-aware UI.
- **Provision mode in `admin-create-client` keeps the `'client'` role default** rather than mirror the account_type. The upsert is a no-op for users who already have the row, and avoids creating duplicate-role rows for the (now schema-blocked) dual-account case.
- **Item internal padding in the sidebar (`py-3`) was deliberately left untouched** in the typography pass. The 8px gap + 28px section break creates grouping at the boundary level; tightening item-level padding is a separate decision if items themselves should feel denser.

## Open questions / things to watch

- **The "multiple users per account" mental model vs the DB constraint.** Today: schema = 1 user per account, UI = grouped-by-account-with-N-users layout. The grouped layout works fine for 1-user-per-account but it implies you can grow each card. If the constraint stays, consider whether the visual grouping still earns its complexity. If it goes, several downstream questions open (which user is "owner", how invites work for an existing account, what `account_members.role` enum values mean).
- **`AdminInvoices` Tabs `key={defaultTab}` remount** — works but if any tab carries non-trivial state (e.g. a filter the user just set), navigating from `/admin/invoices` to `/admin/quotes` and back will discard it. Worth replacing with proper URL-controlled tab state at some point.
- **`is_super_admin()` SQL helper exists but is not yet referenced by any RLS policy.** If you want Kieran admin'd in but want some `app_settings` writes (e.g. brand colours, document_design_config) to be Fred-only, the policy update goes through the helper.
- **`useIsSuperAdmin()` is the React-side counterpart** — not yet used. First call site will probably be AdminSettings → Brand section once Kieran is admin'd in.
- **CLAUDE.md client list is stale** — it lists Lürssen / Winch / Bergman / Silvershadow as the clients, but the live DB has only Katharine Pooley Limited (project) + Silver Shadow Studio (Fred's, partnership) + the four team accounts. Worth a sweep next time someone touches CLAUDE.md.
- **Visual identical-to-before check on the sidebar refactor is the one unfinished verification.** Build passes, structural JSX preserved, but no eyes have hit the live portal post-refactor. Recommend a 60-second visual sweep on next page load: hover menu animation, active gold left-bar position, mobile bottom-tab-bar (client only), spacing between section headers.

## Commit chain summary

```
23b11f2  Structured ALREADY_REGISTERED / WRONG_CATEGORY error codes + forgot-password route
dca01c3  Quieten sidebar section headers, widen inter-group spacing
e534cfd  Consolidate AdminSidebar + ClientSidebar into shared Sidebar primitive
da8ed14  List every account member, ghost view per-user (AdminClients + AdminTeam)
a0496f3  Add 'team' to app_role + profiles.is_super_admin for Fred-only gates
```

All on `origin/main`. `git diff origin/main..HEAD` confirms no local drift.
