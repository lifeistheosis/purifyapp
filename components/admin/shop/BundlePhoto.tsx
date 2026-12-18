"use client";

import { useEffect, useRef, useState } from "react";

import { ToolbarButton } from "../primitives";
import { layoutPieces, type BundleLayout, type Size } from "@/lib/shop/bundlePhoto";
import { featherAlpha, featherRadius } from "@/lib/shop/cutterMath";

/**
 * A bundle's photo made from its items' photos (docs/plans/shop/bundle-photo.md; his word, 2026-12-18: "remove the
 * background for both items and stack them next to each other or on top of each other, so it shows it as a bundle").
 *
 * One photo of each item, tapped to choose; each photo's background removed by the admin's own remover (`cut`, the
 * one on every photo's Cut out) where it is not already a cut-out; the pieces set on a clear 1000 square side by side,
 * stacked or laid together, shown as they will be; Save stores it. Its clear margin is trimmed from each piece first,
 * so the items fill the square at their true size to each other's photo.
 */

export type BundlePiece = { name: string; photos: string[] };

const LAYOUTS: { id: BundleLayout; label: string }[] = [
  { id: "side", label: "Side by side" },
  { id: "stacked", label: "Stacked" },
  { id: "overlap", label: "Overlapping" },
];

/** A cut-out, by the name the remover saves it under (lib/shop/cutter.ts): used as it is. */
export const isCutOut = (url: string) => /cutout\.png$/i.test(url);

/** A piece ready to draw: its picture trimmed to what it holds, its edge feathered. */
export type Loaded = { piece: HTMLCanvasElement; w: number; h: number };

export async function load(url: string): Promise<Loaded> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) {
    const piece = document.createElement("canvas");
    piece.width = img.naturalWidth;
    piece.height = img.naturalHeight;
    piece.getContext("2d")?.drawImage(img, 0, 0);
    return { piece, w: piece.width, h: piece.height };
  }
  g.drawImage(img, 0, 0);
  const { data, width, height } = g.getImageData(0, 0, c.width, c.height);
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (data[(y * width + x) * 4 + 3] > 16) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  const t = x1 < 0 ? { x: 0, y: 0, w: width, h: height } : { x: x0, y: y0, w: Math.min(width - x0, x1 - x0 + 2), h: Math.min(height - y0, y1 - y0 + 2) };
  // Its own canvas, the trimmed piece with a clean, feathered edge (his word, 2026-12-18), so a cut-out made before
  // the remover feathered its edges sits as softly as one made after.
  const piece = document.createElement("canvas");
  piece.width = t.w;
  piece.height = t.h;
  const pg = piece.getContext("2d", { willReadFrequently: true });
  if (pg) {
    pg.drawImage(img, t.x, t.y, t.w, t.h, 0, 0, t.w, t.h);
    const px = pg.getImageData(0, 0, t.w, t.h);
    featherAlpha(px.data, t.w, t.h, featherRadius(t.w, t.h));
    pg.putImageData(px, 0, 0);
  }
  return { piece, w: t.w, h: t.h };
}

export function BundlePhoto({
  pieces,
  cut,
  onSave,
  labelClass: labelCls,
}: {
  pieces: BundlePiece[];
  /**
   * The admin's background remover, in the browser alone: a photo's cut-out as an address of its own (nothing stored
   * until Save), its progress said as it goes; a refusal is thrown in a sentence.
   */
  cut?: (url: string, onStep: (line: string) => void) => Promise<string>;
  /** Stores the finished picture; a sentence back is a refusal. */
  onSave: (png: Blob) => Promise<string | null>;
  labelClass: string;
}) {
  const [chosen, setChosen] = useState<string[]>(() => pieces.map((p) => p.photos[0] ?? ""));
  const [layout, setLayout] = useState<BundleLayout>("side");
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Each photo's cut, started once and shared: a layout tapped while a cut runs waits for the same one.
  const cutOf = useRef(new Map<string, Promise<string>>());
  const [working, setWorking] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const urls: string[] = [];
        for (const u of chosen) {
          if (!u) continue;
          if (isCutOut(u) || !cut) {
            urls.push(u);
            continue;
          }
          if (!cutOf.current.has(u)) {
            const run = cut(u, (line) => live && setWorking(line));
            run.catch(() => cutOf.current.delete(u));
            cutOf.current.set(u, run);
          }
          setWorking("Removing the background");
          urls.push(await (cutOf.current.get(u) as Promise<string>));
        }
        const loaded = await Promise.all(urls.map(load));
        if (!live || !canvas.current) return;
        setWorking(null);
        const sizes: Size[] = loaded.map((l) => ({ w: l.w, h: l.h }));
        const rects = layoutPieces(sizes, layout);
        const g = canvas.current.getContext("2d");
        if (!g) return;
        g.clearRect(0, 0, 1000, 1000);
        loaded.forEach((l, i) => g.drawImage(l.piece, rects[i].x, rects[i].y, rects[i].w, rects[i].h));
        setNote(null);
      } catch (e) {
        if (live) {
          setWorking(null);
          setNote({ text: e instanceof Error ? e.message : "The photo could not be made.", error: true });
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [chosen, layout, cut]);

  async function save() {
    if (!canvas.current) return;
    setBusy(true);
    const blob = await new Promise<Blob | null>((ok) => canvas.current?.toBlob(ok, "image/png"));
    const refused = blob ? await onSave(blob) : "The photo could not be made.";
    setBusy(false);
    setNote(refused ? { text: refused, error: true } : { text: "Saved as the bundle's first photo" });
  }

  return (
    <div data-bundle-photo="" className="space-y-3">
      <div className="space-y-0.5">
        <span className={labelCls}>Bundle photo</span>
        <p className="font-sans text-caption text-paper/55">{pieces.map((p) => p.name).join(" + ")} · backgrounds removed, set together</p>
      </div>

      {pieces.map((p, i) => (
        <div key={p.name} className="space-y-1">
          <span className="font-sans text-caption text-paper/75">{p.name}</span>
          <div className="flex flex-wrap gap-2">
            {p.photos.map((u) => (
              <button
                key={u}
                type="button"
                aria-pressed={chosen[i] === u}
                aria-label={`Use this photo of ${p.name}`}
                onClick={() => setChosen(chosen.map((c, j) => (j === i ? u : c)))}
                className={`h-14 w-14 overflow-hidden rounded-[var(--adm-radius-sm)] border bg-night-soft ${chosen[i] === u ? "border-paper" : "border-paper/12"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a product photo in the admin */}
                <img src={u} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        {LAYOUTS.map((l) => (
          <ToolbarButton key={l.id} touch variant={layout === l.id ? "chosen" : "default"} onClick={() => setLayout(l.id)}>
            {l.label}
          </ToolbarButton>
        ))}
      </div>

      {/* A third of the dialog's width at most (his word, 2026-12-18: "too big"); what is being done said over it. */}
      <div className="shop-vitrine relative w-full max-w-[320px] overflow-hidden rounded-[var(--adm-radius-sm)] border border-paper/12">
        <canvas ref={canvas} width={1000} height={1000} aria-label={`The bundle's photo, ${LAYOUTS.find((l) => l.id === layout)?.label.toLowerCase()}`} className="block aspect-square w-full" />
        {working ? (
          <p role="status" className="absolute inset-0 grid place-items-center px-4 text-center font-sans text-caption" style={{ background: "var(--adm-sheet)", color: "var(--adm-ink-2)" }}>
            {working}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ToolbarButton touch variant="primary" disabled={busy || Boolean(working) || chosen.some((c) => !c)} loading={busy} onClick={save}>
          Save as the bundle&apos;s photo
        </ToolbarButton>
        {note ? (
          <p role="status" className="font-sans text-caption" style={{ color: note.error ? "var(--adm-warn)" : "var(--adm-ink-3)" }}>
            {note.text}
          </p>
        ) : null}
      </div>
    </div>
  );
}
