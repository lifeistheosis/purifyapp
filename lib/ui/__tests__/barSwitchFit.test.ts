import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { stepSwitch, SWITCH_LEAST_PX, SWITCH_PX } from "@/lib/ui/barSwitchFit";

// Build 124: the player's switch stood "Cover | Wor..." on every chant and every reading. Its two parts were equal halves of
// a well as wide as its two words, so the longer word had less than it needed. Here the switch is laid out by arithmetic, in
// every language the app speaks, with each letter a little wider than DM Sans draws it; the widths on a real page are walked by docs/plans/update-notes/fixes/walks/switch.mjs.

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const SWITCH = read("components/ui/BarSwitch.tsx");
const LANGS = ["ar", "bg", "de", "el", "en", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];

/** A word's width in parts of its size: wide letters, narrow ones, and the rest. */
const wide = (word: string) => [...word].reduce((sum, c) => sum + (/[\u0300-\u036f\u093e-\u094d\u064b-\u0652]/.test(c) ? 0 : /[mwMWЖШЩЮжшщюФфმთფჭ]/.test(c) ? 0.9 : /[iljtfrI1 .']/.test(c) ? 0.36 : 0.64), 0);
const EDGES = 2 * (3 + 10); // the clear edge and px-2.5, each side
const PICTURE = 15 + 6;
/** What the bar leaves the switch: the screen, less px-7, the two round buttons drawn 8 out, and its two gaps of 8. */
const room = (screen: number) => screen - 56 + 16 - 88 - 16;

function laidOut(words: string[], screen: number, letters: number) {
  const needs = (px: number, pictures: boolean) => words.reduce((sum, w) => sum + wide(w) * px + EDGES + (pictures ? PICTURE : 0), 0);
  const got = stepSwitch({ cut: (px, pictures) => needs(px, pictures) > room(screen) }, letters);
  return { ...got, cut: needs(got.px, got.pictures) > room(screen) };
}

describe("a top bar's switch: no word of it is cut", () => {
  it("gives each part its own word's room, never an equal half", () => {
    const part = SWITCH.match(/className="(min-w-0 [^"]*gap-1\.5[^"]*)"/)?.[1] ?? "";
    // .ui-choice's own parts are flex: 1, a basis of nothing and equal shares (app/pieces.css).
    expect(part.split(" ")).toContain("flex-auto");
    expect(SWITCH).toContain("fitSwitch(list, phoneLetters)");
    expect(SWITCH).toContain("data-[fit=words]:[&_svg]:hidden");
  });

  it("holds the player's two words whole in all 21 languages, at 360 and 434, with the largest letters too", () => {
    const cut: string[] = [];
    for (const lang of LANGS) {
      const m = JSON.parse(read(`lib/i18n/messages/${lang}.json`)) as Record<string, string>;
      const words = [m["player.viewCover"], m["player.viewWords"]];
      expect(words.every(Boolean), lang).toBe(true);
      for (const screen of [360, 390, 434]) for (const letters of [1, 1.3, 1.5, 2]) if (laidOut(words, screen, letters).cut) cut.push(`${lang} ${screen} ${letters}`);
    }
    expect(cut).toEqual([]);
  });

  it("lets the pictures go before the letters, and the letters no further than the app's floor", () => {
    const asked: [number, boolean][] = [];
    const never = stepSwitch({ cut: (px, pictures) => (asked.push([px, pictures]), true) }, 1);
    expect(asked.slice(0, 2)).toEqual([[SWITCH_PX, true], [SWITCH_PX, false]]);
    expect(never).toEqual({ px: SWITCH_LEAST_PX, pictures: false });
    expect(stepSwitch({ cut: () => false }, 1.3)).toEqual({ px: SWITCH_PX * 1.3, pictures: true });
  });
});
