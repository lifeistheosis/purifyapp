// Discover's library, the one list of its doors (components/mobile/DiscoverMobile.tsx).
//
// What a reader would notice if this broke: a door missing from Discover, the
// doors out of their order, a door with no picture or with its own name again
// where its line should be, or Community's unread dot gone. How a door is
// drawn, and who is shown its line, is ./doorGrid.test.ts.
//
// Read as text because the component is a server one with next and React
// behind it, and this suite runs in plain node.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { doorArt } from "@/lib/art/art";
import { TILE_PREVIEWS } from "@/lib/discover/tilePreviews.generated";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const EN = JSON.parse(fs.readFileSync(path.join(ROOT, "lib", "i18n", "messages", "en.json"), "utf8")) as Record<string, string>;
const source = fs
  .readFileSync(path.join(ROOT, "components", "mobile", "DiscoverMobile.tsx"), "utf8")
  .replace(/\r\n/g, "\n");

// Only the list itself: from its declaration to the bracket that closes it.
const start = source.indexOf("const entries: DiscoverEntry[] = [");
const block = source.slice(start, source.indexOf("\n  ];", start));

// Each door's own lines: every entry opens with its label.
const doors = block
  .split(/(?:\{|\n)\s*label: /)
  .slice(1)
  .map((text) => ({
    text,
    href: /href:\s*"(\/[a-z-]+)"/.exec(text)?.[1] ?? "",
    label: /^<T k="([^"]+)" \/>/.exec(text)?.[1] ?? "",
    // Start here's line is its new one in a test build, and the one every reader has until the priest has read the new page.
    blurb: /blurb:\s*<T k=(?:\{TEST_BUILD \? "newcomer\.discover" : )?"([^"]+)"\}? \/>/.exec(text)?.[1] ?? "",
  }));

describe("the Discover gallery", () => {
  it("reads the list", () => {
    // A pattern that quietly matched nothing would pass every check below.
    expect(start).toBeGreaterThan(-1);
    expect(doors.length).toBeGreaterThanOrEqual(10);
    for (const d of doors) expect(d.href, d.text.slice(0, 60)).not.toBe("");
  });

  it("keeps every door the tiles had, in their order", () => {
    // People first; then the reading room and the Church's record; what is
    // sung and kept through the year; the walkthroughs; the Shop and Chat,
    // tabs until 2026-10-13; and last the two doors for the newcomer, Start
    // here and then Find a parish.
    expect(doors.map((d) => d.href)).toEqual([
      "/saints",
      "/reading",
      "/history",
      "/councils",
      "/theology",
      "/chants",
      "/calendar",
      "/walkthroughs",
      "/shop",
      "/community",
      "/start",
      "/parishes",
    ]);
  });

  it("has the Shop only while the shop is on, and Chants for every reader", () => {
    const shop = block.slice(block.indexOf("...(shopEnabled()"), block.indexOf('href: "/community"'));
    expect(shop).toContain('href: "/shop"');
    expect(block).not.toContain("/kitchen");
    expect(block).not.toContain("trapezaEnabled");
  });

  it("gives each door its place's own picture, on disk, and its preview", () => {
    const pictures = new Set<string>();
    for (const d of doors) {
      const made = doorArt(d.href);
      expect(made, `${d.href} has no picture of its own (lib/art/art.ts, DOOR_ART)`).not.toBeNull();
      const art = made!.art;
      pictures.add(art.webp);
      for (const file of [art.webp, art.avif]) expect(fs.existsSync(path.join(ROOT, "public", file)), file).toBe(true);
      expect(TILE_PREVIEWS[art.webp], `${art.webp} has no preview: run node scripts/tile-previews.mjs`).toBeTruthy();
      if (art.focus) expect(art.focus, d.href).toMatch(/^\d{1,3}% \d{1,3}%$/);
    }
    // The wide door cuts a taller picture at its top and foot: the church's cross stood half out of it.
    expect(doorArt("/parishes")!.art.focus).toBe("50% 20%");
    // One picture for one place: no two doors alike.
    expect(pictures.size).toBe(doors.length);
    // The tiles and the bands of Arrange sections draw the same one.
    expect(source).toMatch(/<GalleryBand\b[\s\S]*?href=\{e\.href\}[\s\S]*?picture=\{art\.webp\}\s*avif=\{art\.avif\}/);
    expect(source).toContain("preview={TILE_PREVIEWS[art.webp]?.src}");
    expect(source).not.toContain("/discover/tiles/");
  });

  it("gives every door a line of its own, the app's own words for the place", () => {
    for (const d of doors) {
      expect(d.label, d.href).not.toBe("");
      expect(d.blurb, d.href).not.toBe("");
      expect(EN[d.label], d.label).toBeTruthy();
      expect(EN[d.blurb], d.blurb).toBeTruthy();
      // It is read under the name, so it has to say what is inside.
      expect(EN[d.blurb], `${d.href} repeats its name`).not.toBe(EN[d.label]);
    }
  });

  // The owner's build 86 note 76: "on the discovery page ensure screens the
  // sections bios isnt too long to the point where it gets cut off". Each door
  // has a line of its own, short in every language, where three had borrowed
  // the line of the place they open, written for a page with room. Only a
  // browser can say what a line comes to, so scripts/export-walk.mjs, section
  // 45, measures every line in every language on the built app; this holds what
  // the source can.
  it("says each door's line in Discover's own words, and in every language", () => {
    const messages = path.join(ROOT, "lib", "i18n", "messages");
    const catalogs = fs.readdirSync(messages).filter((f) => f.endsWith(".json"));
    expect(catalogs.length).toBeGreaterThanOrEqual(21);
    for (const d of doors) {
      // A discover.tile line, or Chat's subtitle, which only this screen draws.
      expect(d.blurb.startsWith("discover.tile.") || d.blurb === "community.subtitle", `${d.href} borrows ${d.blurb}`).toBe(true);
    }
    for (const file of catalogs) {
      const words = JSON.parse(fs.readFileSync(path.join(messages, file), "utf8")) as Record<string, string>;
      // Each language its own line for every door: a missing one would show
      // the English line in its place.
      for (const d of doors) expect(words[d.blurb], `${file} ${d.blurb}`).toBeTruthy();
    }
  });

  it("says it in a few words, in every language (note 66, his word: \"super simplified. So it's not too big\")", () => {
    const messages = path.join(ROOT, "lib", "i18n", "messages");
    for (const file of fs.readdirSync(messages).filter((f) => f.endsWith(".json"))) {
      const words = JSON.parse(fs.readFileSync(path.join(messages, file), "utf8")) as Record<string, string>;
      for (const d of doors) {
        const line = words[d.blurb];
        expect(line.split(/\s+/).length, `${file}: ${line}`).toBeLessThanOrEqual(file === "en.json" ? 4 : 6);
        expect(line.length, `${file}: ${line}`).toBeLessThanOrEqual(34);
        expect(line, file).not.toMatch(/[.。।۔]$/);
      }
    }
    // Start here's line to come (2.1, N31), in English alone until Admin's chat has put it into the other languages.
    expect(EN["newcomer.discover"].split(/\s+/).length).toBeLessThanOrEqual(4);
    // Theology's own band has room for the fuller line, and keeps it.
    expect(fs.readFileSync(path.join(ROOT, "app", "(app)", "theology", "page.tsx"), "utf8")).toContain('k="theology.historyLine"');
  });

  it("says no more than is true, in every language: the seven Councils, and no old count of the saints", () => {
    // Until 2026-12-24 five languages still said "more than fifty" of the saints, and two "the first four Councils",
    // from before the library had the rest.
    const messages = path.join(ROOT, "lib", "i18n", "messages");
    for (const file of fs.readdirSync(messages).filter((f) => f.endsWith(".json"))) {
      const words = JSON.parse(fs.readFileSync(path.join(messages, file), "utf8")) as Record<string, string>;
      expect(words["discover.tile.saintsBlurb"], file).not.toMatch(/خمسين|cinquanta|cinquenta|cincizeci|педесет|fifty|\d/i);
      expect(words["discover.tile.councilsBlurb"], file).not.toMatch(/الأربعة|quattro|four/i);
    }
  });

  it("carries Community's unread dot on its door", () => {
    const chat = doors.find((d) => d.href === "/community");
    expect(chat?.text).toContain("badge: <UnreadDot />");
    expect(source).toContain("badge={e.badge}");
    expect(source).toContain("badge: e.badge,");
  });
});
