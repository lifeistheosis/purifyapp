import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Three places where words stood on a picture under 4.5:1 (the gate's words
 * over pictures: Fable Themes' sweep of 2026-11-11, 126 screens; the
 * arbiter's word of 17:54 UTC), each mended with the least change that
 * passed checkMock { pixels: true } on the five palettes and the seventeen
 * looks, tried in the page before it was written:
 *
 *  - Plans' tiles. The name and the day count stood on the picture's melting
 *    foot, and a long name rose into it ("The New Testament in a year",
 *    2.46:1 on Light; the counts 4.29 to 4.48 on Light and the light looks).
 *    The picture now fills the tile above its words and melts into the
 *    tile's ground just before them, so the words stand on the ground.
 *  - Today's hour card. The line under the hour's name ran under the
 *    picture at the card's side: 3.96:1 on Light, 4.20 to 4.47 on six light
 *    looks. On paper the line is inked at 80% (60% everywhere else, as it
 *    was: the dark palettes passed).
 *  - A chant's head. On paper the icon's dark foot under the name left it at
 *    2.78 to 2.99:1 (large words need 3:1), and its kind ("Hymn", "Byzantine
 *    chant") at 4.44. A soft halo of the page's own colour lies under the
 *    head's words on paper, and the kind line is inked at 80% there.
 *
 * What it cannot see: the pixels. checkMock measures them on the export.
 *
 * What a reader would notice if this broke: on Light, a plan's name, the
 * hour card's line or a chant's name hard to read over its picture.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

describe("words over pictures, mended", () => {
  it("Plans: a tile's picture ends where its words begin, so they stand on the tile's ground", () => {
    const src = read("components/plans/PlansClient.tsx");
    // The picture is a box of its own above the words, taking the room they leave.
    expect(src).toMatch(
      /<span aria-hidden className="relative -mx-3 -mt-3 mb-1 block min-h-0 flex-1" data-plan-tile-picture="" data-carry=\{cover\.src\}>\s*<CoverArt[\s\S]{0,200}?className="plan-tile-picture absolute inset-0 h-full w-full"\s*\/>\s*<\/span>\s*<span className="relative block font-sans text-ui font-semibold leading-tight text-ink">/,
    );
    // And it is the tile's only picture: nothing else is laid under the words.
    expect(src.match(/className="plan-tile-picture /g)).toHaveLength(1);
  });

  it("Today's hour: its words stand on the page itself, where the picture has gone out, in the look's own two voices", () => {
    // The hour card's morning line ("Begin the day with God...") ran furthest under the card's picture:
    // 4.28 to 4.50:1 on seven light looks at 80% (the gate's final run of 2026-11-12), so it was inked
    // at 80% on paper and 90% on the light looks. Since the fifteen screens' round 1 (1.9) the card and
    // its line are gone, and the hour stood in the day's lead: a night of its own on every palette, a black box on pink
    // paper. Since January 1, 2027 the lead wears the look: its picture is printed in the look's two colors and goes into
    // the page before the words begin, so they are read on the page, where ink and quiet both hold 4.5:1.
    const pray = read("components/today/PrayNowCard.tsx");
    expect(pray).not.toContain("hour.lineKey");
    expect(pray).not.toMatch(/<img\b|ArrivingImage|plan-tile-picture/);
    expect(read("components/today/FirstScreen.tsx")).toContain('<div className="tf-stage">');
    const pieces = read("app/pieces.css");
    expect(pieces).toMatch(/:is\(\.tf, \.tf-stage\) \{\s*--soft: var\(--quiet\);/);
    // On a phone the drawing is gone at 91 percent of its box, and the words begin under it.
    expect(pieces).toMatch(/\.tf:not\(\[data-part="feast"\]\) \.tf-pic \{[^}]*mask-image: linear-gradient\(to bottom, transparent 0,[^;]*transparent 91%\);/);
  });

  it("An event's Thread map: its home city in the corner at 80% on every palette", () => {
    // "Kodiak" on /history/alaska-mission/ read 4.44 to 4.50:1 at 70% on five light looks (the final run of 2026-11-12),
    // and "Antioch" on /history/missions-of-apostle-paul/ 3.89 on Light, 4.40 on Candlelight and 4.26 on Mosaic (the
    // confirm run). At 80 the corner's name passed on all 34 events that show it, on the five palettes and the seventeen looks.
    const src = read("components/history/EventThread.tsx");
    expect(src).toContain('className="thread-map-name absolute start-3 top-2.5 font-sans text-caption font-medium text-paper/80">');
  });

  it("A council's head over its icon: the kicker in the halo at the full ink, the line under the name in the quiet", () => {
    // On the seven Ecumenical Councils' pages "First Ecumenical Council" to "Seventh" read 2.46 to 3.57:1 at 80% over
    // the icon's foot, on three to five palettes each, and "325 · Nicaea in Bithynia" 4.43 to 4.49 at 70% on two light
    // looks (the gate's confirm run of 2026-11-12). A council with no picture (Ancyra) keeps its ink.
    const page = read("app/(app)/councils/[slug]/page.tsx");
    expect(page).toContain('<p id="council-ordinal" className={cn("font-sans text-caption font-semibold", picture ? "words-halo text-ink" : "text-ink")}>');
    expect(page).toContain('className="mt-1.5 font-sans text-detail text-quiet"');
  });

  it("A council's shelf: the minutes under each book, the quiet in every look", () => {
    // On Light they read 4.17 to 4.49:1 over the backdrop's foot (the gate's confirm run of 2026-11-12) and had a share of
    // their own there. checks/seen.mjs measures them by the pixels now.
    expect(read("components/councils/CouncilShelf.tsx")).toContain('<span className="mt-2 block text-center font-sans text-caption text-quiet">');
  });

  it("The Plus dock's small print is the quiet on the card, and no glow stands over it", () => {
    // "Renews automatically until you cancel..." stood under the button's soft white glow and read 4.23 to 4.37:1 by the
    // pixels on four palettes (build 95, the Discover walk; the arbiter's word of 2026-11-13). The glow went with the update
    // notes' N72: the small print is the design's caption, whose quiet is held on every look (lib/looks/__tests__).
    const src = read("components/billing/KeptPaywall.tsx");
    expect(src.match(/<p className="ui-caption mt-2\.5 text-balance text-center">/g)?.length).toBeGreaterThanOrEqual(3);
    expect(src).not.toMatch(/shadow-\[0_0_\d\d|text-paper\//);
  });

  it("Why Plus exists stands under the library, on the card, and never on the picture", () => {
    // Over its foot, "Plus pays for the servers and the work..." in Arabic read 3.77 to 4.04:1 on Light and the light looks,
    // where a title of one line lifted it onto the picture. Since the update notes' N72 nothing is written on it.
    const src = read("components/billing/KeptPaywall.tsx");
    const card = src.slice(src.indexOf("export function KeptCard"), src.indexOf("export function PlusReviews"));
    expect(card).toMatch(/<img[\s\S]*?\/>\s*<div className="p-5">\s*<h2 className="ui-heading text-balance">\{t\("plus\.kept\.title"\)\}<\/h2>\s*<p className="ui-line mt-1">\{t\("plus\.footer"\)\}<\/p>/);
    expect(card).not.toMatch(/absolute|text-shadow|gradient/);
  });

  it("The picture sheet's tabs: a tab not chosen is the quiet, which holds where the preview's shadow falls across the row", () => {
    // "Words" read 4.11:1 and "Size" 4.32 by the pixels on Light and the light looks (named by Updates 4 on 2026-11-13;
    // checkMock reads the row's ground from its colours and passed it). At 80: 5.26 and 5.58.
    const src = read("components/share/PictureSheet.tsx");
    expect(src).toMatch(/role="tablist" aria-label=\{title\} className="ui-choice mt-3"/);
  });

  it("A chant's name and who sings it stand under its icon, on the page (2.2): no halo, for there is no picture under them", () => {
    // Until 2.2 they stood on the icon's foot, in a halo of the page's own colour, and on paper read through it.
    const page = read("components/chants/ChantPage.tsx");
    // In the icon's box, but the icon, stands only the unseen button that opens the full player from its corner (N49).
    expect(page).toMatch(/className="chant-picture">\s*\{play\.loaded \? <button [^\n]*aria-hidden[^\n]*className="chant-picture-opens" \/> : null\}\s*<\/ChantIcon>\s*<div data-chant-control="name" className="chant-said">/);
    expect(page).not.toContain("doctrine-shadow");
    expect(read("app/globals.css")).not.toContain('[data-chant-control="name"]');
  });
});
