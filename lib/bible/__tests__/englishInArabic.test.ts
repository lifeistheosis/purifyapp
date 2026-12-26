// The Bible's English under Arabic and Urdu, and an Arabic Bible under English (found on the live site,
// 2026-12-25). The rule in one line: what sets the way words run is the words' own language, never the reader's.
//
// What a reader would notice if this broke, with Purify in Arabic or Urdu:
//   - words of Scripture in the wrong order wherever one verse ends and the next begins on the same line. John 1
//     ended "And he saith unto things than these." Each verse said it runs left to right; the block that holds
//     the lines did not, and that block sets the order of what shares a line. The lines themselves are read on
//     the export by scripts/rtl-walk.mjs;
//   - a held verse's window with its full stop at the front of the last line, and so a Greek word's meaning;
//   - a double tap on a verse's first word opening the Fathers: the red number's touch square lay over it.
// The picture made of a verse is held in lib/share/__tests__/drawVerseCard.test.ts.
//
// Drawn to static markup, as lib/bible/__tests__/referenceWraps.test.ts does: react-dom/server needs no DOM.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

// A window is drawn over the page (createPortal), which static markup cannot do: here it is drawn where it stands.
vi.mock("react-dom", async (original) => ({ ...(await original<typeof import("react-dom")>()), createPortal: (node: ReactNode) => node }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {}, prefetch: () => {} }), usePathname: () => "/bible/john/1/", useSearchParams: () => new URLSearchParams() }));

import { ChapterReader } from "@/components/bible/ChapterReader";
import { DownloadedChapter } from "@/components/bible/DownloadedChapter";
import { VerseLabel } from "@/components/bible/DownloadedVerse";
import { VerseContextMenu } from "@/components/bible/VerseContextMenu";
import { VerseFocus } from "@/components/bible/VerseFocus";
import { WordPopover } from "@/components/bible/WordPopover";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { DOWNLOADABLE_BIBLES } from "@/lib/bible/downloads/catalog";
import { getMessages } from "@/lib/i18n";
import type { LocaleCode } from "@/lib/i18n/locales";

import john from "@/data/bible/john/1.json";

const draw = (locale: LocaleCode, what: ReactElement) =>
  renderToStaticMarkup(createElement(MessagesProvider, { locale, messages: getMessages(locale) } as Parameters<typeof MessagesProvider>[0], what));

const chapter = (locale: LocaleCode, book = "john") =>
  draw(locale, createElement(ChapterReader, { book, bookName: "John", chapter: 1, verses: john.verses.slice(0, 8), commentaryVerses: [1, 3], paragraphStarts: [1, 6] }));

/** The opening tag of the first element whose attributes hold `mark`. */
const tagWith = (html: string, mark: string) => {
  const at = html.indexOf(mark);
  expect(at, `${mark} is drawn`).toBeGreaterThanOrEqual(0);
  return html.slice(html.lastIndexOf("<", at), html.indexOf(">", at) + 1);
};

/** The page a window stands on, as far as drawing one asks. */
const onAPage = () => {
  vi.stubGlobal("window", { innerWidth: 1200, innerHeight: 800, matchMedia: () => ({ matches: false }) });
  vi.stubGlobal("document", { body: {} });
};

afterEach(() => vi.unstubAllGlobals());

describe("the Bible's English under a language that runs right to left", () => {
  for (const locale of ["ar", "ur"] as const) {
    it(`${locale}: the block that holds the lines runs left to right, as its verses do`, () => {
      const html = chapter(locale);
      const block = tagWith(html, "reading-flow");
      expect(block).toContain('dir="ltr"');
      expect(html.match(/<p lang="en" dir="ltr"/g)).toHaveLength(8);
    });

    it(`${locale}: what is the reader's own inside it still runs right to left`, () => {
      const html = chapter(locale);
      const doors = html.match(/<button[^>]*data-verse-door=""[^>]*>/g) ?? [];
      expect(doors).toHaveLength(8);
      for (const door of doors) expect(door).toContain(`lang="${locale}" dir="rtl"`);
      // The computer's right-click menu stands in the verse too, and measures the window to stay inside it.
      onAPage();
      const menu = draw(locale, createElement(VerseContextMenu, { x: 0, y: 0, onClose: () => {}, groups: [[{ label: "x", onClick: () => {} }]] }));
      expect(tagWith(menu, 'role="menu"')).toContain(`lang="${locale}" dir="rtl"`);
    });

    it(`${locale}: a held verse's window, and a Greek word's meaning, run left to right`, () => {
      onAPage();
      const words = john.verses[2].text;
      const held = draw(locale, createElement(VerseFocus, { reference: "John 1:3", verseText: words, edition: "KJV", link: "", anchor: { current: null }, copied: false, onCopy: () => {}, study: [], onClose: () => {} }));
      expect(tagWith(held, "text-[22px]")).toContain('lang="en" dir="ltr"');
      const word = draw(locale, createElement(WordPopover, { token: { w: "ἐγένετο", s: "1096" }, entry: { l: "γίνομαι", t: "gínomai", d: "to cause to be, i.e. to become." }, anchorRect: { left: 0, right: 40, top: 0, bottom: 20, width: 40, height: 20 } as DOMRect, onClose: () => {} } as unknown as Parameters<typeof WordPopover>[0]));
      expect(word).toMatch(/<p lang="en" dir="ltr"[^>]*><span>to cause to be, i\.e\. to become\.<\/span>/);
    });

    it(`${locale}: the red number's touch square leans away from the words it stands before`, () => {
      const numbers = chapter(locale).match(/<button[^>]*hit-44-lead[^>]*>/g) ?? [];
      // Verses 1 and 3 have the Fathers; the button's name is the reader's, its square goes by the English.
      expect(numbers).toHaveLength(2);
      for (const n of numbers) expect(n).toMatch(new RegExp(`hit-44-ltr[^>]* lang="${locale}" dir="rtl"`));
    });
  }

  it("the touch square's direction is the words', where the mark says it", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    expect(css).toMatch(/\.hit-44\.hit-44-ltr::after \{\s*direction: ltr;\s*\}/);
    expect(css).toMatch(/\.hit-44\.hit-44-rtl::after \{\s*direction: rtl;\s*\}/);
  });

  it("a reader in English or German sees nothing new: both run left to right already", () => {
    for (const locale of ["en", "de"] as const) {
      const html = chapter(locale);
      expect(html).not.toContain('dir="rtl"');
    }
  });

  it("a Bible in Arabic keeps its own direction, whatever language Purify is in", () => {
    const arabic = DOWNLOADABLE_BIBLES.find((b) => b.textLang === "ar")!;
    for (const locale of ["ar", "en"] as const) {
      const html = draw(
        locale,
        createElement(DownloadedChapter, {
          bible: arabic,
          text: { state: "ready", page: { sections: [{ chapter: 1, verses: [[1, "في البدء كان الكلمة"], [2, "هذا كان في البدء"]] }], elsewhere: null } },
          book: "john",
          bookName: "John",
          chapter: 1,
        } as unknown as Parameters<typeof DownloadedChapter>[0]),
      );
      expect(tagWith(html, "<article")).toContain('lang="ar" dir="rtl"');
      expect(html).not.toContain("reading-flow");
    }
  });

  it("an Arabic Bible under English: its verse's window and its number's square run as the Arabic does", () => {
    onAPage();
    const held = draw("en", createElement(VerseFocus, { reference: "John 1:1", verseText: "في البدء كان الكلمة.", textLang: "ar", edition: "فاندايك", link: "", anchor: { current: null }, copied: false, onCopy: () => {}, study: [], onClose: () => {} }));
    expect(tagWith(held, "text-[22px]")).toContain('lang="ar" dir="rtl"');
    const number = draw("en", createElement(VerseLabel, { label: 1, mark: { verse: 1, rail: false, dir: "rtl", open: () => {} } }));
    expect(tagWith(number, "hit-44-lead")).toContain("hit-44-rtl");
    // The window is told the Bible's own language, never English by hand.
    const read = (f: string) => readFileSync(join(process.cwd(), f), "utf8");
    expect(read("components/bible/DownloadedVerse.tsx")).toContain("textLang={bible.textLang}");
    expect(read("components/bible/VerseFocus.tsx")).not.toContain('lang="en"');
  });
});
