/**
 * What a product import fills in by itself.
 *
 * His word, 2026-12-12, on a Temu import whose form came up as "vintage orthodox cross pendant necklace
 * men women silvery - Temu", filed under Saints as Printed & Mounted, at a price he typed over: "can we
 * refine the product import design and system and make it more minimalist and easier, and more i say
 * automatic". So the import now cleans the name, picks the section and what the thing is from its own
 * words, prices it at the margin his listings already keep, and takes the shipping time of his last
 * listing from the same seller. Each guess is shown and can be changed before anything is saved.
 *
 * Honest labels first (lib/shop/format.ts, CLASSIFICATION_LABELS): a word the seller uses to sell and the
 * thing is not (vintage, antique, for men and women) is left out of the name, never turned into a claim,
 * and the words left out are said beside it. A section the words do not name is left for him to pick,
 * never filled with a default that is wrong.
 *
 * Pure: words and numbers in, a draft's fields out. components/admin/ImportListingPanel.tsx shows them.
 */

import type { ShopCategory, ShopClassification } from "./types";
import { priceForMargin, unitEconomics } from "./pricing";

// ── The name ────────────────────────────────────────────────────────────────

export type CleanTitle = {
  /** The name to show in the shop. */
  title: string;
  /** What was left out, in the order it was found, to say beside the name. */
  dropped: string[];
};

/** Marketplaces whose name a seller's title carries at its end ("... - Temu"). */
const MARKETPLACES = ["temu", "aliexpress", "amazon.com", "amazon", "etsy", "ebay", "shein", "walmart", "wish", "alibaba"];

/** Who it is for: a shop of devotional goods sells to everyone. */
const AUDIENCE = /\b(?:for\s+)?(?:men'?s?|women'?s?|man|woman|unisex|boys?|girls?|kids|ladies|gentlemen|adults?|him|her)(?:\s+(?:and|&)\s+(?:men'?s?|women'?s?|him|her|boys?|girls?))?\b/gi;

/** Selling words, and words that claim an age a new thing does not have. */
const SELLING = [
  // Phrases before their words, so "vintage style" leaves no "style" behind.
  "vintage style",
  "vintage-style",
  "retro style",
  "antique style",
  "antique-style",
  "vintage",
  "antique",
  "retro",
  // Not "new": the New Martyrs and the New Testament are names, not selling words.
  "hot sale",
  "best seller",
  "trendy",
  "fashionable",
  "fashion",
  "popular",
  "high quality",
  "premium quality",
  "perfect gift",
  "gift idea",
  "gift ideas",
  "1pcs",
  "1pc",
  "1 pc",
  "1 piece",
];

/** A colour that is a finish, not a metal: said once, at the end, as the variant. */
const FINISHES: { re: RegExp; word: string }[] = [
  { re: /\b(?:silvery|silver[- ]?colou?r(?:ed)?|silver[- ]tone)\b/gi, word: "silver-tone" },
  { re: /\b(?:golden|gold[- ]?colou?r(?:ed)?|gold[- ]tone)\b/gi, word: "gold-tone" },
];

const SMALL = new Set(["a", "an", "and", "as", "at", "by", "for", "in", "of", "on", "or", "the", "to", "with"]);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function titleCase(words: string): string {
  return words
    .split(" ")
    .filter(Boolean)
    .map((w, i) => {
      // A word the seller cased on purpose (3D, XL, St.) keeps its case.
      if (/[A-Z]/.test(w.slice(1)) || /\d/.test(w)) return w;
      const low = w.toLowerCase();
      if (i > 0 && SMALL.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(" ");
}

/** A seller's title as the shop's name: the marketplace, the audience and the selling words left out. */
export function cleanTitle(raw: string, host?: string | null): CleanTitle {
  const dropped: string[] = [];
  let t = raw.replace(/\s+/g, " ").trim();

  const own = (host ?? "").replace(/^www\./, "").split(".")[0]?.toLowerCase();
  const names = [...new Set([...(own ? [own] : []), ...MARKETPLACES])];
  const tail = new RegExp(`\\s*[-|:\\u2013\\u2014]\\s*(${names.map(escape).join("|")})\\s*$`, "i");
  const shop = tail.exec(t);
  if (shop) {
    dropped.push(shop[1]);
    t = t.slice(0, shop.index);
  }

  for (const word of SELLING) {
    const re = new RegExp(`\\b${escape(word)}\\b`, "gi");
    if (re.test(t)) {
      dropped.push(word);
      t = t.replace(re, " ");
    }
  }
  t = t.replace(AUDIENCE, (m) => {
    dropped.push(m.trim().toLowerCase());
    return " ";
  });

  let finish: string | null = null;
  for (const f of FINISHES) {
    if (f.re.test(t)) {
      finish = finish ?? f.word;
      t = t.replace(f.re, " ");
    }
    f.re.lastIndex = 0;
  }

  // What the removals leave behind: doubled words, stray joiners and marks at either end.
  t = t
    .replace(/\s+/g, " ")
    .replace(/\b(\w+)(\s+\1\b)+/gi, "$1")
    .replace(/^[\s,;:&\-|/]+|[\s,;:&\-|/]+$/g, "")
    .replace(/\s+(?:and|&|for|with)$/i, "")
    .trim();

  const name = titleCase(t);
  const title = finish ? `${name}, ${finish.charAt(0).toUpperCase()}${finish.slice(1)}` : name;
  return { title: title || raw.trim(), dropped };
}

// ── The section, and what the thing is ─────────────────────────────────────

export type Kind = { category: ShopCategory | null; classification: ShopClassification | null };

const any = (text: string, words: string[]) => new RegExp(`\\b(?:${words.map(escape).join("|")})\\b`, "i").test(text);

/**
 * The section a thing sits in and what it physically is, from its own words. Either is null when the
 * words do not say: he picks it, rather than the form guessing Saints for a necklace.
 */
export function inferKind(text: string): Kind {
  const t = text.toLowerCase();
  if (any(t, ["prayer rope", "chotki", "komboskini", "komboskoini", "prayer knot", "vervitsa", "lestovka"])) {
    return { category: "prayer_ropes", classification: "prayer_rope" };
  }
  if (any(t, ["prayer beads", "rosary", "beaded", "beads"])) return { category: "prayer_ropes", classification: "beaded" };
  if (any(t, ["incense", "frankincense", "myrrh", "censer", "thurible"]) || (any(t, ["resin"]) && !any(t, ["statue", "figurine", "icon", "ornament", "cross"]))) {
    return { category: "incense", classification: "incense" };
  }
  if (any(t, ["candle", "candles", "beeswax"])) return { category: "prayer_corner", classification: "candle" };
  if (any(t, ["flag", "banner"])) return { category: "flags", classification: "flag" };
  if (any(t, ["t-shirt", "tshirt", "shirt", "hoodie", "sweatshirt", "beanie", "hat", "cap", "scarf", "socks", "jacket"])) {
    return { category: "apparel", classification: "apparel" };
  }
  if (any(t, ["icon"])) {
    const classification: ShopClassification = any(t, ["wood", "wooden"])
      ? "wooden"
      : any(t, ["laminated", "laminate"])
        ? "laminated"
        : any(t, ["mounted", "board"])
          ? "printed_mounted"
          : "standard_reproduction";
    const category: ShopCategory | null = any(t, ["theotokos", "virgin", "mother of god", "panagia", "madonna", "mary"])
      ? "theotokos"
      : any(t, ["nativity", "annunciation", "theophany", "transfiguration", "resurrection", "pascha", "dormition", "pentecost", "ascension", "presentation", "exaltation"])
        ? "feasts"
        : any(t, ["christ", "jesus", "pantocrator", "saviour", "savior"])
          ? "christ"
          : any(t, ["saint", "st"])
            ? "saints"
            : null;
    return { category, classification };
  }
  if (any(t, ["cross", "crucifix"])) {
    if (any(t, ["pendant", "necklace", "chain", "cord"])) return { category: "crosses", classification: "cross" };
    if (any(t, ["wall", "hanging", "standing"])) return { category: "home_decor", classification: "home_decor" };
    return { category: "crosses", classification: null };
  }
  if (any(t, ["ring", "bracelet", "earring", "earrings", "pendant", "necklace", "brooch"])) return { category: "jewelry", classification: "jewelry" };
  if (any(t, ["statue", "figurine", "ornament", "plaque"])) return { category: "home_decor", classification: "home_decor" };
  if (any(t, ["book", "prayer book", "psalter"])) return { category: "books", classification: "book" };
  return { category: null, classification: null };
}

// ── The price ───────────────────────────────────────────────────────────────

/**
 * The margin his listings keep after the seller and the card fee: the middle one of those whose cost is
 * known. Fewer than three is not yet a habit, so there is none.
 */
export function usualMargin(listings: readonly { priceCents: number; costCents: number | null | undefined }[]): number | null {
  const kept = listings
    .map((l) => unitEconomics(l.priceCents, l.costCents))
    .filter((e) => e.costKnown && e.priceCents > 0 && e.marginPct !== null)
    .map((e) => e.marginPct as number)
    .sort((a, b) => a - b);
  if (kept.length < 3) return null;
  const mid = Math.floor(kept.length / 2);
  const median = kept.length % 2 ? kept[mid] : (kept[mid - 1] + kept[mid]) / 2;
  return Math.min(0.9, Math.max(0.3, median));
}

/** The price that keeps at least that margin, up to the next one ending in .99 as the shop's prices do. */
export function suggestPrice(costCents: number, margin: number): number | null {
  const floor = priceForMargin(costCents, margin);
  if (floor === null) return null;
  return Math.ceil((floor + 1) / 100) * 100 - 1;
}

// ── Three prices to choose from ─────────────────────────────────────────────

/**
 * The share off the sale price is shown at: his own "fifteen or twenty percent" for the shop's standing
 * offers (lib/shop/promotions.ts), the deeper of the two, so a tier is judged on the sale it would face.
 */
export const SALE_PERCENT = 20;

export type TierId = "moderate" | "standard" | "premium";

export type PriceTier = {
  id: TierId;
  label: string;
  /** The margin the tier is priced for, after the seller and the card fee. */
  margin: number;
  priceCents: number;
  /** What it keeps at that price, whole percent. */
  keeps: number;
  /** The same piece at SALE_PERCENT off: its price and what it still keeps. */
  sale: { priceCents: number; keeps: number };
};

const TIER_STEPS: { id: TierId; label: string; points: number }[] = [
  { id: "moderate", label: "Moderate", points: -0.1 },
  { id: "standard", label: "Standard", points: 0 },
  { id: "premium", label: "Premium", points: 0.05 },
];

/**
 * Three prices for a piece from what it costs him, shipping in (his word, 2026-12-12: "I type in the price
 * after shipping, and then you're going to do a cheap ... moderate ... and then a premium price ... and you
 * allow me to choose which one ... and you're gonna include the discounted price ... just in case we do
 * discounts"). Standard keeps his usual margin (80% until he has one), Moderate ten points under it,
 * Premium five over: near the top, five points of margin is already a much higher price. Each is shown with
 * the price it would sell at in a sale and what it still keeps, so a discount never goes under cost.
 */
export function priceTiers(costCents: number, usual: number | null | undefined, salePercent: number = SALE_PERCENT): PriceTier[] {
  if (!(costCents > 0)) return [];
  const base = usual ?? 0.8;
  const out: PriceTier[] = [];
  for (const step of TIER_STEPS) {
    const margin = Math.min(0.92, Math.max(0.5, base + step.points));
    const priceCents = suggestPrice(costCents, margin);
    if (priceCents === null) continue;
    const saleCents = Math.round((priceCents * (100 - salePercent)) / 100);
    const keep = (price: number) => Math.round((unitEconomics(price, costCents).marginPct ?? 0) * 100);
    out.push({ id: step.id, label: step.label, margin, priceCents, keeps: keep(priceCents), sale: { priceCents: saleCents, keeps: keep(saleCents) } });
  }
  return out;
}

/** A price typed as dollars ("3.31", "$3.31") in cents, or null when it is not one. */
export function centsOf(text: string): number | null {
  const n = Number.parseFloat(text.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

// ── The shipping time ───────────────────────────────────────────────────────

/** The shipping time he gives most often to listings from the same seller, or null for a new seller. */
export function usualShipping(
  listings: readonly { host: string | null; min: number; max: number }[],
  host: string,
): { min: number; max: number } | null {
  const counts = new Map<string, { min: number; max: number; n: number }>();
  for (const l of listings) {
    if (!l.host || l.host !== host || !(l.min > 0) || !(l.max >= l.min)) continue;
    const key = `${l.min}-${l.max}`;
    const c = counts.get(key) ?? { min: l.min, max: l.max, n: 0 };
    c.n += 1;
    counts.set(key, c);
  }
  const best = [...counts.values()].sort((a, b) => b.n - a.n || b.max - a.max)[0];
  return best ? { min: best.min, max: best.max } : null;
}

/** A link's seller, as the import names it ("temu.com"). */
export function hostOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return shopDomain(new URL(url).hostname);
  } catch {
    return null;
  }
}

/**
 * The product number in a Temu address: "...-g-<id>.html", or goods.html with its goods_id. A share link carries none
 * until it is followed; the page it lands on, its canonical address and the extension's read all do.
 */
export function temuGoodsId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (shopDomain(u.hostname) !== "temu.com") return null;
    const slug = /-g-(\d{6,})\.html$/i.exec(u.pathname)?.[1];
    if (slug) return slug;
    const id = u.searchParams.get("goods_id") ?? "";
    return /\/goods\.html$/i.test(u.pathname) && /^\d{6,}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/**
 * The listing a link names, to know it again: Temu's by its product number, any other shop's by its address
 * without the query. Importing a listing that is already a draft updates that draft, never a second (his pick A,
 * 2026-12-13: a draft started on his phone is finished on his computer, by the same link or another).
 */
export function listingKey(url: string | null | undefined): string | null {
  if (!url) return null;
  const temu = temuGoodsId(url);
  if (temu) return `temu.com:${temu}`;
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = shopDomain(u.hostname);
    if (host === "temu.com") return null;
    return `${host}${u.pathname.replace(/\/+$/, "").toLowerCase()}`;
  } catch {
    return null;
  }
}

/**
 * A draft that waits for his computer's Chrome: Temu kept its photos and price from where it was imported (his
 * phone, where no extension runs), so it is a Temu draft with no photo yet. Finish reads it in Chrome and fills the
 * same draft (his pick A, 2026-12-13).
 */
export function toFinish(p: { status: string; photos: number; supplierUrl: string | null | undefined }): boolean {
  return p.status === "draft" && p.photos === 0 && hostOf(p.supplierUrl) === "temu.com";
}

/**
 * Whether Temu kept the listing from us: Temu's own domain, no price, and at most one photo. Our server's read of
 * Temu keeps no photo at all (lib/shop/importListing.ts, temuServerRead): the one picture his share link brought
 * (2026-12-12) was Temu's share preview, not the product's (2026-12-13). A page source with a single photo and no
 * price is held the same way.
 */
export function hidByTemu(supplierHost: string, priceCents: number | null, photos: number): boolean {
  return shopDomain(supplierHost) === "temu.com" && priceCents === null && photos <= 1;
}

/**
 * A shop's own domain, under any subdomain: "www.temu.com" and "share.temu.com" are both "temu.com", so a
 * Temu share link is Temu, with his Temu shipping times (his import, 2026-12-12, read "Share"). A two-part
 * ending stays whole: "www.amazon.co.uk" is "amazon.co.uk".
 */
export function shopDomain(host: string): string {
  const parts = host.toLowerCase().replace(/\.$/, "").split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const last = parts[parts.length - 1]!;
  const second = parts[parts.length - 2]!;
  const keep = last.length === 2 && /^(co|com|net|org|gov|ac|edu)$/.test(second) ? 3 : 2;
  return parts.slice(-keep).join(".");
}
