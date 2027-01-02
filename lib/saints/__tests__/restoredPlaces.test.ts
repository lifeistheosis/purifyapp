// The lost pages are back, and what a reader kept stands where it stood (2.1,
// lib/saints/restoredPlaces.ts, scripts/restore-pages.mjs).
//
// St. John Chrysostom's homilies on Matthew said "The complete ninety
// homilies" and had eighty-six: twenty-eight places of the printed book were
// gone, two pages of it at the most, and nothing showed it but a sentence that
// ran into another one. What a reader would notice if this broke: a homily
// that changes its subject in the middle of a sentence; or, in a homily that
// was mended, their highlight on other words than the ones they marked.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { locate, makeMark } from "@/lib/marks/anchor";
import { RESTORED, addressNow, emptied, laidOut, movedTo, placeNow, together, type Kept } from "@/lib/saints/restoredPlaces";
import { openings } from "../../../scripts/restore-pages.mjs";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const RECORDS = path.join(ROOT, "docs", "plans", "update-notes", "library", "restored");

type Section = { n: number; title: string; paragraphs: string[] };
type Words = string | { heading: string; homily: number };
type Gap = { id: string; from: { n: number; i: number; ends: string }; to: { n: number; i: number; begins: string }; page: string; first: "joins" | "new"; last: "joins" | "new"; text: Words[] };
type Record_ = { work: string; titles: Record<string, string>; retitled?: Record<string, { was: string; now: string }>; gaps: Gap[]; words: { n: number; i: number; ours: string; print: string }[]; openings: string[] };

const records = fs
  .readdirSync(RECORDS)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(fs.readFileSync(path.join(RECORDS, f), "utf8")) as Record_);
const sectionsOf = (work: string) => (JSON.parse(fs.readFileSync(path.join(ROOT, "data", "saints", `${work}.json`), "utf8")) as { sections: Section[] }).sections;
const letters = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

describe.each(records.map((r) => [r.work, r] as const))("the lost pages of %s", (work, record) => {
  const sections = sectionsOf(work);
  const at = (n: number, i: number) => sections.find((s) => s.n === n)?.paragraphs[i] ?? "";
  const r = RESTORED[work];

  it("are all there, word for word, each between the words it stood between", () => {
    const whole = sections.map((s) => s.paragraphs.filter((p) => p.trim()).join(" ")).join(" ");
    for (const gap of record.gaps) {
      const words = gap.text.filter((t): t is string => typeof t === "string").join(" ");
      // A word the transcription had broken is whole in the file: the record gives both.
      const mended = (t: string) => record.words.reduce((text, w) => text.replace(w.ours, () => w.print), t);
      expect(whole.includes(`${gap.from.ends} ${words} ${gap.to.begins}`) || whole.includes(`${mended(gap.from.ends)} ${words} ${mended(gap.to.begins)}`), `${gap.id}, page ${gap.page} of the print`).toBe(true);
    }
  });

  it("leave no sentence that runs straight into another one", () => {
    const whole = letters(sections.flatMap((s) => s.paragraphs).join(" "));
    for (const gap of record.gaps) expect(whole.includes(letters(gap.from.ends).slice(-28) + letters(gap.to.begins).slice(0, 28)), gap.id).toBe(false);
  });

  it("give no number to other words: an old one is empty, or means what it meant", () => {
    const old = new Map<number, number>();
    for (const [n, , last] of r.runs) old.set(n, Math.max(old.get(n) ?? -1, last));
    for (const [n, i] of emptied(r)) expect(at(n, i).trim(), `${n}:${i}`).toBe("");
    for (const [n, i, , toN, toFirst] of r.runs) {
      // In its own section a paragraph stands past every number the section had; in a section that is new, all are.
      if (toN === n) expect(toFirst, `${n}:${i}`).toBeGreaterThan(old.get(n)!);
      else expect(old.has(toN) && r.runs.some((x) => x[0] === toN), `${n}:${i}`).toBe(false);
    }
  });

  it("move every paragraph after them to its own words", () => {
    const began = r.runs.map(([n, first, last, toN, toFirst]) =>
      openings(
        Array.from({ length: last - first + 1 }, (_, k) => {
          const cut = r.cuts.find((c) => c[0] === n && c[1] === first + k);
          const now = at(toN, toFirst + k);
          return cut ? now.slice(0, cut[2]) : now;
        }),
      ),
    );
    expect(began).toEqual(record.openings);
    // And the second half of each that was cut begins with the words the print has after the page.
    for (const gap of record.gaps) {
      const cut = r.cuts.find((c) => c[0] === gap.from.n && c[1] === gap.from.i && at(c[3], c[4]).slice(c[5]).startsWith(gap.to.begins));
      if (gap.from.n !== gap.to.n || gap.from.i !== gap.to.i) continue;
      if (r.runs.some(([n, first, last]) => n === gap.from.n && gap.from.i >= first && gap.from.i <= last)) expect(cut, gap.id).toBeDefined();
    }
  });
});

describe("St. John Chrysostom on Matthew", () => {
  const WORK = "john-chrysostom/homilies-on-matthew";
  const r = RESTORED[WORK];
  const sections = sectionsOf(WORK);
  const at = (n: number, i: number) => sections.find((s) => s.n === n)!.paragraphs[i];

  it("has its ninety homilies, as it says", () => {
    expect(sections.map((s) => s.n)).toEqual(Array.from({ length: 90 }, (_, k) => k + 1));
    // Each by its number and the verses it stands on; the first alone is a preface.
    for (const s of sections) expect(s.title).toMatch(s.n === 1 ? /^Homily 1, Preface$/ : new RegExp(`^Homily ${s.n}, Matthew \\d+:\\d+(?:(?:, |-)\\d+)*$`));
    // One title named another chapter, one a preface, two another verse: each says now what the printed page says.
    const { retitled = {} } = records.find((x) => x.work === WORK)!;
    const title = (n: string) => sections.find((s) => s.n === Number(n))!.title;
    expect(Object.keys(retitled)).toEqual(["27", "37", "74", "77", "78"]);
    for (const [n, { now }] of Object.entries(retitled)) expect(title(n)).toBe(now);
    // What a mark kept with it says the title as it was; what it goes to says it as it is.
    for (const [n, said] of Object.entries(r.titles)) expect(said).toBe(retitled[n]?.was ?? title(n));
    // They go up through the Gospel, as the homilies do.
    const verse = (t: string) => {
      const m = /Matthew (\d+):(\d+)/.exec(t)!;
      return Number(m[1]) * 1000 + Number(m[2]);
    };
    const stands = sections.slice(1).map((s) => verse(s.title));
    expect(stands).toEqual([...stands].sort((a, b) => a - b));
    // The four that had read on inside the one before them open with the Scripture they are on.
    expect(at(53, 0)).toMatch(/^"But Jesus called His disciples unto Him, and said, I have compassion on the multitude/);
    expect(at(54, 0)).toMatch(/^"Now when Jesus had gone forth into the coasts of Cæsarea Philippi/);
    expect(at(58, 0)).toMatch(/^"And while they abode in Galilee/);
    expect(at(79, 0)).toMatch(/^"When the Son of Man shall come in the glory of His Father/);
  });

  it("keeps the place a reader had, and follows an old link", () => {
    // Homily 52's last words were Homily 54's.
    expect(movedTo(r, 52, 153)).toEqual({ n: 54, i: 59 });
    expect(at(54, 59)).toMatch(/world without end\. Amen\.$/);
    expect(placeNow(WORK, { sectionN: 52, paragraph: 153, savedAt: 7 })).toEqual({ sectionN: 54, paragraph: 59, savedAt: 7 });
    expect(addressNow(WORK, "#p-52-153")).toBe("#p-54-59");
    // What did not move, another work, and an address of another kind are left as they are.
    const here = { sectionN: 52, paragraph: 3, savedAt: 7 };
    expect(placeNow(WORK, here)).toBe(here);
    expect(placeNow("john-chrysostom/homilies-on-john", { sectionN: 52, paragraph: 153 })).toEqual({ sectionN: 52, paragraph: 153 });
    for (const hash of ["#p-52-3", "#s52", "#at-1.1", "", "#source"]) expect(addressNow(WORK, hash)).toBe(hash);
  });

  // Homily 1, paragraph 6: a page was lost after its 827th letter, so it is two paragraphs now, 78 and 82.
  const first = at(1, 78);
  const second = at(1, 82);
  const old = `${first.slice(0, 826).trimEnd()} ${second.slice(79)}`;
  const cut = r.cuts[0];

  it("knows the paragraph the page was lost in", () => {
    expect(cut).toEqual([1, 6, 827, 1, 82, 79]);
    expect(old.slice(827, 847)).toBe(second.slice(79, 99));
  });

  it("lays a highlight over such a paragraph on both of its halves, and says its note once", () => {
    const kept: Kept = { highlighted: true, color: "gold", note: "For Sunday", at: "2026-12-01T00:00:00.000Z" };
    expect(laidOut(r, 1, 6, kept)).toEqual([
      { n: 1, i: 78, kept },
      { n: 1, i: 82, kept: { highlighted: true, color: "gold", at: kept.at } },
    ]);
  });

  it("sends a mark on some of its words with those words", () => {
    const before = makeMark(old, 40, 90, { id: "a", color: "gold", at: "2026-12-01T00:00:00.000Z", href: "/saints/john-chrysostom/homilies-on-matthew#p-1-6" })!;
    const after = makeMark(old, 840, 900, { id: "b", color: "blue", note: "here", at: "2026-12-02T00:00:00.000Z" })!;
    const laid = laidOut(r, 1, 6, { marks: [before, after], at: "2026-12-02T00:00:00.000Z" })!;
    expect(laid.map((l) => [l.n, l.i, l.kept.marks!.map((m) => m.id)])).toEqual([[1, 78, ["a"]], [1, 82, ["b"]]]);
    const [a] = laid[0].kept.marks!;
    const [b] = laid[1].kept.marks!;
    // Each is found where its own words stand, by its numbers alone.
    expect(first.slice(a.s, a.e)).toBe(before.q);
    expect(second.slice(b.s, b.e)).toBe(after.q);
    expect(locate(second, b)).toEqual({ s: b.s, e: b.e });
    expect(a.href).toBe("/saints/john-chrysostom/homilies-on-matthew#p-1-78");
    expect(b.note).toBe("here");
    // No highlight lies over a whole paragraph that had none.
    expect(laid.some((l) => l.kept.highlighted)).toBe(false);
  });

  it("makes two of a mark that ran over the place the page was lost at", () => {
    const over = makeMark(old, 800, 880, { id: "c", color: "gold", note: "once", kept: true, at: "2026-12-01T00:00:00.000Z" })!;
    const laid = laidOut(r, 1, 6, { marks: [over] })!;
    const [a] = laid[0].kept.marks!;
    const [b] = laid[1].kept.marks!;
    expect([a.id, b.id]).toEqual(["c", "c-2"]);
    expect(first.slice(a.s, a.e)).toBe(a.q);
    expect(second.slice(b.s, b.e)).toBe(b.q);
    expect(`${a.q} ${b.q}`).toBe(over.q);
    expect([a.note, b.note]).toEqual(["once", undefined]);
  });

  it("says the homily a mark stands in now", () => {
    const cite = "St. John Chrysostom, Homilies on the Gospel of Matthew, Homily 52, Matthew 15:21, 22";
    const words = at(54, 3);
    const mark = makeMark(words, 0, 30, { id: "d", color: "gold", cite, href: "/saints/john-chrysostom/homilies-on-matthew#p-52-97" })!;
    const [there] = laidOut(r, 52, 97, { marks: [mark] })!;
    expect([there.n, there.i]).toEqual([54, 3]);
    expect(there.kept.marks![0]).toMatchObject({ cite: "St. John Chrysostom, Homilies on the Gospel of Matthew, Homily 54, Matthew 16:13", href: "/saints/john-chrysostom/homilies-on-matthew#p-54-3", s: mark.s, e: mark.e });
  });

  it("leaves a paragraph that stayed alone, but for a mark on a line it had twice", () => {
    expect(laidOut(r, 1, 5, { highlighted: true })).toBeNull();
    expect(laidOut(r, 1, 78, { highlighted: true })).toBeNull();
    // Homily 15, paragraph 17 ended with the words that are its next paragraph.
    const was = `${at(15, 17)} ${at(15, 18).replace('"', "“").replace(/"$/, "”")}`;
    const own = makeMark(was, 0, 20, { id: "e", color: "gold" })!;
    const line = makeMark(was, 322, was.length, { id: "f", color: "gold" })!;
    expect(laidOut(r, 15, 17, { highlighted: true, marks: [own] })).toBeNull();
    const laid = laidOut(r, 15, 17, { highlighted: true, marks: [own, line] })!;
    expect(laid.map((l) => [l.n, l.i, Boolean(l.kept.highlighted), l.kept.marks?.map((m) => m.id)])).toEqual([[15, 17, true, ["e"]], [15, 18, false, ["f"]]]);
    expect(locate(at(15, 18), laid[1].kept.marks![0])).toEqual({ s: 0, e: at(15, 18).length });
    // Laid once, it stays.
    expect(laidOut(r, 15, 17, laid[0].kept)).toBeNull();
    expect(laidOut(r, 15, 18, laid[1].kept)).toBeNull();
  });
});

describe("two values for one paragraph", () => {
  it("keeps the newer highlight and note, and every mark once", () => {
    const mark = (id: string, at: string, color: string) => ({ id, s: 0, e: 4, q: "word", at, color });
    const older: Kept = { highlighted: true, note: "older", marks: [mark("a", "2026-01-01T00:00:00.000Z", "gold"), mark("b", "2026-01-01T00:00:00.000Z", "gold")], at: "2026-01-02T00:00:00.000Z" };
    const newer: Kept = { note: "newer", marks: [mark("b", "2026-02-01T00:00:00.000Z", "blue")], at: "2026-02-01T00:00:00.000Z" };
    for (const both of [together(older, newer), together(newer, older)]) {
      expect(both).toMatchObject({ highlighted: true, note: "newer", at: newer.at });
      expect(both.marks!.map((m) => [m.id, m.color]).sort()).toEqual([["a", "gold"], ["b", "blue"]]);
    }
    expect(together({ highlighted: true }, { note: "n", at: "2026-01-01T00:00:00.000Z" })).toEqual({ highlighted: true, note: "n", at: "2026-01-01T00:00:00.000Z" });
  });
});
