// Build 102 note 8, the owner, 2026-12-04, on θεός's sheet over John 1 in Interlinear Greek, the chapter
// blurred behind it: "A lot of times the user actually wants to see the word being clicked and the English
// word being highlighted. So this system that we have where it shows up the pop-up but it actually hides the
// background actually ruins the visual experience ... allow the background to be seen and also be controlled
// ... it doesn't close the bottom menu unless a user actually holds ... the top of the bottom menu, and then
// they pull it down."
//
// What holds it now, each part failing on the code of build 102:
// - the word whose card is open, and the English it renders, stay lit while the card is up (openWordHover,
//   read by both kinds of verse: the app's own, components/bible/VerseRow.tsx, and the World English
//   Bible's, components/bible/WebVerse.tsx);
// - the phone's card lays nothing over the chapter: no dimming, no blur, no layer to tap, and the page is
//   not held still, so a finger on the chapter moves the chapter;
// - only its top (the handle and the word) pulls it down; its words scroll in their own place and never
//   take the card (data-sheet-nodrag, lib/ui/useDraggableSheet.ts); its close button closes it.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { openWordHover } from "../wordAlign";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("the word tapped, lit while its card is open", () => {
  // John 1:1, "Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν".
  const tokens = [
    { w: "Ἐν", s: "1722" },
    { w: "ἀρχῇ", s: "746" },
    { w: "ἦν", s: "2258" },
    { w: "ὁ", s: "3588" },
    { w: "λόγος", s: "3056" },
    { w: "," },
    { w: "καὶ", s: "2532" },
    { w: "ὁ", s: "3588" },
    { w: "λόγος", s: "3056" },
  ];

  it("names the word and which of its kind it is, so the second λόγος lights the second Word", () => {
    expect(openWordHover(tokens, 4)).toEqual({ s: "3056", occ: 0 });
    expect(openWordHover(tokens, 8)).toEqual({ s: "3056", occ: 1 });
    expect(openWordHover(tokens, 7)).toEqual({ s: "3588", occ: 1 });
  });

  it("lights nothing with no card open, or for a word with no number to match by", () => {
    expect(openWordHover(tokens, null)).toBeNull();
    expect(openWordHover(tokens, undefined)).toBeNull();
    expect(openWordHover(tokens, 5)).toBeNull();
    expect(openWordHover(undefined, 1)).toBeNull();
  });

  it("is what both kinds of verse light their Greek and its English by", () => {
    const row = read("components/bible/VerseRow.tsx");
    expect(row).toContain("openWordHover(greekTokens, popoverIdx) ?? hoverStrong");
    expect(row).toMatch(/hover=\{linked\}/);
    expect(row).toMatch(/tk\.s === linked\.s/);
    const web = read("components/bible/WebVerse.tsx");
    expect(web).toContain("openWordHover(tokens, open?.index) ?? hover");
    expect(web).toMatch(/hover=\{linked\}/);
  });
});

describe("the Greek word's sheet hides nothing", () => {
  const src = read("components/bible/WordPopover.tsx");
  const sheet = src.slice(src.indexOf("function WordSheet("));

  it("lays nothing over the chapter: no dimming, no blur, no layer to tap", () => {
    expect(sheet).not.toMatch(/scrimRef|bg-night\/60|backdrop-blur/);
    expect(sheet).not.toContain('aria-modal="true"');
    expect(sheet).not.toMatch(/fixed inset-0/);
    expect(sheet).toContain('role="dialog"');
  });

  it("leaves the chapter free to move under the finger", () => {
    expect(src).not.toMatch(/lockBodyScroll|unlockBodyScroll/);
  });

  it("closes only when pulled down by its top, or by its close button", () => {
    expect(sheet).toContain("{...grab}");
    expect(sheet).toMatch(/ref=\{bodyRef\} data-sheet-nodrag=""/);
    expect(read("lib/ui/useDraggableSheet.ts")).toMatch(/OWN_PULL = '\[data-sheet-nodrag\][\s\S]*closest\?\.\(OWN_PULL\)\) return;/);
    expect(sheet).toMatch(/onClick=\{dismiss\}[\s\S]{0,80}aria-label=\{t\("common\.close"\)\}/);
  });

  it("takes the place of a sheet already up, rather than rising over it", () => {
    expect(sheet).toContain("openSheet?.handOff()");
  });
});
