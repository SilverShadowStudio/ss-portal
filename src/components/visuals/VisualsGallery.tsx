import { useEffect, useMemo, useState } from "react";
import {
  type Deliverable, britishDate, loadDeliverables, roundColour, roundText, sceneTitle, signPreviews,
} from "@/lib/deliverables";
import { VisualLightbox, openFullResolution } from "./VisualLightbox";

/**
 * Client Visuals — every visual delivered, grouped by project then scene.
 * Deliberately white and Apple-calm, like the invoices (an agreed exception to
 * the dark-only redesign). Clients see their own rows (RLS on deliverables);
 * admin passes clientId to scope to one account.
 */

const INK = "#1d1d1f";
const GREY = "#86868b";
const GREY_2 = "#6e6e73";
const HAIRLINE = "#d2d2d7";
const LINK = "#0066cc";
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Helvetica Neue", Arial, sans-serif';

export function VisualsGallery({ clientId, onCount }: { clientId?: string; onCount?: (n: number) => void }) {
  const [rows, setRows] = useState<Deliverable[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState<number | "all">("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const list = await loadDeliverables(clientId);
        const signed = await signPreviews(list.map((r) => r.preview_path).filter(Boolean) as string[]);
        if (!alive) return;
        setRows(list); setPreviews(signed); onCount?.(list.length);
      } catch {
        if (alive) setFailed(true);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [clientId]); // eslint-disable-line react-hooks/exhaustive-deps

  const rounds = useMemo(() => [...new Set(rows.map((r) => r.round_number))].sort((a, b) => a - b), [rows]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) =>
      (round === "all" || r.round_number === round)
      && (!q || `${r.scene_code} ${r.scene_name ?? ""}`.toLowerCase().includes(q)));
  }, [rows, round, search]);

  const projects = useMemo(() => {
    const out: { code: string; name: string; scenes: { code: string; name: string; items: Deliverable[] }[] }[] = [];
    for (const r of visible) {
      let p = out.find((x) => x.code === r.project_code);
      if (!p) { p = { code: r.project_code, name: r.project_name ?? r.project_code, scenes: [] }; out.push(p); }
      let s = p.scenes.find((x) => x.code === r.scene_code);
      if (!s) { s = { code: r.scene_code, name: r.scene_name ?? "", items: [] }; p.scenes.push(s); }
      s.items.push(r);
    }
    return out;
  }, [visible]);

  const indexOf = useMemo(() => new Map(visible.map((r, i) => [r.id, i])), [visible]);

  return (
    <div style={{ background: "#fff", color: INK, fontFamily: FONT }} className="px-6 py-10 md:px-12 md:py-14">
      {loading ? (
        <p style={{ color: GREY, fontSize: 14 }}>Loading visuals…</p>
      ) : failed ? (
        <p style={{ color: GREY, fontSize: 14 }}>The visuals couldn't be loaded. Please refresh the page.</p>
      ) : rows.length === 0 ? (
        <p style={{ color: GREY, fontSize: 14 }}>No visuals have been delivered yet.</p>
      ) : (
        <>
          <div className="mb-10 flex flex-wrap items-center gap-2">
            <Chip active={round === "all"} onClick={() => setRound("all")}>All</Chip>
            {rounds.map((n) => (
              <Chip key={n} active={round === n} onClick={() => setRound(n)}>{roundText(n)}</Chip>
            ))}
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scenes"
              aria-label="Search scenes"
              className="ml-auto w-full outline-none sm:w-56"
              style={{
                fontFamily: FONT, fontSize: 13, color: INK, background: "#fff",
                border: `1px solid ${HAIRLINE}`, borderRadius: 8, padding: "7px 12px",
              }}
            />
          </div>

          {projects.length === 0 && <p style={{ color: GREY, fontSize: 14 }}>No visual matches.</p>}

          {projects.map((p, pi) => (
            <section key={p.code} className={pi ? "mt-20" : ""}>
              <h2 style={{ fontFamily: FONT, fontSize: 28, fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1.15, textTransform: "none", color: INK }}>{p.name}</h2>
              <p className="mt-2" style={{ fontSize: 14, color: GREY_2 }}>
                Every visual delivered, with its round and delivery date. Click a preview to view it full screen.
              </p>

              {p.scenes.map((s) => (
                <div key={s.code} className="mt-12">
                  <h3 className="pb-3" style={{ fontFamily: FONT, fontSize: 17, fontWeight: 600, letterSpacing: "normal", textTransform: "none", color: INK, borderBottom: `1px solid ${INK}` }}>
                    {s.code} {s.name}
                  </h3>
                  <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2">
                    {s.items.map((d) => (
                      <Card
                        key={d.id}
                        d={d}
                        eager={(indexOf.get(d.id) ?? 99) < 2}
                        src={d.preview_path ? previews[d.preview_path] : undefined}
                        onOpen={() => setOpen(indexOf.get(d.id) ?? 0)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </>
      )}

      {open !== null && (
        <VisualLightbox
          items={visible}
          index={open}
          previews={previews}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      style={{
        fontFamily: FONT, fontSize: 13, fontWeight: 500, padding: "6px 14px", borderRadius: 980,
        background: active ? INK : "#fff", color: active ? "#fff" : INK,
        border: `1px solid ${active ? INK : HAIRLINE}`, transition: "background 150ms, color 150ms",
      }}
    >
      {children}
    </button>
  );
}

function Card({ d, src, eager, onOpen }: { d: Deliverable; src?: string; eager: boolean; onOpen: () => void }) {
  return (
    <figure className="m-0 min-w-0">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${sceneTitle(d)}, ${roundText(d.round_number)}, full screen`}
        className="block w-full overflow-hidden"
        style={{ borderRadius: 8, aspectRatio: "1.414", background: "#f5f5f7" }}
      >
        {src && (
          <img
            src={src}
            alt={`${sceneTitle(d)}, ${roundText(d.round_number)}`}
            width={1400}
            height={990}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            {...(eager ? { fetchpriority: "high" } : {})}
            className="h-full w-full object-cover transition-opacity hover:opacity-90"
          />
        )}
      </button>
      <figcaption className="mt-3">
        <div style={{ fontSize: 14, fontWeight: 500 }}>{sceneTitle(d)}</div>
        <div className="mt-1 flex items-center gap-2" style={{ fontSize: 12.5, color: GREY_2 }}>
          <span className="inline-block shrink-0 rounded-full" style={{ width: 9, height: 9, background: roundColour(d) }} />
          {roundText(d.round_number)}{d.round_label ? ` | ${d.round_label}` : ""}
        </div>
        {d.delivered_at && (
          <div className="mt-0.5" style={{ fontSize: 12.5, color: GREY }}>Delivered {britishDate(d.delivered_at)}</div>
        )}
        <button
          type="button"
          onClick={() => openFullResolution(d)}
          className="mt-1.5 hover:underline"
          style={{ fontSize: 12.5, fontWeight: 500, color: LINK }}
        >
          Open full resolution ›
        </button>
      </figcaption>
    </figure>
  );
}
