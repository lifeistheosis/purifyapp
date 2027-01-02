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

// Since note 54's drawing one tile serves every set, in a grid of one width (PieceTile.tsx): the grid gives the width,
// so the name takes the lines it needs, and a long word is parted at its own soft hyphen (the messages, hu ru uk bg el sr).
describe("a tile's name", () => {
  const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
  const editor = read("components/community/profile/ProfileEditor.tsx");
  // Since N42 the editor's choices are a file of their own, one tool's at a time.
  const choices = read("components/community/profile/EditorLook.tsx");
  const tile = read("components/community/profile/PieceTile.tsx");
  const name = /data-piece-name="" className=\{cn\("([^"]+)"/.exec(tile)?.[1] ?? "";
  it("is whole: no line of it is clipped, and a long word is parted at its hyphen", () => {
    expect(name).toMatch(/\bhyphens-auto\b/);
    expect(name).toMatch(/\bbreak-words\b/);
    expect(name).not.toMatch(/line-clamp|truncate|overflow-hidden|whitespace-nowrap/);
  });
  it("stands under one tile, whichever set it is in and wherever the pieces are chosen", () => {
    for (const code of [choices, read("components/billing/plusTry/TryProfile.tsx")]) {
      expect(code).toContain('from "@/components/community/profile/PieceTile"');
      expect(code).not.toContain("function OptionTile(");
    }
    // One grid for every set.
    expect(choices.match(/className=\{PIECES\}/g)).toHaveLength(1);
    expect(editor).toContain("<LookTiles");
  });
  it("is the ink, and the letter in its picture is the quiet, in every look", () => {
    // At 70 percent of the ink the letter of a reader with no picture read 4.20 to 4.42:1 on the light looks (checkMock on
    // the app's build of 2026-12-26). The quiet holds on the face's faint tint (lib/ui/__tests__/faintText.test.ts).
    expect(tile).toContain('on ? "text-paper" : "text-paper/80")}>{label}</span>');
    expect(read("components/community/CommunityAvatar.tsx")).toContain("overflow-hidden rounded-full font-sans font-semibold text-paper/70\"");
  });
  it("takes its day from dayWords", () => {
    expect(editor).toMatch(/const dateLabel = \(iso: string\) => dayWords\(iso, document\.documentElement\.lang\);/);
  });
});
