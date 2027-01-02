// A Father's book is read to its end only when it is (a reader's review, relayed by the owner on
// 2026-12-03: "The app was great, but whenever I click on a Church Father's book, the app assumes
// that I completed it fully. There must be a 'library' section where I can read from where I left
// off.").
//
// What a reader would notice if this broke: they open On the Incarnation, read a page, and its foot
// already says "You have read this to the end"; the book leaves Reading's Continue row and the You
// tab's Pick up, so there is nowhere to go back to it from where they stopped. 51 of the 251 works
// have one section, and a one-section work was "finished" at its first scroll.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { readToItsEnd, withProgress } from "@/lib/reading/progress";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\s+/g, " ");
const KEY = "athanasius-the-great/on-the-incarnation";
const NONE = { works: [] as string[] };

describe("a one-section work, opened and scrolled", () => {
  it("is being read, not finished", () => {
    const store = withProgress({}, KEY, { n: 1, i: 0, of: 1 }, 1);
    expect(store[KEY]).toEqual({ n: 1, i: 0, of: 1, at: 1 });
    expect(readToItsEnd(KEY, store[KEY], NONE, true)).toBe(false);
  });

  it("is finished once its last words are read past, or its foot came into view", () => {
    const store = withProgress({}, KEY, { n: 1, i: 0, of: 1 }, 1, true);
    // Reading past the last words lets the place go (components/saints/useWorkPlace.ts).
    expect(readToItsEnd(KEY, store[KEY], NONE, false)).toBe(true);
    expect(readToItsEnd(KEY, undefined, { works: [KEY] }, true)).toBe(true);
  });
});

describe("a reading kept before 2.0", () => {
  it("whose `done` came of the last section merely reached, with the place still kept, is being read", () => {
    expect(readToItsEnd(KEY, { n: 1, i: 0, of: 1, at: 1, done: true }, NONE, true)).toBe(false);
    expect(readToItsEnd("a/b", { n: 2, i: 1, of: 2, at: 1, done: true }, NONE, true)).toBe(false);
  });

  it("whose place was let go at the end stays finished", () => {
    expect(readToItsEnd("a/b", { n: 2, i: 1, of: 2, at: 1, done: true }, NONE, false)).toBe(true);
  });
});

describe("the screens", () => {
  it("ask whether a book was read to its end, never the old `done` alone", () => {
    const room = read("components/reading/ReadingRoom.tsx");
    const pickUp = read("components/you/PickUpCard.tsx");
    const foot = read("components/reading/MoreLikeThis.tsx");
    expect(room).toContain("if (!card || finished(key) || out.some((o) => o.key === card.key)) continue;");
    expect(pickUp).toContain("if (finished(key)) continue;");
    // More like this stands at a book's own end now (N24), which says the book was read itself: the shelf asks nothing.
    expect(foot).not.toContain("finished(");
    for (const screen of [room, pickUp, foot]) expect(screen).not.toMatch(/p\?\.done|\]\?\.done/);
  });

  it("count a work finished only when its reader reads past its last words", () => {
    const keeper = read("components/saints/useWorkPlace.ts");
    expect(keeper).toContain("recordProgress(progressKey, { n: last.n, i: of - 1, of, pill: pillOf?.(last.n) }, true);");
    expect(keeper).toContain("recordProgress(progressKey, { n: p.sectionN, i, of, pill: pillOf?.(p.sectionN), f: within === null ? undefined : (i + within) / of });");
  });

  it("draw a book's bar by how far its reader is, never by its one section reached", () => {
    // The open book at the head of the Library (N24), where Continue reading's row of covers stood.
    const desk = read("components/reading/useDesk.ts");
    const book = read("components/reading/OpenBook.tsx");
    const pickUp = read("components/you/PickUpCard.tsx");
    expect(desk).toContain("const share = shareRead(p);");
    expect(book).toContain("scaleX(${Math.max(0.02, leaf.share)})");
    expect(desk).not.toContain("(p.i + 1) / p.of");
    expect(pickUp).toContain("far: shareRead(p) ?? null,");
    expect(pickUp).not.toContain("howFar(p.i + 1, p.of)");
  });

  it("say how much is left of the book in hand, and where in it the reader stopped, never its title again", () => {
    // The open book (N24) says the time left under its name, and its chapter at the foot of its words, a work of one
    // section none. Your books' rows keep their one line (2.0): continueLine.
    const desk = read("components/reading/useDesk.ts");
    expect(desk).toContain('facts: left === null ? cardMeta(card, t) : t("libraryNew.left", { time: readingTime(left, t) }),');
    expect(desk).toContain('place: p?.pill ? sayPill(p.pill) : p?.of && p.of > 1 ? t("saints.sectionOf", { n: p.i + 1, total: p.of }) : undefined,');
    expect(read("components/reading/CoverRow.tsx")).toContain('t("bible.minLeft", { min: Math.max(1, Math.round(card.minutes * (1 - share))) })');
    expect(read("components/you/PickUpCard.tsx")).toContain('note: p && p.of > 1 ? (p.pill ? sayPill(p.pill) : t("saints.sectionOf", { n: p.i + 1, total: p.of })) : t("reading.continue"),');
  });
});
