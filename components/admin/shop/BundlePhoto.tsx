"use client";

import { useEffect, useRef, useState } from "react";

import { ToolbarButton } from "../primitives";
import { layoutPieces, type BundleLayout, type Size } from "@/lib/shop/bundlePhoto";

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
const isCutOut = (url: string) => /cutout\.png$/i.test(url);

type Loaded = { img: HTMLImageElement; trim: { x: number; y: number; w: number; h: number } };

async function load(url: string): Promise<Loaded> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return { img, trim: { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight } };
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
  return x1 < 0 ? { img, trim: { x: 0, y: 0, w: width, h: height } } : { img, trim: { x: x0, y: y0, w: x1 - x0 + 2, h: y1 - y0 + 2 } };
}

export function BundlePhoto({
  pieces,
  cut,
  onSave,
  labelClass: labelCls,
}: {
  pieces: BundlePiece[];
  /** The admin's background remover: a photo's cut-out's address, or a refusal in a sentence. */
  cut?: (url: string) => Promise<{ url: string } | { error: string }>;
  /** Stores the finished picture; a sentence back is a refusal. */
  onSave: (png: Blob) => Promise<string | null>;
  labelClass: string;
}) {
  const [chosen, setChosen] = useState<string[]>(() => pieces.map((p) => p.photos[0] ?? ""));
  const [layout, setLayout] = useState<BundleLayout>("side");
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cutOf = useRef(new Map<string, string>());

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const urls: string[] = [];
        for (const u of chosen) {
          if (!u) continue;
          if (isCutOut(u) || !cut) {
            urls.push(cutOf.current.get(u) ?? u);
            continue;
          }
          if (!cutOf.current.has(u)) {
            setNote({ text: "Removing the background" });
            const r = await cut(u);
            if ("error" in r) throw new Error(r.error);
            cutOf.current.set(u, r.url);
          }
          urls.push(cutOf.current.get(u) as string);
        }
        const loaded = await Promise.all(urls.map(load));
        if (!live || !canvas.current) return;
        const sizes: Size[] = loaded.map((l) => ({ w: l.trim.w, h: l.trim.h }));
        const rects = layoutPieces(sizes, layout);
        const g = canvas.current.getContext("2d");
        if (!g) return;
        g.clearRect(0, 0, 1000, 1000);
        loaded.forEach((l, i) => g.drawImage(l.img, l.trim.x, l.trim.y, l.trim.w, l.trim.h, rects[i].x, rects[i].y, rects[i].w, rects[i].h));
        setNote(null);
      } catch (e) {
        if (live) setNote({ text: e instanceof Error ? e.message : "The photo could not be made.", error: true });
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

      <div className="shop-vitrine overflow-hidden rounded-[var(--adm-radius-sm)] border border-paper/12">
        <canvas ref={canvas} width={1000} height={1000} aria-label={`The bundle's photo, ${LAYOUTS.find((l) => l.id === layout)?.label.toLowerCase()}`} className="block aspect-square w-full" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ToolbarButton touch variant="primary" disabled={busy || chosen.some((c) => !c)} loading={busy} onClick={save}>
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
