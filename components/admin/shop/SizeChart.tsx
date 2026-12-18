"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { ToolbarButton } from "../primitives";
import { isCutOut, load, type Loaded } from "./BundlePhoto";
import {
  AROUND_NAMES,
  CHART,
  CHART_GROUND,
  CHART_INK,
  CHART_INK_2,
  CHART_LINE,
  CHART_TICK,
  chartLayout,
  type AroundName,
  type ChartSpec,
} from "@/lib/shop/sizeChart";

/**
 * A product's size chart in Purify's own style, made from one of its photos (docs/plans/shop/size-chart.md; his word,
 * 2026-12-18: "this style will be replacing the distributers sizing chart style").
 *
 * One photo, tapped to choose; its background removed by the admin's own remover where it is not already a cut-out;
 * the sizes typed in cm (inches are worked out); each line's ends dragged to the part it measures (the cross, not the
 * chain), or moved with the arrow keys; the chart shown as it will be; Save stores it, in place of the supplier's
 * chart when one is chosen.
 */

type Spans = { width: [number, number]; height: [number, number] };
export type SizeChartStart = {
  width?: string;
  height?: string;
  around?: AroundName | null;
  aroundCm?: string;
  grams?: string;
  spans?: Partial<Spans>;
};

const num = (s: string) => {
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** The canvas's font: the admin's own sans, as the page has it loaded. */
function sans(el: HTMLElement | null) {
  return (el && getComputedStyle(el).fontFamily) || "system-ui, sans-serif";
}

function draw(g: CanvasRenderingContext2D, piece: Loaded, spec: ChartSpec, family: string) {
  const l = chartLayout(spec);
  g.fillStyle = CHART_GROUND;
  g.fillRect(0, 0, CHART, CHART);
  g.drawImage(piece.piece, l.item.x, l.item.y, l.item.w, l.item.h);
  g.fillStyle = CHART_LINE;
  for (const ln of l.lines) {
    if (ln.dir === "h") {
      g.fillRect(ln.x0, ln.y0 - 1, ln.x1 - ln.x0, 2);
      for (const x of [ln.x0, ln.x1]) g.fillRect(x - 1, ln.y0 - CHART_TICK / 2, 2, CHART_TICK);
    } else {
      g.fillRect(ln.x0 - 1, ln.y0, 2, ln.y1 - ln.y0);
      for (const y of [ln.y0, ln.y1]) g.fillRect(ln.x0 - CHART_TICK / 2, y - 1, CHART_TICK, 2);
    }
  }
  g.textBaseline = "top";
  for (const t of l.texts) {
    t.lines.forEach((runs, row) => {
      const y = t.y + row * t.size * 1.15;
      const font = (strong?: boolean) => `${strong ? 600 : 400} ${t.size}px ${family}`;
      const widths = runs.map((r) => ((g.font = font(r.strong)), g.measureText(r.text).width));
      const total = widths.reduce((a, b) => a + b, 0);
      let x = t.align === "center" ? t.x - total / 2 : t.align === "right" ? t.x - total : t.x;
      runs.forEach((r, i) => {
        g.font = font(r.strong);
        g.fillStyle = r.strong ? CHART_INK : CHART_INK_2;
        g.fillText(r.text, x, y);
        x += widths[i];
      });
    });
  }
}

export function SizeChart({
  photos,
  material,
  start,
  cut,
  onSave,
  labelClass: labelCls,
  fieldClass: fieldCls,
}: {
  photos: string[];
  /** The product's own material, carried onto the chart's foot. */
  material?: string | null;
  /** Figures to open with (the drawing's preview). */
  start?: SizeChartStart;
  cut?: (url: string, onStep: (line: string) => void) => Promise<string>;
  /** Stores the chart, in place of `replace` when one is chosen; a sentence back is a refusal. */
  onSave: (png: Blob, replace: string | null) => Promise<string | null>;
  labelClass: string;
  fieldClass: string;
}) {
  const [chosen, setChosen] = useState(photos[0] ?? "");
  const [replace, setReplace] = useState<string | null>(null);
  const [width, setWidth] = useState(start?.width ?? "");
  const [height, setHeight] = useState(start?.height ?? "");
  const [around, setAround] = useState<AroundName | null>(start?.around ?? null);
  const [aroundCm, setAroundCm] = useState(start?.aroundCm ?? "");
  const [grams, setGrams] = useState(start?.grams ?? "");
  const [stuff, setStuff] = useState(material ?? "");
  const [spans, setSpans] = useState<Spans>({ width: start?.spans?.width ?? [0, 1], height: start?.spans?.height ?? [0, 1] });
  const [piece, setPiece] = useState<Loaded | null>(null);
  const [working, setWorking] = useState<string | null>(null);
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const cutOf = useRef(new Map<string, Promise<string>>());

  const spec: ChartSpec | null = useMemo(() => {
    if (!piece) return null;
    const w = num(width), h = num(height), a = num(aroundCm), g = num(grams);
    return {
      item: { w: piece.w, h: piece.h },
      width: w ? { cm: w, from: spans.width[0], to: spans.width[1] } : null,
      height: h ? { cm: h, from: spans.height[0], to: spans.height[1] } : null,
      around: around && a ? { name: around, cm: a } : null,
      grams: g,
      material: stuff,
    };
  }, [piece, width, height, around, aroundCm, grams, stuff, spans]);

  // The chosen photo, cut once and kept.
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        let url = chosen;
        if (!url) return;
        if (!isCutOut(url) && cut) {
          if (!cutOf.current.has(url)) {
            const run = cut(url, (line) => live && setWorking(line));
            run.catch(() => cutOf.current.delete(url));
            cutOf.current.set(url, run);
          }
          setWorking("Removing the background");
          url = await (cutOf.current.get(url) as Promise<string>);
        }
        const loaded = await load(url);
        if (!live) return;
        setPiece(loaded);
        setWorking(null);
        setNote(null);
      } catch (e) {
        if (live) {
          setWorking(null);
          setNote({ text: e instanceof Error ? e.message : "The photo could not be read.", error: true });
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [chosen, cut]);

  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (!g || !piece || !spec) return;
    let live = true;
    void document.fonts.ready.then(() => live && draw(g, piece, spec, sans(frame.current)));
    return () => {
      live = false;
    };
  }, [piece, spec]);

  // The ends of each line, as handles over the picture: dragged, or moved a step at a time with the arrow keys.
  const layout = spec ? chartLayout(spec) : null;
  type Handle = [keyof Spans, 0 | 1, number, number];
  const handles: Handle[] = layout
    ? layout.lines.flatMap((ln): Handle[] => {
        const which: keyof Spans = ln.dir === "h" ? "width" : "height";
        return [
          [which, 0, ln.x0, ln.y0],
          [which, 1, ln.x1, ln.y1],
        ];
      })
    : [];

  function moveTo(which: keyof Spans, end: 0 | 1, share: number) {
    setSpans((s) => {
      const next: [number, number] = [...s[which]];
      next[end] = Math.min(1, Math.max(0, share));
      return { ...s, [which]: next };
    });
  }

  function drag(which: keyof Spans, end: 0 | 1) {
    return (e: PointerEvent<HTMLButtonElement>) => {
      if (!layout || !frame.current || e.buttons === 0 || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const box = frame.current.getBoundingClientRect();
      const k = CHART / box.width;
      const share =
        which === "width" ? ((e.clientX - box.left) * k - layout.item.x) / layout.item.w : ((e.clientY - box.top) * k - layout.item.y) / layout.item.h;
      moveTo(which, end, share);
    };
  }

  function nudge(which: keyof Spans, end: 0 | 1) {
    return (e: KeyboardEvent<HTMLButtonElement>) => {
      const step = e.shiftKey ? 0.05 : 0.01;
      const d = { ArrowLeft: -step, ArrowUp: -step, ArrowRight: step, ArrowDown: step }[e.key];
      if (d === undefined) return;
      e.preventDefault();
      moveTo(which, end, spans[which][end] + d);
    };
  }

  async function save() {
    if (!canvas.current) return;
    setBusy(true);
    const blob = await new Promise<Blob | null>((ok) => canvas.current?.toBlob(ok, "image/png"));
    const refused = blob ? await onSave(blob, replace) : "The chart could not be made.";
    setBusy(false);
    setNote(refused ? { text: refused, error: true } : { text: replace ? "In place of that photo now. Save the product to keep it." : "Added to the photos. Save the product to keep it." });
  }

  const thumbs = (pick: string | null, set: (u: string) => void, label: string) =>
    photos.map((u, i) => (
      <button
        key={u}
        type="button"
        aria-pressed={pick === u}
        aria-label={`${label} ${i + 1}`}
        onClick={() => set(u)}
        className={`h-14 w-14 overflow-hidden rounded-[var(--adm-radius-sm)] border bg-night-soft ${pick === u ? "border-paper" : "border-paper/12"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a product photo in the admin */}
        <img src={u} alt="" className="h-full w-full object-contain" />
      </button>
    ));

  const cmField = (label: string, value: string, set: (v: string) => void) => (
    <label className="block space-y-1">
      <span className={labelCls}>{label}</span>
      <input type="number" min={0} step="0.1" inputMode="decimal" value={value} placeholder="cm" onChange={(e) => set(e.target.value)} className={fieldCls} />
    </label>
  );

  return (
    <div data-size-chart="" className="space-y-4">
      <div className="space-y-0.5">
        <span className={labelCls}>Size chart</span>
        <p className="font-sans text-caption text-paper/55">Purify&apos;s style · inches worked out from cm</p>
      </div>

      <div className="space-y-1">
        <span className="font-sans text-caption text-paper/75">Photo</span>
        <div className="flex flex-wrap gap-2">{thumbs(chosen, setChosen, "Draw from photo")}</div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {cmField("Width", width, setWidth)}
        {cmField("Height", height, setHeight)}
      </div>

      <div className="space-y-1.5">
        <span className={labelCls}>Around</span>
        <div className="flex flex-wrap gap-2">
          <ToolbarButton touch variant={around === null ? "chosen" : "default"} onClick={() => setAround(null)}>
            None
          </ToolbarButton>
          {AROUND_NAMES.map((n) => (
            <ToolbarButton key={n} touch variant={around === n ? "chosen" : "default"} onClick={() => setAround(n)}>
              {n}
            </ToolbarButton>
          ))}
        </div>
        {around ? <div className="max-w-[calc(50%-0.375rem)]">{cmField(around, aroundCm, setAroundCm)}</div> : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className={labelCls}>Weight</span>
          <input type="number" min={0} step="0.1" inputMode="decimal" value={grams} placeholder="g" onChange={(e) => setGrams(e.target.value)} className={fieldCls} />
        </label>
        <label className="block space-y-1">
          <span className={labelCls}>Material</span>
          <input value={stuff} placeholder="Stainless steel" onChange={(e) => setStuff(e.target.value)} className={fieldCls} />
        </label>
      </div>

      <div className="space-y-1">
        <p className="font-sans text-caption text-paper/55">Drag a line&apos;s ends to the part it measures</p>
        <div ref={frame} className="relative w-full max-w-[320px] overflow-hidden rounded-[var(--adm-radius-sm)] border border-paper/12">
          <canvas ref={canvas} width={CHART} height={CHART} aria-label="The size chart, as it will be saved" className="block aspect-square w-full" />
          {!working && layout
            ? handles.map(([which, end, x, y]) => (
                <button
                  key={`${which}${end}`}
                  type="button"
                  aria-label={`${which === "width" ? "Width" : "Height"}, ${end === 0 ? (which === "width" ? "left" : "top") : which === "width" ? "right" : "bottom"} end`}
                  onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                  onPointerMove={drag(which, end)}
                  onKeyDown={nudge(which, end)}
                  data-mock-allow="mirror"
                  data-mock-why="a point on the chart's picture, which does not mirror in Arabic"
                  className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 touch-none place-items-center"
                  style={{ left: `${(x / CHART) * 100}%`, top: `${(y / CHART) * 100}%` }}
                >
                  <span aria-hidden className="block h-3.5 w-3.5 rounded-full border-2" style={{ borderColor: "var(--adm-ink)", background: "var(--adm-sheet)" }} />
                </button>
              ))
            : null}
          {working ? (
            <p role="status" className="absolute inset-0 grid place-items-center px-4 text-center font-sans text-caption" style={{ background: "var(--adm-sheet)", color: "var(--adm-ink-2)" }}>
              {working}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1">
        <span className="font-sans text-caption text-paper/75">In place of</span>
        <div className="flex flex-wrap gap-2">
          <ToolbarButton touch variant={replace === null ? "chosen" : "default"} onClick={() => setReplace(null)}>
            Add as new
          </ToolbarButton>
          {thumbs(replace, setReplace, "Replace photo")}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ToolbarButton touch variant="primary" disabled={busy || Boolean(working) || !spec} loading={busy} onClick={save}>
          Save the size chart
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
