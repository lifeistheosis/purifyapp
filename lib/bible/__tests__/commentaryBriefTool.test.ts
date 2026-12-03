// The tool that tells a Father's note briefly (2.0, C15; scripts/commentary-brief.mjs and its
// pure parts in scripts/lib/commentary-brief.mjs). Our summary is checked; his lines are cut
// from his own words by their first and last words, never typed, and each note it writes is
// marked for a priest (docs/editorial-standards.md, items 27, 28 and 34).
//
// What a reader would meet if this broke: words given to St Basil that are not his, a line of
// his cut off mid-sentence, our summary passing as his, or a summary no priest is asked to read.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { DIGEST_MAX, PASSAGE_MAX, REVIEW_MARK, applyDraft, cutPassage, digestProblem } from "@/scripts/lib/commentary-brief.mjs";

const TEXT = [
  "In the Beginning God made the Heaven and the Earth.",
  "",
  "1. He first establishes a beginning, so that it might not be supposed that the world never had a beginning. Then he adds",
  '"Created" to show that which was made was a very small part of the power of the Creator.',
  "",
  "2. You will finally discover that the world was not conceived by chance and without reason; it is the school where reasonable souls learn to know God.",
].join("\n");

describe("his lines, cut from his own words", () => {
  it("cuts a whole sentence by its first and last words, across the lines his edition breaks", () => {
    const cut = cutPassage(TEXT, "Then he adds", "power of the Creator.");
    expect("problem" in cut).toBe(false);
    if ("problem" in cut) return;
    expect(cut.words).toBe('Then he adds\n"Created" to show that which was made was a very small part of the power of the Creator.');
    expect(TEXT.includes(cut.words)).toBe(true);
    // A line break in his text is a space in the words given.
    expect(cutPassage(TEXT, 'Then he adds "Created"', "the Creator.")).toMatchObject({ words: cut.words });
  });

  it("refuses words that are not his, or not whole", () => {
    expect(cutPassage(TEXT, "He first establishes the world", "a beginning.")).toMatchObject({ problem: expect.stringMatching(/not in the note/) });
    expect(cutPassage(TEXT, "a beginning", "a beginning.")).toMatchObject({ problem: expect.stringMatching(/stands 2 times/) });
    expect(cutPassage(TEXT, "establishes a beginning,", "had a beginning.")).toMatchObject({ problem: expect.stringMatching(/begins inside a sentence/) });
    expect(cutPassage(TEXT, "He first establishes", "the world never")).toMatchObject({ problem: expect.stringMatching(/ends inside a sentence/) });
    expect(cutPassage(TEXT, "You will finally", "the Earth.")).toMatchObject({ problem: expect.stringMatching(/does not follow/) });
    expect(cutPassage(TEXT, "In the Beginning", "made the")).toMatchObject({ problem: expect.stringMatching(/ends inside/) });
    expect(cutPassage("Short. Too short here. And more.", "Too short", "here.")).toMatchObject({ problem: expect.stringMatching(/too short/) });
    const long = `Begin ${"word ".repeat(200)}end.`;
    expect(cutPassage(long, "Begin word", "end.")).toMatchObject({ problem: expect.stringMatching(new RegExp(`past ${PASSAGE_MAX}`)) });
    expect(cutPassage(TEXT, "", "x.")).toMatchObject({ problem: expect.stringMatching(/first words and its last/) });
  });

  it("may begin at a clause his edition ends with a semicolon", () => {
    expect(cutPassage(TEXT, "it is the school", "to know God.")).toMatchObject({ words: "it is the school where reasonable souls learn to know God." });
  });
});

describe("our summary", () => {
  it("is plain, short, and never passes for his", () => {
    expect(digestProblem("St Basil reads the first words as teaching that the world had a beginning, made by God.")).toBeNull();
    expect(digestProblem("")).toMatch(/needed/);
    expect(digestProblem(" Padded. ")).toMatch(/no space/);
    expect(digestProblem("x".repeat(DIGEST_MAX + 1))).toMatch(new RegExp(`${DIGEST_MAX} characters at most`));
    expect(digestProblem("He teaches this — and that.")).toMatch(/no dash/);
    expect(digestProblem("He teaches – this.")).toMatch(/no dash/);
    expect(digestProblem('He calls it "the school of souls".')).toMatch(/quotes no one/);
    expect(digestProblem("He calls it “the school”.")).toMatch(/quotes no one/);
    expect(digestProblem("Purify explains that he means this.")).toMatch(/never Purify's/);
  });
});

describe("a draft into its note", () => {
  const chapter = {
    "1": [
      { author: "St. Basil the Great", work: "Hexaemeron, Homily 1", citation: "NPNF2-08", text: TEXT },
      { author: "St. Hippolytus of Rome", work: "On the Hexaemeron", citation: "ANF05", text: "Ours, of his teaching.", summary: true },
    ],
  };
  const draft = {
    verse: "1",
    n: 0,
    author: "St. Basil the Great",
    digest: "St Basil reads the first words of Scripture as teaching that the world had a beginning and was made with reason.",
    passages: [
      { from: "You will finally discover", to: "to know God." },
      { from: "He first establishes", to: "had a beginning." },
    ],
  };

  it("writes our summary, his lines in his order, and the mark for a priest, and changes nothing else", () => {
    const before = JSON.stringify(chapter);
    const out = applyDraft(chapter, draft, "2026-12-03");
    expect(JSON.stringify(chapter)).toBe(before);
    expect("problem" in out).toBe(false);
    if ("problem" in out) return;
    expect(out.note).toEqual({
      ...chapter["1"][0],
      digest: draft.digest,
      passages: [
        "He first establishes a beginning, so that it might not be supposed that the world never had a beginning.",
        "You will finally discover that the world was not conceived by chance and without reason; it is the school where reasonable souls learn to know God.",
      ],
      review: { status: REVIEW_MARK, drafted: "2026-12-03" },
    });
    // As the brief's own test holds every note: each line his, whole, and long enough to stand.
    for (const words of out.note.passages) {
      expect(TEXT.includes(words)).toBe(true);
      expect(words.trim()).toBe(words);
      expect(words.length).toBeGreaterThan(40);
    }
  });

  it("refuses the wrong note, a summary of ours, a note told already, and lines given twice", () => {
    expect(applyDraft(chapter, { ...draft, n: 1 }, "2026-12-03")).toMatchObject({ problem: expect.stringMatching(/Hippolytus of Rome's, not/) });
    expect(applyDraft(chapter, { ...draft, n: 1, author: "St. Hippolytus of Rome" }, "2026-12-03")).toMatchObject({
      problem: expect.stringMatching(/summary of ours already/),
    });
    expect(applyDraft(chapter, { ...draft, verse: "2" }, "2026-12-03")).toMatchObject({ problem: expect.stringMatching(/no notes at verse 2/) });
    expect(applyDraft(chapter, { ...draft, n: 4 }, "2026-12-03")).toMatchObject({ problem: expect.stringMatching(/no note 4/) });
    const told = { "1": [{ ...chapter["1"][0], digest: "Told." }] };
    expect(applyDraft(told, draft, "2026-12-03")).toMatchObject({ problem: expect.stringMatching(/told briefly already/) });
    expect(applyDraft(told, draft, "2026-12-03", { replace: true })).not.toHaveProperty("problem");
    expect(applyDraft(chapter, { ...draft, passages: [] }, "2026-12-03")).toMatchObject({ problem: expect.stringMatching(/his lines beside it/) });
    expect(applyDraft(chapter, { ...draft, passages: [...draft.passages, ...draft.passages] }, "2026-12-03")).toMatchObject({
      problem: expect.stringMatching(/3 passages at most/),
    });
    expect(
      applyDraft(chapter, { ...draft, passages: [draft.passages[0], { from: "it is the school", to: "to know God." }] }, "2026-12-03"),
    ).toMatchObject({ problem: expect.stringMatching(/share words/) });
    expect(applyDraft(chapter, { ...draft, digest: "A dash — here." }, "2026-12-03")).toMatchObject({ problem: expect.stringMatching(/no dash/) });
    expect(applyDraft(chapter, draft, "Dec 3")).toMatchObject({ problem: expect.stringMatching(/not a day/) });
  });
});

describe("the tool's trial run", () => {
  it("cuts from the real note and writes nothing without --write", () => {
    const file = path.join(process.cwd(), "data/bible/commentary/genesis/1.json");
    const hash = () => createHash("sha256").update(readFileSync(file)).digest("hex");
    const before = hash();
    const drafts = path.join(mkdtempSync(path.join(tmpdir(), "brief-")), "drafts.json");
    writeFileSync(
      drafts,
      JSON.stringify([
        {
          book: "genesis",
          chapter: 1,
          verse: "1",
          n: 0,
          author: "St. Basil the Great",
          digest: "A trial summary, never written: St Basil teaches that the world had a beginning.",
          passages: [{ from: "He first establishes a beginning,", to: "never had a beginning." }],
        },
      ]),
    );
    // Genesis 1:1 is told now (the summaries job, 2026-12-03), so the trial asks to tell it again:
    // without --write, even --replace only says what it would write.
    const out = execFileSync("node", ["scripts/commentary-brief.mjs", "apply", drafts, "--replace"], { encoding: "utf8" });
    expect(out).toContain("| He first establishes a beginning, so that it might not be supposed that the world never had a beginning.");
    expect(out).toContain("Nothing written: --write writes them.");
    expect(hash()).toBe(before);
  });
});
