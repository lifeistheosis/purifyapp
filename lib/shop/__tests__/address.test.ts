import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  SHORT_ADDRESSES,
  addressOf,
  atOwnAddress,
  kindOf,
  kindsOf,
  piecePath,
  pieceSlugOfPath,
  slugOfAddress,
  withQuery,
} from "../address";
import { CATEGORY_LABELS } from "../format";
import { productHref } from "../productHref";
import { shopSitemapPaths } from "../seo";

// Every piece on a short clean address, by kind, the old ones forwarding for good, the sitemap naming only the clean
// ones (his yes, 2026-12-19, round 7's item 4; lib/shop/address.ts).

const PENDANT = "orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone";
const SHOP = path.join(process.cwd(), "app/(app)/shop");
const KINDS = kindsOf(Object.keys(CATEGORY_LABELS));

describe("a piece's address", () => {
  it("gives the supplier-worded pieces short clean addresses, each its own", () => {
    const shorts = Object.values(SHORT_ADDRESSES);
    for (const a of shorts) {
      expect(a).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(a.length).toBeLessThanOrEqual(40);
      expect(a.split("-").length).toBeLessThanOrEqual(4);
      expect(a).not.toBe("detail");
    }
    expect(new Set(shorts).size).toBe(shorts.length);
    // A short address never names another piece by its slug.
    for (const a of shorts) expect(Object.keys(SHORT_ADDRESSES)).not.toContain(a);
    expect(addressOf(PENDANT)).toBe("orthodox-cross-pendant");
    expect(slugOfAddress("orthodox-cross-pendant")).toBe(PENDANT);
    expect(addressOf("greek-christ-flag")).toBe("greek-christ-flag");
  });

  it("stands icons together and every other kind under its own name", () => {
    for (const c of ["christ", "theotokos", "saints", "feasts", null, undefined]) expect(kindOf(c)).toBe("icons");
    expect(kindOf("crosses")).toBe("crosses");
    expect(kindOf("prayer_ropes")).toBe("prayer-ropes");
    expect(kindOf("home_decor")).toBe("home-decor");
  });

  it("names no kind after a page that stands beside it under /shop/, the icons' own route apart", () => {
    const fixed = readdirSync(SHOP).filter((n) => !n.startsWith("[") && statSync(path.join(SHOP, n)).isDirectory());
    expect(KINDS.filter((k) => fixed.includes(k))).toEqual(["icons"]);
  });

  it("is /shop/<kind>/<address>, and an old one is told from its own", () => {
    expect(piecePath({ slug: PENDANT, category: "crosses" })).toBe("/shop/crosses/orthodox-cross-pendant");
    expect(piecePath({ slug: "greek-christ-flag", category: "flags" })).toBe("/shop/flags/greek-christ-flag");
    expect(piecePath({ slug: "hodegetria-christ-and-theotokos-icon", category: "theotokos" })).toBe(
      "/shop/icons/hodegetria-and-pantocrator",
    );
    const flag = { slug: "greek-christ-flag", category: "flags" };
    expect(atOwnAddress("flags", "greek-christ-flag", flag)).toBe(true);
    expect(atOwnAddress("icons", "greek-christ-flag", flag)).toBe(false);
    expect(atOwnAddress("crosses", PENDANT, { slug: PENDANT, category: "crosses" })).toBe(false);
  });

  it("reads a piece back from its path, the old ones too, and nothing else", () => {
    const kinds = new Set(KINDS);
    expect(pieceSlugOfPath("/shop/crosses/orthodox-cross-pendant", kinds)).toBe(PENDANT);
    expect(pieceSlugOfPath(`/shop/icons/${PENDANT}?x=1`, kinds)).toBe(PENDANT);
    expect(pieceSlugOfPath("/shop/icons/detail?slug=x", kinds)).toBeNull();
    expect(pieceSlugOfPath("/shop/category/crosses", kinds)).toBeNull();
    expect(pieceSlugOfPath("/shop/eikon", kinds)).toBeNull();
  });

  it("forwards with the query it came with", () => {
    expect(withQuery("/shop/flags/greek-christ-flag", { type: "abc", utm_source: "x", none: undefined })).toBe(
      "/shop/flags/greek-christ-flag?type=abc&utm_source=x",
    );
    expect(withQuery("/shop/flags/greek-christ-flag", {})).toBe("/shop/flags/greek-christ-flag");
  });
});

describe("links to a piece", () => {
  it("go straight to its address on the website, and to the apps' own page in the apps", () => {
    expect(productHref({ slug: PENDANT, category: "crosses" }, false)).toBe("/shop/crosses/orthodox-cross-pendant");
    expect(productHref({ slug: "greek-christ-flag", category: "flags" }, false, "#reviews")).toBe("/shop/flags/greek-christ-flag#reviews");
    // A bare slug (a cart line, a bookmark) is taken for an icon, and the page sends a piece of another kind on.
    expect(productHref("greek-christ-flag", false)).toBe("/shop/icons/greek-christ-flag");
    // The apps keep the one page they open every piece at, by its slug, as the store builds in readers' hands do.
    expect(productHref({ slug: PENDANT, category: "crosses" }, true)).toBe(`/shop/icons/detail?slug=${encodeURIComponent(PENDANT)}`);
  });

  it("never name the supplier's words in the sitemap", () => {
    const paths = shopSitemapPaths({ pieces: [{ slug: PENDANT, category: "crosses" }], stores: [], categories: ["crosses"] });
    expect(paths).toContain("/shop/crosses/orthodox-cross-pendant");
    expect(paths.join(" ")).not.toContain("hip-hop");
  });
});

describe("the pages a piece opens at", () => {
  for (const page of ["icons/[slug]/page.tsx", "[store]/[piece]/page.tsx"]) {
    it(`${page} forwards an address not its own for good, on the website only`, () => {
      const src = readFileSync(path.join(SHOP, page), "utf8");
      const body = src.slice(src.indexOf("export default async function"));
      // The apps' export has no server to forward from: it renders, before anything could send a reader on.
      expect(body.indexOf("if (IS_STATIC_EXPORT) return")).toBeGreaterThan(-1);
      expect(body.indexOf("permanentRedirect(withQuery(piecePath(product), await searchParams))")).toBeGreaterThan(
        body.indexOf("if (IS_STATIC_EXPORT) return"),
      );
      expect(src).not.toMatch(/\bredirect\(/);
    });
  }
});

describe("the beanie and the ring, into their own categories (his word, 2026-12-19: \"you move them\")", () => {
  const sql = readFileSync(path.join(process.cwd(), "supabase/migrations/20261219201208_shop_beanie_ring_categories.sql"), "utf8");
  const statements = sql.replace(/--.*$/gm, "").split(";").map((x) => x.trim()).filter(Boolean);

  it("moves each only from where it stood, so it runs twice and keeps a move made in the admin first", () => {
    expect(statements).toHaveLength(2);
    expect(statements[0]).toMatch(/set category = 'apparel'[\s\S]*where slug = 'orthodox-cross-beanie' and category = 'crosses'$/);
    expect(statements[1]).toMatch(/set category = 'jewelry'[\s\S]*where slug = 'eastern-orthodox-ring' and category = 'sets'$/);
  });

  it("touches the category alone, never a price or a count", () => {
    for (const st of statements) expect(st).not.toMatch(/price|quantity|units_sold|inventory_status|status =/i);
    expect(kindOf("apparel")).toBe("apparel");
    expect(piecePath({ slug: "orthodox-cross-beanie", category: "apparel" })).toBe("/shop/apparel/orthodox-cross-beanie");
    expect(piecePath({ slug: "eastern-orthodox-ring", category: "jewelry" })).toBe("/shop/jewelry/eastern-orthodox-ring");
  });
});
