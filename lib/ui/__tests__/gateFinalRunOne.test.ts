import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ProfileHead } from "@/components/community/profile/ProfileHead";
import { DECORATIONS, EFFECTS, SEASONAL_DECORATIONS, SEASONAL_EFFECTS, type Cosmetics } from "@/lib/profile/cosmetics";

/**
 * The gate's final run 1 (Admin, 2026-11-12; the arbiter's 02:08 UTC), the
 * fails that fell to Updates 2, each held here so the next edit cannot put
 * it back before a walk is run. Each case fails on the code that run walked.
 * The grounds are the least kind hundredth under the words' letters,
 * measured on the export (scripts/words-on-pictures.mjs), on the five
 * palettes and the seventeen looks.
 */

const ROOT = process.cwd();
/** The code without its comments, so a note is not read as the page. */
const code = (rel: string) =>
  fs
    .readFileSync(path.join(ROOT, rel), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

describe("the florilegium's tiles", () => {
  it("stand their names and their facts under the picture, on the page's own ground, and never on the picture", () => {
    for (const [file, picture] of [
      ["components/florilegium/WholePassages.tsx", "<Laid "],
      ["components/florilegium/GatheringTile.tsx", "<GatheringCover "],
    ]) {
      const src = code(file);
      const tile = src.slice(src.indexOf("<Link"), src.indexOf("</Link>"));
      const art = tile.slice(tile.indexOf("<span data-carry="), tile.indexOf("</span>"));
      expect(art, file).toContain(picture);
      expect(art, file).not.toMatch(/\bt\(|\btn\(|f\.title/);
      expect(tile.slice(tile.indexOf("</span>")), file).toMatch(/text-ink/);
    }
  });
});

const NONE: Cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };

describe("a profile's words and its effect", () => {
  const head = (effect: string | null) =>
    renderToStaticMarkup(
      createElement(ProfileHead, {
        profile: { name: "Herman", handle: "herman", avatar: null, status: "Keeping the Nativity Fast", cosmetics: { ...NONE, themePrimary: "#232327", themeAccent: "#0d0d10", effect } },
        nameAs: "p",
      }),
    );

  // A gold speck held under "@purify" read 3.07:1 (the walk's measure on the old card, whose specks crossed the words).
  it("never meet: an effect is whole on the band, and the name, the handle and the status stand under it", () => {
    for (const effect of [...EFFECTS, ...SEASONAL_EFFECTS]) {
      const html = head(effect);
      const words = html.indexOf('<div class="pf-words">');
      expect(html.indexOf("data-effect="), effect).toBeGreaterThan(0);
      expect(html.lastIndexOf("pf-scene"), effect).toBeLessThan(html.indexOf('<div class="pf-row">'));
      for (const w of ["Herman", "@herman", "Keeping the Nativity Fast"]) expect(html.indexOf(w, words), `${effect}: ${w}`).toBeGreaterThan(words);
    }
    expect(head(null)).not.toContain("pf-scene");
    // The band keeps what moves on it to itself.
    expect(/\n\s*\.pf-band \{([^}]*)\}/.exec(fs.readFileSync(path.join(process.cwd(), "components/community/profile/profile.css"), "utf8"))?.[1]).toContain("overflow: hidden;");
  });
});

describe("a profile card with a frame", () => {
  it("stands its face on a dark round whatever the look, from the seed the sheet opens on to the profile it loads", () => {
    const disc = (decoration: string | null) => /<span class="pf-disc"[^>]*>/.exec(renderToStaticMarkup(createElement(ProfileHead, { profile: { name: "Herman", handle: "herman", avatar: null, status: null, cosmetics: { ...NONE, decoration } } })))?.[0] ?? "";
    // Every frame the catalog draws: each has white in it (a flame, a glint, a dove, lilies, stars) or gold for a dark ground.
    for (const decoration of [...DECORATIONS, ...SEASONAL_DECORATIONS]) {
      expect(disc(decoration), decoration).toContain('data-framed=""');
      // With no banner it is the look's own shade, which is dark on every one (app/looks.css).
      expect(disc(decoration), decoration).toContain("--deep:var(--shade)");
    }
    // An id the catalog does not draw makes nothing dark; nor does a card with nothing on it.
    for (const none of ["neon", null]) expect(disc(none)).not.toContain("data-framed");
    // The seed from the feed carries the frame and the flat colours (and not the banner's picture), so the card is dark from its first frame.
    expect(code("components/community/profile/ProfileViewer.tsx")).toContain("cosmetics: { ...NO_COSMETICS, ...seed.colors, decoration: seed.decoration ?? null, nameColor: seed.nameColor ?? null }");
  });
});
