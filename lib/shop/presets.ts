// The product editor's presets and its dimensions as fields (docs/plans/shop/product-editor.md; his word, 2026-12-18,
// relayed by the overseer: "Dimensions entered as fields with units, not typed as text. Presets for production,
// material and dimensions; the maker can stay typed").
//
// No column is new: a listing's dimensions stay one line of text (shop_products.dimensions, which the store builds
// already read), written here in one house form from fields, "12.4 × 9.4 cm (4.9 × 3.7 in)", and read back into the
// fields when a line already in that or a near form can be read.

import type { ShopClassification } from "./types";

export type DimUnit = "cm" | "in";
export type Dims = { w: string; h: string; d: string; unit: DimUnit };

const CM_PER_IN = 2.54;

/** A figure as people write it: at most one place, no ".0". */
function fig(n: number): string {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

const num = (s: string): number | null => {
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** The house line for the fields, in the unit chosen and the other in brackets; null when no figure is given. */
export function formatDims(d: Dims): string | null {
  const figures = [d.w, d.h, d.d].map(num).filter((n): n is number => n != null);
  if (figures.length === 0) return null;
  const other: DimUnit = d.unit === "cm" ? "in" : "cm";
  const convert = (n: number) => (d.unit === "cm" ? n / CM_PER_IN : n * CM_PER_IN);
  // The figures as typed in the unit chosen; the other unit's worked out, to one place.
  return `${figures.map((n) => String(n)).join(" × ")} ${d.unit} (${figures.map((n) => fig(convert(n))).join(" × ")} ${other})`;
}

/**
 * The fields read back from a line: "12.4 × 9.4 cm (4.9 × 3.7 in)", "12.4x9.4cm", "60 x 90 cm (2 x 3 ft)", "4.25 x
 * 7.87" (a unit missing is read as inches only when the line says in; otherwise cm). Null when the line holds no size
 * to read (a weight typed there, say): the editor then shows the line as it is, for the fields to replace.
 */
export function parseDims(line: string | null | undefined): Dims | null {
  if (!line) return null;
  const m = line.match(/(\d+(?:[.,]\d+)?)\s*(?:cm|mm|in|inch(?:es)?|")?\s*[x×*]\s*(\d+(?:[.,]\d+)?)(?:\s*(?:cm|mm|in|inch(?:es)?|")?\s*[x×*]\s*(\d+(?:[.,]\d+)?))?\s*(cm|mm|in|inch(?:es)?|")?/i);
  if (!m) return null;
  const unitWord = (m[4] ?? "").toLowerCase();
  const mm = unitWord === "mm";
  const unit: DimUnit = unitWord.startsWith("in") || unitWord === '"' ? "in" : "cm";
  const read = (s: string | undefined) => {
    if (!s) return "";
    const n = Number(s.replace(",", "."));
    return fig(mm ? n / 10 : n);
  };
  return { w: read(m[1]), h: read(m[2]), d: read(m[3]), unit };
}

/** The three families a piece's presets come from. */
type Family = "icon" | "textile" | "metal" | "rope" | "other";

const FAMILY: Record<ShopClassification, Family> = {
  printed_mounted: "icon",
  standard_reproduction: "icon",
  laminated: "icon",
  wooden: "icon",
  hand_finished_reproduction: "icon",
  prayer_rope: "rope",
  beaded: "rope",
  incense: "other",
  cross: "metal",
  jewelry: "metal",
  textile: "textile",
  apparel: "textile",
  flag: "textile",
  home_decor: "other",
  candle: "other",
  book: "other",
};

/** Materials, by family: the words the shop's listings already use first. */
const MATERIALS: Record<Family, string[]> = {
  icon: ["Wood", "Wood & plastic", "Carved wood", "Silver-plated frame"],
  textile: ["Polyester, brass grommets", "100% acrylic", "Cotton", "Wool"],
  metal: ["304 stainless steel", "Sterling silver", "Brass", "Silicone and steel"],
  rope: ["Wool", "Nylon cord", "Knotted cord, woven cross and tassel", "Wooden beads"],
  other: ["Wood", "Beeswax", "Ceramic"],
};

/** Production, by family. */
const PRODUCTION: Record<Family, string[]> = {
  icon: ["Printed and mounted", "Printed on wood", "Hand-finished", "Hand-painted"],
  textile: ["Printed", "Embroidered", "Machine knitted", "Woven"],
  metal: ["Cast", "Engraved", "Laser cut", "Hand-polished"],
  rope: ["Hand-knotted", "Hand-tied", "Machine knotted"],
  other: ["Handmade", "Poured", "Hand-dipped"],
};

/** Sizes, by family, in cm: the common ones, one tap each. */
const SIZES: Record<Family, Array<[number, number, number?]>> = {
  icon: [
    [10, 14],
    [13, 18],
    [20, 26],
  ],
  textile: [
    [60, 90],
    [90, 150],
  ],
  metal: [
    [4, 7],
    [3, 5],
  ],
  rope: [],
  other: [],
};

export type Presets = { materials: string[]; production: string[]; sizes: Dims[] };

export function presetsFor(classification: string | null | undefined): Presets {
  const family = (classification && FAMILY[classification as ShopClassification]) || "other";
  return {
    materials: MATERIALS[family],
    production: PRODUCTION[family],
    sizes: SIZES[family].map(([w, h, d]) => ({ w: fig(w), h: fig(h), d: d == null ? "" : fig(d), unit: "cm" as DimUnit })),
  };
}
