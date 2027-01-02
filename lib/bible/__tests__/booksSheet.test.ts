// The picker of a book and a chapter (note 4, components/bible/picker/), and the ways to it. Until 2.1 it was a long list whose
// books opened in their place; now the picked book stands on top, and every book lies beside its chapters.
//
// What a reader would notice if this broke: the Old and New Testament switch back in it (his note 65), a picker that opens on
// Genesis while they read John, a title that does nothing, a second sheet for the versions, a choice of version that throws them to
// the chapter's top, or a number too small for a finger.
//
// This reads the source and the catalogs. The built picker is used with a finger by section 27 of scripts/export-walk.mjs and by
// scripts/gate/books-version.mjs.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { BOOKS, bibleCanon } from "../books";
import { BOOKS_OPEN_EVENT, booksViewOf, openBooks } from "../booksSheet";

const root = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes. */
const code = (path: string) =>
  read(path)
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const DIR = "components/bible/picker";
const picker = code(`${DIR}/BookPicker.tsx`);
const list = code(`${DIR}/BookList.tsx`);
const chapters = code(`${DIR}/ChapterPane.tsx`);
const all = readdirSync(join(root, DIR)).filter((f) => f.endsWith(".tsx")).map((f) => code(`${DIR}/${f}`)).join("\n");
const css = read(`${DIR}/picker.css`).replace(/\/\*[\s\S]*?\*\//g, "");

describe("one list of books, in the Church's order", () => {
  const canon = bibleCanon();

  it("is the Old Testament, then the New, every book once", () => {
    expect(canon.map((t) => t.testament)).toEqual(["OT", "NT"]);
    const slugs = canon.flatMap(({ categories }) => categories.flatMap((c) => c.books.map((b) => b.slug)));
    expect(slugs).toHaveLength(78);
    expect(new Set(slugs)).toEqual(new Set(BOOKS.map((b) => b.slug)));
    // Each Testament holds only its own books.
    for (const { testament, categories } of canon) {
      for (const c of categories) for (const b of c.books) expect(b.testament, b.slug).toBe(testament);
    }
  });

  it("runs from the Pentateuch to the Prophets, then from the Gospels to Revelation", () => {
    expect(canon[0].categories.map((c) => c.label)).toEqual(["Pentateuch", "Historical", "Wisdom", "Prophets"]);
    expect(canon[1].categories.map((c) => c.label)).toEqual(["Gospels", "Acts", "Pauline Epistles", "Catholic Epistles", "Revelation"]);
    expect(canon[0].categories[0].books[0].slug).toBe("genesis");
    expect(canon[1].categories.at(-1)!.books.at(-1)!.slug).toBe("revelation");
  });

  it("is drawn whole, with no switch between the Testaments (note 65)", () => {
    expect(list).toContain("bibleCanon().map(");
    for (const gone of ["setTestament", "getOldTestament()", "getNewTestament()", 'role="tab', "ui-choice"]) expect(all.includes(gone), gone).toBe(false);
  });
});

describe("the picker", () => {
  it("is named for the chapter the reader is in, and opens on its book", () => {
    expect(picker).toContain('title={getBook(currentSlug) ? `${name} ${currentChapter}` : t("bible.pickABook")}');
    expect(picker).toContain("const [picked, setPicked] = useState(currentSlug);");
    expect(picker).toMatch(/if \(open !== wasOpen\) \{\s*setWasOpen\(open\);\s*if \(open\) \{\s*setPicked\(currentSlug\);/);
  });

  it("goes to the chapter tapped, and only closes on the one being read", () => {
    expect(picker).toMatch(/const go = \(href: string\) => \{\s*onClose\(\);\s*if \(href === `\/bible\/\$\{currentSlug\}\/\$\{currentChapter\}`\) return;\s*router\.push\(href\);/);
    expect(chapters).toContain('aria-label={t("bible.chapterN", { n })}');
    expect(chapters).toContain('aria-current={isHere && n === lit ? "page" : undefined}');
  });

  it("keeps every book and every chapter a finger tall, and every chapter a finger wide", () => {
    const rule = (selector: string) => new RegExp(`\\n${selector.replace(/[.-]/g, "\\$&")} \\{([^}]*)\\}`).exec(css)?.[1] ?? "";
    expect(rule(".bp-book")).toContain("min-height: 44px;");
    expect(rule(".bp-n")).toContain("min-height: 48px;");
    expect(rule(".bp-numbers")).toContain("repeat(auto-fill, minmax(max(44px, 2.6em), 1fr))");
    for (const tall of [".bp-version", ".bp-cancel", ".bp-all", ".bp-passage"]) expect(Number(/min-height: (\d+)px;/.exec(rule(tall))?.[1]), tall).toBeGreaterThanOrEqual(44);
  });

  it("is laid by start and end, never by left and right, so that Arabic is its mirror", () => {
    expect(css).not.toMatch(/\b(?:left|right)\b/);
    // Four sides at once are left and right.
    for (const [, sides] of css.matchAll(/(?:padding|margin|inset|border-radius): ([^;]+);/g)) expect(sides.replace(/\([^()]*(?:\([^()]*\)[^()]*)*\)/g, "x").split(/\s+/).length, sides).toBeLessThan(4);
  });

  it("is drawn in the look's own colors, and nothing in it bounces or moves with motion off", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsl|oklch/i);
    expect(all).not.toMatch(/\bgold\b|text-paper|bg-paper/);
    // Only place and opacity move, on the house's curve.
    for (const [, what] of css.matchAll(/transition: ([^;]+);/g)) expect(what === "none" || /^transform \d+ms var\(--ease-house\)$/.test(what), what).toBe(true);
    for (const [, what] of css.matchAll(/animation: ([^;]+);/g)) expect(what === "none" || /^bp-(in|fade) 200ms var\(--ease-house\) backwards$/.test(what), what).toBe(true);
    // Each is stilled under the very selector that moves it: a weaker one would lose to it.
    const still = [...css.matchAll(/:where\(\[data-motion="reduce"\]\) ([^{]+) \{\s*(?:animation|transition): none;/g)].map((m) => m[1]).join(" ");
    for (const [, selector] of css.matchAll(/\n(\.bp-[^{\n]+) \{\s*(?:animation|transition): (?!none)/g)) expect(still, selector).toContain(selector);
    expect(picker).toContain("prefersReducedMotion()");
  });

  it("holds the day's readings at its foot, walked as Today walks them, and no door that leads nowhere", () => {
    const foot = picker.slice(picker.indexOf("function TodaysReadings"));
    expect(foot).toMatch(/href=\{hrefOf\(walk\[0\]\)\}\s*onClick=\{\(\) => \{\s*startReadingsFlow\(walk\);\s*onClose\(\);/);
    expect(foot).toContain("[...day.readings, ...day.ordinary, ...day.commemoration]");
    expect(foot).toContain("if (!walk.length) return null;");
  });

  it("gives up the plans and the journal to the Bible's own page, where they are", () => {
    const front = code("components/bible/front/BibleFront.tsx");
    expect(front).toContain('href="/plans"');
    expect(front).toContain('href="/journal"');
  });

  it("says only what a catalog holds: in every language, or on the list of words that wait", () => {
    const keys = [...new Set([...all.matchAll(/"((?:bible|player|plans|journal|readingsFlow|search|common|pickerNew)\.[A-Za-z0-9.-]+)"/g)].map((m) => m[1]))];
    expect(keys.length).toBeGreaterThan(10);
    const dir = join(root, "lib/i18n/messages");
    const catalogs = readdirSync(dir).filter((f) => f.endsWith(".json"));
    expect(catalogs).toHaveLength(21);
    const waits = existsSync(join(root, "lib/i18n/waiting/pickerNew"));
    const built = [...BOOKS.map((b) => `bible.books.${b.slug}`), ...bibleCanon().flatMap((t) => t.categories.map((c) => `bible.category.${c.label.toLowerCase().replace(/ /g, "-")}`))];
    for (const file of catalogs) {
      const messages = JSON.parse(readFileSync(join(dir, file), "utf8")) as Record<string, string>;
      // A count's line has its plural forms after it.
      const has = (key: string) => key in messages || `${key}.other` in messages;
      for (const key of [...keys, ...built]) if (!(waits && file !== "en.json" && key.startsWith("pickerNew."))) expect(has(key), `${file} ${key}`).toBe(true);
    }
  });
});

describe("the version, in the same sheet (build 98 note 7)", () => {
  const versions = picker.slice(picker.indexOf("function Versions("), picker.indexOf("function TodaysReadings"));

  it("stands beside the field, and turns the sheet to the rows every version is chosen from", () => {
    expect(picker).toContain('<VersionButton book={currentSlug} onTurn={() => turn("versions")} />');
    expect(picker).toContain('aria-label={t("bible.switchTranslationCurrentAria", { name: label })}');
    expect(versions).toContain("<TranslationList");
  });

  it("keeps the reader's verse through a choice, and turns back to the books, or closes when opened on the versions", () => {
    expect(versions).toMatch(/onChosen\(\);\s*choose\(tr\);/);
    expect(versions).toMatch(/onChosen\(\);\s*chooseBible\(bible\);/);
    expect(picker).toContain('onChosen={() => (openedOn === "versions" ? onClose() : turn("books"))}');
    expect(code("components/bible/TranslationList.tsx")).toContain("if (shown || t.id !== current.id) holdPlace(pathname);");
  });

  it("starts at its top, once: a download redraws it (Updates 98i)", () => {
    expect(versions).toMatch(/useLayoutEffect\(\(\) => \{\s*if \(top\.current\?\.parentElement\) top\.current\.parentElement\.scrollTop = 0;\s*\}, \[\]\);/);
  });

  it("is asked for by the line under the chapter's title, which opens no sheet of its own", () => {
    const line = code("components/bible/TitleTranslation.tsx");
    expect(line).toContain('onClick={() => openBooks("versions")}');
    expect(line).not.toContain("<Sheet");
    expect(line).not.toContain("<TranslationList");
    expect(line).toContain("setConfiguredTranslations(");
  });
});

describe("the ways to it", () => {
  it("is the title's: a chevron after the chapter, and the heading still the page's one heading", () => {
    const screen = code("components/bible/ChapterScreen.tsx");
    const header = screen.slice(screen.indexOf('<header id="chapter-title"'), screen.indexOf("</header>"));
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(header)?.[1] ?? "";
    // On a computer the wheel wraps the words (2.0, ChapterWheel); the chevron still follows them.
    expect(h1).toMatch(/<T k="bible\.chapterN" replacements=\{\{ n: chapter \}\} \/>\s*(?:<\/ChapterWheel>\s*)?<span aria-hidden data-reader-chrome className="ms-\[5px\] inline-flex align-\[-3px\] text-paper\/50 md:hidden native-md-inline-flex">\s*<ChevronDown size=\{17\} \/>/);
    // The way to the books lies over the heading, beside it and not in it.
    expect(h1).not.toContain("<button");
    expect(header).toMatch(/<div className="relative">\s*<h1[\s\S]*?<\/h1>\s*<TitleOpensBooks slug=\{slug\} chapter=\{chapter\} \/>\s*<\/div>/);
    const button = screen.slice(screen.indexOf("function TitleOpensBooks"));
    expect(button).toContain("onClick={openBooks}");
    expect(button).toContain('aria-haspopup="dialog"');
    expect(button).toContain('aria-label={t("bible.pickChapterCurrentAria", { book: t(`bible.books.${slug}`), chapter })}');
    // Focus puts the way and its chevron away with the pill (globals.css,
    // html.reader-focus [data-reader-chrome]), so a tap on the title there
    // only brings back the way out.
    expect(button).toMatch(/data-title-books=""\s*data-reader-chrome\s*onClick=\{openBooks\}/);
    // A phone's and a tablet's: the computer chooses from its toolbar.
    expect(button).toContain('className="absolute inset-0 rounded-2xl md:hidden native-md-block"');
  });

  it("is the pill's name, as it always was, and the pill holds the one sheet for both", () => {
    const pill = code("components/bible/MobileChapterPill.tsx");
    // One label for the pill's name and the dock's (1.9), "Pick a chapter, currently John 1".
    expect(pill).toMatch(/aria-haspopup="dialog"\s*onClick=\{\(\) => setSheetOpen\(true\)\}\s*aria-label=\{pickLabel\}/);
    expect(pill).toMatch(/const pickLabel = t\("bible\.pickChapterCurrentAria"/);
    expect(pill).toMatch(/window\.addEventListener\(BOOKS_OPEN_EVENT, open\);\s*return \(\) => window\.removeEventListener\(BOOKS_OPEN_EVENT, open\);/);
    expect(pill.split("<BookPicker").length - 1).toBe(1);
  });

  it("is no row of the ••• sheet, which did what the title does (note 82)", () => {
    const more = code("components/bible/ReaderMoreSheet.tsx");
    expect(more).not.toContain("<BookPicker");
    expect(more).not.toContain('t("bible.bookLabel")');
  });

  it("is asked for by one event on window, on the view it says; the title's click, handed over as it is, opens the books", () => {
    const seen: Event[] = [];
    const original = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = { dispatchEvent: (e: Event) => (seen.push(e), true) };
    try {
      openBooks("versions");
      openBooks();
      openBooks({ type: "click" });
    } finally {
      (globalThis as { window?: unknown }).window = original;
    }
    expect(seen.map((e) => e.type)).toEqual([BOOKS_OPEN_EVENT, BOOKS_OPEN_EVENT, BOOKS_OPEN_EVENT]);
    expect(seen.map(booksViewOf)).toEqual(["versions", "books", "books"]);
    expect(booksViewOf(new Event(BOOKS_OPEN_EVENT))).toBe("books");
  });
});
