// "What will you learn?" and the practice it opens (N32, December 29, 2026: "the verse remember design system could look way
// better and so does the widget"). Before, it was four pills over lists of words, each with a field of its own, and a second
// sheet opened over the first to practise. Each line below fails on that one. The drawing and its reasons:
// docs/plans/update-notes/system/today/README.md.

import { readFileSync, readdirSync } from "node:fs";
import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";

import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { Choose } from "@/components/learn/Choose";
import { PracticeActs, PracticeWords, type Practice } from "@/components/learn/Practise";
import { getMessages } from "@/lib/i18n";
import { stepWords } from "@/lib/remember/blanks";
import { learnPicture } from "@/lib/remember/faces";
import { ownItem, verseItem, type LearnItem } from "@/lib/remember/items";
import { LEARN_SETS, setLineItem } from "@/lib/remember/sets";
import { carriedQuotes, citeUnder } from "@/lib/remember/sources";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const draw = (el: ReactElement, lang = "en") =>
  renderToString(createElement(MessagesProvider, { locale: lang, messages: getMessages(lang) } as ProviderProps, el)).replace(/<!-- -->/g, "");
const count = (html: string, what: string | RegExp) => html.split(what).length - 1;
const read = (f: string) => readFileSync(f, "utf8");
const nothing = () => {};

const LINE = "For God so loved the world, that he gave his only begotten Son.";
const john = verseItem({ book: "john", chapter: 3, verse: 16, label: "John 3:16" })!;

/** The practice of an item, standing where the tap before left it. */
function practiceOf(item: LearnItem, at: Partial<Practice["at"]>, text = "text" in item ? item.text : LINE): Practice {
  const stand: Practice["at"] = { of: item, stand: "read", step: 1, open: [], ...at };
  const cite = item.kind === "quote" ? { cite: item.cite } : {};
  const name = item.kind === "quote" ? item.by : "";
  return {
    item,
    text: { key: item.key, kind: item.kind, name, text, ...cite },
    status: "ready",
    picture: learnPicture(item, true),
    at: stand,
    words: stepWords(text, stand.step),
    locked: false,
    hide: nothing,
    show: nothing,
    word: nothing,
    reply: nothing,
  };
}
const words = (p: Practice, lang?: string) => draw(createElement(PracticeWords, { practice: p, onChange: nothing }), lang);
const acts = (p: Practice, lang?: string) => draw(createElement(PracticeActs, { practice: p, onDone: nothing }), lang);

describe("one sheet", () => {
  it("holds both: what to learn, and the practice of it", () => {
    const sheets = readdirSync("components/learn").filter((f) => f.endsWith(".tsx") && /<Sheet\b/.test(read(`components/learn/${f}`)));
    expect(sheets).toEqual(["LearnSheet.tsx"]);
    expect(count(read("components/learn/LearnSheet.tsx"), /<Sheet\b/)).toBe(1);
  });
});

describe("what to learn", () => {
  const html = draw(createElement(Choose, { onTake: nothing, onRemove: nothing, onDaily: nothing }));

  it("is one page under one field, with no pills to choose a list by", () => {
    expect(count(html, "<textarea")).toBe(1);
    expect(html).not.toMatch(/role="tab"|ui-choice|ui-chip/);
    expect([...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1])).toEqual(["Line by line", "From the Fathers"]);
  });

  it("shows each set by its icon, with a part of its line for each of its lines", () => {
    const sets = [...html.matchAll(/data-learn-set="(\w+)"[\s\S]*?<\/button>/g)];
    expect(sets.map((m) => m[1])).toEqual(LEARN_SETS.map((s) => s.id));
    for (const [i, [set]] of sets.entries()) {
      expect(count(set, "<img"), LEARN_SETS[i].id).toBe(1);
      expect(count(set, "<i></i>"), LEARN_SETS[i].id).toBe(LEARN_SETS[i].lines.length);
      expect(set).toContain(LEARN_SETS[i].title);
    }
  });

  it("puts a page's own set first when it is opened from that page", () => {
    const from = draw(createElement(Choose, { first: "councils", onTake: nothing, onRemove: nothing, onDaily: nothing }));
    expect([...from.matchAll(/data-learn-set="(\w+)"/g)].map((m) => m[1])[0]).toBe("councils");
  });

  it("shows a Father's line with his face, his name, his words and the place they stand at", () => {
    const rows = [...html.matchAll(/data-learn-row="offer"[\s\S]*?<\/button>/g)].map((m) => m[0]);
    expect(rows.length).toBeGreaterThanOrEqual(6);
    const offers = carriedQuotes();
    for (const [i, row] of rows.entries()) {
      expect(count(row, "<img"), offers[i].by).toBeLessThanOrEqual(1);
      expect(row, offers[i].by).toContain("ui-face");
      expect(row).toContain(offers[i].by.replace(/'/g, "&#x27;"));
      expect(row).toMatch(/learn-line-text">[^<]+</);
      expect(row).toMatch(/learn-line-work">[^<]+</);
    }
  });

  it("cuts no word with dots: a line too long ends after a whole word", () => {
    for (const f of ["components/learn/Choose.tsx", "components/learn/Practise.tsx", "components/learn/Ask.tsx"]) expect(read(f), f).not.toMatch(/\btruncate\b|line-clamp/);
    expect(read("components/learn/learn.css")).not.toContain("text-overflow");
  });
});

describe("the practice", () => {
  it("shows the words whole the first time, and hides them at a tap", () => {
    const first = words(practiceOf(john, { stand: "read" }));
    expect(count(first, "<button")).toBe(1); // Change, and no blank
    expect(first.replace(/<[^>]+>/g, "").replace(/\s+/g, " ")).toContain(LINE);
    expect(acts(practiceOf(john, { stand: "read" }))).toContain(">Hide<");
    const hidden = words(practiceOf(john, { stand: "asked", turn: "hide" }));
    expect(count(hidden, 'aria-label="missing word"')).toBeGreaterThan(0);
    expect(hidden).toContain('data-turn="hide"');
  });

  it("asks one thing at a time: hide, show, the two answers, done", () => {
    const labels = (at: Partial<Practice["at"]>) => [...acts(practiceOf(john, at)).matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
    expect(labels({ stand: "read" })).toEqual(["Hide"]);
    expect(labels({ stand: "asked" })).toEqual(["Show the words"]);
    expect(labels({ stand: "shown" })).toEqual(["Not yet", "I know it"]);
    expect(labels({ stand: "answered", entry: { box: 1, due: "2027-01-03" }, knew: true })).toEqual(["Done"]);
  });

  it("keeps the first letter on its plate as the rest of its word comes", () => {
    const second = { stand: "shown", turn: "show", step: 2 } as const;
    const shown = words(practiceOf(john, second));
    expect(count(shown, 'class="learn-first"')).toBe(count(words(practiceOf(john, { ...second, stand: "asked" })), 'class="learn-first"'));
    expect(shown.replace(/<[^>]+>/g, "").replace(/\s+/g, " ")).toContain(LINE);
    // Said, a word is one word again.
    expect(words(practiceOf(john, { ...second, stand: "answered" }))).not.toContain("learn-first");
  });

  it("names a line's place in its set, and the Creed's own name once", () => {
    const [creed, councils] = [LEARN_SETS.find((s) => s.id === "creed")!, LEARN_SETS.find((s) => s.id === "councils")!];
    const ofCreed = words(practiceOf(setLineItem(creed.lines[2]), {}));
    expect(count(ofCreed.replace(/<[^>]+>/g, "|"), creed.title)).toBe(1);
    const ofCouncils = words(practiceOf(setLineItem(councils.lines[0]), {}));
    expect(ofCouncils).toContain(councils.title);
    expect(ofCouncils).toContain("The First Council of Nicaea");
  });

  it("names each thing once: the line under the words says only what the heading has not", () => {
    const at = (name: string, author: string, work: string, place: string) => {
      const c = citeUnder(name, { href: "/saints/x", author, work, place });
      return [c.author, c.work, c.place].filter(Boolean).join(", ");
    };
    expect(at("St John Chrysostom", "St. John Chrysostom", "Homilies on John", "Homily 2")).toBe("Homilies on John, Homily 2");
    expect(at("Abba Moses", "St. John Cassian", "Conferences", "Conference 1")).toBe("St. John Cassian, Conferences, Conference 1");
    expect(at("The First Council of Nicaea", "First Council of Nicaea", "The Symbol of the Faith", "The Ecthesis")).toBe("The Symbol of the Faith, The Ecthesis");
    expect(at("The Symbol of Faith", "", "The Symbol of Faith", "Article 3")).toBe("Article 3");
    expect(at("The Formula of Reunion", "The Council of Ephesus", "The Formula of Reunion", "The Formula of Reunion")).toBe("The Council of Ephesus");
    // Nothing is lost with it: every line of the sets still opens its place under words of its own.
    for (const set of LEARN_SETS) {
      for (const line of set.lines) {
        const c = citeUnder(line.by, line.cite);
        expect(c.href).toBe(line.cite.href);
        expect(c.work, `${set.id}: ${line.by}`).toBeTruthy();
      }
    }
  });

  it("names no one over a reader's own words, and has the source under a quote's", () => {
    const own = words(practiceOf(ownItem("Lord, be near my house today.")!, {}));
    expect(own).toContain("Added by you");
    expect(own).not.toMatch(/href=/);
    const line = setLineItem(LEARN_SETS.find((s) => s.id === "energies")!.lines[0]);
    expect(words(practiceOf(line, {}))).toMatch(/href="\/saints\/john-chrysostom\//);
  });
});
