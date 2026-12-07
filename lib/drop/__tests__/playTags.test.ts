import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { LOCALES } from "@/lib/i18n/locales";
import { RELEASE_EMAIL } from "@/lib/whatsNew/releaseEmail";
import { ENTRIES } from "@/lib/whatsNew/entries";

import { checkDrop } from "../check";
import { DROPS } from "../current";
import { CHANNELS, PLAY_DEFAULT_LANGUAGE, PLAY_LANGUAGES, inItsPlace, languagesOf, measured, pasted, type Piece } from "../kit";
import { pasteFiles, wordsOf } from "../page";

/**
 * Google Play's text is shown and copied as it goes in Play Console's box (his word, 2026-12-06, with a
 * picture of the box: "the submit section should also show what to put for this"). The box takes each
 * language between its own tags and opens on an empty <en-US> pair; 2.0's text was shown and copied
 * bare, so what he pasted did not fill the pair. Play counts each language's own words against its 500,
 * never the tags.
 */

const play = CHANNELS.play;

describe("Google Play's text, as it goes in its box", () => {
  it("sets a text in one language between the default language's tags", () => {
    expect(PLAY_DEFAULT_LANGUAGE).toBe("en-US");
    expect(inItsPlace(play, "Purify 2.0: Your first weeks.\n\n• One bell for everything\n")).toBe(
      "<en-US>\nPurify 2.0: Your first weeks.\n\n• One bell for everything\n</en-US>",
    );
  });

  it("leaves a text that carries its own languages as written (1.7's 21)", () => {
    const tagged = "<en-US>\nA calmer Purify.\n</en-US>\n<el-GR>\nΈνα πιο ήρεμο Purify.\n</el-GR>";
    expect(inItsPlace(play, tagged)).toBe(tagged);
  });

  it("leaves every other place, and an empty text, as written", () => {
    expect(inItsPlace(CHANNELS.appstore, "What is new.")).toBe("What is new.");
    expect(inItsPlace(play, "")).toBe("");
    expect(inItsPlace(play, "  ")).toBe("  ");
  });

  it("counts the words, never the tags, against the 500", () => {
    const words = "x".repeat(471);
    expect(measured(play, inItsPlace(play, words))).toEqual({ count: 471, languages: 1 });
  });

  it("shows, copies and writes out 2.0's Play text as it is pasted, every language in its tags", () => {
    const drop = DROPS["2.0"];
    expect(drop, "the 2.0 drop").toBeTruthy();
    const piece = drop!.pieces.find((p: Piece) => p.channel === "play");
    expect(piece?.text, "2.0's Play text").toBeTruthy();
    // Written in its tags already, so it goes in as it is written.
    const box = piece!.text!;
    expect(inItsPlace(play, box)).toBe(box);
    // Copy all and the drop's own check read pasted(); the kit and its text files read wordsOf().
    expect(pasted(piece!)).toBe(box);
    expect(wordsOf(drop!, piece!, ENTRIES)).toBe(box);
    const file = pasteFiles(drop!, ENTRIES).find((f) => f.file.endsWith(`--${piece!.id}.txt`));
    expect(file?.text).toBe(`${box}\n`);
    expect(measured(play, box).count).toBeLessThanOrEqual(play.limit!);
  });

  it("speaks every language Purify does (his word, 2026-12-07: \"it has to be in every available language not just english\")", () => {
    // Each of the app's languages has Play's tag for it, and no tag is two languages'.
    expect(Object.keys(PLAY_LANGUAGES).sort()).toEqual(LOCALES.map((l) => l.code).sort());
    expect(new Set(Object.values(PLAY_LANGUAGES)).size).toBe(LOCALES.length);
    const text = DROPS["2.0"]!.pieces.find((p: Piece) => p.channel === "play")!.text!;
    const blocks = languagesOf(text) ?? [];
    expect(blocks.map((b) => b.tag).sort()).toEqual(Object.values(PLAY_LANGUAGES).sort());
    for (const b of blocks) {
      expect([...b.text].length, b.tag).toBeLessThanOrEqual(500);
      expect(b.text.startsWith("Purify 2.0"), b.tag).toBe(true);
    }
  });

  it("refuses a drop from 2.0 on whose Play text leaves a language out (D2.5)", () => {
    const drop = DROPS["2.0"]!;
    const english = drop.pieces.map((p) => (p.channel === "play" ? { ...p, text: "Purify 2.0: one language only." } : p));
    const found = checkDrop({ ...drop, pieces: english }, { entries: ENTRIES, email: RELEASE_EMAIL, today: "2026-12-07" });
    const refusal = found.find((f) => f.rule === "D2.5");
    expect(refusal?.level).toBe("error");
    expect(refusal?.says).toContain("el-GR");
    expect(checkDrop(drop, { entries: ENTRIES, email: RELEASE_EMAIL, today: "2026-12-07" }).filter((f) => f.rule === "D2.5")).toEqual([]);
  });

  it("is what the admin's Releases page shows, copies and measures", () => {
    const tab = fs.readFileSync(path.resolve(__dirname, "../../../components/admin/tabs/DropTab.tsx"), "utf8");
    expect(tab).toMatch(/:\s*inItsPlace\(CHANNELS\[piece\.channel\], piece\.text \?\? ""\);/);
    expect(tab).toContain("in place of what the box holds, tags and all");
  });
});
