// A tile on the profile form says its name whole and its day in one piece (his note 54, 2026-12-25, on build 118):
// "Candlelight" was cut at its last letter, and a season's tile said "Returns May" and, on the next line, "2". Across
// the 21 languages 70 names were cut (measured on the export at 390).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { dayWords } from "@/lib/profile/dayWords";

const LANGS = fs.readdirSync(path.join(process.cwd(), "lib/i18n/messages")).filter((f) => /^[a-z]+\.json$/.test(f)).map((f) => f.slice(0, -5));

describe("a season's day, in the reader's language", () => {
  it("reads as a day and a month", () => {
    expect(dayWords("2027-05-02", "en")).toBe("May\u00a02");
    expect(dayWords("2027-01-06", "de")).toBe("6.\u00a0Januar");
  });
  it("is held together in all 21 languages, so a line never ends inside it", () => {
    expect(LANGS).toHaveLength(21);
    for (const lang of LANGS) for (const day of ["2027-05-02", "2027-01-06", "2027-08-01"]) {
      const said = dayWords(day, lang);
      expect(said, lang).toMatch(/\d|[\u0660-\u0669\u06f0-\u06f9\u0966-\u096f]/);
      expect(said, lang).not.toContain(" ");
    }
  });
  it("leaves what is no day as it came", () => {
    expect(dayWords("", "en")).toBe("");
    expect(dayWords("soon", "en")).toBe("soon");
  });
});

describe("a tile's name", () => {
  const editor = fs.readFileSync(path.join(process.cwd(), "components/community/profile/ProfileEditor.tsx"), "utf8");
  const tile = editor.slice(editor.indexOf("function OptionTile("), editor.indexOf("/** An on/off switch"));
  it("is whole: the tile grows to its longest word, and no line of it is clipped", () => {
    expect(tile).toMatch(/"flex w-min /);
    expect(tile).toMatch(/note \? "min-w-\[96px\]" : wide \? "min-w-\[84px\]" : "min-w-\[76px\]"/);
    expect(tile).not.toMatch(/line-clamp|truncate|overflow-hidden|[" ]w-\[\d+px\]/);
  });
  it("is dark enough on the light looks, and so is the letter in its picture", () => {
    // At 70 percent of the ink a picked tile's "None" read 4.44:1 on 2026 Christmas, and the letter of a reader with no
    // picture 4.20 to 4.42 on the light looks (checkMock on the app's build of 2026-12-26).
    const lifted = "text-paper/70 [html[data-reading-mode=parchment]_&]:text-paper/80";
    expect(tile).toContain(`${lifted}">{label}</span>`);
    expect(fs.readFileSync(path.join(process.cwd(), "components/community/CommunityAvatar.tsx"), "utf8")).toContain(lifted);
  });
  it("takes its day from dayWords", () => {
    expect(editor).toMatch(/const dateLabel = \(iso: string\) => dayWords\(iso, document\.documentElement\.lang\);/);
  });
});
