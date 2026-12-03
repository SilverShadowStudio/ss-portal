import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  type Deliverable, britishDate, fullResImageUrl, fullResPageUrl, roundColour, roundText, sceneTitle,
} from "@/lib/deliverables";

/**
 * Full-screen viewer for Client Visuals. Black ground, image fit to screen,
 * caption bar at the bottom. Shows the 1400px preview at once and swaps in the
 * full-resolution file when it has loaded. Arrows / keyboard / swipe move
 * through `items` (the current filter); Esc closes. Neighbours are preloaded.
 */

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Helvetica Neue", Arial, sans-serif';

const fullCache = new Map<string, string>();

function preload(url: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
}

export function openFullResolution(d: Deliverable) {
  // Open synchronously inside the click so the popup isn't blocked, then point it.
  if (d.full_res_url) { window.open(d.full_res_url, "_blank", "noopener"); return; }
  const w = window.open("", "_blank");
  void fullResPageUrl(d).then((u) => { if (w) { if (u) w.location.href = u; else w.close(); } });
}

export function VisualLightbox({
  items, index, previews, onIndex, onClose,
}: {
  items: Deliverable[];
  index: number;
  previews: Record<string, string>;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const d = items[index];
  const [full, setFull] = useState<string | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback((delta: number) => {
    if (!items.length) return;
    onIndex((index + delta + items.length) % items.length);
  }, [index, items.length, onIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [go, onClose]);

  // Full-res for the current visual; preload neighbours (preview + full-res).
  useEffect(() => {
    if (!d) return;
    let alive = true;
    setFull(fullCache.get(d.id) ?? null);
    const load = async (x: Deliverable, show: boolean) => {
      const url = fullCache.get(x.id) ?? (await fullResImageUrl(x));
      if (!url) return;
      if (!show) { fullCache.set(x.id, url); preload(url); return; }
      const img = new Image();
      img.decoding = "async";
      img.onload = () => { fullCache.set(x.id, url); if (alive) setFull(url); };
      img.src = url;
    };
    void load(d, true);
    if (items.length > 1) {
      for (const n of [items[(index + 1) % items.length], items[(index - 1 + items.length) % items.length]]) {
        if (n.preview_path && previews[n.preview_path]) preload(previews[n.preview_path]);
        void load(n, false);
      }
    }
    return () => { alive = false; };
  }, [d, index, items, previews]);

  if (!d) return null;
  const src = full ?? (d.preview_path ? previews[d.preview_path] : undefined);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={sceneTitle(d)}
      className="fixed inset-0 z-[200] flex flex-col"
      style={{ background: "#000", fontFamily: FONT }}
      onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }}
      onTouchEnd={(e) => {
        const s = touch.current; touch.current = null;
        if (!s) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - s.x, dy = t.clientY - s.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
        else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose();
      }}
    >
      <div className="relative flex min-h-0 flex-1 items-center justify-center" onClick={onClose}>
        {src && (
          <img
            key={d.id}
            src={src}
            alt={sceneTitle(d)}
            className="max-h-full max-w-full select-none object-contain"
            style={{ padding: "24px 72px 8px" }}
            onClick={(e) => e.stopPropagation()}
            draggable={false}
          />
        )}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="absolute right-5 top-4 text-[13px] transition-opacity hover:opacity-100"
          style={{ color: "#f5f5f7", opacity: 0.7 }}
        >
          Close
        </button>
        {items.length > 1 && (
          <>
            <Arrow dir="left" onClick={() => go(-1)} />
            <Arrow dir="right" onClick={() => go(1)} />
          </>
        )}
      </div>
      <div
        className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-6 py-4"
        style={{ color: "#f5f5f7", fontSize: 12.5 }}
      >
        <span style={{ fontSize: 14, fontWeight: 500 }}>{sceneTitle(d)}</span>
        <span className="inline-flex items-center gap-2" style={{ color: "#a1a1a6" }}>
          <span className="inline-block rounded-full" style={{ width: 9, height: 9, background: roundColour(d) }} />
          {roundText(d.round_number)}{d.round_label ? ` | ${d.round_label}` : ""}
        </span>
        {d.delivered_at && <span style={{ color: "#86868b" }}>Delivered {britishDate(d.delivered_at)}</span>}
        <button type="button" onClick={() => openFullResolution(d)} style={{ color: "#2997ff", fontWeight: 500 }}>
          Open full resolution ›
        </button>
        <span style={{ color: "#6e6e73" }}>{index + 1} / {items.length}</span>
      </div>
    </div>,
    document.body,
  );
}

function Arrow({ dir, onClick }: { dir: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={dir === "left" ? "Previous visual" : "Next visual"}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="absolute top-1/2 hidden -translate-y-1/2 items-center justify-center transition-opacity hover:opacity-100 sm:flex"
      style={{ [dir]: 12, width: 48, height: 48, color: "#f5f5f7", opacity: 0.6 } as React.CSSProperties}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {dir === "left" ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
      </svg>
    </button>
  );
}
