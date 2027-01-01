import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { READING_THEMES } from "@/lib/reader/readingModes";

import { looksCss, NAMES } from "../../../scripts/looks-css.mjs";
import roles from "../roles.json";

/** The colors of every look (docs/plans/update-notes/system/system.md, his Yes of January 1, 2027). */
type Look = (typeof roles)["default"];
const LOOKS = Object.entries(roles) as [string, Look][];
const css = readFileSync("app/looks.css", "utf8");

const channel = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

const GROUNDS = ["page", "card", "fill"] as const;
/** What stands on what, and the least it may have. */
const PAIRS: [keyof Look, keyof Look, number][] = [
  ...GROUNDS.map((g) => ["ink", g, 7] as [keyof Look, keyof Look, number]),
  ...(["quiet", "accent", "red", "green"] as const).flatMap((c) => GROUNDS.map((g) => [c, g, 4.5] as [keyof Look, keyof Look, number])),
  ["on", "accent", 7],
  ["card", "page", 1.1],
  ["fill", "card", 1.13],
  ["fill", "page", 1.1],
  ["line", "page", 1.2],
  ["line", "card", 1.25],
];

/** The block of one look in app/looks.css, as the names it sets. */
function blockOf(id: string) {
  const at = css.indexOf(`[data-tile="${id}"] {`);
  expect(at, id).toBeGreaterThan(0);
  const body = css.slice(css.indexOf("{", at) + 1, css.indexOf("\n}", at));
  return Object.fromEntries([...body.matchAll(/--([a-z-]+): ([^;]+);/g)].map((m) => [m[1], m[2]]));
}

describe("the looks, as eleven colors each with one job", () => {
  it("has a block for every look a reader can choose, and for no other", () => {
    expect(LOOKS.map(([id]) => id).sort()).toEqual(READING_THEMES.map((t) => t.id).sort());
    for (const { id, label } of READING_THEMES) expect(roles[id].name, id).toBe(label);
  });

  it("is written by its script from lib/looks/roles.json, never by hand", () => {
    expect(css).toBe(looksCss());
  });

  it.each(LOOKS)("%s: every pair of colors the system allows holds", (id, look) => {
    const set = blockOf(id);
    for (const name of NAMES) expect(set[name], `${id} ${name}`).toBe(look[name as keyof Look]);
    const short = PAIRS.map(([a, b, least]) => ({ pair: `${a} on ${b}`, has: contrast(look[a], look[b]), least })).filter((p) => p.has < p.least);
    expect(short).toEqual([]);
  });

  it("says every name in every look, so that a look's tile never takes the look it stands in", () => {
    const names = Object.keys(blockOf("default")).sort();
    for (const [id] of LOOKS) expect(Object.keys(blockOf(id)).sort(), id).toEqual(names);
  });

  it("gives each of the ten names a class of its own, and nothing sets them again", () => {
    for (const name of NAMES) expect(css).toContain(` --color-${name}: var(--${name});`);
    const globals = readFileSync("app/globals.css", "utf8");
    expect(globals.split("\n").slice(0, 2)).toEqual(['@import "tailwindcss";', '@import "./looks.css";']);
    for (const name of NAMES) expect(globals, name).not.toMatch(new RegExp(`(^|[\\s{;])--(color-)?${name}:`));
  });
});
