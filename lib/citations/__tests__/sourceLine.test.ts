// The line under a quotation, as the server writes it (1.8,
// components/citations/SourceLine.tsx): the same words a copy carries
// (lib/citations/cite.ts, citeWords), in the reader's language where the
// Bible's books and translations are named, and the place as the link.
//
// What a reader would notice if this broke: a line with a stray comma, a key
// where a word should be, a mark that links somewhere, or a line that opens
// nothing.

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SourceList, marked } from "@/components/citations/Marked";
import { SourceLine } from "@/components/citations/SourceLine";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { citeWords, markBeyond, wordsUnderLine, type ShownCite } from "@/lib/citations/cite";
import { shownCite, shownWork, workFile } from "@/lib/citations/shown";
import { getMessages } from "@/lib/i18n";
import { SAINTS } from "@/lib/saints/saints";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const render = (cite: ShownCite, code = "en") =>
  renderToString(createElement(MessagesProvider, { locale: code, messages: getMessages(code) } as ProviderProps, createElement(SourceLine, { cite })));
/** The text a reader sees, tags taken away and entities read. */
const seen = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/<!-- -->/g, "");

const father: ShownCite = {
  kind: "father",
  href: "/saints/augustine-of-hippo/confessions#p-1-0",
  author: "St. Augustine of Hippo",
  work: "Confessions",
  place: "Book I, Chapter 1",
  mark: "§1",
  edition: "tr. Pusey",
};
const scripture: ShownCite = { kind: "scripture", href: "/bible/john/3#v16", book: "john", reference: "3:16", translation: "kjv" };

describe("the line under a quotation", () => {
  it("says a Father's place as a copy does, and opens it", () => {
    const html = render(father);
    expect(seen(html)).toBe("St. Augustine of Hippo, Confessions, Book I, Chapter 1, §1, tr. Pusey");
    expect(seen(html)).toBe(citeWords(father, (k) => getMessages("en")[k] ?? k));
    expect(html).toContain('href="/saints/augustine-of-hippo/confessions#p-1-0"');
  });

  it("says a verse's book and translation in the reader's language", () => {
    expect(seen(render(scripture))).toBe("John 3:16, King James Version");
    const de = getMessages("de");
    expect(seen(render(scripture, "de"))).toBe(`${de["bible.books.john"]} 3:16, ${de["reading.collection.kjv"]}`);
  });

  it("keeps a range of pages or verses whole where the line wraps, and says the same letters", () => {
    // "pp. 144-" and under it "146", in the story of January 9 (the builds' checker on Android 130).
    const acts: ShownCite = { kind: "father", href: "/saints/polyeuctus-of-melitene/acts-of-polyeuctus#p-5-1", author: "", work: "The Acts of St. Polyeuctus", place: "pp. 144-146, tr. F. C. Conybeare (1896)" };
    expect(render(acts)).toContain('<span class="whitespace-nowrap">pp. 144-146,</span>');
    expect(seen(render(acts))).toBe("The Acts of St. Polyeuctus, pp. 144-146, tr. F. C. Conybeare (1896)");
    expect(render({ ...father, place: "Homily 32, Matthew 9:27-30" })).toContain('<span class="whitespace-nowrap">9:27-30,</span>');
    expect(render({ ...scripture, reference: "13:4-7" } as ShownCite)).toContain('<span class="whitespace-nowrap">13:4-7</span>');
    expect(render({ kind: "text", author: "A", work: "B", place: "pp. 5-6", edition: "C" })).toContain('<span class="whitespace-nowrap">pp. 5-6,</span>');
  });

  it("says a section's number once, and keeps it beside a chapter or a verse of the same number", () => {
    expect(markBeyond("10, tr. W. H. Fremantle (NPNF II 6, 1893)", "§10")).toBeUndefined();
    expect(markBeyond("Gregory, Oration VII (Panegyric on His Brother S. Cæsarius), 24", "§24")).toBeUndefined();
    expect(markBeyond("St. Irenaeus, Against Heresies III.3.3, tr. Alexander Roberts and W. H. Rambaut (ANF 1, 1885)", "§3")).toBeUndefined();
    for (const [place, mark] of [["Sermon 21", "§21"], ["Book I, Chapter 1", "§1"], ["Homily 15, Matthew 5:1, 2", "§2"], ["Eusebius, Church History II.1.2-4", "§2"], ["Eusebius, Church History II.23", "§23"], ["10, tr. A", "§1"]])
      expect(markBeyond(place, mark), place).toBe(mark);
    expect(shownWork({ saint: "gregory-theologian", work: "funeral-oration-on-basil", section: 20, paragraph: 0 })?.mark).toBeUndefined();
    const paulus = shownCite({ kind: "work", saint: "paul-of-thebes", work: "life-of-paulus-the-first-hermit", section: 10, paragraph: 0 });
    expect(citeWords(paulus!, (k) => k)).toBe("St. Jerome, The Life of Paulus the First Hermit, 10, tr. W. H. Fremantle (NPNF II 6, 1893)");
    // The words over the line still leave the number to it.
    expect(wordsUnderLine("10. At break of day", paulus)).toBe("At break of day");
  });

  it("names a work no one signed by its title alone, and a text the library lacks with no link", () => {
    expect(seen(render({ ...father, author: "" }))).toBe("Confessions, Book I, Chapter 1, §1, tr. Pusey");
    const text = render({ kind: "text", author: "Tertullian", work: "The Chaplet (De Corona)", place: "Chapter 3", edition: "tr. Thelwall, ANF 3" });
    expect(seen(text)).toBe("Tertullian, The Chaplet (De Corona), Chapter 3, tr. Thelwall, ANF 3");
    expect(text).not.toContain("href=");
    // A note's own heading with no place of its own, as the commentary rail gives one.
    expect(seen(render({ kind: "text", author: "St. Jerome", work: "Catena Aurea on Matthew", place: "", edition: "Catena Aurea (Oxford, Rivington, 1842)" }))).toBe(
      "St. Jerome, Catena Aurea on Matthew, Catena Aurea (Oxford, Rivington, 1842)",
    );
  });

  it("says plainly when the words are not word for word, with the passage, and when they are not traced", () => {
    const inexact = render({ kind: "inexact", of: father });
    expect(seen(inexact)).toBe(`Not word for word. Compare:${seen(render(father))}`);
    expect(inexact).toContain('href="/saints/augustine-of-hippo/confessions#p-1-0"');
    const untraced = render({ kind: "untraced" });
    expect(seen(untraced)).toBe("Not yet traced to its source");
    expect(untraced).not.toContain("href=");
    for (const code of ["ru", "ar", "ka"]) expect(seen(render({ kind: "untraced" }, code))).toBe(getMessages(code)["cite.untraced"]);
  });
});

describe("the place inside a book", () => {
  const line = (saint: string, work: string, section: number) => shownWork({ saint, work, section, paragraph: 0 });

  it("says the title of an oration once, and the number it is cited by", () => {
    expect(line("gregory-theologian", "funeral-oration-on-basil", 20)).toMatchObject({
      author: "St. Gregory the Theologian",
      work: "Funeral Oration on the Great S. Basil, Bishop of Cæsarea in Cappadocia",
      place: "Oration XLIII, 20",
    });
    // Its full title is longer than the one on its cover.
    expect(line("gregory-theologian", "in-defence-of-his-flight", 1)?.place).toBe("Oration II, 1");
  });

  it("says no book's title a second time", () => {
    const twice: string[] = [];
    for (const s of SAINTS) {
      for (const w of s.works) {
        const first = workFile(s.slug, w.slug)?.sections?.[0];
        const shown = first ? line(s.slug, w.slug, first.n) : null;
        if (shown && shown.place.includes(`(${shown.work}`)) twice.push(`${s.slug}/${w.slug}: ${shown.place}`);
      }
    }
    expect(twice).toEqual([]);
  });
});

describe("the marks in a longer text, and the list they lead to", () => {
  // Learn to pray's lessons and the Bible's "Before you read" (components/citations/Marked.tsx).
  it("number the words where they stand, after a closing quotation mark, and never change them", () => {
    const text = 'Paul writes "Christ our passover is sacrificed for us" (1 Corinthians 5:7), and the Fathers say so too.';
    const marks = [
      { words: "the Fathers say so too", n: 2 },
      { words: "Christ our passover is sacrificed for us", n: 1 },
      { words: "words the text does not have", n: 3 },
    ];
    const html = renderToString(createElement("p", null, marked(text, marks, "x-")));
    expect(seen(html)).toBe('Paul writes "Christ our passover is sacrificed for us"1 (1 Corinthians 5:7), and the Fathers say so too2.');
    expect(html).toContain('href="#x-1"');
    expect(html).toContain('href="#x-2"');
    expect(html).not.toContain("#x-3");
    expect(marked("No marks here.", [], "x-")).toBe("No marks here.");
  });

  it("list each one under its number, with its line, in the reader's language", () => {
    const sources = [
      { words: "For God so loved the world", n: 1, shown: scripture },
      { words: "the Fathers say", n: 2, shown: { kind: "untraced" } as const },
    ];
    const html = renderToString(
      createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as ProviderProps, createElement(SourceList, { id: "s", idPrefix: "x-", sources, lang: "en" })),
    );
    expect(html).toContain('id="x-1"');
    expect(html).toContain('id="x-2"');
    expect(html).toContain('aria-labelledby="s"');
    const text = seen(html);
    expect(text).toContain("Where these words come from");
    expect(text).toContain("1For God so loved the worldJohn 3:16, King James Version");
    expect(text).toContain("2the Fathers sayNot yet traced to its source");
    expect(renderToString(createElement(SourceList, { id: "s", idPrefix: "x-", sources: [], lang: "en" }))).toBe("");
  });
});

describe("the line under our own summary of a Father", () => {
  it("says it is not his words, names him and the work, and opens nothing", () => {
    const html = render({ kind: "summary", author: "St. Gregory of Nyssa", work: "On the Beatitudes, Homily 1" });
    expect(seen(html)).toBe("A quick summary of his wordsSt. Gregory of Nyssa, On the Beatitudes, Homily 1");
    expect(html).not.toContain("href=");
    expect(citeWords({ kind: "summary", author: "St. Gregory of Nyssa", work: "On the Beatitudes, Homily 1" }, (k) => getMessages("en")[k] ?? k)).toBe(
      "A quick summary of his words: St. Gregory of Nyssa, On the Beatitudes, Homily 1",
    );
    for (const code of ["de", "ru", "ar"]) expect(seen(render({ kind: "summary", author: "A", work: "B" }, code))).toContain(getMessages(code)["cite.summary"]);
  });
});

// 1.9, the arbiter's go of 2026-11-09: the link is a line or two of small
// type (19 to 57px tall), so its touchable area reaches 44px through hit-44,
// moving no ink. Checked in the export on twelve screens and two flows at 390
// and 360 wide: on none does it take a touch from another control.
describe("the line's link, to the touch", () => {
  it("reaches 44px, whichever kind of place it opens", () => {
    for (const cite of [
      { kind: "scripture", book: "john", reference: "3:16", translation: "kjv", href: "/bible/john/3#v16" },
      { kind: "inexact", of: { kind: "scripture", book: "john", reference: "3:16", translation: "kjv", href: "/bible/john/3#v16" } },
    ] as ShownCite[]) {
      const html = render(cite);
      expect(html).toMatch(/<a[^>]*class="[^"]*\bhit-44\b/);
    }
  });
});
