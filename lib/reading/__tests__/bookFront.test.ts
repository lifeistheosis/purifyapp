// A book's own page (N24, his word: "better reading room system ... cleaner UI"), and what stands over the words of a book
// as it opens. It took the place of 1.9's opening cover (his yes of 2026-11-10: the cover a reader taps in the Library
// travels into the page it opens).
//
// What it holds:
//   where it stands   the book's own page where the book is opened at its beginning; its small cover over the chapter it was
//                     opened on, where that is further in; nothing over any other chapter
//   when it is there  with the page, outside the reader: in the apps the text comes after the page, and a picture drawn with
//                     the text would not be standing when the tile's picture needs somewhere to go
//   what it says      the title once, who wrote it, how long and how old it is, what it is, whole, and its first chapters by
//                     name, each at its own address, with the way to all of them
//   a return          goes on to the reader's paragraph once the page has arrived, not while the picture is still travelling
//   a tap on it       opens About this book (his word of 2026-11-10): the picture is the button, named for a screen reader in
//                     the reader's language; an ask made before the text has come is kept for the reader that arrives
//
// What a reader would notice if this broke: the cover they tapped vanishing with the Library again; a book that opens on a
// bare number; its title twice; a cover over every chapter as they read on; a page that scrolls away under the picture while
// it is still on its way; or a picture that does nothing under the finger, and says nothing to a screen reader.
//
// What it does not hold: the travel itself and the turning leaf, which no test here can see.

import fs from "node:fs";
import path from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { BookFront } from "@/components/reading/BookFront";
import { chapterNamed, chapterOf } from "@/components/saints/useWorkPlace";
import { COUNCILS } from "@/lib/councils/councils";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { bookPage } from "@/lib/reading/cards";
import { chaptersIn, firstLines, linesOf } from "@/lib/reading/chapterLines";
import { divisionsOf } from "@/lib/saints/divisions";
import type { WritingContent } from "@/lib/saints/load";
import { partsOf } from "@/lib/saints/parts";
import { getSaint } from "@/lib/saints/saints";
import { WORK_ABOUT_EVENT, WORK_CONTENTS_EVENT, answerWorkAsk, forgetWorkAsk, hearWaitingWorkAsk, openWorkAbout, openWorkContents, workAskWaiting } from "@/lib/saints/workNow";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes (a note in the page's own markup leaves its two braces behind). */
const code = (rel: string) =>
  read(rel)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
/** The words a reader sees, tags gone, and the spaces that hold a name on one line made plain. */
const words = (out: string) => out.replace(/<[^>]+>/g, " ").replace(/\u00a0/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

const WORK = "app/(app)/saints/[slug]/[work]/page.tsx";
const DOCUMENT = "app/(app)/councils/[slug]/[document]/page.tsx";
const FRONT = "components/reading/BookFront.tsx";
const PLACE = "components/saints/useWorkPlace.ts";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
function render(node: ReactElement, lang = "en"): string {
  return renderToStaticMarkup(createElement(MessagesProvider, { locale: lang, messages: getMessages(lang) } as ProviderProps, node));
}
/** What React writes for a piece of text in an attribute. */
const attr = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A book's own page as the server writes it, and what it was made of. */
function front(saint: string, work: string, lang = "en") {
  const content = JSON.parse(read(`data/saints/${saint}/${work}.json`)) as WritingContent;
  const page = bookPage(getSaint(saint)!, work, false)!;
  const divisions = divisionsOf(`${saint}/${work}`, content);
  const { heads, contents } = partsOf(content.sections, divisions, content.title);
  const lines = linesOf(content.sections, heads, contents, divisions);
  const book = { ...page.book, total: chaptersIn(lines, content.sections.length) };
  return { content, book, lines, out: render(createElement(BookFront, { owner: saint, slug: work, book, lines: firstLines(lines) }), lang) };
}

describe("the chapter a book was opened on", () => {
  it("is named by what the page was asked for, before any text is read", () => {
    // Its beginning: the book's first chapter, whatever its number.
    expect(chapterNamed("first", 1)).toBe("1");
    expect(chapterNamed("first", 7)).toBe("7");
    // The place the reader left, a chapter a row names, a paragraph a citation opens.
    expect(chapterNamed("kept:102:7", 1)).toBe("102");
    expect(chapterNamed("#s105", 1)).toBe("105");
    expect(chapterNamed("#p-103-4", 1)).toBe("103");
  });

  it("is the same chapter by every way to it, so the cover is there again when the reader is", () => {
    // Opened at its beginning, turned on, and turned back by the pill (#s1).
    expect(chapterNamed("#s1", 1)).toBe(chapterNamed("first", 1));
    // Opened from Continue (#s102), and found again where it was kept.
    expect(chapterNamed("kept:102:0", 1)).toBe(chapterNamed("#s102", 1));
    expect(chapterNamed("#p-102-9", 1)).toBe(chapterNamed("#s102", 1));
    // And another chapter is another.
    expect(chapterNamed("#s103", 1)).not.toBe(chapterNamed("#s102", 1));
  });

  it("agrees with the chapter the reader draws, for every place a text can turn into a chapter without being read", () => {
    const sections = [{ n: 1 }, { n: 102 }, { n: 103 }];
    for (const target of ["first", "kept:102:7", "kept:103:0", "#s1", "#s103", "#p-102-4"]) {
      expect(chapterNamed(target, 1), target).toBe(String(chapterOf(target, sections).n));
    }
  });

  it("a place by the edition's numbers is known only by its own address until the text is read", () => {
    expect(chapterNamed("#at-1.2.3", 1)).toBe("#at-1.2.3");
    expect(chapterNamed("#at-1.2.3", 1)).not.toBe(chapterNamed("#at-1.2.4", 1));
  });

  it("is remembered from the first asking, never from the text, and forgotten when the book is left", () => {
    const place = code(PLACE);
    const hook = place.slice(place.indexOf("export function useOpening"), place.indexOf("export function chapterOf"));
    // The address and the kept place: the same store the reader turns its chapters by.
    expect(hook).toContain("useSyncExternalStore<Opening>(");
    expect(hook).toContain("onPartStep(pathname, cb)");
    expect(hook).toContain("() => openingNow(owner, slug, first, pathname),");
    // On the server, and while the page wakes, it is the beginning: the book's own page is in the page as written.
    expect(hook).toContain('() => "front",');
    expect(place).toContain("if (!openedOn.has(key)) openedOn.set(key, target);");
    // Left before the text came, the place it opened on is not left behind for the next visit.
    expect(hook).toMatch(/openedOn\.delete\(key\);\s*lastAddress\.delete\(key\);\s*opening\.delete\(key\);/);
  });
});

describe("a book's own page", () => {
  const { book, lines, out, content } = front("athanasius-the-great", "on-the-incarnation");

  it("says its title once, in the page's one heading, and no thing of it is cut off with dots", () => {
    expect(out.match(/<h1\b/g)).toHaveLength(1);
    expect(words(out).split(content.title).length - 1).toBe(1);
    // His pictures of 2027-01-01: "The title twice on the About sheet. The main page's description cut off with dots."
    for (const file of ["BookFront", "AboutBook", "ChapterRows", "PartEnd"]) expect(code(`components/reading/${file}.tsx`), file).not.toMatch(/\btruncate\b|line-clamp/);
    expect(words(out)).toContain(words(attr(book.blurb!)));
  });

  it("opens on the picture the Library's shelf wears, found by the title its tile wears", () => {
    // What a travelling picture looks for (lib/ui/routeMotion.ts, takerOf).
    expect(out).toContain('data-carry-into="cover:On the Incarnation"');
    expect(read("components/covers/BookPicture.tsx")).toContain("const name = `cover:${title}`;");
    expect(out).toContain("/covers/authors/athanasius-the-great");
    // Hidden from assistive technology, as every cover is.
    expect(out).toMatch(/<span aria-hidden="true" data-cover=""/);
    const source = code(FRONT);
    expect(source).toContain("const book = packedCard(built, useCoversVersion());");
    // Never held back unseen: it has to be standing when the page changes.
    expect(source).toMatch(/<BookPicture [^>]*\bpriority\b/);
    expect(source).not.toMatch(/\bhold\b/);
  });

  it("has one way in, at the book's first words, and it is an address as well as a tap", () => {
    expect(out.match(/data-start-reading=""/g)).toHaveLength(1);
    expect(out).toMatch(/<a href="#s1" data-start-reading=""/);
    expect(words(out)).toContain("Start reading");
  });

  it("names its first chapters, each at its own address, and counts all of them", () => {
    // The book most readers begin with is one part of two and a half hours, and its 57 chapters were in no contents.
    expect(book.total).toBe(57);
    expect(firstLines(lines)).toHaveLength(5);
    expect(out.match(/<li\b/g)).toHaveLength(5);
    expect(out).toContain('href="#p-1-0"');
    expect(out).toContain('href="#p-1-3"');
    expect(words(out)).toContain("The true doctrine. Creation out of nothing");
    expect(words(out)).toContain("All 57 chapters");
    // The Abgar Documents, his photo: twenty bare numbers.
    const abgar = front("thaddeus-of-edessa", "the-abgar-documents");
    expect(abgar.book.total).toBe(20);
    expect(words(abgar.out)).toContain("All 20 chapters");
    for (const line of firstLines(abgar.lines)) expect("part" in line ? "" : line.name).toMatch(/\p{L}{2}.*\s\S/u);
  });

  it("a book of one short part has no contents, and no count", () => {
    const homily = front("john-chrysostom", "paschal-homily");
    expect(homily.out).not.toContain("book-contents");
    expect(words(homily.out)).not.toMatch(/\bchapters?\b/i);
  });

  it("says who wrote it, or whom it is about, and that no one signed it", () => {
    expect(words(front("athanasius-the-great", "on-the-incarnation").out)).toContain("By St. Athanasius the Great");
    expect(words(front("polycarp-of-smyrna", "the-martyrdom-of-polycarp").out)).toContain("About St. Polycarp of Smyrna");
    expect(words(front("the-twelve-apostles", "the-didache").out)).toContain(getMessages("en")["reading.work.anonymous"] as string);
  });
});

describe("a tap on the picture", () => {
  it("opens About this book: the picture is a button, and says so to a screen reader", () => {
    const { out } = front("athanasius-the-great", "on-the-incarnation");
    const button = out.slice(out.indexOf("<button"), out.indexOf("</button>"));
    expect(button).toMatch(/^<button type="button" aria-haspopup="dialog" aria-label="About this book" data-about-book=""/);
    // The picture is inside it, all of it, still hidden itself, and still what a travelling picture looks for.
    expect(button).toContain('<span aria-hidden="true" data-cover=""');
    expect(button).toContain('data-carry-into="cover:On the Incarnation"');
    // The house's press for a cover, as every cover in the Library has it.
    expect(button).toContain("press-card");
  });

  it("is named in the reader's language, in the words the three dots and the contents use", () => {
    const code21 = LOCALES.map((l) => l.code);
    expect(code21.length).toBe(21);
    for (const lang of code21) {
      const said = getMessages(lang)["bible.aboutThisBook"] as string;
      expect(said, lang).toBeTruthy();
      expect(front("john-chrysostom", "paschal-homily", lang).out, lang).toContain(`aria-label="${attr(said)}"`);
    }
    // Its own words in each: a catalog that only fell back to English would say so here.
    const own = code21.filter((lang) => JSON.parse(read(`lib/i18n/messages/${lang}.json`))["bible.aboutThisBook"]);
    expect(own).toEqual(code21);
    for (const door of ["components/saints/MobileWorkActions.tsx", "components/saints/WorkContents.tsx"]) {
      expect(code(door), door).toContain('t("bible.aboutThisBook")');
    }
  });

  it("uses the door the three dots use, which both readers answer; All chapters uses the contents'", () => {
    const source = code(FRONT);
    expect(source).toContain("onClick: openWorkAbout");
    expect(source).toContain("onClick={openWorkContents}");
    // The doors: one event each on the window (lib/saints/workNow.ts).
    const heard: string[] = [];
    const stub = { dispatchEvent: (e: Event) => (heard.push(e.type), true) };
    (globalThis as { window?: unknown }).window = stub;
    try {
      openWorkAbout();
      openWorkContents();
    } finally {
      delete (globalThis as { window?: unknown }).window;
      forgetWorkAsk();
    }
    expect(heard).toEqual([WORK_ABOUT_EVENT, WORK_CONTENTS_EVENT]);
    // A Father's work and a council's document both open their sheets on them.
    for (const reader of ["components/saints/WritingReader.tsx", "components/councils/CouncilReader.tsx"]) {
      const text = code(reader);
      for (const [event, name] of [["WORK_ABOUT_EVENT", "about"], ["WORK_CONTENTS_EVENT", "contents"]]) {
        expect(text, reader).toContain(`window.addEventListener(${event}, ${name}Open);`);
        expect(text, reader).toMatch(new RegExp(`const ${name}Open = \\(\\) => \\{\\s+answerWorkAsk\\(\\);[\\s\\S]{0,60}?setSheet\\("${name}"\\);\\s+\\};`));
      }
    }
    // And About this book stays under the three dots and in the contents.
    expect(code("components/saints/MobileWorkActions.tsx")).toContain("openWorkAbout();");
    expect(code("components/saints/WorkContents.tsx")).toMatch(/onAbout\(\);/);
  });

  // P9 (1.9). In the apps a work's text is read a moment after its page opens, and the sheets are the reader's: a tap on the
  // picture in that moment opened nothing, and a second tap did.
  it("keeps a tap no reader was there to answer, and the reader that arrives hears it", async () => {
    type Heard = (e: Event) => void;
    const listeners = new Set<Heard>();
    const win = {
      dispatchEvent: (e: Event) => (listeners.forEach((l) => l(e)), true),
      addEventListener: (_: string, l: Heard) => void listeners.add(l),
      removeEventListener: (_: string, l: Heard) => void listeners.delete(l),
    };
    (globalThis as { window?: unknown }).window = win;
    try {
      for (const [ask, event] of [[openWorkAbout, WORK_ABOUT_EVENT], [openWorkContents, WORK_CONTENTS_EVENT]] as const) {
        // No reader yet: the tap is kept.
        ask();
        expect(workAskWaiting()).toBe(true);
        // The reader arrives: it listens, then asks for what was waiting, and hears it once.
        const opened: string[] = [];
        const answer = (e: Event) => {
          answerWorkAsk();
          opened.push(e.type);
        };
        win.addEventListener(event, answer);
        hearWaitingWorkAsk();
        expect(opened).toEqual([]);
        await Promise.resolve();
        expect(opened).toEqual([event]);
        expect(workAskWaiting()).toBe(false);
        // Nothing waits now, so a second reader's arrival opens nothing.
        hearWaitingWorkAsk();
        await Promise.resolve();
        expect(opened).toHaveLength(1);
        // With a reader there, a tap is answered inside the tap and nothing is kept.
        ask();
        expect(opened).toHaveLength(2);
        expect(workAskWaiting()).toBe(false);
        // A tap no reader answers goes with the book's page: it never opens over another book.
        win.removeEventListener(event, answer);
        ask();
        expect(workAskWaiting()).toBe(true);
        forgetWorkAsk();
        win.addEventListener(event, answer);
        hearWaitingWorkAsk();
        await Promise.resolve();
        expect(opened).toHaveLength(2);
        win.removeEventListener(event, answer);
      }
    } finally {
      delete (globalThis as { window?: unknown }).window;
      forgetWorkAsk();
    }
    // Both readers ask as they begin to listen, and the book's page forgets as it goes.
    for (const reader of ["components/saints/WritingReader.tsx", "components/councils/CouncilReader.tsx"]) {
      const text = code(reader);
      expect(text.indexOf("hearWaitingWorkAsk();"), reader).toBeGreaterThan(text.indexOf("window.addEventListener(WORK_ABOUT_EVENT, aboutOpen);"));
    }
    expect(code(FRONT)).toContain("useEffect(() => forgetWorkAsk, []);");
  });
});

describe("where the book's page is written", () => {
  it("is with the page, above the reader and outside it, in the apps and on the website", () => {
    const page = code(WORK);
    const at = page.indexOf("<BookFront");
    expect(at).toBeGreaterThan(0);
    // Above both readers: the one whose text is in the page, and the one whose text comes after it.
    expect(at).toBeLessThan(page.indexOf("<LazyWritingReader"));
    expect(at).toBeLessThan(page.indexOf("<WritingReader"));
    // First on the page, in the same place in every language: over the line that says a work is not yet translated.
    expect(at).toBeLessThan(page.indexOf("<StillInEnglish"));
    // Not inside the choice between them: one element, the same when the text lands.
    expect(page.slice(at, page.indexOf("{IS_STATIC_EXPORT ? ("))).toContain(" : null}");
    expect(page).toContain("<BookFront owner={found.saint.slug} slug={content.slug} book={about.book} lines={firstLines(chapters)} />");
    // The readers do not draw it themselves.
    for (const reader of ["components/saints/WritingReader.tsx", "components/saints/LazyWritingReader.tsx", "components/councils/CouncilReader.tsx"]) {
      expect(code(reader), reader).not.toContain("<BookFront");
    }
  });

  it("keys the book's place as the reader keys its chapters", () => {
    // The reader: useChapterTarget(saint.slug, content.slug), and a council's under "councils/<council>".
    expect(code("components/saints/WritingReader.tsx")).toContain("const target = useChapterTarget(saint.slug, content.slug);");
    expect(code("components/councils/CouncilReader.tsx")).toContain("const target = useChapterTarget(positionKey, docSlug);");
    expect(code(DOCUMENT)).toContain("const positionKey = `councils/${c.slug}`;");
    const here = code("components/councils/CouncilTextHere.tsx");
    expect(here).toContain("const front = { owner: reader.positionKey, slug: reader.docSlug };");
    // Over the line that says the text is English, in both of its languages.
    expect(here.match(/<BookFront \{\.\.\.front\}[^>]*\/>\s*\{note\}\s*<CouncilReader/g)).toHaveLength(2);
  });

  it("a council's document wears the card its shelf's cover wears", () => {
    const page = code(DOCUMENT);
    expect(page).toContain("key: `councils/${c.slug}/${docRef.slug}`,");
    expect(page).toContain("title: content.title,");
    const books = code("lib/councils/books.ts");
    expect(books).toContain("key: `councils/${c.slug}/${doc.slug}`,");
    expect(books).toContain("title: doc.title,");
    expect(books).toContain("author: authorLine(c),");
    expect(books).toContain("cover: { src: picture.src, focusY: 30, crop: cropOf(c.slug, doc.slug) }");
    expect(page).toContain("author: authorLine(c),");
    expect(page).toContain("cover: picture ? { src: picture.src, focusY: 30, crop: cropOf(c.slug, docRef.slug) } : undefined,");
  });

  it("and every document's shelf title is the title its own page prints, so the head and About this book agree", () => {
    let seen = 0;
    for (const c of COUNCILS) {
      for (const d of c.documents) {
        if (d.href) continue;
        seen++;
        const file = JSON.parse(read(`data/councils/${c.slug}/${d.slug}.json`)) as { title: string };
        expect(file.title, `${c.slug}/${d.slug}`).toBe(d.title);
      }
    }
    expect(seen).toBeGreaterThan(30);
  });
});

describe("a book the reader left in the middle", () => {
  it("goes on to their paragraph once the page has arrived", () => {
    const place = code(PLACE);
    const landing = place.slice(place.indexOf("export function useLanding"), place.indexOf("export function useKeepPlace"));
    expect(landing).toContain("const settle = place.paragraph > 0 ? untilSettled() : 0;");
    expect(landing).toMatch(/if \(settle > 0\) wait = setTimeout\(land, settle\);\s*else land\(\);/);
    // And the wait is let go with the page.
    expect(landing).toContain("if (wait) clearTimeout(wait);");
    // A reader who has started on their own in the meantime is still left where they are.
    expect(landing.indexOf("if (!byAddress && inputSince(opened)) return;")).toBeGreaterThan(landing.indexOf("const land = () => {"));
  });

  it("cross-fades into a paragraph too far down to glide to (Morals on Job, Updates 38)", () => {
    // Opened at Book 5's paragraph 131, the page glided through some two hours
    // of text and the screen stood empty for 265 to 415ms of it. Past two
    // screens (lib/ui/readingPlace.ts, beyondGlide) the page moves as a
    // pager's Next does: pictured, put at the place at once, and cross-faded.
    const place = code(PLACE);
    const landing = place.slice(place.indexOf("export function useLanding"), place.indexOf("export function useKeepPlace"));
    const far = landing.indexOf("if (beyondGlide(el)) {");
    expect(far).toBeGreaterThan(landing.indexOf("const land = () => {"));
    const crossFade = landing.slice(far, landing.indexOf("return;", far));
    expect(crossFade).toContain("movePage(() => {");
    expect(crossFade).toContain("bringTo(el, { smooth: false });");
    expect(crossFade).toContain("focus();");
    // Nearer, it still glides.
    expect(landing.indexOf("bringTo(el, { smooth: true });")).toBeGreaterThan(far);
    // Both go to the reader's line, but for a chapter inside a part, which stands at the top as a chapter of its own does.
    expect(place).toMatch(/if \(!opens\) \{\s*goToReadingPlace\(el, \{ smooth \}\);\s*return;/);
    // The focus set by a landing that comes after the page has gone is not set at all.
    expect(landing).toMatch(/const focus = \(\) => \{\s*if \(gone \|\|/);
    expect(landing).toMatch(/return \(\) => \{\s*gone = true;/);
  });
});
