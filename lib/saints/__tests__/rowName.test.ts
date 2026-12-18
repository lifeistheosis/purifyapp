import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { heroTitle } from "@/lib/saints/page";
import { SAINTS } from "@/lib/saints/saints";

/**
 * A saint's name is never cut short (1.9, 2026-11-11, the arbiter's word on the gate's rule for a name cut short).
 * The fault was a card that opened with half a name and three dots: "Daniel, Ananias, Azarias and Mi...". The Saints
 * page's cards became rows on 2026-12-18 (his yes to the page in three layers, "The Saints page honestly looks good. I
 * like it"), and its week's row shows a name under each icon; the rule goes with the name to both. The drawing clamped
 * the week's names at three lines, which is how this file came to be written.
 *
 * What would go wrong if this broke: a row or a tile that ends a saint's name in three dots.
 */

const ROOT = process.cwd();
const code = (rel: string) =>
  fs
    .readFileSync(path.join(ROOT, rel), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");

/** The opening tag that holds `marker` as its first child. */
function tagBefore(src: string, marker: string): string {
  const at = src.indexOf(marker);
  expect(at, marker).toBeGreaterThan(0);
  const open = src.lastIndexOf("<", at - 1);
  return src.slice(open, src.indexOf(">", open) + 1);
}

const CUT = /line-clamp-|truncate|text-ellipsis|overflow-hidden|whitespace-nowrap/;

describe("a saint's name on the Saints page", () => {
  it("stands whole in the list's row, in English, left to right", () => {
    const name = tagBefore(code("components/saints/SaintRow.tsx"), "{saint.name}");
    expect(name).not.toMatch(CUT);
    expect(name).toContain('lang="en" dir="ltr"');
  });

  it("stands whole under its icon in the week's row, in English, left to right", () => {
    const name = tagBefore(code("components/saints/WeekShelf.tsx"), "{saint.name}");
    expect(name).not.toMatch(CUT);
    expect(name).toContain('lang="en" dir="ltr"');
  });

  it("is long enough, for many saints, to need the room, or this holds nothing", () => {
    // A name of 34 letters or more takes three lines in the week's 96px tile at a phone's size.
    expect(SAINTS.filter((s) => s.name.length >= 34).length).toBeGreaterThan(10);
  });
});

describe("the line under a saint's name on his own page", () => {
  it("is his first title, whole", () => {
    expect(code("components/saints/SaintHero.tsx")).toContain("const title = heroTitle(saint.epithet);");
    expect(heroTitle("Archbishop of Constantinople · Golden-Mouth")).toBe("Archbishop of Constantinople");
    expect(heroTitle("Of Gaza · The Great")).toBe("Of Gaza");
    expect(heroTitle("Martyr")).toBe("Martyr");
    // Every saint has one, and for a page of several saints it is their names, all of them.
    for (const s of SAINTS) expect(heroTitle(s.epithet).length, s.slug).toBeGreaterThan(0);
    const youths = SAINTS.find((s) => s.epithet.startsWith("Maximilian, Jamblichus"));
    expect(youths && heroTitle(youths.epithet)).toBe("Maximilian, Jamblichus, Martinian, John, Dionysius, Exacustodianus and Antoninus");
  });
});
