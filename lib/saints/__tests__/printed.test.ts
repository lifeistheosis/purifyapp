// A work's words as a reader sees them (his word, 2026-11-29: "some works seems to have parsing bugs
// (the dashes etc)", and "we have to update the reading design for the saints works too. and the
// editorial tools here also").

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { houseWords, printedWords } from "@/lib/saints/printed";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the dash a plain text typed as hyphens", () => {
  it("is the edition's dash in a Father's words", () => {
    expect(printedWords("we have drawn out--choosing a few points from among many--a sufficient account")).toBe(
      "we have drawn out—choosing a few points from among many—a sufficient account",
    );
    expect(printedWords("is:----of necessity")).toBe("is:—of necessity");
    expect(printedWords("the Gospel-----the Word")).toBe("the Gospel—the Word");
    // One hyphen is a hyphen.
    expect(printedWords("verse-by-verse")).toBe("verse-by-verse");
  });

  it("is no dash in the house's words: a full stop after a full stop, else a colon", () => {
    expect(houseWords("Introductory.--The subject of this treatise")).toBe("Introductory. The subject of this treatise");
    expect(houseWords("Of the Word--His incarnation")).toBe("Of the Word: His incarnation");
    expect(houseWords("a well-known word")).toBe("a well-known word");
  });

  it("leaves no typed dash on a page of any work", () => {
    const dir = join(process.cwd(), "data", "saints");
    let left = 0;
    let works = 0;
    for (const saint of readdirSync(dir, { withFileTypes: true })) {
      if (!saint.isDirectory()) continue;
      for (const f of readdirSync(join(dir, saint.name))) {
        if (!f.endsWith(".json")) continue;
        const work = JSON.parse(readFileSync(join(dir, saint.name, f), "utf8")) as { sections?: { voice?: string; framing?: string; citation?: string; paragraphs?: unknown }[] };
        if (!Array.isArray(work.sections)) continue;
        works += 1;
        for (const sec of work.sections) {
          const set = sec.voice === "editorial" ? houseWords : printedWords;
          for (const p of Array.isArray(sec.paragraphs) ? sec.paragraphs : []) if (typeof p === "string" && /(?<!-)--+(?!-)/.test(set(p))) left += 1;
          for (const h of [sec.framing, sec.citation]) if (typeof h === "string" && /--/.test(houseWords(h))) left += 1;
        }
      }
    }
    expect(works).toBeGreaterThan(200);
    expect(left).toBe(0);
  });

  it("is set where the reader draws the words, and the house's words never take the edition's dash", () => {
    const reader = read("components/saints/WritingReader.tsx");
    expect(reader).toContain('text={sec.voice === "editorial" ? houseWords(p) : printedWords(p)}');
    expect(reader).toContain("{houseWords(sec.framing)}");
    // The citation stands in About this book, and goes with every copy (his yes of December 26, 2026).
    expect(reader).toContain("place={sec.citation ? houseWords(sec.citation) : undefined}");
    expect(reader).toContain("citedAs(saint.name, content.title, sec.title, houseWords(sec.citation))");
    expect(reader).toContain("{houseWords(chapter !== null ? synopsisWords(p) : p)}");
    expect(houseWords("a--b")).not.toContain("—");
  });
});

describe("a work on a computer", () => {
  const row = read("components/saints/ParagraphRow.tsx");

  it("has no row of buttons beside every paragraph", () => {
    expect(row).not.toContain("hidden md:pointer-fine:flex native-md-hidden");
    expect(row).not.toContain("<HighlightPicker");
  });

  it("opens the paragraph's menu on a click, highlights on a double click, and leaves a drag to the selection", () => {
    expect(row).toContain("onClick={onWordsClick}");
    expect(row).toContain("onDoubleClick={onWordsDoubleClick}");
    expect(row).toContain("const CLICK_OPEN_MS = 300;");
    expect(row).toMatch(/if \(sel && !sel\.isCollapsed\) return;/);
    expect(row).toContain("window.getSelection()?.removeAllRanges();");
  });

  it("has a door for a keyboard and a screen reader to the same menu", () => {
    expect(row).toContain('data-paragraph-door=""');
    expect(row).toContain('{t("saints.paragraphActionsFor", { reference: reference() })}');
  });
});
