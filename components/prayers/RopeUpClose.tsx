"use client";

// The prayer rope, Up close (Plus): his pick of 2026-12-19, "use this design" (docs/plans/v2.1/suggestions/rope-up-close.md;
// the build, docs/plans/v2.1/rope-build.md). The rope seen from the hand, tilted: the near knots fill the foot of the
// screen and narrow as they climb, and near the top the rope turns over and drops away past the edge. The knot in hand
// is the one bright thing, at the foot, above the tab bar, under no word.
//
// One short loop of a single knot's travel, rendered once (scripts/rope/render.mjs): every knot keeps one twist, so the
// rope moved on one knot is the picture it began as, and one loop serves any count and any skin. A tap plays the loop
// once, over half a second on the house curve, which never passes its mark; quick taps carry on from wherever the rope
// is. Between two of the loop's pictures the next is laid over the last by how far between them the rope stands, so the
// slow end of the curve stays smooth. With motion off the rope stands still and only the count changes. The pictures
// are on a clear ground, so a background can stand behind them later (his word: Plus backgrounds, "we will work on that
// later").

import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";
import { UP_CLOSE_FRAMES, UP_CLOSE_FRAMINGS, upCloseFrame, upCloseFraming, type UpCloseFraming } from "@/lib/prayers/rope";
import { houseEase } from "@/lib/whatsNew/tourDom";

import { RopeEndLamp } from "./RopeEndLamp";

/** One tap's slide, the length of the film he was shown (rope-up-close/in-use.mp4). */
export const UP_CLOSE_SLIDE_MS = 500;

type Picture = ImageBitmap | HTMLImageElement;

async function load(src: string): Promise<Picture> {
  if (typeof createImageBitmap === "function") {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`${src}: ${res.status}`);
    return createImageBitmap(await res.blob());
  }
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/**
 * `travel` counts the knots the rope has moved on (one a tap); `ended` is the rope's end, where the rope fades with its
 * last knot in the light and the lampada is lit where it was held.
 */
export function RopeUpClose({ travel, ended, reduced, skin }: { travel: number; ended: boolean; reduced: boolean; skin: string }) {
  // Mounted only on the client, once the reader's look is known, so the window can be read at once.
  const [framing, setFraming] = useState<UpCloseFraming>(() => upCloseFraming(window.innerWidth, window.innerHeight - 48));
  // Until the loop's pictures are decoded, its first stands as the box's own ground; then the canvas alone draws, so
  // nothing stands behind the rope as it moves.
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pictures = useRef<Picture[] | null>(null);
  const at = useRef(travel);
  const frame = useRef(0);
  // Where the lampada stands at the rope's end: on the knot in hand, raised clear of the tab bar where a short phone
  // keeps that knot at the bar's edge (measured when the rope ends).
  const [lampTop, setLampTop] = useState<number | null>(null);

  // The framing for this page: a tall phone the tall one, a 9:16 phone or a tablet held upright the short one.
  useEffect(() => {
    const fit = () => {
      const top = box.current?.parentElement?.getBoundingClientRect().top ?? 0;
      setFraming(upCloseFraming(window.innerWidth, window.innerHeight - Math.max(0, top)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const draw = useCallback(() => {
    const c = canvas.current;
    const all = pictures.current;
    const g = c?.getContext("2d");
    if (!c || !all || !g) return;
    const pos = (((at.current % 1) + 1) % 1) * UP_CLOSE_FRAMES;
    const i = Math.floor(pos);
    const between = pos - i;
    g.clearRect(0, 0, c.width, c.height);
    g.globalAlpha = 1;
    g.drawImage(all[i % UP_CLOSE_FRAMES], 0, 0, c.width, c.height);
    if (between > 0.02) {
      g.globalAlpha = between;
      g.drawImage(all[(i + 1) % UP_CLOSE_FRAMES], 0, 0, c.width, c.height);
      g.globalAlpha = 1;
    }
  }, []);

  // The loop's pictures, decoded once for this skin and framing, and let go when the view leaves.
  useEffect(() => {
    let live = true;
    let held: Picture[] = [];
    Promise.all(Array.from({ length: UP_CLOSE_FRAMES }, (_, i) => load(upCloseFrame(skin, framing, i))))
      .then((all) => {
        held = all;
        if (!live) return;
        pictures.current = all;
        setReady(true);
        draw();
      })
      .catch(() => {
        /* the first picture still stands, as the box's own ground */
      });
    return () => {
      live = false;
      pictures.current = null;
      setReady(false);
      for (const p of held) if ("close" in p) p.close();
    };
  }, [skin, framing, draw]);

  // A tap: the rope slides on one knot, over half a second on the house curve, from wherever it stands.
  useEffect(() => {
    cancelAnimationFrame(frame.current);
    if (reduced) {
      at.current = travel;
      draw();
      return;
    }
    const from = at.current;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / UP_CLOSE_SLIDE_MS);
      at.current = from + (travel - from) * houseEase(p);
      draw();
      if (p < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [travel, reduced, draw]);

  const f = UP_CLOSE_FRAMINGS[framing];

  useEffect(() => {
    if (!ended) return;
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const hand = (f.hand.y / f.h) * r.height;
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tab-bar-h")) || 0;
    setLampTop(Math.min(hand, window.innerHeight - r.top - bar - 56));
  }, [ended, f]);

  return (
    <div
      ref={box}
      aria-hidden
      data-rope-up-close={framing}
      data-mock-allow="palette"
      data-mock-why="the rope's own black wool and its light, rendered once, the same on every palette"
      className="pointer-events-none absolute inset-x-0 top-0 z-0"
      style={{ aspectRatio: `${f.w} / ${f.h}` }}
    >
      <div
        className={cn(
          "absolute inset-0 bg-contain bg-bottom bg-no-repeat transition-opacity duration-700 ease-[var(--ease-house)] motion-reduce:transition-none rtl:-scale-x-100",
          ended ? "opacity-0" : "opacity-100",
        )}
        style={ready ? undefined : { backgroundImage: `url(${upCloseFrame(skin, framing, 0)})` }}
      >
        <canvas ref={canvas} width={f.w} height={f.h} className="absolute inset-0 h-full w-full" />
      </div>
      {ended ? (
        <RopeEndLamp
          className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center"
          style={{ left: `${(f.hand.x / f.w) * 100}%`, top: lampTop ?? `${(f.hand.y / f.h) * 100}%` }}
        />
      ) : null}
    </div>
  );
}
