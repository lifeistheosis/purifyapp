// The plain words (2.1, N39): who sees them, the notes on the hard words, and the councils' short answers
// (lib/clarity/, lib/councils/plain.ts). The notes' wording is held here as docs/plans/update-notes/prayers/check.mjs holds it.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { plainWords } from "@/lib/clarity/level";
import { COUNCIL_NOTES, markerFor, plainLineFor, type PlainNote } from "@/lib/clarity/notes";
import { COUNCILS } from "@/lib/councils/councils";
import { LOCAL_ABOUT, PLACE_NOW, PLAIN_COUNCILS } from "@/lib/councils/plain";
import { HERESIES } from "@/lib/heresies/heresies";
import { eventBySlug } from "@/lib/history/events";
import { getSaint } from "@/lib/saints/saints";

const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const en = JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>;
const words = (text: string) => text.split(/\s+/).length;
/** What a council's page reads to its marker, in the page's order. */
const account = (c: (typeof COUNCILS)[number]) => [...c.defined, ...c.condemned, ...c.life];

describe("who reads in plain words", () => {
  it("is on for everyone, and off for a reader who said that they are Orthodox", () => {
    expect(plainWords(null, null, null)).toBe(true);
    expect(plainWords(null, "inquirer", null)).toBe(true);
    expect(plainWords(null, "learning", "orthodox")).toBe(true);
    expect(plainWords(null, null, "catholic")).toBe(true);
    expect(plainWords(null, "practicing", null)).toBe(false);
    expect(plainWords(null, null, "orthodox")).toBe(false);
  });

  it("is the reader's own from the first tap", () => {
    expect(plainWords("on", "practicing", "orthodox")).toBe(true);
    expect(plainWords("off", null, null)).toBe(false);
    expect(plainWords("something else", null, null)).toBe(true);
  });
});

describe("the notes", () => {
  const door = (to: string) => {
    const [, place, slug, work] = to.split("/");
    if (place === "saints") return Boolean(getSaint(slug)) && (!work || fs.existsSync(path.join(root, "data/saints", slug, `${work}.json`)));
    if (place === "heresies") return HERESIES.some((h) => h.slug === slug);
    if (place === "history") return Boolean(eventBySlug(slug));
    return fs.existsSync(path.join(root, "app/(app)", place, slug ? "[slug]" : "", "page.tsx"));
  };

  it("say each thing in one or two plain sentences, in our own words", () => {
    for (const n of COUNCIL_NOTES) {
      const ends = n.note.replace(/\b(Sts?|Mt)\./g, "$1").match(/[.?!]["”)]?(?=\s|$)/g) ?? [];
      expect([1, 2], `${n.id}: ${n.note}`).toContain(ends.length);
      expect(words(n.note), n.id).toBeLessThanOrEqual(35);
      expect(n.note + n.name, n.id).not.toMatch(/[—–"!]|--|\s{2}|Purify|\bSt [A-Z]/);
      expect(n.rests, n.id).toBeTruthy();
    }
    expect(new Set(COUNCIL_NOTES.map((n) => n.id)).size).toBe(COUNCIL_NOTES.length);
  });

  it("lead only to pages there are", () => {
    for (const n of COUNCIL_NOTES) if (n.door) expect(door(n.door), `${n.id}: ${n.door}`).toBe(true);
  });

  it("belong to councils there are, and no two look for one word on a page", () => {
    const slugs = COUNCILS.map((c) => c.slug);
    for (const n of COUNCIL_NOTES) for (const at of n.at ?? []) expect(slugs, n.id).toContain(at);
    for (const c of COUNCILS) {
      const forms = COUNCIL_NOTES.filter((n) => !n.at || n.at.includes(c.slug)).flatMap((n) => n.find.toLowerCase().split("|"));
      expect(forms.filter((f, i) => forms.indexOf(f) !== i), c.slug).toEqual([]);
    }
  });
});

describe("the marks on a council's page", () => {
  it("leave every word of the account as it stands", () => {
    for (const c of COUNCILS) {
      const mark = markerFor(c.slug);
      for (const text of account(c)) expect(mark(text).map((r) => r.text).join("")).toBe(text);
    }
  });

  it("stand at a word's first place alone, on every page, and never on more than one word in twenty", () => {
    for (const c of COUNCILS) {
      const mark = markerFor(c.slug);
      const ids = account(c).flatMap((text) => mark(text).flatMap((r) => (r.note ? [r.note.id] : [])));
      expect(ids.length, c.slug).toBeGreaterThan(3);
      expect(new Set(ids).size, c.slug).toBe(ids.length);
      expect(words(account(c).join(" ")) / ids.length, c.slug).toBeGreaterThan(20);
    }
  });

  const note = (id: string, find: string, more: Partial<PlainNote> = {}): PlainNote => ({ id, kind: "faith", name: id, find, note: "A word.", mark: true, priest: false, rests: "A test", ...more });
  const marked = (text: string, notes: PlainNote[], page = "ephesus") => markerFor(page, notes)(text).flatMap((r) => (r.note ? [`${r.note.id}: ${r.text}`] : []));

  it("read the longest form, whole words only, and pass over what means something else", () => {
    const will = [note("human-will", "human will"), note("will", "will")];
    expect(marked("He has a human will, and he will come.", will)).toEqual(["human-will: human will", "will: will"]);
    expect(marked("Willing or unwilling.", will)).toEqual([]);
    expect(marked("The word homoousios, and the Word.", [note("word", "word", { not: ["the word homoousios"] })])).toEqual(["word: Word"]);
  });

  it("pass over a word without a mark, and a note of another page", () => {
    expect(marked("The council of bishops.", [note("council", "council", { mark: false })])).toEqual([]);
    expect(marked("The canon.", [note("canon", "canon", { at: ["gangra"] })])).toEqual([]);
    // What has no mark still keeps its words from a shorter form.
    expect(marked("St. Leo V.", [note("leo-v", "leo v", { mark: false }), note("leo", "leo")])).toEqual([]);
  });

  it("are found while a page is built, never on a phone, whose browser may not know the pattern", () => {
    const users = ["app", "components", "lib"].flatMap((dir) =>
      fs
        .readdirSync(path.join(root, dir), { recursive: true, encoding: "utf8" })
        .filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__"))
        .map((f) => `${dir}/${f}`)
        .filter((f) => /from "@\/lib\/clarity\/notes"/.test(read(f)) && !/^import type .*clarity\/notes"/m.test(read(f))),
    );
    expect(users).toEqual(["app/(app)/councils/[slug]/page.tsx"]);
    for (const f of users) expect(read(f), f).not.toMatch(/^"use client"/m);
  });
});

describe("the councils in plain words", () => {
  const seven = COUNCILS.filter((c) => c.kind !== "local");
  const local = COUNCILS.filter((c) => c.kind === "local");

  it("give each of the seven its question, its story, its answer and why it matters", () => {
    expect(Object.keys(PLAIN_COUNCILS).map(Number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const c of seven) {
      const plain = PLAIN_COUNCILS[c.ordinal!];
      for (const key of [plain.question, plain.story, plain.answer, plain.why, ...(plain.more ? [plain.more.line] : [])]) expect(en[key], key).toBeTruthy();
      expect(en[plain.question], c.slug).toMatch(/\?$/);
      // The page answers it with "Yes" and goes on: the answer never says it twice.
      expect(en[plain.answer], c.slug).not.toMatch(/^Yes/);
      if (plain.more) expect(eventBySlug(plain.more.href.split("/")[2]), c.slug).toBeTruthy();
    }
  });

  it("say what each local council was about, and where each met is today", () => {
    expect(Object.keys(LOCAL_ABOUT).sort()).toEqual(local.map((c) => c.slug).sort());
    for (const key of Object.values(LOCAL_ABOUT)) expect(en[key], key).toBeTruthy();
    expect(Object.keys(PLACE_NOW).sort()).toEqual(COUNCILS.map((c) => c.slug).sort());
    for (const c of COUNCILS) {
      // Nothing is said of a place that the registry does not hold: its own name for today's town stands in the line.
      const today = /modern ([^,)]+)/.exec(c.location)?.[1];
      if (today && !/stanbul|Kadıköy/.test(today)) expect(PLACE_NOW[c.slug], c.slug).toContain(today);
    }
  });

  it("quote the Creed and the Gospel word for word", () => {
    for (const [line, quote, file] of [
      ["clarity.councils.2.answer", "the Lord and Giver-of-Life", "data/councils/first-constantinople/the-niceno-constantinopolitan-creed.json"],
      ["clarity.councils.6.answer", "not my will, but thine, be done", "data/bible/luke/22.json"],
    ]) {
      expect(en[line]).toContain(`“${quote}”`);
      expect(read(file)).toContain(quote);
    }
  });

  it("name every Father of the page whose note we have by it", () => {
    expect(plainLineFor("/saints/athanasius-the-great")).toMatch(/deacon at the Council of Nicaea/);
    expect(plainLineFor("/saints/nobody")).toBeUndefined();
  });
});
