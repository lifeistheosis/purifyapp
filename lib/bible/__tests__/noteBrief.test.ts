// A Father's note told briefly (2.0; his word of 2026-11-29 and the design for his
// yes: docs/plans/v2.0/commentary-brief.md): our summary in plain words, then his
// own lines that say it, word for word, then the whole one tap away. This holds
// the data to that and the two cards that draw it (components/bible/NoteBrief.tsx).

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { withoutReview } from "../load";

type Note = {
  author: string;
  work: string;
  text: string;
  digest?: string;
  passages?: string[];
  review?: { status: string; drafted?: string; on?: string };
};

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

const ROOT = "data/bible/commentary";
const notes: { where: string; note: Note }[] = [];
for (const book of readdirSync(ROOT))
  for (const file of readdirSync(join(ROOT, book))) {
    const chapter = JSON.parse(read(join(ROOT, book, file))) as Record<string, Note[]>;
    for (const [verse, list] of Object.entries(chapter))
      for (const note of list) notes.push({ where: `${book} ${file.replace(".json", "")}:${verse}, ${note.author}`, note });
  }

describe("a note told briefly: its words", () => {
  it("has each of his passages word for word in the note, and whole", () => {
    for (const { where, note } of notes)
      for (const words of note.passages ?? []) {
        expect(words.trim(), where).toBe(words);
        expect(words.length, where).toBeGreaterThan(40);
        expect(note.text.includes(words), `${where}: "${words.slice(0, 60)}"`).toBe(true);
      }
  });

  it("has our summary wherever it has his passages: short, plain, and never an em dash", () => {
    for (const { where, note } of notes) {
      if (!note.passages?.length) continue;
      expect(note.passages.length, where).toBeLessThanOrEqual(3);
      expect(note.digest, where).toBeTruthy();
      expect(note.digest!.length, where).toBeLessThanOrEqual(450);
      expect(note.digest, where).not.toMatch(/—/);
    }
  });

  it("rides whole into the apps' files, where the note's own words may be left to the library", () => {
    // storedNote spreads the note and takes out only its text.
    expect(read("lib/bible/chapterExtras.ts")).toContain('return span ? { ...note, text: "", span } : note;');
  });
});

/**
 * What is wrong with a note's mark for a priest, or null (2.0, C15; his yes of
 * 2026-12-02: the summaries ship marked, and stay marked until a priest has read
 * them). The mark is ours, in the data, never a reader's (editorial standards 27).
 */
function markProblem(note: Note): string | null {
  const day = /^\d{4}-\d{2}-\d{2}$/;
  if (!note.digest) return note.review ? "a mark with no summary of ours to read" : null;
  const r = note.review;
  if (!r) return "our summary, with no mark for a priest";
  if (r.status === "awaiting-clergy-review") return day.test(r.drafted ?? "") ? null : "waiting, with no day drafted";
  if (r.status === "reviewed") return day.test(r.on ?? "") ? null : "read, with no day";
  return `a mark of its own kind: ${r.status}`;
}

describe("a note told briefly: marked for a priest", () => {
  it("is marked wherever it has our summary, from the day it was drafted to the day a priest read it", () => {
    for (const { where, note } of notes) expect(markProblem(note), where).toBeNull();
  });

  it("catches a summary left unmarked, or marked wrong", () => {
    const ours: Note = { author: "A", work: "W", text: "t", digest: "Ours.", passages: ["His words, whole."] };
    expect(markProblem(ours)).toMatch(/no mark/);
    expect(markProblem({ ...ours, review: { status: "awaiting-clergy-review" } })).toMatch(/no day/);
    expect(markProblem({ ...ours, review: { status: "reviewed" } })).toMatch(/no day/);
    expect(markProblem({ ...ours, review: { status: "approved", on: "2026-12-20" } })).toMatch(/of its own kind/);
    expect(markProblem({ ...ours, review: { status: "awaiting-clergy-review", drafted: "2026-12-03" } })).toBeNull();
    expect(markProblem({ ...ours, review: { status: "reviewed", on: "2026-12-20" } })).toBeNull();
    expect(markProblem({ author: "A", work: "W", text: "t", review: { status: "awaiting-clergy-review", drafted: "2026-12-03" } })).toMatch(
      /no summary/,
    );
  });

  it("stays in our files: every page and every app file takes its notes without it", () => {
    const marked = { author: "A", work: "W", citation: "c", text: "t", digest: "Ours.", passages: ["His words, whole."] };
    const plain = { author: "B", work: "W", citation: "c", text: "t" };
    const review = { status: "awaiting-clergy-review" as const, drafted: "2026-12-03" };
    const chapter = { "1": [{ ...marked, review }, plain] };
    const shown = withoutReview(chapter);
    expect(shown["1"][0]).toEqual(marked);
    expect(shown["1"][1]).toBe(plain);
    // The file's own copy keeps its mark.
    expect(chapter["1"][0]).toHaveProperty("review", review);
    expect(read("lib/bible/load.ts")).toContain(`return raw.includes('"review"') ? withoutReview(notes) : notes;`);
    // Every way a note reaches a reader goes through loadCommentary: the website's chapter and the apps' files.
    expect(read("app/(app)/bible/[book]/[chapter]/page.tsx")).toContain("loadCommentary(book, chapterNum)");
    expect(read("lib/bible/chapterExtras.ts")).toContain("await loadCommentary(book, chapter)");
  });

  it("never shows the mark to a reader: the cards that draw a note never read it", () => {
    for (const p of ["components/bible/NoteBrief.tsx", "components/bible/MobileCommentarySheet.tsx", "components/bible/StudyRail.tsx"])
      expect(read(p), p).not.toMatch(/\breview\b/);
  });
});

describe("a note told briefly: the cards", () => {
  const brief = read("components/bible/NoteBrief.tsx");
  const sheet = read("components/bible/MobileCommentarySheet.tsx");
  const rail = read("components/bible/StudyRail.tsx");

  it("says which words are ours and which are his, in words every language already has", () => {
    expect(brief).toContain('{t("cite.summary")}');
    expect(brief).toContain('{t("saints.inHisOwnWords")}');
    // Round 6, item 4: the line that says the words are ours comes before them, not after.
    expect(brief.indexOf('{t("cite.summary")}')).toBeLessThan(brief.indexOf("{digest}"));
    // His lines in English and his edition's print, as the whole of his text is.
    expect(brief).toMatch(/lang="en"\s+dir="ltr"\s+data-mock-allow="emdash"/);
    // Sans for ours, serif for his: no rule or box between them (build 89 note 1).
    expect(brief).not.toMatch(/border-[sel]-|border-l\b|border-s\b/);
  });

  it("tells a note briefly only when it has both our summary and his passages, on a phone and a computer", () => {
    expect(sheet).toContain("const brief = note.digest && note.passages?.length ? { digest: note.digest, passages: note.passages } : null;");
    expect(sheet).toContain('<NoteBrief digest={brief.digest} passages={brief.passages} size="sheet" />');
    expect(rail).toContain("const brief = digest && passages?.length ? { digest, passages } : null;");
    expect(rail).toContain('<NoteBrief digest={brief.digest} passages={brief.passages} size="rail" />');
    expect(rail).toContain("passages={it.passages}");
    expect(rail).toContain("passages={g.items[0].passages}");
  });

  it("keeps the whole one tap away, its length by the button that opens it", () => {
    // On a phone the whole opens in one step, and the minutes leave the card's top for the button's row.
    expect(sheet).toContain("setDepth(!brief && depth === 0 && overflows.current ? 1 : 2);");
    // Build 102 note 3: and while Show less closes the card over its words, the button keeps what it said.
    expect(sheet).toMatch(/\{brief && \(deeper \|\| closing\) \? \(\s*<span[^>]*>\{t\("bible\.minRead", \{ minutes \}\)\}<\/span>/);
    expect(rail).toMatch(/\{brief && !full \? \(\s*<span[^>]*>\{t\("bible\.minRead", \{ minutes \}\)\}<\/span>/);
  });
});
