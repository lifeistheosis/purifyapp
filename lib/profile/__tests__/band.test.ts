// The band at a profile's top (N41): every banner color has its own cloth and its own hem, every moving banner is that
// cloth's threads lit, every effect is a small scene on it. All of it is drawn in the page itself, as text.
//
// What a reader would notice if this broke: a banner or an effect they chose showing nothing, or two of them alike, and a
// profile that is slow to open again (N47).
import { describe, expect, it } from "vitest";

import { bandOf, laid, type Woven } from "@/components/community/profile/art/band";
import { CLOTH_IDS, clothTile } from "@/components/community/profile/art/cloths";
import { HEM, HEM_IDS, hemTile } from "@/components/community/profile/art/hems";
import { tonesOf } from "@/components/community/profile/art/ornament";
import { sceneOf } from "@/components/community/profile/art/scenes";
import { BANNER_COLORS, BANNER_MOTIONS, EFFECTS, GREYS, SEASONAL_EFFECTS, THEMES, readableThemeColor, type Cosmetics } from "../cosmetics";

const NONE: Cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
const band = (c: Partial<Cosmetics>) => bandOf({ ...NONE, ...c });
/** The drawing without its colors: what the cloth is woven in. */
const weave = (w: Woven) => w.draw.replace(/#[0-9a-f]{3,8}/gi, "");

describe("the cloths", () => {
  it("every color Purify offers has a cloth of its own, and so has each of the greys", () => {
    const all = [...new Map([...BANNER_COLORS.map((c) => [c.id, c.hex] as const), ...GREYS.map((g) => [g.id, g.primary] as const)]).entries()].map(([id, hex]) => [id, weave(band({ bannerColor: hex }).cloth)] as const);
    expect(new Set(all.map(([, w]) => w)).size, all.map(([id]) => id).join(" ")).toBe(all.length);
  });

  it("a theme alone is woven in its banner's cloth, as it was saved and as the server deepens it", () => {
    for (const t of [...THEMES, ...GREYS]) for (const a of [t.primary, readableThemeColor(t.primary)!]) expect(weave(band({ themePrimary: a, themeAccent: t.accent }).cloth), t.id).not.toBe(weave(band({ bannerColor: "#123456" }).cloth));
  });

  it("a color of the reader's own, which no cloth is named for, wears the plain tracery in that color; a pale one is drawn darker than it", () => {
    for (const hex of ["#123456", "#f5d0c5", "#ffffff", "#000000"]) {
      const b = band({ bannerColor: hex });
      expect(b.cloth.ground).toBe(hex);
      expect(weave(b.cloth)).toBe(weave(band({}).cloth).replace(/var\(--w-\w+\)/g, ""));
      expect(b.deep).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("each repeats without a seam's worth of weight: under nine kilobytes, its size a whole number", () => {
    const tones = tonesOf("#7d1d27");
    for (const t of [...CLOTH_IDS.map((id) => [id, clothTile(id, tones)] as const), ...HEM_IDS.map((id) => [id, hemTile(id, tones)] as const)]) {
      expect(Number.isInteger(t[1].w) && Number.isInteger(t[1].h), t[0]).toBe(true);
      expect(t[1].draw.length, t[0]).toBeLessThan(9000);
      expect(t[1].draw, t[0]).not.toMatch(/NaN|undefined|Infinity|filter|http/);
    }
    for (const id of HEM_IDS) expect(hemTile(id, tones).h, id).toBe(HEM);
  });

  it("is the plain cloth in the look's own colors where nothing is chosen: its threads are the stylesheet's, and it has no ground of its own", () => {
    const b = band({});
    expect(b.color).toBeNull();
    for (const w of [b.cloth, ...b.hem]) {
      expect(w.ground).toBeUndefined();
      expect(w.draw).toContain("var(--w-line)");
      expect(w.draw).not.toMatch(/#[0-9a-f]{3}/i);
    }
    expect(b.lit).toBeNull();
  });
});

describe("the moving banners", () => {
  it("are the cloth's own threads, lit, on every color and on the plain cloth; the drift moves the cloth itself", () => {
    for (const bannerMotion of BANNER_MOTIONS) {
      for (const bannerColor of [null, "#7d1d27", "#f5d0c5"]) {
        const { lit } = band({ bannerColor, bannerMotion });
        if (bannerMotion === "drift") {
          expect(lit).toBeNull();
          continue;
        }
        expect(lit?.light).toBe(bannerMotion);
        // One for every look, or on the plain cloth one for the dark looks and one for the light.
        expect(lit!.rest.map((w) => w.looks)).toEqual(bannerColor ? [undefined] : ["dark", "light"]);
        for (const w of [...lit!.rest, ...(lit!.turn ?? [])]) {
          expect(laid(w, "x")).toMatch(/<mask id="xm".*fill="url\(#xp\)" mask="url\(#xm\)"/);
          // No light is pooled behind them (.claude/rules/design.md, "No spotlight, no glow").
          expect(laid(w, "x")).not.toMatch(/radialGradient|filter|blur/);
        }
      }
    }
  });

  it("lie thread on thread: the same repeat as the cloth's own, whatever the paint runs over", () => {
    for (const bannerMotion of BANNER_MOTIONS.filter((m) => m !== "drift")) {
      const { cloth, lit } = band({ bannerColor: "#7d1d27", bannerMotion });
      for (const w of [...lit!.rest, ...(lit!.turn ?? [])]) {
        expect([w.w, w.h], bannerMotion).toEqual([cloth.w, cloth.h]);
        expect(weave(w).replace(/fill=""/g, ""), bannerMotion).toBe(weave(cloth).replace(/fill=""/g, ""));
      }
    }
  });
});

describe("how a drawing is laid", () => {
  const all = (name: string) => [
    ...[...CLOTH_IDS.map((id) => clothTile(id, tonesOf("#7d1d27"))), ...HEM_IDS.map((id) => hemTile(id, tonesOf("#7d1d27")))].map((t) => laid(t, name)),
    ...BANNER_MOTIONS.flatMap((bannerMotion) => band({ bannerColor: "#4a4a52", bannerMotion }).lit?.rest ?? []).map((w) => laid(w, name)),
    ...[...EFFECTS, ...SEASONAL_EFFECTS].flatMap((e) => sceneOf(e).map((s) => laid(s.tile, name, s.lie === "hem" ? "foot" : "top"))),
  ];

  it("every part it names is its own: two cards on one page never paint with each other's cloth", () => {
    for (const text of all("one")) {
      const ids = [...text.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      const used = [...text.matchAll(/(?:url\(#|href="#)([^")]+)/g)].map((m) => m[1]);
      expect(text).not.toContain("~");
      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id.startsWith("one")).toBe(true);
      for (const u of used) expect(ids).toContain(u);
    }
  });

  it("from the middle of the foot, so that a whole row stands on the hem; from the middle of the top for what falls", () => {
    const t = clothTile("roundels", tonesOf("#7d1d27"));
    expect(laid(t, "a")).toMatch(/^<svg x="50%" y="100%" overflow="visible"><pattern id="a" patternUnits="userSpaceOnUse" x="-56" y="-112" width="112" height="112">/);
    expect(laid(t, "a", "top")).toMatch(/^<svg x="50%" y="0" overflow="visible"><pattern id="a" patternUnits="userSpaceOnUse" x="-56" y="0" width="112" height="112">/);
  });
});

describe("the effects", () => {
  it("each is a scene of one to three sheets, and no two are alike", () => {
    const seen = new Set<string>();
    for (const e of [...EFFECTS, ...SEASONAL_EFFECTS]) {
      const sheets = sceneOf(e);
      expect(sheets.length, e).toBeGreaterThan(0);
      expect(sheets.length, e).toBeLessThan(4);
      for (const s of sheets) {
        expect(s.tile.draw.length, e).toBeGreaterThan(100);
        expect(s.tile.draw, e).not.toMatch(/NaN|undefined|filter|radialGradient/);
        // Everything has come to rest within ten seconds.
        expect(s.ms, e).toBeLessThanOrEqual(10_000);
      }
      seen.add(sheets.map((s) => s.tile.draw).join());
    }
    expect(seen.size).toBe(EFFECTS.length + SEASONAL_EFFECTS.length);
  });
});
