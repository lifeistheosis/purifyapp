// The one search: what it finds, where it puts it, and the picture each
// answer wears, against the real lists the apps ship
// (app/search-corpus.json and app/theology-search.json). What the screen
// makes of it is in answer.test.ts.
//
// What a reader would notice if this broke: Theology's pill and the bar's
// magnifier answering one word two ways again; "chrystostom" finding nothing
// and offering nothing; a Greek name that cannot be lit; the Bible's "mt" no
// longer finding Matthew; an icon standing beside a heresy.

import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { buildSearchCorpus } from "@/lib/search/buildCorpus";
import {
  behind,
  hitParts,
  inDoor,
  kindIn,
  mergeIndex,
  nearSpelling,
  pictureOf,
  prepare,
  rank,
  results,
  slip,
  vocabulary,
  withDefinitions,
  type SearchRow,
  type TheologyEntry,
} from "@/lib/search/engine";
import { DOOR_KINDS, doorOf } from "@/lib/search/places";
import { buildTheologySearch } from "@/lib/theology/searchIndex";
import { DICTIONARY } from "@/lib/dictionary/terms";
import { subjectsFilled } from "@/lib/theology/subjectsFilled";

const before = process.env.NEXT_PUBLIC_SHOP_ENABLED;
afterEach(() => {
  if (before === undefined) delete process.env.NEXT_PUBLIC_SHOP_ENABLED;
  else process.env.NEXT_PUBLIC_SHOP_ENABLED = before;
});

let theology: TheologyEntry[] = [];
let rows: SearchRow[] = [];
const ids = (list: readonly SearchRow[]) => list.map((r) => r.id);
const find = (query: string) => results(prepare(rows), query);

beforeAll(async () => {
  process.env.NEXT_PUBLIC_SHOP_ENABLED = "1";
  const corpus = await buildSearchCorpus();
  theology = (await buildTheologySearch()) as TheologyEntry[];
  rows = mergeIndex(corpus, theology);
}, 60_000);

describe("one index, the theology library laid over the corpus by address", () => {
  it("keeps every theology entry, once, by its address", () => {
    expect(theology.length).toBeGreaterThan(40);
    for (const entry of theology) {
      const at = rows.filter((r) => r.href === entry.href);
      expect(at, entry.href).toHaveLength(1);
      expect(at[0].section, entry.href).toBe(entry.section);
    }
  });

  it("gives a study the corpus lists its line, and adds the ones it does not list", () => {
    const arianism = rows.find((r) => r.href === "/heresies/arianism");
    expect(arianism?.id).toBe("heresy-arianism");
    expect(arianism?.line).toBeTruthy();
    const apologetics = rows.filter((r) => r.section === "Apologetics");
    expect(apologetics.length).toBeGreaterThan(0);
    for (const row of apologetics) {
      expect(row.group).toBe("Topics");
      expect(row.href.startsWith("/apologetics/")).toBe(true);
    }
    expect(new Set(ids(rows)).size).toBe(rows.length);
  });

  it("finds a study by its line, as the theology library's own search did", () => {
    // Arianism's line names the council it called, not its own name.
    expect(ids(find("nicaea"))).toContain("heresy-arianism");
  });

  it("still finds the theology library's own name for a council", () => {
    const council = theology.find((e) => e.section === "Councils");
    expect(council).toBeDefined();
    expect(find(council!.title).map((r) => r.href)).toContain(council!.href);
  });
});

describe("doors and kinds", () => {
  it("make the same row a different kind behind different doors", () => {
    const athanasius = rows.find((r) => r.id === "saint-athanasius-the-great");
    expect(athanasius).toBeDefined();
    expect(kindIn(athanasius!, "saints")).toBe("saints");
    if (athanasius!.section === "Fathers") expect(kindIn(athanasius!, "theology")).toBe("fathers");
    const work = rows.find((r) => r.id.startsWith("work-"));
    expect(kindIn(work!, "saints")).toBe("writings");
    expect(kindIn(work!, "reading")).toBe("writings");
    const word = rows.find((r) => r.id.startsWith("dictionary-"));
    expect(inDoor(word!, "theology")).toBe(true);
    expect(kindIn(word!, "theology")).toBe("dictionary");
    // No strip, no kind.
    expect(kindIn(word!, "bible")).toBeNull();
  });

  it("hold every row of the theology library, each under its own kind, and every word of the dictionary", () => {
    for (const section of ["Doctrine", "Topics", "Heresies", "Apologetics", "Councils", "Fathers"] as const) {
      const kind = section.toLowerCase() as "doctrine";
      expect(behind(rows, "theology", kind).length, section).toBe(theology.filter((e) => e.section === section).length);
    }
    expect(behind(rows, "theology", "dictionary")).toHaveLength(DICTIONARY.length);
    // No chip of a door is ever empty.
    for (const [door, kinds] of Object.entries(DOOR_KINDS) as [keyof typeof DOOR_KINDS, (typeof DOOR_KINDS)["theology"]][]) {
      for (const kind of kinds ?? []) expect(behind(rows, door, kind).length, `${door} ${kind}`).toBeGreaterThan(0);
    }
  });
});

describe("what a query finds", () => {
  it("ranks what is called by the words, then a name that holds them, then the rest of the row, then letters inside a word", () => {
    const list: SearchRow[] = [
      { id: "e", label: "Something else", href: "/e", group: "Other", line: "the theosis of man" },
      { id: "f", label: "Pretheosis", href: "/f", group: "Other" },
      { id: "d", label: "The Theosises", href: "/d", group: "Other" },
      { id: "c", label: "On Theosis", href: "/c", group: "Other" },
      { id: "b", label: "The Theosis of man", href: "/b", group: "Other" },
      { id: "a", label: "Theosis", href: "/a", group: "Other", standing: 1 },
    ];
    expect(ids(rank(prepare(list), "theosis"))).toEqual(["a", "b", "c", "d", "e", "f"]);
    // A word's start in any script, not only in Latin letters.
    const greek: SearchRow[] = [{ id: "g", label: "Οἱ Ψαλμοί", href: "/g", group: "Bible" }];
    expect(ids(rank(prepare(greek), "ψαλμ"))).toEqual(["g"]);
  });

  it("opens on what a reader means by a word (N18: each of these was wrong until January 2027)", () => {
    const first: [string, string][] = [
      // The sixth, after every saint who has her name.
      ["mary", "saint-theotokos"],
      ["virgin", "saint-theotokos"],
      // After Psalms 50, 117 and 135.
      ["psalm", "book-psalms"],
      // After St. Juliana of Nicomedia.
      ["nic", "saint-nicholas-the-wonderworker"],
      ["ni", "saint-nicholas-the-wonderworker"],
      // Not in the list at all.
      ["pray", "page-prayers"],
      ["bible", "page-bible"],
      ["song of songs", "book-song-of-solomon"],
      ["apocalypse", "book-revelation"],
      // By an epithet: St. Sofian, "Iconographer", and St. Christopher.
      ["icon", "dictionary-icon"],
      ["christ", "topic-the-resurrection"],
      ["fast", "page-fasting"],
      ["john", "book-john"],
      ["peter", "saint-apostle-peter"],
      ["jesus prayer", "rule-jesus-prayer"],
    ];
    for (const [q, id] of first) expect(ids(find(q))[0], q).toBe(id);
    expect(ids(find("gospel")).slice(0, 4)).toEqual(["book-matthew", "book-mark", "book-luke", "book-john"]);
    expect(ids(find("peter")).slice(0, 3)).toEqual(["saint-apostle-peter", "book-1-peter", "book-2-peter"]);
  });

  it("leaves out the letters inside a word when they are few and something else answers", () => {
    // "lent" gave Valentinianism second; "shop" gave every Bishop.
    expect(ids(find("lent"))).not.toContain("heresy-valentinianism");
    expect(find("shop").filter((r) => /bishop/i.test(r.label))).toEqual([]);
    const german: SearchRow[] = [{ id: "a", label: "Abendgebete", href: "/a", group: "Prayers" }, { id: "b", label: "Gebete", href: "/b", group: "Prayers" }];
    expect(ids(rank(prepare(german), "gebet"))).toEqual(["b", "a"]);
    // Alone, they still answer.
    expect(ids(rank(prepare(german), "bend"))).toEqual(["a"]);
  });

  it("puts a typed reference first, and a book only an abbreviation names after it", () => {
    const prepared = prepare(rows);
    const lead: SearchRow[] = [{ id: "ref-matthew-5", label: "Matthew 5", href: "/bible/matthew/5", group: "Bible" }];
    const found = results(prepared, "mt 5", { lead, boost: ["book-matthew"] });
    expect(ids(found).slice(0, 2)).toEqual(["ref-matthew-5", "book-matthew"]);
    // A book the list already finds by its name keeps its own place.
    const named = results(prepared, "genesis", { boost: ["book-genesis"] });
    expect(ids(named)[0]).toBe("book-genesis");
    expect(ids(named).filter((id) => id === "book-genesis")).toHaveLength(1);
  });

  it("finds a dictionary word by its definition once the definitions are in", () => {
    const theosis = DICTIONARY.find((d) => d.id === "theosis");
    expect(theosis).toBeDefined();
    const withDefs = withDefinitions(rows, DICTIONARY);
    const row = withDefs.find((r) => r.href === "/dictionary#theosis");
    expect(row?.line).toBe(theosis!.definition);
    // A word from the middle of the definition, not in the name.
    const word = theosis!.definition.split(/\s+/).find((w) => w.length > 7 && !/theosis/i.test(w))!.replace(/[^\p{L}]/gu, "");
    expect(ids(results(prepare(withDefs), word)), word).toContain(row!.id);
  });
});

describe("a word a letter or two off", () => {
  it("offers the library's spelling a letter or two off, and nothing for a word it knows", () => {
    const vocab = vocabulary(rows);
    expect(nearSpelling(vocab, "chrystostom")).toBe("chrysostom");
    expect(nearSpelling(vocab, "chrysostom")).toBeNull();
    expect(results(prepare(rows), "chrysostom").length).toBeGreaterThan(0);
    expect(nearSpelling(vocab, "xqzv")).toBeNull();
    expect(nearSpelling(vocab, "   ")).toBeNull();
  });

  it("knows a slip of the hand from another word", () => {
    for (const [typed, word] of [
      ["niceaa", "nicaea"], ["jhon", "john"], ["mathew", "matthew"], ["prayr", "prayer"], ["preyer", "prayer"], ["akathis", "akathist"], ["calender", "calendar"],
      ["serafim", "seraphim"], ["katherine", "catherine"], ["bazil", "basil"], ["eucarist", "eucharist"], ["revalation", "revelation"], ["ressurection", "resurrection"],
    ]) expect(slip(typed, word), `${typed} ${word}`).toBeLessThan(Infinity);
    // Each was mended so until January 2027, and each is a true word of its own.
    for (const [typed, word] of [
      ["hell", "held"], ["wedding", "reading"], ["refund", "refused"], ["travel", "traced"], ["incense", "nicene"], ["advent", "assent"], ["rapture", "nature"],
      ["donate", "date"], ["gold", "god"], ["play", "pray"], ["week", "weak"], ["patient", "payment"],
    ]) expect(slip(typed, word), `${typed} ${word}`).toBe(Infinity);
    expect(slip("basil", "basil")).toBe(0);
  });

  it("leaves a true word the library does not hold as it is, and says that nothing was found", () => {
    const vocab = vocabulary(withDefinitions(rows, DICTIONARY));
    for (const word of ["divorce", "football", "weather", "what", "gold", "dinosaur"]) expect(nearSpelling(vocab, word), word).toBeNull();
    expect(nearSpelling(vocab, "what is purgatry")).toBe("what is purgatory");
  });
});

describe("lit words and pictures", () => {
  it("lights the words found whatever their case or accents, and the pieces make the name again", () => {
    const parts = hitParts("St. John Chrysóstomos of Constantinople", "chrysostomos");
    expect(parts.map((p) => p.text).join("")).toBe("St. John Chrysóstomos of Constantinople");
    expect(parts.filter((p) => p.hit).map((p) => p.text)).toEqual(["Chrysóstomos"]);
    const twice = hitParts("Nicaea and Nicaea", "NICAEA");
    expect(twice.filter((p) => p.hit)).toHaveLength(2);
    expect(hitParts("Arianism", "")).toEqual([{ text: "Arianism", hit: false }]);
  });

  it("gives each answer a picture: its own, or its part's, and a setting none", () => {
    const saint = rows.find((r) => r.group === "Saints" && r.picture);
    expect(saint).toBeDefined();
    expect(pictureOf(saint!)).toBe(saint!.picture);
    const event = rows.find((r) => r.group === "History" && !r.picture);
    expect(pictureOf(event!)).toBe(doorOf("history").picture);
    const setting = rows.find((r) => r.group === "Settings");
    expect(pictureOf(setting!)).toBeNull();
    const shop = rows.find((r) => r.href === "/shop");
    expect(shop).toBeDefined();
    expect(inDoor(shop!, "shop")).toBe(true);
    expect(pictureOf(shop!)).toBe(doorOf("shop").picture);
    expect(pictureOf(rows.find((r) => r.id.startsWith("chant-"))!)).toBe("/art/window/chants.v1.webp");
  });

  it("gives what a saint wrote his face, and a study the icon of the subject it belongs to", () => {
    const faces = new Map(rows.filter((r) => r.id.startsWith("saint-")).map((r) => [r.href, r.picture]));
    const works = rows.filter((r) => r.id.startsWith("work-"));
    expect(works.length).toBeGreaterThan(100);
    for (const work of works) expect(work.picture, work.href).toBe(faces.get(work.href.split("/").slice(0, 3).join("/")));
    for (const subject of subjectsFilled()) {
      for (const slug of subject.studies) expect(rows.find((r) => r.href === `/theology/${slug}`)?.picture, slug).toBeTruthy();
    }
  });

  it("never stands an icon beside a heresy", () => {
    const heresies = rows.filter((r) => r.id.startsWith("heresy-"));
    expect(heresies.length).toBeGreaterThan(10);
    for (const heresy of heresies) expect(pictureOf(heresy), heresy.id).toMatch(/^\/art\/window\//);
  });
});
