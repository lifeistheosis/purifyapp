// A Father's note told briefly (2.0; his word of 2026-11-29 and the design for his
// yes: docs/plans/v2.0/commentary-brief.md): our summary in plain words, then his
// own lines that say it, word for word, then the whole one tap away. This holds
// the data to that and the two cards that draw it (components/bible/NoteBrief.tsx).

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

type Note = { author: string; work: string; text: string; digest?: string; passages?: string[] };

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

describe("a note told briefly: the cards", () => {
  const brief = read("components/bible/NoteBrief.tsx");
  const sheet = read("components/bible/MobileCommentarySheet.tsx");
  const rail = read("components/bible/StudyRail.tsx");

  it("says which words are ours and which are his, in words every language already has", () => {
    expect(brief).toContain('{t("cite.summary")}');
    expect(brief).toContain('{t("saints.inHisOwnWords")}');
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
    expect(sheet).toMatch(/\{brief && deeper \? \(\s*<span[^>]*>\{t\("bible\.minRead", \{ minutes \}\)\}<\/span>/);
    expect(rail).toMatch(/\{brief && !full \? \(\s*<span[^>]*>\{t\("bible\.minRead", \{ minutes \}\)\}<\/span>/);
  });
});
