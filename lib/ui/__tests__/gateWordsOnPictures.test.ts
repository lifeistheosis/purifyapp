import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";
import { SectionMasthead } from "@/components/mobile/SectionMasthead";
import { GREYS, THEMES, THEME_ACCENT_MAX_LUMINANCE, luminance, readableThemeAccent, readableThemeColor, type Cosmetics } from "@/lib/profile/cosmetics";
import { asWorn, word } from "@/lib/looks/__tests__/asWorn";
import { THEME_LOOKS } from "@/lib/profile/look";

/**
 * Words over pictures: the three finds of Fable Themes' sweep that fell to
 * Updates 2 (the arbiter, 2026-11-11 17:54 UTC), and a fourth from Admin's
 * open-reader walk (18:48 UTC, at the foot of this file). The sweep ran on build 14,
 * cut from c240515a by the gate's own recipe, 126 screens with the main web
 * read, and measured each word on the pixels under its letters
 * (scripts/words-on-pictures.mjs, the mock checker's pixels pass). Measured
 * again before the mends on the five palettes and the seventeen looks:
 *
 *   - A saint's web, the faint line under a saint's name over the middle
 *     icon's light: "787" 3.75:1 on Monastery, 3.88 on Dark, and under 4.5
 *     on ten of the twenty-two, at St Adrian of Rome's web.
 *   - The Bible hub's picture credit, over the foot of the Codex page:
 *     3.58:1 on Monastery, 3.66 on Candlelight, 3.67 on Dark, and under 4.5
 *     on twelve of the twenty-two.
 *   - The reading room's feelings doors, the name over its saint's icon:
 *     "Hatred" 3.60:1 on Candlelight and 4.45 on Monastery, "Fear and worry"
 *     4.42 on Candlelight.
 *
 * Each mend was tried in the page first and measured on all twenty-two
 * before it was written, and the export was walked after. This holds each in
 * the code, so the next edit to one of these files cannot put its finding
 * back before a walk is run. Each case fails on the code the sweep walked.
 *
 * What a reader would notice if this broke: small grey words that sink into
 * a picture behind them, on a dark palette first, Candlelight most.
 */

const ROOT = process.cwd();
/** The class list of the first element in `html` that carries `marker`. */
const classOf = (html: string, marker: string) => {
  const at = html.indexOf(marker);
  if (at < 0) return "";
  const open = html.lastIndexOf("<", at);
  return /class="([^"]*)"/.exec(html.slice(open, html.indexOf(">", at) + 1))?.[1] ?? "";
};

describe("the Bible hub's picture credit", () => {
  it("stands below the picture, on the plate's own ground, however many lines it takes", () => {
    const html = renderToString(createElement(SectionMasthead, { section: "bible" }));
    // The plate keeps its shape: 16 by 9, the picture above and the credit at its foot.
    expect(classOf(html, 'class="relative flex aspect-[16/9]')).toBe("relative flex aspect-[16/9] w-full flex-col");
    // The picture in a box of its own, which ends where the credit begins: on
    // a phone under 375 wide the credit takes two lines, and a fade under it
    // would have to know that. Nothing of the picture is under its words.
    const box = html.indexOf('<div class="relative min-h-0 flex-1">');
    const img = html.indexOf("<img", box);
    const credit = html.indexOf("<figcaption");
    expect(box, "the picture's own box").toBeGreaterThan(-1);
    expect(img).toBeGreaterThan(box);
    expect(credit).toBeGreaterThan(img);
    expect(html.slice(img, credit)).toMatch(/^<img [^>]*\/><\/div>$/);
    // In the plate's flow at its foot, over the ground, not laid over the picture.
    expect(classOf(html, "<figcaption")).toBe("relative px-4 pb-3 font-sans text-detail leading-snug text-paper/50");
    // The picture itself and its fade as they were (lib/ui/__tests__/pictureCorners.test.ts holds those).
    expect(classOf(html, "<img")).toBe("masthead-picture absolute inset-0 h-full w-full object-cover");
  });
});

/** The code without its comments, so a note is not read as the page. */
const code = (rel: string) =>
  fs
    .readFileSync(path.join(ROOT, rel), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

/** The app's rem (app/globals.css, html font-size). */
const REM = 17;

/**
 * How dark a top-to-bottom fade of black is at `y` pixels down a box `height`
 * tall: its stops read as CSS reads them (a stop with no place is at the
 * start or the end; a place in %, px or rem).
 */
function fadeAt(gradient: string, height: number, y: number): number {
  const stops = [...gradient.matchAll(/rgba\(0,\s*0,\s*0,\s*([\d.]+)\)(?:\s+([\d.]+)(%|px|rem))?/g)].map((m, i, all) => {
    const alpha = Number(m[1]);
    if (m[2] === undefined) return { alpha, at: i === 0 ? 0 : i === all.length - 1 ? height : NaN };
    const n = Number(m[2]);
    return { alpha, at: m[3] === "%" ? (n / 100) * height : m[3] === "rem" ? n * REM : n };
  });
  expect(stops.every((s) => Number.isFinite(s.at)), gradient).toBe(true);
  if (y <= stops[0].at) return stops[0].alpha;
  for (let i = 1; i < stops.length; i++) {
    const [a, b] = [stops[i - 1], stops[i]];
    if (y <= b.at) return a.alpha + ((b.alpha - a.alpha) * (y - a.at)) / Math.max(1e-9, b.at - a.at);
  }
  return stops[stops.length - 1].alpha;
}

describe("the reading room's feelings doors", () => {
  const row = code("components/reading/FeelingsRow.tsx");
  const fade = /const FADE = "([^"]+)";/.exec(row)?.[1] ?? "";

  it("lay their fade 60 percent dark where the words begin, at one line or two", () => {
    expect(fade, "the doors' fade").not.toBe("");
    // The words begin under the fade's own top padding, 3rem (pt-12), at any length of name.
    // Pictured over the icon while the icon travels into the feeling's page (2.1, data-carry-over).
    expect(row).toContain('<span data-carry-over="" className="absolute inset-x-0 bottom-0 flex flex-col items-center px-3 pb-3.5 pt-12 text-center" style={{ backgroundImage: FADE }}>');
    // A door's words, as the walk measured them: a name of one line at 23px
    // ("Hatred", 115.6px of fade) and of two ("Fear and worry", 140.9px).
    // The sweep's fade was 44 and 36 percent dark there.
    for (const height of [115.6, 140.9]) {
      expect(fadeAt(fade, height, 3 * REM), `${height}px of fade, where its words begin`).toBeGreaterThanOrEqual(0.6);
    }
    // Clear where it begins, and as dark as a cover's at the foot.
    expect(fadeAt(fade, 115.6, 0)).toBe(0);
    expect(fadeAt(fade, 115.6, 115.6)).toBeGreaterThanOrEqual(0.85);
  });
});

type Rgb = [number, number, number];
const CSS = asWorn().replace(/\/\*[\s\S]*?\*\//g, "");
const lin = (c: number) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
/** Words at `share` of the ink over a ground, as the pixel walk measures them (scripts/mock-check.mjs, contrast). */
function onGround(ink: Rgb, share: number, ground: Rgb): number {
  const shown = ink.map((v, i) => v * share + ground[i] * (1 - share)) as Rgb;
  const [a, b] = [lum(shown), lum(ground)].sort((p, q) => q - p);
  return (a + 0.05) / (b + 0.05);
}

describe("a saint's web, the line under each name", () => {
  const web = code("components/saints/web/WebConstellation.tsx");
  const tag = /const TAG_CLASS = "([^"]*)";/.exec(web)?.[1] ?? "";
  const share = Number(/(?:^|\s)text-paper\/(\d+)(?:\s|$)/.exec(tag)?.[1] ?? 100);

  it("is drawn by its one class wherever a saint stands, leaves in a glide, or is chosen", () => {
    expect(tag, "the line's class").toContain("text-[10.5px]");
    expect(web.match(/className=\{cn\(TAG_CLASS, LABEL_SHADOW\)\}/g), "the web, the glide's ghosts, the chosen saint").toHaveLength(3);
  });

  it("is 4.5:1 or more over the middle icon's light on every dark palette, as the name over it", () => {
    // The ground under the hardest line, the least kind hundredth under its
    // letters with their halo kept, measured on the export: "787" at St
    // Adrian of Rome's web, the gate's own, and "Constantinople I" at St
    // Amphilochius of Iconium's, the brightest light of the 114 webs with an
    // icon (the light is the middle saint's own icon, blurred). Each palette's
    // own night shows through the light; Mosaic is the look that fell short
    // with them (its blue ground).
    const LOOK = { Dark: "default", "True black": "black", Candlelight: "candlelight", Monastery: "monastery", Mosaic: "mosaic" } as const;
    const GROUND: Record<string, Record<keyof typeof LOOK, Rgb>> = {
      "St Adrian's web": { Dark: [66, 66, 68], "True black": [56, 56, 56], Candlelight: [57, 57, 57], Monastery: [64, 67, 72], Mosaic: [64, 74, 101] },
      "St Amphilochius's web": { Dark: [71, 71, 75], "True black": [63, 63, 63], Candlelight: [65, 65, 65], Monastery: [70, 72, 78], Mosaic: [70, 81, 108] },
    };
    for (const [place, grounds] of Object.entries(GROUND)) {
      for (const [palette, ground] of Object.entries(grounds) as [keyof typeof LOOK, Rgb][]) {
        expect(onGround(word(LOOK[palette], share), 1, ground), `${place}, ${palette}, at ${share} percent of its ink`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

// The arbiter, 18:48 UTC, a fourth from Admin's open-reader walk (127 screens): readers' profile
// sheets on /community/, where the "Favorite verse" label and the line with the @handle read under
// 4.5:1 as shares of the ink. Since N41 no word on a profile is a share of a color: each is one of the
// card's own eleven, and every look and every theme holds their measures (app/looks.css and
// lib/looks/__tests__; lib/profile/__tests__/look.test.ts).
describe("a reader's profile sheet", () => {
  it("speaks in the card's own colors, never in a share of one", () => {
    for (const file of ["ProfileHead", "ProfileCard", "ProfileBadges", "ProfileViewer", "ProfileHoverCard", "SharedProfile"]) {
      expect(code(`components/community/profile/${file}.tsx`), file).not.toMatch(/text-(?:paper|ink|white|black)\/\d|text-night/);
    }
    const own = fs.readFileSync(path.join(ROOT, "components/community/profile/profile.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const said = [...own.matchAll(/(?<![\w-])color:\s*([^;]+);/g)].map((m) => m[1]);
    expect(said.length).toBeGreaterThan(3);
    for (const c of said) expect(c).toMatch(/^var\(--(?:ink|quiet|accent|on)\)$/);
  });
});

// The arbiter, 19:31 UTC: a card painted in its reader's theme is its own island. Its ground is the
// reader's two colours whatever the palette, yet on Candlelight and Monastery it wore the palette's own
// dimmer ink at the palette's own shares: on the house's gilded theme "Favorite verse" read 3.31:1 on
// Candlelight, "Patron saint" 3.35:1 and "Parish" 4.30:1 (a reader's sheet with the theme painted by the
// card's own code, measured by the mock checker's pixels pass). It wears the dark palette's ink on every
// palette, as Parchment's islands did, with its faint lines at 75; the themes keep their colours, and a
// theme's foot is drawn no lighter than the house's own darkest feet, which deepens only a reader's own
// pale pick.
describe("a card painted in its reader's theme", () => {
  const gilded: Cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: "#8f6f35", themeAccent: "#221a0f", decoration: null, effect: null };
  /** The declarations of the block whose selector list names `selector` on its own. */
  const blockFor = (selector: string) =>
    [...CSS.matchAll(/([^{}]*)\{([^{}]*)\}/g)].find((m) =>
      (m[1].split(";").pop() ?? "")
        .split(",")
        .map((s) => s.trim())
        .includes(selector),
    )?.[2] ?? "";
  const token = (decls: string, name: string) => new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(decls)?.[1].trim();
  const island = blockFor(".theme-island");
  const rule = /:where\(\.theme-island\)\s*:is\(([^)]*)\)\s*\{\s*color:\s*color-mix\(in oklab, var\(--color-paper\) (\d+)%, transparent\);?\s*\}/.exec(CSS);
  const share = Number(rule?.[2] ?? 0);

  it("is its own island on every palette, in the dark palette's ink", () => {
    expect(surfaceClass(profileSurface(gilded)).split(" ")).toEqual(expect.arrayContaining(["dark-island", "theme-island"]));
    // A card without a theme, with a banner or without, follows the reader's own look: only its band is the member's.
    expect(surfaceClass(profileSurface({ ...gilded, themePrimary: null, themeAccent: null, bannerColor: "#7d1d27" }))).toBe("pf-ground");
    expect(surfaceClass(profileSurface({ ...gilded, themePrimary: null, themeAccent: null }))).toBe("pf-ground");
    // The island's tokens, under no palette's name: the dark palette's own (the theme block's).
    expect(island, "a block that names .theme-island on its own").not.toBe("");
    const dark = blockFor("@theme");
    for (const name of ["--color-paper", "--color-night", "--color-night-soft", "--color-gold"]) {
      expect(token(island, name), name).toBe(token(dark, name));
    }
  });

  it("draws its faint lines at 75 percent, which the two voices leave alone", () => {
    expect(rule, "the island's rule for its faint lines").not.toBeNull();
    expect(share).toBe(75);
    const listed = new Set([...rule![1].matchAll(/\.text-paper\\\/(\d+)/g)].map((m) => Number(m[1])));
    // Every share under 75 that the older pieces still standing on a themed card are written at (a hover's or a placeholder's is not a line at rest).
    const written = new Set<number>();
    for (const file of ["components/community/CommunityAvatar.tsx", "components/community/ActionMenu.tsx", "components/campaigns/ProfileCampaigns.tsx", "components/billing/plusTry/TryProfile.tsx"]) {
      for (const m of code(file).matchAll(/(?<![\w:-])text-paper\/(\d+)\b/g)) written.add(Number(m[1]));
    }
    const faint = [...written].filter((n) => n >= 40 && n < share).sort((a, b) => a - b);
    expect(faint.filter((n) => !listed.has(n)), "shares the island leaves as the palette draws them").toEqual([]);
    // The two voices (app/pieces.css, which is read after this sheet) leave the card alone, so this rule is the one drawn.
    const quiet = /:is\(\.text-paper\\\/40[^{]*\{/.exec(fs.readFileSync(path.join(ROOT, "app/pieces.css"), "utf8"))?.[0];
    expect(quiet).toContain(".theme-island *");
  });

  it("holds 4.5:1 where its faint lines stand, on every house theme and grey", () => {
    const ink = (token(island, "--color-paper") ?? "#000000").replace("#", "");
    const white = [0, 2, 4].map((i) => parseInt(ink.slice(i, i + 2), 16)) as Rgb;
    // On the theme's page and on its card, which is the lighter of the two (lib/profile/look.ts).
    expect(Object.keys(THEME_LOOKS)).toEqual(expect.arrayContaining([...THEMES.map((t) => t.id), ...GREYS.map((g) => g.id)]));
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
    for (const [theme, look] of Object.entries(THEME_LOOKS)) {
      for (const ground of [look.page, look.card]) expect(onGround(white, share / 100, rgb(ground)), `${theme}, at ${share} percent`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("draws a theme's foot no lighter than the house's darkest feet, which keeps every house theme as it is", () => {
    for (const t of [...THEMES, ...GREYS]) {
      expect(luminance(t.accent), t.id).toBeLessThanOrEqual(THEME_ACCENT_MAX_LUMINANCE);
      expect(readableThemeAccent(t.accent), t.id).toBe(t.accent);
    }
    // A reader's own pale pick, the same colour top and foot: its top as before, its foot deepened, its hue kept.
    for (const pick of ["#ff0000", "#ffffff", "#ffff00", "#00ffff"]) {
      const top = readableThemeColor(pick)!;
      const foot = readableThemeAccent(top)!;
      expect(luminance(foot), pick).toBeLessThanOrEqual(THEME_ACCENT_MAX_LUMINANCE);
    }
    expect(readableThemeAccent("#ff0000")).toMatch(/^#[0-9a-f]{2}0000$/);
    expect(readableThemeAccent("red")).toBeNull();
  });
});
