// The Bible's front page, /bible: what to read now, then every book by its
// name, the Old Testament and the New side by side.
//
// What a reader would notice if this broke: the page opening on a stack of
// different cards again, with the first book a whole screen down. The owner
// said of that screen on 2026-10-13: "this design has way too much stuff going
// on here". Or the Old and New Testament switch back over the books, which his
// pick A of r3-20 took away (his note 65: "cut out the whole entire Old
// Testament and New Testament selectors"). Or a phone and a computer showing
// two different pages, as they did until note 70. The Bible tab opens the
// chapter itself since r3-20 (lib/bible/__tests__/lastRead.test.ts); this page
// is the whole list.
//
// This reads the source. How the page is drawn in a built app is section 27 of
// scripts/export-walk.mjs.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { BOOKS, getNewTestamentCategories, getOldTestamentCategories } from "@/lib/bible/books";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";

const root = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes, so a note about the old look is not read as the look. */
const code = (path: string) =>
  read(path)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const PAGE = "app/(app)/bible/page.tsx";
const FRONT = "components/bible/front/BibleFront.tsx";
const LOOK = "components/bible/front/front.css";

/** One function's code in the front page's file, by its name. */
const part = (name: string) => {
  const all = code(FRONT);
  const from = all.indexOf(`function ${name}(`);
  expect(from, name).toBeGreaterThan(-1);
  const next = all.indexOf("\nfunction ", from + 1);
  return all.slice(from, next === -1 ? undefined : next);
};
/** The parts of the app a piece of code draws, in order. */
const drawn = (source: string) => [...source.matchAll(/<([A-Z][A-Za-z]*)[\s/>]/g)].map((m) => m[1]);

describe("the Bible's front page", () => {
  it("is one page for a phone, a computer and the apps", () => {
    const page = code(PAGE);
    expect(drawn(page)).toEqual(["BibleQueryJump", "MobileHeader", "BibleFront"]);
    // No half of its own for a computer, and none hidden from the apps.
    for (const source of [page, code(FRONT)]) expect(source).not.toMatch(/NotInApps|WebOnly|native-md-hidden|md:block|md:hidden/);
  });

  it("is what to read now, then the books, in this order, and nothing else", () => {
    expect(drawn(part("BibleFront"))).toEqual(["Picture", "Readings", "SearchDoor", "Books"]);
    // One button on the page, and it begins the day's readings.
    expect(code(FRONT).match(/bf-begin/g)).toHaveLength(1);
    expect(part("Readings")).toContain('data-bible-begin=""');
    // Under the books: the two tools, and where the text comes from.
    const under = [...part("Books").matchAll(/<(?:section|nav)[^>]*className="([^"]+)"/g)].map((m) => m[1]);
    expect(under).toEqual(["bf-old", "bf-new", "bf-study", "bf-sources"]);
  });

  it("draws every book, and every tool, as the one plain row", () => {
    for (const name of ["Books", "Groups"]) {
      const rows = [...part(name).matchAll(/<Link [^>]*>/g)].map((m) => m[0]);
      expect(rows.length, name).toBeGreaterThan(0);
      for (const row of rows) expect(row, name).toContain("className={ROW}");
    }
    // A finger's height on every screen, a computer's touch screen too.
    expect(code(FRONT)).toContain('const ROW = "bf-book min-h-[44px]";');
    // A book kept to hear offline says so, as in the chapter's books sheet (1.9).
    expect(part("Groups")).toContain('<SavedBookMark book={b.slug} className="bf-saved" />');
  });

  it("has no card, band, tile or pill of another look, no gold and no serif", () => {
    const source = code(FRONT);
    for (const other of ["MobileCard", "SoftTile", "FeatureBand", "rounded-pill", "rounded-2xl", "premium", "gold", "font-serif", "font-heading"]) {
      expect(source.includes(other), other).toBe(false);
    }
    // No line, box or shadow is drawn round anything: the names stand on the page. Begin has every main button's corner.
    expect(code(LOOK)).not.toMatch(/\bborder(-[a-z]+)*: (?!14px|16px)|box-shadow|font-serif|--color-gold/);
  });

  it("lists both Testaments side by side, with no switch between them", () => {
    const source = code(FRONT);
    for (const gone of ['role="tablist"', 'role="tab"', "lastTestament", "useState"]) expect(source.includes(gone), gone).toBe(false);
    // On the narrowest phone and on the widest screen the New Testament stands beside the Old.
    const areas = [...code(LOOK).matchAll(/grid-template-areas:\s*"([^"]+)"/g)].map((m) => m[1]);
    expect(areas).toEqual(["old new", "old old new"]);
    // Every book once, the Old Testament's first, each opening at its first chapter.
    expect(source).toContain("href={`/bible/${b.slug}/1`}");
    expect(part("Books")).toMatch(/of=\{old\.slice\(0, 2\)\}[\s\S]*of=\{old\.slice\(2\)\}[\s\S]*of=\{getNewTestamentCategories\(\)\}/);
    const listed = [...getOldTestamentCategories(), ...getNewTestamentCategories()].flatMap((c) => c.books.map((b) => b.slug));
    expect(listed).toHaveLength(BOOKS.length);
    expect(new Set(listed).size).toBe(BOOKS.length);
  });

  it("opens the reader's own place, the same as the Bible tab, and John 1 with nothing read", () => {
    const place = part("OwnPlace");
    expect(place).toContain("href={bibleTabHref(last)}");
    expect(place).toContain("const at = begun ?? FIRST_PLACE;");
    // The empty card's line, "Open any chapter and this card will remember
    // where you left off.", is not drawn.
    expect(code(FRONT)).not.toContain("ui.openAnyChapterAndThis");
  });

  it("begins the day's readings, and each is a way in at its own place", () => {
    const readings = part("Readings");
    expect(readings).toContain("onClick={begin(i)}");
    expect(readings).toContain("onClick={begin(0)}");
    expect(readings).toMatch(/startReadingsFlow\(walk\);\s+if \(at > 0\) goToReading\(at\);/);
    // The day is the device's own, never the day the app was built.
    expect(readings).toContain("const day = useChurchDay();");
  });

  it("uses only words the catalogs already had", () => {
    // No new wording went in with the new look: every line is one a reader
    // has already been shown, in every language the app has.
    const keys = [
      "bible.h1",
      "bible.lead",
      "bible.kindEpistleLong",
      "bible.kindGospelLong",
      "bible.kindOtLong",
      "readingsFlow.startLabel",
      "bible.readForCommemoration",
      "today.prayNow.begin",
      "onboard.day1.startHere.title",
      "bible.continueReading",
      "bible.continueAtVerseOf",
      "bible.continueAtVerse",
      "bible.oldTestamentShort",
      "bible.newTestamentShort",
      "plans.studyTools",
      "plans.title",
      "journal.title",
      "bible.sourcesNotes",
      "bible.sourceOt",
      "bible.sourceNt",
      "bible.sourceCommentary",
      "bible.sourcePsalmNumbering",
      "bible.sourceTrademark",
      "bible.sourceTrademarkTail",
    ];
    const source = code(FRONT);
    const named = [...source.matchAll(/"((?:bible|readingsFlow|today|onboard|plans|journal)\.[A-Za-z0-9.]+)"/g)].map((m) => m[1]);
    expect([...new Set(named)].sort()).toEqual([...keys, "bible.searchPlaceholder"].sort());
    for (const { code: locale } of LOCALES) {
      const words = getMessages(locale);
      for (const key of [...keys, "bible.searchPlaceholder"]) expect(words[key], `${locale} ${key}`).toBeTruthy();
    }
  });

  it("left none of its old parts behind", () => {
    for (const gone of [
      "components/mobile/BibleMobile.tsx",
      "components/mobile/BibleBooks.tsx",
      "components/mobile/BibleAppointedToday.tsx",
      "components/mobile/BibleMobileContinue.tsx",
      "components/mobile/BibleStudyRow.tsx",
      "components/bible/BibleContinueDesktop.tsx",
      "components/bible/BibleStudyLinks.tsx",
      "components/bible/CategorizedBookList.tsx",
      "components/bible/StartHereStrip.tsx",
    ]) {
      expect(existsSync(join(root, gone)), gone).toBe(false);
    }
  });
});
