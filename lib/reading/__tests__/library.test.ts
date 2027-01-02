import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import en from "@/lib/i18n/messages/en.json";
import { buildRoom } from "../cards";
import { IN_HAND, ON_THE_TABLE, TIMES, forTime, onTheTable } from "../deck";
import { COLLECTION_SLUGS } from "../feelings";
import { withWords, wordsAt, type LastWords } from "../lastWords";
import { libraryFront } from "../library";
import { PAGE_WORDS, pageOf } from "../pageWords";
import { SEASON_PICTURES } from "../seasonPictures";
import { pictureOf } from "../select";

/**
 * The Library's front page (N24, N87): what lies on the table, what fills the time a reader has, the Father who answers
 * each feeling, and the words an open book shows.
 */

const root = join(__dirname, "..", "..", "..");
const room = buildRoom(true);
const byKey = new Map(room.cards.map((c) => [c.key, c]));
const TODAY = new Date(2026, 11, 30);
const nothing = () => false;
const own = ["athanasius-the-great/on-the-incarnation", "athanasius-the-great/life-of-antony"].map((k) => byKey.get(k)!);

describe("the books on the table", () => {
  const day = byKey.get("gregory-the-theologian/on-the-theophany") ?? null;

  it("begins with what the reader is in, then the day's, then more to open, six in all", () => {
    const lying = onTheTable(room, { inHand: own, day, season: "nativity", finished: nothing, today: TODAY });
    expect(lying).toHaveLength(ON_THE_TABLE);
    expect(lying.slice(0, 2).map((l) => l.card.key)).toEqual(own.map((c) => c.key));
    expect(lying.map((l) => l.why)).toEqual(["hand", "hand", ...(day ? ["day"] : []), ...Array(ON_THE_TABLE - (day ? 3 : 2)).fill("more")]);
    expect(new Set(lying.map((l) => l.card.key)).size).toBe(ON_THE_TABLE);
  });

  it("always leaves a page to turn, whoever has many books in hand", () => {
    const lying = onTheTable(room, { inHand: room.cards.slice(0, 9), day: null, season: null, finished: nothing, today: TODAY });
    expect(lying.filter((l) => l.why === "hand")).toHaveLength(IN_HAND);
    expect(lying.at(-1)?.why).toBe("more");
  });

  it("offers nothing read to its end, and no picture twice while there is another", () => {
    const read = new Set(onTheTable(room, { inHand: [], day, season: "nativity", finished: nothing, today: TODAY }).map((l) => l.card.key));
    const next = onTheTable(room, { inHand: [], day, season: "nativity", finished: (k) => read.has(k), today: TODAY });
    for (const l of next) expect(read.has(l.card.key), l.card.key).toBe(false);
    for (const season of [null, "nativity", "greatLent", "pascha"] as const) {
      const pictures = onTheTable(room, { inHand: [], day: null, season: season as never, finished: nothing, today: TODAY }).map((l) => pictureOf(l.card));
      expect(new Set(pictures).size, String(season)).toBe(pictures.length);
    }
  });

  it("has words of its own to show for every book it can offer", () => {
    const { openings } = libraryFront(true);
    for (const f of room.featured) expect(openings[f.key], f.key).toBeTruthy();
  });
});

describe("how long do you have", () => {
  it("fills the time and no more, with whole works in their writers' own words", () => {
    for (const time of TIMES) {
      const books = forTime(room, time);
      expect(books.length, `${time.minutes}`).toBeGreaterThanOrEqual(4);
      for (const c of books) {
        expect(c.minutes, c.key).toBeGreaterThan(time.from);
        expect(c.minutes, c.key).toBeLessThanOrEqual(time.minutes);
        expect(c.selections || c.retelling, c.key).toBeFalsy();
      }
    }
  });
});

describe("how you feel", () => {
  const { voices } = libraryFront(true);

  it("is answered for every feeling by a Father's own words, with the place they are from", () => {
    expect(voices.map((v) => v.slug)).toEqual([...COLLECTION_SLUGS]);
    for (const v of voices) {
      expect(v.passage.kind, v.slug).toBe("father");
      if (v.passage.kind !== "father") continue;
      expect(v.passage.text.length, v.slug).toBeLessThanOrEqual(300);
      expect(v.passage.text, v.slug).not.toMatch(/…|\.\.\./);
      expect(v.passage.author && v.passage.work && v.passage.href, v.slug).toBeTruthy();
      expect(v.count, v.slug).toBeGreaterThan(1);
    }
  });
});

describe("the words an open book shows", () => {
  const words = (n: number, at: number): LastWords => ({ n, p: 0, words: `words ${n}`, at });

  it("are kept for the books opened last, and shown only for the place they were kept at", () => {
    let store = {};
    for (let i = 1; i <= 20; i++) store = withWords(store, `a/${i}`, words(i, i));
    expect(Object.keys(store)).toHaveLength(12);
    expect(wordsAt(store, "a/20", { n: 20, p: 0 })).toBe("words 20");
    expect(wordsAt(store, "a/20", { n: 20, p: 3 })).toBeNull();
    expect(wordsAt(store, "a/1", { n: 1, p: 0 })).toBeNull();
  });

  it("read on into the next paragraph, as a page does, and end on a whole clause", () => {
    expect(pageOf(["One line.", "Another stands under it."])).toBe("One line.\nAnother stands under it.");
    expect(pageOf(["", "  ", "The first with words."])).toBe("The first with words.");
    const long = "He came down, because of our need, to be found among us, and to be seen by those who had forgotten him, that they might be brought back again to the Father. ".repeat(4);
    const page = pageOf([long, "Never this."]);
    expect(page.length).toBeLessThanOrEqual(PAGE_WORDS);
    expect(page).toMatch(/[.,;:]$/);
    expect(page).not.toContain("Never this");
  });
});

describe("the season's picture", () => {
  it("is one the apps carry, recorded where Today's are", () => {
    for (const [season, picture] of Object.entries(SEASON_PICTURES)) {
      expect(readFileSync(join(root, "public", picture!.src)).length, season).toBeGreaterThan(10_000);
    }
  });
});

describe("its words", () => {
  it("are in the catalog, and say the Library's name in no other way", () => {
    const all = en as Record<string, string>;
    for (const key of ["libraryNew.stopped", "libraryNew.today", "libraryNew.from", "libraryNew.left", "libraryNew.time", "libraryNew.traditions"]) expect(all[key], key).toBeTruthy();
    expect(all["nav.reading"]).toBe("Library");
  });
});
