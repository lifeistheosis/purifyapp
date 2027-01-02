import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import roles from "@/lib/looks/roles.json";
import { READING_THEMES } from "@/lib/reader/readingModes";

/**
 * The words lit as they are sung, legible in every look and lit without an edge (2.2, N49).
 *
 * Until 2.2 a word waited, a line stepped back and the English under it stood at a share of the ink (`opacity`), a
 * number for each look: twenty-two sets of eight. A browser draws an element with a share of its own on a layer as large
 * as the element, and the light round a word being sung (a text shadow) was cut where that layer ended: the faint square
 * edges of note 49. Now there are two voices and no shares: a word is quiet until it is sung and ink after, and each look
 * already keeps both legible on its own page (lib/looks/roles.json).
 *
 * What it cannot see: a screen. scripts/mock-player-words.mjs measures the words on the export.
 *
 * What a reader would notice if this broke: a square round the word being sung, or the lines round it too faint to read.
 */
const code = (file: string) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const CSS = code("components/player/sung-words.css");
const WORDS = code("components/player/LiveCaptions.tsx");
const SHEET = code("components/player/NowPlayingSheet.tsx");

/** A word that has been sung, held still or not. */
const SUNG = '[data-sung-word]:is([data-sung-word="on"], [data-sung-word="now"])';

/** Every rule of the words' own stylesheet: its selector and what it says. */
const RULES = [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ on: m[1].trim().replace(/\s+/g, " "), says: m[2].trim() }));
const says = (on: string) => RULES.filter((r) => r.on === on).map((r) => r.says).join("\n");

const channel = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

describe("a word lit as it is sung", () => {
  it("has no strength of its own, so its light is never cut square at its edges", () => {
    expect(RULES.length).toBeGreaterThan(20);
    for (const r of RULES) expect(r.says, r.on).not.toMatch(/(^|[\s;])(opacity|filter|will-change|transform|scale|translate|contain|isolation)\s*:/);
    // And none set by the clock: it marks a word, and the stylesheet says what the mark looks like.
    expect(WORDS).not.toMatch(/\.style\b|\.animate\(|\bopacity\b|textShadow/);
    expect(WORDS).toContain("if (el && el.dataset.sungWord !== mark) el.dataset.sungWord = mark;");
  });

  it("goes from quiet to ink, and the lines round it are quiet", () => {
    expect(says("[data-sung-main]")).toMatch(/(^|\s)color: var\(--ink\);/);
    expect(says(':is([data-sung="lit"], [data-sung="off"]) [data-sung-main]')).toBe("color: var(--quiet);");
    expect(says(SUNG)).toBe("color: var(--ink);");
    expect(says(`[data-sung="off"] ${SUNG}`)).toBe("color: var(--quiet);");
    expect(says("[data-sung-under], [data-sung-gloss]")).toMatch(/(^|\s)color: var\(--quiet\);/);
    // A word's sound has no colour of its own: it stands at its word's strength.
    expect(says("[data-sung-sound]")).not.toMatch(/color/);
  });

  /*
   * As the player opened on the first chapter of John, its lines turned from ink to quiet, and each of its 1,055 words
   * had a turning of its own, which a browser begins again at every frame of the line's: 1,950 ms of styling on a phone
   * six times slower than this machine, before the picture could rise. A word not sung yet takes its line's colour.
   */
  it("is the only word with a turning of its own", () => {
    const turns = RULES.filter((r) => /transition/.test(r.says) && !/transition: none/.test(r.says));
    expect(turns.map((r) => r.on)).toEqual(["[data-sung-main]", SUNG.replace(":is(", ":where(")]);
    // Its mark is set in the tick its line is reached, and never taken away: a line that is over goes quiet with its words.
    expect(WORDS).not.toMatch(/put\(el, ""\)/);
  });

  it("keeps a soft light while it is held, on that word alone, and none on a light page", () => {
    const lit = RULES.filter((r) => /text-shadow:/.test(r.says) && !/text-shadow: none/.test(r.says) && !/transition:/.test(r.says));
    expect(lit.map((r) => r.on)).toEqual(['[data-sung="lit"] [data-sung-word="now"]']);
    expect(says('html[data-reading-mode="parchment"] [data-sung-look]:not([data-sung-look="player"]) [data-sung-word]')).toBe("text-shadow: none;");
  });

  it("changes no line's size or place as it is sung: only the box moves", () => {
    for (const r of RULES.filter((x) => /data-sung=|data-sung-word/.test(x.on))) expect(r.says, r.on).not.toMatch(/font|line-height|margin|padding|height|width|display/);
  });

  it("stands still where the reader asked for no motion", () => {
    expect(says(':where([data-motion="reduce"]) :is([data-sung-main], [data-sung-word])')).toBe("transition: none;");
  });
});

describe("the words in every look", () => {
  const LOOKS = Object.entries(roles) as [string, (typeof roles)["default"]][];
  const paper = new Set(READING_THEMES.filter((t) => t.id === "parchment" || ("look" in t && t.look === "light")).map((t) => t.id as string));

  it("has both kinds of look to read", () => {
    expect(LOOKS.length).toBeGreaterThanOrEqual(21);
    expect(paper.size).toBeGreaterThan(1);
  });

  it.each(LOOKS)("%s: a word sung holds 7:1 and a word waiting 4.5:1, on a chant's page and in the player", (id, look) => {
    // The player is a dark island: on a light look it wears Dark's own colours.
    for (const own of [look, paper.has(id) ? roles.default : look]) {
      expect(contrast(own.ink, own.page)).toBeGreaterThanOrEqual(7);
      expect(contrast(own.quiet, own.page)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("stands on the page's own colour in the player too: nothing washed or blurred behind the words", () => {
    expect(SHEET).toContain('className="np-panel dark-island no-scrollbar"');
    const face = code("components/player/now-playing.css");
    expect(face).toMatch(/\.np-panel \{[^}]*background: var\(--page\);\s*color: var\(--ink\);/);
    for (const own of [SHEET, face]) expect(own).not.toMatch(/gradient\(|blur\(|<canvas|filter:/);
  });
});
