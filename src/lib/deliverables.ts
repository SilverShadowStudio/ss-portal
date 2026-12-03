import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/integrations/supabase/client";

/**
 * Client Visuals — every visual delivered to a client (table `deliverables`).
 * Previews are 1400px JPEGs in the private `visual-previews` bucket, served by
 * short-lived signed URLs; Dropbox is only touched for full resolution.
 */

export interface Deliverable {
  id: string;
  client_id: string;
  project_code: string;
  project_name: string | null;
  scene_code: string;
  scene_name: string | null;
  camera: string | null;
  round_number: number;
  round_label: "Extra round" | "Extra camera" | null;
  version: number | null;
  file_name: string;
  delivered_at: string | null;
  dropbox_path: string | null;
  full_res_url: string | null;
  preview_path: string | null;
  invoice_ref: string | null;
}

export const ROUND_COLOURS = ["#FF3B30", "#FFCC00", "#34C759", "#007AFF", "#AF52DE", "#FF9500"];
export const EXTRA_ROUND_GREY = "#8E8E93";

export function roundColour(d: Pick<Deliverable, "round_number" | "round_label">): string {
  if (d.round_label === "Extra round") return EXTRA_ROUND_GREY;
  return ROUND_COLOURS[(Math.max(1, d.round_number) - 1) % ROUND_COLOURS.length];
}

export const roundText = (n: number) => `Round ${String(n).padStart(2, "0")}`;

export function sceneTitle(d: Pick<Deliverable, "scene_code" | "scene_name" | "camera">): string {
  const base = [d.scene_code, d.scene_name].filter(Boolean).join(" ");
  return d.camera ? `${base} · Camera ${d.camera}` : base;
}

/** "30 November 2026" — British long form, no weekday. */
export function britishDate(iso: string | null): string {
  if (!iso) return "";
  const [y, m, day] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}

const num = (code: string) => Number(code.replace(/\D/g, "")) || 0;

/** Display order: project, scene (numeric), round, camera. */
export function sortDeliverables(list: Deliverable[]): Deliverable[] {
  return [...list].sort((a, b) =>
    a.project_code.localeCompare(b.project_code)
    || num(a.scene_code) - num(b.scene_code)
    || a.round_number - b.round_number
    || (a.camera ?? "").localeCompare(b.camera ?? ""));
}

/**
 * Parses CP106-SC12A-VS_R01_04.jpg → project CP106, scene SC12, camera A,
 * round 1, version 4. The "-VS" marker is optional (older files omit it).
 */
export function parseVisualFileName(name: string) {
  const m = /^([A-Z]{2}\d+)-(SC\d+)([A-Z])?(?:-VS)?_R(\d+)_(\d+)\.[a-z0-9]+$/i.exec(name.trim());
  if (!m) return null;
  return {
    project_code: m[1].toUpperCase(),
    scene_code: m[2].toUpperCase(),
    camera: m[3] ? m[3].toUpperCase() : null,
    round_number: Number(m[4]),
    version: Number(m[5]),
  };
}

/** "Round 26.11.30" → "2026-11-30". */
export function parseRoundFolderDate(folder: string): string | null {
  const m = /Round\s+(\d{2})\.(\d{2})\.(\d{2})/i.exec(folder);
  return m ? `20${m[1]}-${m[2]}-${m[3]}` : null;
}

export async function loadDeliverables(clientId?: string): Promise<Deliverable[]> {
  let q = supabase.from("deliverables" as never).select("*");
  if (clientId) q = q.eq("client_id", clientId);
  const { data, error } = await q;
  if (error) throw error;
  return sortDeliverables((data ?? []) as unknown as Deliverable[]);
}

/** Signed preview URLs keyed by preview_path, in one request. */
export async function signPreviews(paths: string[], expiresIn = 3600): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const { data } = await supabase.storage.from("visual-previews").createSignedUrls(paths, expiresIn);
  const out: Record<string, string> = {};
  for (const r of data ?? []) if (r.path && r.signedUrl) out[r.path] = r.signedUrl;
  return out;
}

/** Direct image URL for the full-resolution file (lightbox). */
export async function fullResImageUrl(d: Deliverable): Promise<string | null> {
  if (d.full_res_url) return d.full_res_url.replace(/([?&])dl=0\b/, "$1raw=1");
  if (d.dropbox_path) return temporaryDropboxLink(d.dropbox_path);
  return null;
}

/** Page to open for "Open full resolution": the shared link, else a temporary file link. */
export async function fullResPageUrl(d: Deliverable): Promise<string | null> {
  if (d.full_res_url) return d.full_res_url;
  if (d.dropbox_path) return temporaryDropboxLink(d.dropbox_path);
  return null;
}

const tempLinks = new Map<string, Promise<string | null>>();
function temporaryDropboxLink(path: string): Promise<string | null> {
  const hit = tempLinks.get(path);
  if (hit) return hit;
  const p = (async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return null;
    const res = await fetch(`${SUPABASE_URL}/functions/v1/dropbox-api?action=get-temporary-link`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path }),
    });
    if (!res.ok) return null;
    const j = await res.json();
    return (j?.link as string) ?? null;
  })();
  tempLinks.set(path, p);
  p.then((v) => { if (!v) tempLinks.delete(path); });
  return p;
}
