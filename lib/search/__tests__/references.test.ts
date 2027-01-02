import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import elMessages from "@/lib/i18n/messages/el.json";
import en from "@/lib/i18n/messages/en.json";
import roMessages from "@/lib/i18n/messages/ro.json";
import { BOOKS, asPrinted, searchBible } from "@/lib/bible/books";
import { parseReferences, referenceHref } from "@/lib/bible/parseReferences";
import { pickerHits } from "@/lib/bible/pickerFind";
import { bookSlugsIn, referenceItems, referencesIn } from "@/lib/search/references";

const MESSAGES = en as Record<string, string>;

function fill(line: string, with_: Record<string, string | number> = {}): string {
  return line.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in with_ ? String(with_[name]) : whole,
  );
}
const t = (key: string, r?: Record<string, string | number>) => fill(MESSAGES[key] ?? key, r);
const tn = (base: string, count: number, r?: Record<string, string | number>) =>
  fill(MESSAGES[`${base}.${count === 1 ? "one" : "other"}`] ?? base, { ...r, count });

const rows = (query: string) => referenceItems(query, t, tn);
const opens = (query: string) => rows(query).map((r) => r.href);

describe("a typed Bible reference in the one search", () => {
  it("opens a verse where the reader will see it lit", () => {
    const [first, second] = rows("john 3:16");
    expect(first).toMatchObject({
      label: "John 3:16",
      sublabel: "Verse 16 of chapter 3",
      href: "/bible/john/3#v16",
      group: "Bible",
    });
    // The letter is offered too, after the Gospel.
    expect(second).toMatchObject({ label: "1 John 3:16", href: "/bible/1-john/3#v16" });
  });

  it("opens a chapter, and a range as a range", () => {
    // Our 23 first, as always, then the psalm most Bibles call 23 (1.7).
    expect(opens("ps 23")).toEqual(["/bible/psalms/23", "/bible/psalms/22"]);
    expect(rows("ps 23")[1]).toMatchObject({ label: "Psalm 22", sublabel: "Psalm 23 in most Bibles" });
    // Where both numberings agree there is nothing to offer twice.
    expect(opens("ps 1")).toEqual(["/bible/psalms/1"]);
    // Most Bibles' 116 is two of ours.
    expect(opens("psalm 116")).toEqual(["/bible/psalms/116", "/bible/psalms/114", "/bible/psalms/115"]);
    expect(rows("Psalm 50")[0]).toMatchObject({ label: "Psalm 50", sublabel: "Chapter 50 of 151" });
    expect(rows("1 cor 13:4-8")).toEqual([
      {
        id: "ref-1-corinthians-13-4-8",
        label: "1 Corinthians 13:4–8",
        sublabel: "Verses 4–8 of chapter 13 · 5 verses",
        href: "/bible/1-corinthians/13#v4-8",
        group: "Bible",
      },
    ]);
  });

  it("reads the usual short forms", () => {
    expect(opens("mt 5")).toEqual(["/bible/matthew/5"]);
    expect(opens("jn 1:1")[0]).toBe("/bible/john/1#v1");
    expect(opens("gen 1:1")).toEqual(["/bible/genesis/1#v1"]);
    expect(opens("rev 21")).toEqual(["/bible/revelation/21"]);
    expect(opens("cor 13")).toEqual(["/bible/1-corinthians/13", "/bible/2-corinthians/13"]);
  });

  it("offers the books a word of whose name begins as typed, not every book that contains it", () => {
    // The Bible's own search takes a book whose name merely contains the
    // letters, so this query also names Esther and Matthew there.
    const loose = searchBible("the 2", 8).map((h) => h.book.slug);
    expect(loose).toContain("esther");
    expect(referencesIn("the 2").map((r) => r.book.slug)).toEqual([
      "1-thessalonians",
      "2-thessalonians",
    ]);
  });

  it("adds at most three rows", () => {
    expect(rows("john 1")).toHaveLength(3);
  });

  it("leaves a bare book and a passage known by name to the list, which has them", () => {
    expect(rows("john")).toEqual([]);
    expect(rows("psalms")).toEqual([]);
    expect(rows("susanna")).toEqual([]);
    expect(rows("bel and the dragon")).toEqual([]);
  });

  it("adds nothing for a chapter the book does not have, or for words that name no book", () => {
    expect(rows("john 99")).toEqual([]);
    expect(rows("jude 2")).toEqual([]);
    expect(rows("morning prayers 3")).toEqual([]);
    expect(rows("dark mode")).toEqual([]);
    expect(rows("")).toEqual([]);
    expect(rows("   ")).toEqual([]);
  });

  it("stacks several references on one page, as the Bible's search bar does", () => {
    expect(rows("John 3:16, Ps 23; 1 Tim 2:5")).toEqual([
      {
        id: "ref-multi",
        label: "Open 3 references",
        sublabel: "John 3:16 · Psalm 23 · 1 Timothy 2:5",
        href: "/bible/multi?q=John%203%3A16%2C%20Ps%2023%3B%201%20Tim%202%3A5",
        group: "Bible",
      },
    ]);
    expect(rows("john 3:16,")[0]).toMatchObject({ label: "Open 1 reference" });
    // A comma with no reference either side of it is just a comma.
    expect(rows("peter, paul")).toEqual([]);
  });

  it("builds the same address the Bible's search bar builds", () => {
    const [verse] = searchBible("james 2:14", 1);
    const [range] = searchBible("james 2:14-26", 1);
    const [chapter] = searchBible("james 2", 1);
    if (verse.kind === "book" || range.kind === "book" || chapter.kind === "book") {
      throw new Error("james 2 did not resolve past the book");
    }
    expect(referenceHref(verse)).toBe("/bible/james/2#v14");
    expect(referenceHref(range)).toBe("/bible/james/2#v14-26");
    expect(referenceHref(chapter)).toBe("/bible/james/2");
  });
});

describe("a reference typed in the reader's own language", () => {
  const catalog = (messages: Record<string, string>) => {
    const merged = { ...MESSAGES, ...messages };
    const say = (key: string, r?: Record<string, string | number>) => fill(merged[key] ?? key, r);
    const sayMany = (base: string, count: number, r?: Record<string, string | number>) =>
      fill(merged[`${base}.${count === 1 ? "one" : "other"}`] ?? base, { ...r, count });
    return (query: string) => referenceItems(query, say, sayMany);
  };

  it("opens the same verse, named as the reader's Bible names the book", () => {
    const greek = catalog(elMessages as Record<string, string>);
    expect(greek("Ιωάννην 3:16")[0]).toMatchObject({
      id: "ref-john-3-16",
      label: "Κατά Ιωάννην 3:16",
      href: "/bible/john/3#v16",
    });
    const romanian = catalog(roMessages as Record<string, string>);
    expect(romanian("Ioan 3:16")[0]).toMatchObject({ label: "Ioan 3:16", href: "/bible/john/3#v16" });
    // The English name works there too, and is shown in the reader's language.
    expect(romanian("john 3:16")[0]).toMatchObject({ label: "Ioan 3:16", href: "/bible/john/3#v16" });
  });

  it("stacks several, and hands the page what was typed", () => {
    const romanian = catalog(roMessages as Record<string, string>);
    const [row] = romanian("Ioan 3:16, Psalmii 23");
    expect(row.sublabel).toBe("Ioan 3:16 · Psalmul 23");
    expect(row.href).toBe(`/bible/multi?q=${encodeURIComponent("Ioan 3:16, Psalmii 23")}`);
  });

  it("offers nothing for words in another script that name no book", () => {
    const greek = catalog(elMessages as Record<string, string>);
    expect(greek("κάτι άλλο 4")).toEqual([]);
    // In English too: before 1.6 this was read as all 78 books.
    expect(rows("Иоанн 3")).toEqual([]);
  });
});

// The Overseer's look at the built app (January 2, 2027): "rom 8 28", "john 3 16" and "matt 5 3" answered "Nothing found" in
// the one search, and the picker of the books took them. A thumb types no colon.
describe("a verse as a thumb types it", () => {
  const root = join(__dirname, "..", "..", "i18n", "messages");
  const languages = readdirSync(root).filter((f) => f.endsWith(".json"));
  const speak = (file: string) => {
    const said = JSON.parse(readFileSync(join(root, file), "utf8")) as Record<string, string>;
    const say = (key: string, r?: Record<string, string | number>) => fill(said[key] ?? key, r);
    const sayMany = (base: string, count: number, r?: Record<string, string | number>) => fill(said[`${base}.other`] ?? base, { ...r, count });
    return { say, sayMany };
  };

  it("is the verse with its colon, by a space, a point or nothing between", () => {
    for (const typed of ["rom 8 28", "rom 8.28", "rom8 28", "rom8:28", "Rom. 8 28", "romans  8  28", " rom 8 : 28 "]) expect(opens(typed), typed).toEqual(["/bible/romans/8#v28"]);
    expect(opens("john 3 16")).toEqual(opens("john 3:16"));
    expect(opens("matt 5 3")).toEqual(["/bible/matthew/5#v3"]);
    expect(opens("1cor13 4-8")).toEqual(["/bible/1-corinthians/13#v4-8"]);
    expect(rows("psalm 50 3")[0]).toMatchObject({ label: "Psalm 50:3", href: "/bible/psalms/50#v3" });
    expect(bookSlugsIn("rom 8 28", t)).toEqual([]);
  });

  it("leaves a chapter, a numbered book and plain words as they were", () => {
    for (const typed of ["rom 8", "1 cor 13", "2 tim 3", "song of the three", "st. nicholas", "the 2", "psalm 150"]) expect(asPrinted(typed)).toBe(typed);
    expect(rows("morning prayers 3 5")).toEqual([]);
  });

  it("is read among several, and on the page that shows them", () => {
    expect(rows("john 3 16, ps 50 3; 1 tim 2 5")[0]).toMatchObject({ id: "ref-multi", sublabel: "John 3:16 · Psalm 50:3 · 1 Timothy 2:5" });
    expect(parseReferences("john 3 16, rom 8 28-30").map(referenceHref)).toEqual(["/bible/john/3#v16", "/bible/romans/8#v28-30"]);
  });

  it("is read in the digits of an Arabic, an Urdu and a Nepali keyboard", () => {
    expect(asPrinted("رومية ٨ ٢٨")).toBe("رومية 8:28");
    expect(asPrinted("رومیوں ۸:۲۸")).toBe("رومیوں 8:28");
    expect(asPrinted("रोमी ८ २८")).toBe("रोमी 8:28");
  });

  it.each(languages)("is one answer in the search and in the picker of the books, for every book: %s", (file) => {
    const { say, sayMany } = speak(file);
    for (const book of BOOKS) {
      // A comma parts two references, and a thumb leaves it out of a name too.
      const name = say(`bible.books.${book.slug}`).replace(/,/g, "");
      const chapter = book.chapters;
      for (const typed of [`${name} ${chapter} 2`, `${name} ${chapter}:2`, `${name} ${chapter}.2-3`, `${name} ${chapter}`, `${book.name.toLowerCase()} ${chapter} 2`]) {
        const searched = referenceItems(typed, say, sayMany).map((r) => `${r.label} > ${r.href}`);
        const picked = pickerHits(typed, "romans", say, sayMany)
          .filter((h) => h.id.startsWith("ref-"))
          .map((h) => `${h.label} > ${h.href}`);
        expect(picked, typed).toEqual(searched);
        expect(searched.join(" | "), typed).toContain(`/bible/${book.slug}/${chapter}`);
      }
      // By a space it is the same verse as by a colon.
      expect(referenceItems(`${name} ${chapter} 2`, say, sayMany), name).toEqual(referenceItems(`${name} ${chapter}:2`, say, sayMany));
    }
  });
});

describe("one psalm", () => {
  it("is a psalm and not the Psalms, in every language", () => {
    const root = join(__dirname, "..", "..", "i18n", "messages");
    for (const file of readdirSync(root)) {
      const said = JSON.parse(readFileSync(join(root, file), "utf8")) as Record<string, string>;
      const say = (key: string, r?: Record<string, string | number>) => fill(said[key] ?? key, r);
      const sayMany = (base: string, count: number, r?: Record<string, string | number>) => fill(said[`${base}.other`] ?? base, { ...r, count });
      const psalm = (n: number | string) => said["today.greet.psalm"].replace("{ref}", String(n));
      expect(psalm(23), file).toContain("23");
      expect(referenceItems("psalm 23", say, sayMany).map((r) => r.label), file).toEqual([psalm(23), psalm(22)]);
      // And by that word it is found: the book itself is the "Псалтирь" in Russian and the "Salmi" in Italian.
      for (const typed of [psalm("50 3"), psalm("50:3"), `${said["chants.kind.psalm"]} 50 3`]) expect(referenceItems(typed, say, sayMany)[0], `${file}: ${typed}`).toMatchObject({ label: psalm("50:3"), href: "/bible/psalms/50#v3" });
      expect(bookSlugsIn(said["chants.kind.psalm"], say), file).toContain("psalms");
    }
  });
});

describe("a book named the Bible's own way, for the one search (1.8)", () => {
  it("finds it by an abbreviation, as the Bible's own search bar did", () => {
    expect(bookSlugsIn("mt", t)).toEqual(["matthew"]);
    expect(bookSlugsIn("gen", t)).toContain("genesis");
  });

  it("leaves a chapter, a verse or several to the references", () => {
    expect(bookSlugsIn("john 3:16", t)).toEqual([]);
    expect(bookSlugsIn("1 Tim 2:5, Prov 8:7", t)).toEqual([]);
    expect(bookSlugsIn("   ", t)).toEqual([]);
  });
});
