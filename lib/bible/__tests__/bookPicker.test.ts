// What the picker of a book and a chapter knows (note 4, components/bible/picker/): what its field finds, the reader's place in each
// book, and each book's small icon.

import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { PLACES_KEY, keepBookPlace, parsePlaces, placesBefore, readBookPlaces, withPlace } from "../bookPlaces";
import { SMALL_ICONS, bookIcon } from "../bookIcon";
import { booksAt } from "../booksAt";
import { BOOKS, getBook } from "../books";
import { KATHISMATA } from "../kathismata";
import { asReference, pickerHits } from "../pickerFind";

const root = join(__dirname, "..", "..", "..");
const catalog = (lang: string) => JSON.parse(readFileSync(join(root, `lib/i18n/messages/${lang}.json`), "utf8")) as Record<string, string>;

function speak(lang: string) {
  const messages = catalog(lang);
  const fill = (s: string, r: Record<string, string | number> = {}) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(r[k] ?? `{${k}}`));
  const t = (key: string, r?: Record<string, string | number>) => fill(messages[key] ?? key, r);
  const tn = (base: string, count: number, r?: Record<string, string | number>) => fill(messages[`${base}.${new Intl.PluralRules(lang).select(count)}`] ?? messages[`${base}.other`] ?? base, { ...r, count });
  return { t, tn };
}
const { t, tn } = speak("en");
const find = (typed: string, here = "romans") => pickerHits(typed, here, t, tn).map((h) => `${h.label} > ${h.href ?? `pick ${h.slug}`}`);

describe("what the field finds", () => {
  it("is a chapter and a verse, as a thumb writes them", () => {
    for (const typed of ["romans 8:28", "rom 8:28", "rom 8.28", "rom 8 28", "rom8:28", "Rom8 28", "rom. 8:28"]) expect(find(typed)[0], typed).toBe("Romans 8:28 > /bible/romans/8#v28");
    for (const typed of ["romans 8", "rom8", "ROM 8", "rom  8"]) expect(find(typed)[0], typed).toBe("Romans 8 > /bible/romans/8");
    expect(find("1cor13")[0]).toBe("1 Corinthians 13 > /bible/1-corinthians/13");
    expect(find("1 cor 13 4")[0]).toBe("1 Corinthians 13:4 > /bible/1-corinthians/13#v4");
    expect(find("james 2:14-26")[0]).toContain("James 2:14");
  });

  it("is a chapter of the open book for a number alone", () => {
    expect(find("8")).toEqual(["Romans 8 > /bible/romans/8"]);
    expect(find("8:28")).toEqual(["Romans 8:28 > /bible/romans/8#v28"]);
    expect(find("8 28")).toEqual(["Romans 8:28 > /bible/romans/8#v28"]);
    expect(find("3", "3-john")).toEqual([]);
    expect(find("99")).toEqual([]);
    expect(find("1", "jude")).toEqual(["Jude 1 > /bible/jude/1"]);
  });

  it("is a psalm by either number", () => {
    const hits = pickerHits("psalm 23", "romans", t, tn);
    expect(hits.map((h) => h.href)).toEqual(["/bible/psalms/23", "/bible/psalms/22"]);
    expect(hits[1].line).toBe("Psalm 23 in most Bibles");
  });

  it("is a book, which is picked and not gone to, and a passage by the name the Church calls it", () => {
    expect(find("gen")).toEqual(["Genesis > pick genesis"]);
    expect(find("john")).toEqual(expect.arrayContaining(["John > pick john", "1 John > pick 1-john"]));
    expect(find("susanna")).toEqual(["Susanna > /bible/daniel/13"]);
    expect(find("song of the three")[0]).toBe("The Song of the Three > /bible/daniel/3#v52");
  });

  it("is read in the reader's own language", () => {
    const ru = speak("ru");
    expect(pickerHits("Римлянам 8", "john", ru.t, ru.tn)[0]?.href).toBe("/bible/romans/8");
    expect(pickerHits("Бытие", "john", ru.t, ru.tn)[0]).toMatchObject({ slug: "genesis", href: null });
  });

  it("is nothing for words that name no place, and for none", () => {
    expect(find("")).toEqual([]);
    expect(find("   ")).toEqual([]);
    expect(find("love one another")).toEqual([]);
  });

  it("leaves the words alone where they are no reference", () => {
    expect(asReference("song of the three", "Romans")).toBe("song of the three");
    expect(asReference("2 tim 3 16", "Romans")).toBe("2 tim 3:16");
    expect(asReference("2tim3:16", "Romans")).toBe("2 tim 3:16");
  });
});

describe("the reader's place in each book", () => {
  const at = (book: string, chapter: number, verse: number, ts: number) => ({ book, bookName: book, chapter, verse, totalVerses: 40, ts });

  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it("is one for each book, the newest", () => {
    let places = withPlace({}, at("romans", 8, 28, 10));
    places = withPlace(places, at("john", 3, 16, 20));
    places = withPlace(places, at("romans", 9, 1, 30));
    expect(places).toEqual({ romans: { chapter: 9, verse: 1, totalVerses: 40, ts: 30 }, john: { chapter: 3, verse: 16, totalVerses: 40, ts: 20 } });
    // Another device's older place does not take the newer one's.
    expect(withPlace(places, at("romans", 1, 1, 5))).toBe(places);
  });

  it("lists where the reader was before, newest first, without the chapter they are in", () => {
    let places = {};
    for (const [i, b] of ["genesis", "exodus", "psalms", "isaiah", "john", "romans", "acts"].entries()) places = withPlace(places, at(b, 2, 3, i + 1));
    expect(placesBefore(places, { book: "acts", chapter: 2 }).map((p) => p.book)).toEqual(["romans", "john", "isaiah", "psalms", "exodus"]);
    // Another chapter of the same book is a place to go back to.
    expect(placesBefore(places, { book: "acts", chapter: 9 })[0]).toMatchObject({ book: "acts", place: { chapter: 2, verse: 3 } });
  });

  it("is read safely, whatever is in the store", () => {
    for (const raw of [null, "", "nonsense", "[]", "3", '{"romans":{"chapter":8}}', '{"romans":["8",1,2,3]}', '{"romans":[0,1,2,3]}']) expect(parsePlaces(raw), String(raw)).toEqual({});
    expect(parsePlaces('{"romans":[8,28,39,10],"john":[3]}')).toEqual({ romans: { chapter: 8, verse: 28, totalVerses: 39, ts: 10 } });
  });

  it("is written small, and holds the last place of a reader who has read before it was kept", () => {
    const store = new Map<string, string>([["purify:bible:last", JSON.stringify(at("luke", 10, 20, 5))]]);
    (globalThis as { window?: unknown }).window = { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) } };
    expect(readBookPlaces()).toEqual({ luke: { chapter: 10, verse: 20, totalVerses: 40, ts: 5 } });
    keepBookPlace(at("romans", 8, 28, 9));
    expect(store.get(PLACES_KEY)).toBe('{"romans":[8,28,40,9]}');
    // The same answer for the same store, which is what React asks of it.
    expect(readBookPlaces()).toBe(readBookPlaces());
  });

  it("is kept by the one writer of the last place, before it, so that whoever listens hears of both", () => {
    const bar = readFileSync(join(root, "components/bible/ReadingProgressBar.tsx"), "utf8");
    expect(bar).toMatch(/keepBookPlace\(place\);\s*writeLastRead\(place\);/);
  });
});

describe("where the list of books stands", () => {
  // Ten books of 44 px, each able to stand first under a group's name.
  const tops = Array.from({ length: 10 }, (_, i) => i * 44);

  it("is a whole book first, the picked one a third of the way down", () => {
    expect(booksAt({ tops, least: 100, most: 400 })).toBe(132);
    expect(booksAt({ tops, least: 132, most: 400 })).toBe(132);
    expect(booksAt({ tops, least: -20, most: 400 })).toBe(0);
  });

  it("is a whole book first at the list's foot too, where half a name stood under the group's (Hebrews)", () => {
    expect(booksAt({ tops, least: 300, most: 270 })).toBe(264);
    expect(booksAt({ tops, least: 300, most: 0 })).toBe(0);
    expect(booksAt({ tops: [], least: 300, most: 270 })).toBe(0);
  });

  it("brings a picked book out from under its group's name by that name's own height", () => {
    const list = readFileSync(join(root, "components/bible/picker/BookList.tsx"), "utf8");
    expect(list).toContain("tops: [...box.querySelectorAll<HTMLElement>(\"[data-book]\")].map((b) => b.offsetTop - over(b)),");
    expect(list).toMatch(/row\.style\.scrollMarginBlockStart = `\$\{over\(row\)\}px`;\s*row\.scrollIntoView\(/);
  });
});

describe("a book's small icon", () => {
  it("is in the bundle for every figure, and light", () => {
    let whole = 0;
    for (const file of SMALL_ICONS) {
      const at = join(root, "public", file);
      expect(existsSync(at), `${file}: node scripts/book-icons.mjs`).toBe(true);
      whole += statSync(at).size;
    }
    expect(SMALL_ICONS.length).toBeGreaterThan(25);
    expect(whole).toBeLessThan(300 * 1024);
  });

  it("is the one Listen shows, or none where our drawing stands", () => {
    expect(bookIcon("romans")).toMatchObject({ small: "/sections/books/paul.v1.avif" });
    expect(bookIcon("romans")?.full).toContain("/covers/paul.v1.jpg");
    for (const drawn of ["tobit", "jude", "sirach", "1-maccabees"]) expect(bookIcon(drawn), drawn).toBeNull();
    for (const b of BOOKS) {
      const icon = bookIcon(b.slug);
      if (icon) expect(icon.small, b.slug).not.toBeNull();
    }
  });
});

describe("the Psalms, as the Church prays them", () => {
  it("are parted by the twenty kathismata, every psalm once and in order, Psalm 151 apart", () => {
    expect(KATHISMATA).toHaveLength(20);
    expect(KATHISMATA.flatMap(([from, to]) => Array.from({ length: to - from + 1 }, (_, i) => from + i))).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));
    expect(getBook("psalms")?.chapters).toBe(151);
  });
});
