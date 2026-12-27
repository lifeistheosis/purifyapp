import { Children, type ReactElement } from "react";
import { describe, expect, it } from "vitest";

import WalkthroughsPage, { generateMetadata } from "@/app/(app)/walkthroughs/page";
import { BookWalkClient } from "@/components/walkthrough/BookWalkClient";
import { WALKTHROUGHS } from "@/lib/walkthroughs";

import { bookMeta, onlyWalk } from "../bookPage";
import { JOB } from "../job";
import { foldAt, standsAt, storyOf } from "../story";

// A walk one can see (note 74, 2026-12-26): the book in its parts, each with one line that says what happens in it, and the
// reader's place among them. The words are the walk's own, so nothing here is a new word about Scripture.

const PARTS = storyOf(JOB);
/** Where the reader stands once the first `n` chapters are walked in order. */
const after = (n: number) => {
  const walked = new Set(JOB.chapters.slice(0, n).map((c) => c.n));
  const next = n < JOB.chapters.length ? JOB.chapters[n].n : null;
  return PARTS.map((p) => standsAt(p, walked, next));
};

describe("a walk as a story", () => {
  it("holds every chapter once, in the book's order", () => {
    expect(PARTS.flatMap((p) => p.chapters.map((c) => c.n))).toEqual(JOB.chapters.map((c) => c.n));
    expect(PARTS.map((p) => p.title)).toEqual(JOB.movements.map((m) => m.title));
  });

  it("says each part in a line of the walk's own, from a chapter of that part", () => {
    for (const p of PARTS) {
      const hooks = JOB.chapters.filter((c) => c.n >= p.from && c.n <= p.to).map((c) => c.cards[0].hook);
      expect(hooks, p.id).toContain(p.line);
      expect(p.line.length, p.id).toBeGreaterThan(30);
      expect(p.line.length, p.id).toBeLessThan(130);
    }
    expect(new Set(PARTS.map((p) => p.line)).size).toBe(PARTS.length);
    for (const m of JOB.movements) if (m.told) expect(m.told >= m.from && m.told <= m.to, m.id).toBe(true);
  });

  it("knows what is behind, what is in hand and what is ahead", () => {
    expect(after(0)).toEqual(["here", ...Array(9).fill("ahead")]);
    // Five walked: the trial and the lament are behind, the first round is in hand.
    expect(after(5)).toEqual(["behind", "behind", "here", ...Array(7).fill("ahead")]);
    expect(after(42)).toEqual(Array(10).fill("behind"));
    // At every step of the way there is one part in hand, all before it behind and all after it ahead.
    for (let n = 0; n < 42; n++) expect(after(n).join(" "), `${n} walked`).toMatch(/^(behind )*here( ahead)*$/);
    // A reader who went ahead: the chapter passed over is the one in hand, and a part half walked is still ahead.
    const walked = new Set([1, 2, 4, 5]);
    expect(PARTS.map((p) => standsAt(p, walked, 3)).slice(0, 4)).toEqual(["behind", "here", "ahead", "ahead"]);
  });

  it("stands in two columns that are about as tall, wherever the reader is", () => {
    // The heights the page has, in pixels: a name alone, a name and its line, a name over its chapters.
    const tall = { behind: 60, ahead: 128, here: 116 };
    for (let n = 0; n <= 42; n++) {
      const stands = after(n);
      const parts = PARTS.map((p, i) => ({ stands: n === 42 ? ("ahead" as const) : stands[i], chapters: p.chapters.length }));
      const at = foldAt(parts);
      expect(at, `${n} walked`).toBeGreaterThan(0);
      expect(at, `${n} walked`).toBeLessThan(PARTS.length);
      const sum = (list: typeof parts) => list.reduce((a, p) => a + tall[p.stands] + (p.stands === "here" ? p.chapters * 44 : 0), 0);
      const [first, second] = [sum(parts.slice(0, at)), sum(parts.slice(at))];
      // Never one column more than a long part taller than the other.
      expect(Math.abs(first - second), `${n} walked: ${first} and ${second}`).toBeLessThan(420);
    }
  });
});

describe("the door", () => {
  it("opens the walk itself while there is one, and the list with the second", () => {
    expect(onlyWalk({ job: JOB })).toBe(JOB);
    expect(onlyWalk({ job: JOB, ruth: { ...JOB, book: "ruth" } })).toBeNull();
    expect(onlyWalk({})).toBeNull();
  });

  it("is Job today: his page at the walkthroughs' own address, told to search engines as his", () => {
    if (Object.keys(WALKTHROUGHS).length !== 1) return;
    const page = WalkthroughsPage() as ReactElement<{ children: ReactElement[] }>;
    const shown = Children.toArray(page.props.children) as ReactElement<{ meta?: unknown }>[];
    const walk = shown.find((e) => e.type === BookWalkClient);
    expect(walk?.props.meta).toEqual(bookMeta(JOB));
    expect(generateMetadata()).toMatchObject({ title: JOB.title, alternates: { canonical: "/walkthroughs/job" } });
  });
});
