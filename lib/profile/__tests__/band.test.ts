// The band at a profile's top (N41): every banner color has its own cloth and its own hem, every moving banner is that
// cloth's threads lit, every effect is a small scene on it. All of it is pictures in text, drawn once.
//
// What a reader would notice if this broke: a banner or an effect they chose showing nothing, or two of them alike.
import { describe, expect, it } from "vitest";

import { bandOf } from "@/components/community/profile/art/band";
import { CLOTH_IDS, clothTile } from "@/components/community/profile/art/cloths";
import { HEM, HEM_IDS, hemTile } from "@/components/community/profile/art/hems";
import { tonesOf } from "@/components/community/profile/art/ornament";
import { sceneOf } from "@/components/community/profile/art/scenes";
import { BANNER_COLORS, BANNER_MOTIONS, EFFECTS, GREYS, SEASONAL_EFFECTS, THEMES, readableThemeColor, type Cosmetics } from "../cosmetics";

const NONE: Cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
const band = (c: Partial<Cosmetics>) => bandOf({ ...NONE, ...c });
const picture = (w: Record<string, string | undefined>) => decodeURIComponent(w.backgroundImage ?? w["--w-light"] ?? "");
/** The drawing without its colors: what the cloth is woven in. */
const weave = (w: Record<string, string | undefined>) => picture(w).replace(/#[0-9a-f]{3,8}/gi, "");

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
      expect(b.cloth).toMatchObject({ backgroundColor: hex });
      expect(picture(b.cloth)).toContain("<svg");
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

  it("is the plain cloth in the look's own colors where nothing is chosen, once in light and once in shade", () => {
    const b = band({});
    expect(b.color).toBeNull();
    for (const w of [b.cloth, b.hem]) expect(Object.keys(w)).toEqual(["--w-light", "--w-shade", "backgroundSize"]);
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
        expect(picture(lit!.rest)).toMatch(/<mask id='m'.*mask='url\(#m\)'/);
        // No light is pooled behind them (.claude/rules/design.md, "No spotlight, no glow").
        expect(picture(lit!.rest)).not.toMatch(/radialGradient|filter|blur/);
      }
    }
  });

  it("lie thread on thread: an odd number of repeats across, so the middle of both is the middle of one", () => {
    for (const bannerMotion of ["shimmer", "aurora"]) {
      const { cloth, lit } = band({ bannerColor: "#7d1d27", bannerMotion });
      const [w, h] = (cloth as { backgroundSize: string }).backgroundSize.split(" ").map(parseFloat);
      const [lw, lh] = (lit!.rest as { backgroundSize: string }).backgroundSize.split(" ").map(parseFloat);
      expect((lw / w) % 2, bannerMotion).toBe(1);
      expect(lh / h, bannerMotion).toBe(1);
    }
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
        expect(picture(s.woven), e).toContain("<svg");
        expect(picture(s.woven), e).not.toMatch(/NaN|undefined|filter|radialGradient/);
        // Everything has come to rest within ten seconds.
        expect(s.ms, e).toBeLessThanOrEqual(10_000);
      }
      seen.add(sheets.map((s) => picture(s.woven)).join());
    }
    expect(seen.size).toBe(EFFECTS.length + SEASONAL_EFFECTS.length);
  });
});
