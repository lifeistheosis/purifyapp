// Build 102 note 3, the owner, 2026-12-04: "Clicking continue reading actually
// is very buggy in terms of it revealing the text and unrevealing the text."
//
// Opened all the way, St John Chrysostom's note on John 1:16 stopped at "What
// is this? That": the notes were cut where the edition's next verse heading
// begins, and in 866 of them the sentence ran on into that verse. Each now ends
// in his edition's own words (`runsOn`, scripts/commentary-run-on.mjs), the
// sheet's card and the desktop rail read them with the note, and the few the
// library cannot end are named here. Each test fails on the code of build 102.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { CommentaryNote } from "../load";
import { CLOSES, RUN_ON_MAX, noteWords, pastLabels, runOnOf } from "../noteEnds";

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

type Where = { where: string; note: CommentaryNote };
const notes: Where[] = [];
const DIR = join(ROOT, "data/bible/commentary");
for (const book of readdirSync(DIR, { withFileTypes: true })) {
  if (!book.isDirectory()) continue;
  for (const file of readdirSync(join(DIR, book.name))) {
    const doc = JSON.parse(readFileSync(join(DIR, book.name, file), "utf8")) as Record<string, CommentaryNote[]>;
    for (const [verse, list] of Object.entries(doc)) {
      if (!Array.isArray(list)) continue;
      for (const note of list) notes.push({ where: `${book.name} ${file.replace(".json", "")}:${verse} ${note.author}`, note });
    }
  }
}

const works = new Map<string, { sections: { n: number; paragraphs: string[] }[] }>();
function sectionText(work: string, n: number): string {
  if (!works.has(work)) works.set(work, JSON.parse(read(`data/saints/${work}.json`)));
  const found = works.get(work)!.sections.filter((s) => s.n === n);
  return found.length === 1 ? found[0].paragraphs.join("\n\n") : "";
}
const flat = (s: string) => s.replace(/\s+/g, " ").trim();

// Notes the library holds that stay open, each for its reason.
const OPEN_IN_THE_LIBRARY = new Set([
  // The edition opens the verse's quotation and never closes it, so where the verse ends is not printed.
  "2-corinthians 10:7 St. John Chrysostom",
  "2-corinthians 13:5 St. John Chrysostom",
  "john 3:6 St. John Chrysostom",
  "romans 5:18 St. John Chrysostom",
  "romans 10:5 St. John Chrysostom",
  // The edition itself breaks off: St Cyril's lost books on John, and a gap the manuscript of his Luke has.
  "john 5:30 St. Cyril of Alexandria",
  "john 12:42 St. Cyril of Alexandria",
  "john 14:24 St. Cyril of Alexandria",
  "luke 13:6 St. Cyril of Alexandria",
]);
// Notes from editions the library does not hold (the Catena Aurea, St Victorinus, St Augustine on the Psalms): left as the import has them until those editions are read. Counted, so a new one is seen.
const OPEN_OUTSIDE_THE_LIBRARY = 63;

describe("every Father's note ends", () => {
  it("on a sentence's end, a quotation's close, a colon or a semicolon, counting the words its sentence runs on into", () => {
    const open = notes.filter(({ note }) => note.text && !CLOSES.test(noteWords(note).trimEnd()));
    const inLibrary = open.filter(({ note }) => note.at).map(({ where }) => where);
    expect(inLibrary.sort()).toEqual([...OPEN_IN_THE_LIBRARY].sort());
    expect(open.filter(({ note }) => !note.at).length).toBeLessThanOrEqual(OPEN_OUTSIDE_THE_LIBRARY);
  });

  it("John 1:16 as he saw it: \"What is this? That\" runs on into the law given by Moses", () => {
    const john = notes.find(({ where, note }) => where.startsWith("john 1:16 ") && note.text.endsWith("What is this? That"));
    expect(john?.note.runsOn).toBe('"The law was given by Moses, but grace and truth came by Jesus Christ."');
    expect(noteWords(john!.note).endsWith('What is this? That "The law was given by Moses, but grace and truth came by Jesus Christ."')).toBe(true);
  });

  it("in his edition's words: what it prints after the note, past only the editor's labels, to the end of the sentence", () => {
    const ran = notes.filter(({ note }) => note.runsOn);
    expect(ran.length).toBeGreaterThan(780);
    for (const { where, note } of ran) {
      const runsOn = note.runsOn!;
      expect(CLOSES.test(runsOn), where).toBe(true);
      expect(runsOn.length, where).toBeLessThanOrEqual(RUN_ON_MAX);
      expect(CLOSES.test(note.text.trimEnd()), `${where} ended already`).toBe(false);
      expect(note.at, where).toBeTruthy();
      const body = flat(sectionText(note.at!.work, note.at!.section));
      const tail = flat(note.text).slice(-70);
      const at = body.indexOf(tail);
      expect(at, `${where}: its words are not in its section`).toBeGreaterThanOrEqual(0);
      expect(pastLabels(body.slice(at + tail.length)).words.startsWith(runsOn), where).toBe(true);
    }
  });
});

describe("how far a sentence runs on", () => {
  it("passes the editor's labels: a verse's number, a section's, a chapter's", () => {
    expect(pastLabels(' [5.] Ver. 26. "And whether one member"')).toEqual({ labels: "[5.] Ver. 26.", words: '"And whether one member"' });
    expect(pastLabels(' Ver. 9. 10. "We know in part"').words).toBe('"We know in part"');
    expect(pastLabels(' Ver. 7, 8, 9. "Now I pray"').words).toBe('"Now I pray"');
    expect(pastLabels(" Ver.3. His substance also").words).toBe("His substance also");
    expect(pastLabels(" C. xxi. Ver. 2. Hear I pray you").words).toBe("Hear I pray you");
    expect(pastLabels(" 1:52. He hath put down").words).toBe("He hath put down");
    expect(pastLabels(" given by him alone").labels).toBe("");
  });

  it("a verse quoted: through its close, where it ends the verse or comes to a colon", () => {
    expect(runOnOf('"Is Christ divided." What he saith comes to this', true)).toBe('"Is Christ divided."');
    expect(runOnOf('"Do we provoke the Lord to jealousy? are we stronger than He?" i.e., "Are we tempting Him', true)).toBe(
      '"Do we provoke the Lord to jealousy? are we stronger than He?"',
    );
    expect(runOnOf('"Already ye are filled, already ye are rich:" that is, ye want nothing', true)).toBe('"Already ye are filled, already ye are rich:"');
    // A quotation he breaks with "saith he" runs on to the sentence's end.
    expect(runOnOf('"If one of them biddeth you," saith he, "to a feast, eat." For what', true)).toBe('"If one of them biddeth you," saith he, "to a feast, eat."');
  });

  it("St Gregory's Morals: the verse unquoted, to the number of his next section", () => {
    expect(runOnOf("Whence comest thou? 40. In the day Satan is demanded", true)).toBe("Whence comest thou?");
    expect(runOnOf("Behold, all that he hath is in thy power; only upon himself put not forth thine hand. So Satan went forth. 18. For", true)).toBe(
      "Behold, all that he hath is in thy power; only upon himself put not forth thine hand. So Satan went forth.",
    );
    expect(runOnOf("In all this Job sinned not, nor charged God foolishly: 88. In that the mind", true)).toBe("In all this Job sinned not, nor charged God foolishly:");
  });

  it("otherwise to the first sentence's end outside a quotation, never at an abbreviation", () => {
    expect(runOnOf("And God both raised up the Lord, and will raise up us also through His power. Do you perceive", true)).toBe(
      "And God both raised up the Lord, and will raise up us also through His power.",
    );
    expect(runOnOf('given by him alone, as St. Paul says, "I see men as trees, walking." And', false)).toBe('given by him alone, as St. Paul says, "I see men as trees, walking."');
  });

  it("and nowhere when the edition never closes its quotation or no end comes soon enough", () => {
    expect(runOnOf('"Marvel not that I said unto thee, Ye must be born again. For by saying, "Marvel not," He indicates', true)).toBeNull();
    expect(runOnOf(`and so ${"on and ".repeat(200)}at last.`, false)).toBeNull();
    expect(runOnOf("", false)).toBeNull();
  });
});

describe("the card and the rail read the note with the words that end it", () => {
  it("joined by one space", () => {
    expect(noteWords({ text: "What is this? That", runsOn: '"The law was given."' })).toBe('What is this? That "The law was given."');
    expect(noteWords({ text: "Whole." })).toBe("Whole.");
  });

  it("in the Fathers' sheet and in the desktop rail", () => {
    const sheet = read("components/bible/MobileCommentarySheet.tsx");
    expect(sheet).toContain("const words = noteWords(note);");
    expect(sheet).toContain("const paragraphs = paragraphsOf(words);");
    expect(sheet).not.toContain("paragraphsOf(note.text)");
    const rail = read("components/bible/StudyRail.tsx");
    expect(rail).toContain("text={noteWords(it)}");
    expect(rail).toContain("text={noteWords(g.items[0])}");
    expect(rail).not.toMatch(/text=\{(?:it|g\.items\[0\])\.text\}/);
  });
});
