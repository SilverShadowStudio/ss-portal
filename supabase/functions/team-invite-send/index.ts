// Edge function: team-invite-send
// Sends a team member a "set your password" link via RESEND (the HTTP API that
// the portal's invites already use), NOT Supabase's built-in auth SMTP — so it
// works even when the auth mailer is misconfigured. Doubles as a "(re)send
// invite" for any team member. Admin-gated.
//
// Body: { account_id }  → magic link to /set-password, emailed to the account's owner.
//
// Weekly reminder (Fred, 1 Dec 2026): pg_cron calls this with X-Cron-Secret and
// { reminder: true } every Monday at 09:00 London time. Every team member who
// still hasn't onboarded (no freelancer profile, or a pre-signed one not yet
// confirmed) gets the same invite again, until they do. Studio addresses
// (@silvershadowstudio.com — test accounts) and admins are left out.

import { createClient } from "npm:@supabase/supabase-js@2";
import { buildInviteEmailHtml, EMAIL_INVITE_DEFAULTS } from "../_shared/emailTemplates.ts";
import { constantTimeEqual } from "../_shared/cronAuth.ts";

const APP_BASE_URL = Deno.env.get("APP_BASE_URL") || "https://portal.silvershadowstudio.com";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

function buildPortalVerifyUrl(properties: Record<string, unknown> | undefined, fallback: string): string {
  const token = (properties?.hashed_token as string | undefined) ?? "";
  const type = (properties?.verification_type as string | undefined) ?? "";
  const redirectTo = (properties?.redirect_to as string | undefined) ?? "";
  if (!token || !type) return fallback;
  const params = new URLSearchParams({ token, type });
  if (redirectTo) params.set("redirect_to", redirectTo);
  return `${APP_BASE_URL}/auth/verify?${params.toString()}`;
}

// deno-lint-ignore no-explicit-any
type Admin = any;
type Row = Record<string, unknown>;

/** Emails the account owner a fresh set-password link. */
async function sendInvite(admin: Admin, accountId: string, tag: string): Promise<{ ok: true; email: string; displayName: string } | { ok: false; status: number; error: string }> {
  // ── Resolve owner email + name ──────────────────────────────────────────────
  const { data: account } = await admin.from("accounts").select("id, company_name, owner_user_id").eq("id", accountId).maybeSingle();
  if (!account?.owner_user_id) return { ok: false, status: 404, error: "Account or owner not found" };
  const { data: ownerUser } = await admin.auth.admin.getUserById(account.owner_user_id as string);
  const email = ownerUser?.user?.email;
  if (!email) return { ok: false, status: 404, error: "Owner has no email" };

  const { data: fp } = await admin.from("freelancer_profiles").select("first_name").eq("user_id", account.owner_user_id).maybeSingle();
  const firstName = (fp?.first_name as string | null) ?? null;
  const displayName = (account.company_name as string) || email;

  // ── Generate a magic link → /set-password (no email sent by GoTrue) ─────────
  const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo: `${APP_BASE_URL}/set-password` },
  });
  if (linkErr || !linkData?.properties) {
    console.error("[team-invite-send] generateLink failed:", linkErr);
    return { ok: false, status: 500, error: linkErr?.message || "Failed to generate link" };
  }
  const props = linkData.properties as Record<string, unknown>;
  const ctaUrl = buildPortalVerifyUrl(props, (props.action_link as string) ?? APP_BASE_URL);

  // ── Send via Resend (the working path) ──────────────────────────────────────
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!resendKey) return { ok: false, status: 500, error: "RESEND_API_KEY not configured" };

  const { data: cfgRow } = await admin.from("app_settings").select("value").eq("key", "email_invite_config").maybeSingle();
  const emailConfig = (cfgRow?.value as Record<string, unknown> | null) ?? {};
  const html = buildInviteEmailHtml(displayName, ctaUrl, {
    ...EMAIL_INVITE_DEFAULTS,
    ...emailConfig,
    ctaUrl: undefined,
    firstName,
  });
  const subject = (emailConfig.subject as string | undefined) ?? EMAIL_INVITE_DEFAULTS.subject ?? "Your Silver Shadow Studio portal is ready.";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Silver Shadow Studio <portal@silvershadowstudio.com>",
      to: [email],
      subject,
      html,
      headers: { "X-Entity-Ref-ID": crypto.randomUUID() },
      tags: [{ name: "category", value: tag }],
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    console.error("[team-invite-send] Resend error:", errText);
    return { ok: false, status: 502, error: `Resend failed: ${errText.slice(0, 200)}` };
  }
  return { ok: true, email, displayName };
}

/** Team members who were invited but still haven't onboarded. */
async function pendingTeamAccounts(admin: Admin): Promise<string[]> {
  const { data: accounts } = await admin.from("accounts")
    .select("id, owner_user_id").eq("account_type", "team").is("archived_at", null).not("owner_user_id", "is", null);
  const owners = (accounts ?? []).map((a: Row) => a.owner_user_id as string);
  if (!owners.length) return [];
  const [{ data: profiles }, { data: admins }] = await Promise.all([
    admin.from("freelancer_profiles").select("user_id, onboarding_confirmed").in("user_id", owners),
    admin.from("user_roles").select("user_id").eq("role", "admin").in("user_id", owners),
  ]);
  const done = new Set((profiles ?? []).filter((p: Row) => p.onboarding_confirmed !== false).map((p: Row) => p.user_id as string));
  const isAdmin = new Set((admins ?? []).map((r: Row) => r.user_id as string));
  const out: string[] = [];
  for (const a of accounts ?? []) {
    const uid = a.owner_user_id as string;
    if (done.has(uid) || isAdmin.has(uid)) continue;
    const { data: u } = await admin.auth.admin.getUserById(uid);
    const email = (u?.user?.email ?? "").toLowerCase();
    if (!email || email.endsWith("@silvershadowstudio.com")) continue;
    out.push(a.id as string);
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
  const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false, autoRefreshToken: false } });

  // ── Weekly reminder (pg_cron, shared secret) ────────────────────────────────
  const cronSecret = Deno.env.get("PAYABLES_CRON_SECRET") ?? "";
  const provided = req.headers.get("x-cron-secret") ?? "";
  if (provided) {
    if (!cronSecret || !constantTimeEqual(provided, cronSecret)) return json({ error: "Unauthorized" }, 401);
    const b = await req.json().catch(() => ({} as Record<string, unknown>));
    if (b.reminder !== true) return json({ error: "reminder: true is required" }, 400);
    // Optional account_id: remind just that one person (still only if pending).
    const pending = await pendingTeamAccounts(admin);
    const only = typeof b.account_id === "string" ? b.account_id : null;
    if (only && !pending.includes(only)) return json({ error: "That member isn't waiting to onboard" }, 400);
    const ids = only ? [only] : pending;
    if (b.dry_run === true) {
      const preview: string[] = [];
      for (const id of ids) {
        const { data: a } = await admin.from("accounts").select("owner_user_id").eq("id", id).maybeSingle();
        const { data: u } = await admin.auth.admin.getUserById(a?.owner_user_id as string);
        preview.push(u?.user?.email ?? id);
      }
      return json({ dry_run: true, would_remind: preview });
    }
    const sent: string[] = [], failed: { account_id: string; error: string }[] = [];
    for (const id of ids) {
      const r = await sendInvite(admin, id, "team-invite-reminder");
      if (r.ok) {
        sent.push(r.email);
        await admin.from("activity_log").insert({
          actor_role: "system",
          action: "invite_sent",
          description: `Weekly reminder: set-password link emailed to ${r.email} (not onboarded yet)`,
          metadata: { company_name: r.displayName, mode: "weekly-reminder" },
        }).then(() => {}, () => {});
      } else failed.push({ account_id: id, error: r.error });
    }
    return json({ reminded: sent, failed });
  }

  // ── Admin gate ──────────────────────────────────────────────────────────────
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
  const userClient = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) return json({ error: "Unauthorized" }, 401);
  const { data: roleRow } = await admin.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
  if (!roleRow) return json({ error: "Forbidden — admin only" }, 403);

  let body: { account_id?: string };
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const accountId = body.account_id?.trim();
  if (!accountId) return json({ error: "account_id is required" }, 400);

  const r = await sendInvite(admin, accountId, "team-invite");
  if (!r.ok) return json({ error: r.error }, r.status);

  await admin.from("activity_log").insert({
    actor_user_id: user.id,
    actor_role: "admin",
    action: "invite_sent",
    description: `Set-password link emailed to ${r.email} (Resend)`,
    metadata: { company_name: r.displayName, mode: "team-invite-send" },
  }).then(() => {}, () => {});

  return json({ success: true, email: r.email });
});
