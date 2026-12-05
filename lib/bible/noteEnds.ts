// Where a Father's note ends, and the words his sentence runs on into
// (2.0, build 102 note 3).
//
// The owner, 2026-12-04: "Clicking continue reading actually is very buggy in
// terms of it revealing the text and unrevealing the text." Part of what he
// saw was the words themselves: John 1:16's note from St John Chrysostom
// opened all the way and stopped at "What is this? That". The notes were cut
// from the library's copy of each edition where the next verse's heading
// begins ("Ver. 17."), and in 866 of 16,287 notes the homilist's sentence runs
// on into that verse: "What is this? That" the law was given by Moses. So a
// note keeps its words as they were cut (they are the library's, which the
// apps carry once, lib/bible/chapterExtras.ts), and `runsOn` holds the words
// that end his sentence, as the same edition prints them after its heading.
// scripts/commentary-run-on.mjs finds them; lib/bible/__tests__/noteEnds.test.ts
// holds every note to ending.

/** A note's words end when they close: a sentence's end, a quotation's or a bracket's close, a colon or a semicolon. */
export const CLOSES = /[.!?;:"”’')\]»…]$/;

/** The words a reader reads: the note's own, then the words its sentence runs on into, where it does. */
export function noteWords(note: { text: string; runsOn?: string }): string {
  return note.runsOn ? `${note.text} ${note.runsOn}` : note.text;
}

/**
 * The editor's labels between a note's end and the words that end its
 * sentence, as the editions print them: a verse's number ("Ver. 17.",
 * "Ver. 9. 10.", "Ver. 7, 8, 9.", "Ver.3."), a section's ("[5.]"), a
 * chapter's ("C. xxi."), and a chapter and verse in St Cyril on Luke ("1:52.").
 */
export const LABEL = /^\s*(?:\[\d+\.?\]|C\.\s*[ivxlc]+\.|Ver(?:se)?s?\.\s*\d+(?:\s*[.,\-–]\s*\d+)*\.?|\d+:\d+(?:\s*[-–]\s*\d+)?\.)/i;

/** The words that follow a note in its edition, and the editor's labels passed over before them. */
export function pastLabels(rest: string): { labels: string; words: string } {
  let words = rest;
  let labels = "";
  for (let m = LABEL.exec(words); m; m = LABEL.exec(words)) {
    words = words.slice(m[0].length);
    labels += m[0];
  }
  return { labels: labels.trim(), words: words.replace(/\s+/g, " ").trim() };
}

/** Longest run on the rule will take: a verse or two, never a page of the commentary. */
export const RUN_ON_MAX = 900;

// The word before a full stop that does not end a sentence.
const ABBREVIATION =
  /(?:^|[\s(“"‘[])(?:St|Sts|S|Ver|ver|Verse|ch|Ch|chap|Chap|viz|cf|Cf|c|&c|i\.e|e\.g|ib|ibid|Ibid|Gen|Ex|Exod|Lev|Num|Deut|Matt|Mat|Ps|Psa|Prov|Isa|Is|Jer|Ezek|Dan|Hos|Rom|Cor|Gal|Eph|Phil|Col|Thess|Tim|Tit|Heb|Rev|Apoc|Mr|Dr|vol|p|pp|[A-Z])$/;
const CLOSERS = "\"”’')]";
const OPENER = { '"': '"', "“": "”" } as const;

/**
 * The words that end the sentence a note stops in, from the words its edition
 * prints after it (labels already passed): the verse quoted, through its close
 * where the quotation ends the sentence; the unquoted verse of St Gregory's
 * Morals, up to the number of his next section; otherwise up to the first
 * sentence's end outside any quotation. Null where no end comes soon enough.
 */
export function runOnOf(words: string, afterVerseLabel: boolean): string | null {
  const s = words.slice(0, RUN_ON_MAX + 1);
  if (!s) return null;
  const open = OPENER[s[0] as keyof typeof OPENER];
  if (open) {
    const close = s.indexOf(open, 1);
    if (close > 0) {
      // A verse quoted to its end, or to a colon or a semicolon where his gloss begins ("already ye are rich:" that is, ...).
      if (/[.?!:;]$/.test(s.slice(0, close))) return s.slice(0, close + 1);
      if (/^[.?!]/.test(s.slice(close + 1))) return s.slice(0, close + 2);
    }
  } else if (afterVerseLabel) {
    // The Morals print the verse unquoted and number the section after it ("Whence comest thou? 40. In the day").
    const section = /(?<=[.?!:;]["”’]?)\s+\d{1,3}\.\s/.exec(s);
    if (section && section.index <= RUN_ON_MAX) return s.slice(0, section.index);
  }
  let depth = 0;
  let straight = false;
  for (let i = 0; i < s.length && i < RUN_ON_MAX; i++) {
    const c = s[i];
    if (c === "“") depth++;
    else if (c === "”") depth = Math.max(0, depth - 1);
    else if (c === '"') straight = !straight;
    if (!".?!".includes(c)) continue;
    if (c === "." && ABBREVIATION.test(s.slice(0, i))) continue;
    let j = i + 1;
    let d = depth;
    let st = straight;
    while (j < s.length && CLOSERS.includes(s[j])) {
      if (s[j] === "”") d = Math.max(0, d - 1);
      else if (s[j] === '"') st = !st;
      j++;
    }
    if (d > 0 || st) continue;
    if (j >= s.length) return s.length <= RUN_ON_MAX ? s.slice(0, j) : null;
    if (s[j] !== " ") continue;
    if (!/^["“‘([]?[A-Z0-9]/.test(s.slice(j + 1))) continue;
    return s.slice(0, j);
  }
  return null;
}
