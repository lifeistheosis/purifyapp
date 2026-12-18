/**
 * A product's size chart in Purify's own style (docs/shop/size-charts/README.md; his word, 2026-12-18: "i want us to
 * have our own purify inspired sizing chart style. this style will be replacing the distributers sizing chart style").
 *
 * The layout of one 1000 square, worked out here so it can be tested and drawn the same way everywhere: the item on
 * the card's ground, a straight measure as a fine line with an end tick at each end, a measure that runs round the item
 * (a band, a chain, a hat) as the heading and its quiet line, weight and material as one quiet line at the foot. cm in
 * the ink, inches quieter, worked out from the cm so the two always agree.
 */

export const CHART = 1000;
export const CHART_GROUND = "#1d1d20";
export const CHART_INK = "#ffffff";
export const CHART_INK_2 = "rgba(255,255,255,0.75)";
export const CHART_LINE = "rgba(255,255,255,0.4)";

/** The names a measure round the item goes by: short nouns, as the text standard asks. */
export const AROUND_NAMES = ["Circumference", "Chain length", "Band length"] as const;
export type AroundName = (typeof AROUND_NAMES)[number];

/** A straight measure: its length, and where it starts and ends as a share (0 to 1) of the item's own width or height. */
export type Span = { cm: number; from: number; to: number };

export type ChartSpec = {
  /** The item's picture, trimmed to what it holds. */
  item: { w: number; h: number };
  width?: Span | null;
  height?: Span | null;
  around?: { name: AroundName; cm: number } | null;
  grams?: number | null;
  material?: string | null;
};

export type Run = { text: string; strong?: boolean };
export type ChartText = { x: number; y: number; align: "left" | "center" | "right"; size: number; lines: Run[][] };
export type ChartLine = { x0: number; y0: number; x1: number; y1: number; dir: "h" | "v" };
export type ChartLayout = {
  item: { x: number; y: number; w: number; h: number };
  lines: ChartLine[];
  texts: ChartText[];
};

const GAP = 44; // from the item to its measure's line
const TICK = 20;
const SIZE = 34; // a measure's figures
const HEAD = 40; // the heading
const FOOT = 30;

/** A length in cm as people write it: no ".0", one place when it has one. */
export function cmText(cm: number): string {
  const r = Math.round(cm * 10) / 10;
  return `${Number.isInteger(r) ? r : r.toFixed(1)} cm`;
}

/** The same length in inches: two places under ten inches, one from ten up (14.2 in, 1.61 in). */
export function inText(cm: number): string {
  const inches = cm / 2.54;
  return `${inches.toFixed(inches >= 10 ? 1 : 2)} in`;
}

/** Weight in grams and ounces, two places of ounces. */
export function weightText(g: number): string {
  const r = Math.round(g * 10) / 10;
  return `${Number.isInteger(r) ? r : r.toFixed(1)} g · ${(g / 28.3495).toFixed(2)} oz`;
}

const usable = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Where everything stands on the 1000 square. */
export function chartLayout(spec: ChartSpec): ChartLayout {
  const width = spec.width && usable(spec.width.cm) ? spec.width : null;
  const height = spec.height && usable(spec.height.cm) ? spec.height : null;
  const around = spec.around && usable(spec.around.cm) ? spec.around : null;
  const footBits = [spec.material?.trim() || null, usable(spec.grams) ? weightText(spec.grams) : null].filter(Boolean) as string[];

  // The width's line sits above the item, unless the heading is there; then below it.
  const widthAt: "top" | "bottom" | null = width ? (around ? "bottom" : "top") : null;
  const top = around ? 250 : widthAt === "top" ? 170 : 90;
  const bottom = CHART - (footBits.length ? 120 : 70) - (widthAt === "bottom" ? 110 : 0);
  const left = 80;
  const right = CHART - (height ? 240 : 80);

  const boxW = right - left;
  const boxH = bottom - top;
  const s = Math.min(boxW / spec.item.w, boxH / spec.item.h);
  const w = spec.item.w * s;
  const h = spec.item.h * s;
  // Centred on the page when it can be, kept clear of the height's label when it cannot.
  const x = Math.min((CHART - w) / 2, right - w);
  const y = top + (boxH - h) / 2;

  const lines: ChartLine[] = [];
  const texts: ChartText[] = [];

  if (around) {
    texts.push({ x: CHART / 2, y: 90, align: "center", size: HEAD, lines: [[{ text: around.name, strong: true }]] });
    texts.push({ x: CHART / 2, y: 150, align: "center", size: SIZE, lines: [[{ text: `${cmText(around.cm)} · ${inText(around.cm)}` }]] });
  }
  if (width && widthAt) {
    const a = clamp01(Math.min(width.from, width.to));
    const b = clamp01(Math.max(width.from, width.to));
    const ly = widthAt === "top" ? y - GAP : y + h + GAP;
    lines.push({ x0: x + a * w, y0: ly, x1: x + b * w, y1: ly, dir: "h" });
    texts.push({
      x: x + ((a + b) / 2) * w,
      y: widthAt === "top" ? ly - 66 : ly + 26,
      align: "center",
      size: SIZE,
      lines: [[{ text: cmText(width.cm), strong: true }, { text: ` · ${inText(width.cm)}` }]],
    });
  }
  if (height) {
    const a = clamp01(Math.min(height.from, height.to));
    const b = clamp01(Math.max(height.from, height.to));
    const lx = x + w + GAP;
    lines.push({ x0: lx, y0: y + a * h, x1: lx, y1: y + b * h, dir: "v" });
    texts.push({
      x: lx + 26,
      y: y + ((a + b) / 2) * h - 40,
      align: "left",
      size: SIZE,
      lines: [[{ text: cmText(height.cm), strong: true }], [{ text: inText(height.cm) }]],
    });
  }
  if (footBits.length) {
    texts.push({ x: CHART / 2, y: CHART - 56 - FOOT, align: "center", size: FOOT, lines: [[{ text: footBits.join(" · ") }]] });
  }
  return { item: { x, y, w, h }, lines, texts };
}

export const CHART_TICK = TICK;
