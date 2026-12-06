import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ENTRIES } from "@/lib/whatsNew/entries";

import { DROPS } from "../current";
import { CHANNELS, PLAY_DEFAULT_LANGUAGE, inItsPlace, measured, pasted, type Piece } from "../kit";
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

  it("shows, copies and writes out 2.0's Play text with its tags", () => {
    const drop = DROPS["2.0"];
    expect(drop, "the 2.0 drop").toBeTruthy();
    const piece = drop!.pieces.find((p: Piece) => p.channel === "play");
    expect(piece?.text, "2.0's Play text").toBeTruthy();
    const box = `<en-US>\n${piece!.text!.trim()}\n</en-US>`;
    // Copy all and the drop's own check read pasted(); the kit and its text files read wordsOf().
    expect(pasted(piece!)).toBe(box);
    expect(wordsOf(drop!, piece!, ENTRIES)).toBe(box);
    const file = pasteFiles(drop!, ENTRIES).find((f) => f.file.endsWith(`--${piece!.id}.txt`));
    expect(file?.text).toBe(`${box}\n`);
    expect(measured(play, box).count).toBeLessThanOrEqual(play.limit!);
  });

  it("is what the admin's Releases page shows, copies and measures", () => {
    const tab = fs.readFileSync(path.resolve(__dirname, "../../../components/admin/tabs/DropTab.tsx"), "utf8");
    expect(tab).toMatch(/:\s*inItsPlace\(CHANNELS\[piece\.channel\], piece\.text \?\? ""\);/);
    expect(tab).toContain("in place of what the box holds, tags and all");
  });
});
