// The Fathers' notes told briefly (2.0, C15): the pure parts of scripts/commentary-brief.mjs.
//
// A note told briefly is our summary of what the Father teaches at the verse, then the lines
// of his that say it. The summary is ours, and says so. His lines are never typed: they are
// cut from the note's own words, from the first words given to the last, so nothing written
// on the way can stand as his (docs/plans/v2.0/commentary-brief.md; docs/editorial-standards.md,
// items 27, 28 and 34). Each note so written carries the mark for a priest until one has read
// the summary and the lines chosen for it.

export const REVIEW_MARK = "awaiting-clergy-review";
/** The summary's length at most, as lib/bible/__tests__/noteBrief.test.ts holds it. */
export const DIGEST_MAX = 450;
/** A passage is longer than 40 characters (the same test), and short enough to stand beside a verse. */
export const PASSAGE_MIN = 41;
export const PASSAGE_MAX = 900;
export const PASSAGES_MAX = 3;

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Words as a pattern any run of white space in the note answers (a line break in his text is a space in ours). */
export function wordsPattern(words) {
  return words
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(escape)
    .join("\\s+");
}

/** Every place `words` stands in `text` at or after `from`, as [start, end]. */
export function placesOf(text, words, from = 0) {
  const pattern = wordsPattern(words);
  if (!pattern) return [];
  const re = new RegExp(pattern, "g");
  re.lastIndex = from;
  const out = [];
  let m;
  while ((m = re.exec(text))) out.push([m.index, m.index + m[0].length]);
  return out;
}

/** Where a sentence or a clause may begin: the note's start, a line's start, or after its end. */
const BEGINS = /(?:^|[.!?;:]["'’”)\]]*\s+|\n\s*)$/;
/** Where one ends: its own stop, and any closing mark after it. */
const ENDS = /[.!?;:]["'’”)\]]*$/;

/**
 * His lines, cut whole from the note: from the one place its first words stand to the first
 * place its last words end after them. { words, start, end }, or { problem } in plain words.
 */
export function cutPassage(text, from, to) {
  if (typeof from !== "string" || typeof to !== "string" || !from.trim() || !to.trim())
    return { problem: "a passage needs its first words and its last" };
  const starts = placesOf(text, from);
  if (starts.length === 0) return { problem: `"${from}" is not in the note, word for word` };
  if (starts.length > 1) return { problem: `"${from}" stands ${starts.length} times in the note: give more of its first words` };
  const [start, firstEnd] = starts[0];
  const end = placesOf(text, to, start).find(([, e]) => e >= firstEnd)?.[1];
  if (end === undefined) return { problem: `"${to}" does not follow "${from}" in the note` };
  const words = text.slice(start, end);
  if (!BEGINS.test(text.slice(0, start))) return { problem: `"${from}" begins inside a sentence: a passage begins where one begins` };
  if (!ENDS.test(words)) return { problem: `"${to}" ends inside a sentence: a passage ends with its stop` };
  if (words.length < PASSAGE_MIN) return { problem: `a passage of ${words.length} characters is too short to stand alone` };
  if (words.length > PASSAGE_MAX) return { problem: `a passage of ${words.length} characters is past ${PASSAGE_MAX}: choose the lines that say it` };
  return { words, start, end };
}

/** What is wrong with a summary of ours, or null. */
export function digestProblem(digest) {
  if (typeof digest !== "string" || !digest.trim()) return "a summary is needed";
  if (digest !== digest.trim()) return "a summary has no space at its ends";
  if (digest.length > DIGEST_MAX) return `a summary runs to ${DIGEST_MAX} characters at most (this one runs to ${digest.length})`;
  if (/[–—]/.test(digest)) return "a summary has no dash: say it with a comma, a colon or two sentences";
  if (/["“”]/.test(digest)) return "a summary quotes no one: his words are the passages' (editorial standards, item 28)";
  if (/\bPurify\b/.test(digest)) return "a summary is the editorials', never Purify's (editorial standards, item 27)";
  return null;
}

/**
 * One draft into its chapter: { verse, n, author, digest, passages: [{ from, to }] }, where n
 * is the note's place in the verse's list and author its Father, which must agree. The note as
 * it would be written, with its summary, his lines in the order the note has them and the mark
 * for a priest from `today`; or { problem }. Pure: the chapter is not changed.
 */
export function applyDraft(chapter, draft, today, { replace = false } = {}) {
  const list = chapter && typeof chapter === "object" ? chapter[String(draft?.verse)] : undefined;
  if (!Array.isArray(list)) return { problem: `no notes at verse ${draft?.verse}` };
  const note = list[draft.n];
  if (!note) return { problem: `no note ${draft.n} at verse ${draft.verse}` };
  if (note.author !== draft.author) return { problem: `note ${draft.n} at verse ${draft.verse} is ${note.author}'s, not ${draft.author}'s` };
  if (note.summary === true) return { problem: "this note is a summary of ours already: nothing in it can stand as his" };
  if (note.digest && !replace) return { problem: "this note is told briefly already (--replace writes it again)" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) return { problem: `"${today}" is not a day` };
  const wrong = digestProblem(draft.digest);
  if (wrong) return { problem: wrong };
  if (!Array.isArray(draft.passages) || draft.passages.length === 0) return { problem: "a summary stands with his lines beside it" };
  if (draft.passages.length > PASSAGES_MAX) return { problem: `${PASSAGES_MAX} passages at most` };
  const cuts = [];
  for (const p of draft.passages) {
    const cut = cutPassage(note.text, p?.from, p?.to);
    if (cut.problem) return { problem: cut.problem };
    cuts.push(cut);
  }
  cuts.sort((a, b) => a.start - b.start);
  for (let i = 1; i < cuts.length; i++)
    if (cuts[i].start < cuts[i - 1].end) return { problem: "two passages share words: give each its own lines" };
  return {
    note: { ...note, digest: draft.digest, passages: cuts.map((c) => c.words), review: { status: REVIEW_MARK, drafted: today } },
  };
}
