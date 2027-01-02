// Focus is the text alone (his note 67 of 2026-12-31: "focus mode, just the text").
//
// Until 2.1 it took away the app's bars and the reader's buttons, and left
// three things in the chapter itself: "Before you read" over the first verse,
// the red numbers with their dots, and the line that says what the red numbers
// open. It was also four taps away, the third row of a second sheet; it is the
// first tile under the three dots now.
//
// What a reader would notice if this broke: red in a page that should be still,
// a dot left alone after a first verse, or a number that no longer opens the
// Fathers when it is tapped. This reads the source; the page is looked at by
// docs/plans/update-notes/reader/proof/settings.mjs.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const code = (path: string) =>
  readFileSync(path, "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const CSS = code("components/bible/focus.css");
const SCREEN = code("components/bible/ChapterScreen.tsx");
const VERSE = code("components/bible/VerseRow.tsx");
const DOWNLOADED = code("components/bible/DownloadedVerse.tsx");

describe("Focus in a chapter", () => {
  it("takes away what stands before the first verse, by the names the chapter gives it", () => {
    expect(SCREEN).toContain('import "./focus.css";');
    expect(CSS).toMatch(/html\.reader-focus :is\(\[data-before-you-read\], \[data-bible-hint\]\) \{\s*display: none !important;\s*\}/);
    // Both forms of "Before you read", and the one line.
    expect(SCREEN.match(/data-before-you-read=""/g)).toHaveLength(2);
    expect(SCREEN.match(/data-bible-hint=""/g)).toHaveLength(1);
  });

  it("leaves every number, quiet as the ones the Fathers say nothing on, and without its dot", () => {
    expect(CSS).toMatch(/html\.reader-focus \[data-fathers-mark\] :is\(a, button\) \{\s*color: var\(--quiet\);\s*\}/);
    expect(CSS).toMatch(/html\.reader-focus \[data-fathers-mark\] sup \{\s*font-weight: 500;\s*\}/);
    for (const [name, src] of [["the English", VERSE], ["a downloaded Bible", DOWNLOADED]]) {
      // The plain number beside it is in the same color, by name.
      expect(src, name).toMatch(/font-medium (?:text-quiet tracking-\[0\.05em\]|tracking-\[0\.05em\] text-quiet)/);
      expect(src, name).toContain("data-fathers-mark={");
      // The dot says what it is for where it says why it is red.
      expect(src, name).toMatch(/const KEEP_RED = \{\s*"data-fathers-dot": "",/);
      // And every dot wears that.
      expect(src, name).toContain("{...KEEP_RED}");
    }
  });

  it("takes the lone dot after a first verse, whose number is its great letter", () => {
    expect(VERSE.match(/data-fathers-mark=\{verse\.n\}/g)).toHaveLength(2);
    expect(VERSE.match(/data-fathers-mark=\{verse\.n\} data-after=""/g)).toHaveLength(1);
    expect(CSS).toMatch(/html\.reader-focus :is\(\[data-fathers-dot\], \[data-fathers-mark\]\[data-after\]\) \{\s*display: none;\s*\}/);
  });

  it("stops nothing: a tap on a quiet number still opens the Fathers", () => {
    expect(CSS).not.toMatch(/pointer-events|visibility/);
  });

  it("is not ended by the press of Escape that closes the Fathers over it", () => {
    // Every listener hears the key: one press closed the sheet and left Focus with it, on a computer, until January 2, 2027.
    const PREFS = code("components/reader/ReaderPrefs.tsx");
    expect(PREFS).toContain('if (e.key === "Escape" && !isPageCovered()) setFocus(false);');
    expect(PREFS).not.toMatch(/if \(e\.key === "Escape"\) setFocus/);
  });

  it("is the first tile under the three dots, and closes the sheet as it begins", () => {
    const sheet = code("components/bible/ReaderSheet.tsx");
    const first = sheet.slice(sheet.indexOf("<Tiles>") + "<Tiles>".length).trim();
    expect(first.startsWith('<Tile name="focus" icon={<FocusGlyph size={22} />} word={t("ui.focus")} label={t("bible.focusReading")} onClick={focus} />')).toBe(true);
    expect(sheet).toMatch(/function focus\(\) \{\s*stay\.current = true;\s*onClose\(\);\s*toggleFocus\(\);\s*\}/);
  });
});
