import "server-only";
import fs from "node:fs/promises";
import path from "node:path";

import type { Cite } from "../citations/cite";
import type { CommentaryAt } from "./commentaryWorks";

export type Token = {
  /** Greek word as it appears in the source text. */
  w: string;
  /** Strong's number (e.g. "25" for ἀγαπάω). Absent on punctuation or LXX
   *  words not in the shared NT-derived index. */
  s?: string;
  /** Morphology code (e.g. "V-AAI-3S"). NT tokens have this. LXX tokens
   *  don't yet (parse data is harder to source for the Septuagint). */
  p?: string;
};
export type Verse = {
  n: number;
  text: string;
  /** Word-by-word tokens with Strong's + parse. Present on tagged NT chapters,
   *  absent on untagged OT (Greek LXX) chapters. */
  tokens?: Token[];
};
export type Chapter = {
  book: string;
  name: string;
  chapter: number;
  verses: Verse[];
  source: string;
};

const DATA_DIR = path.join(process.cwd(), "data", "bible");

export async function loadChapter(
  bookSlug: string,
  chapter: number,
): Promise<Chapter | null> {
  try {
    const file = path.join(DATA_DIR, bookSlug, `${chapter}.json`);
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as Chapter;
  } catch {
    return null;
  }
}

/**
 * Loads a contiguous verse range from a chapter. Used by the daily readings
 * panel on the calendar to render the appointed Epistle and Gospel inline.
 * The book name is returned for display alongside the verses.
 */
export async function loadVerseRange(
  bookSlug: string,
  chapter: number,
  from: number,
  to: number,
): Promise<{ name: string; verses: Verse[] } | null> {
  const ch = await loadChapter(bookSlug, chapter);
  if (!ch) return null;
  const verses = ch.verses.filter((v) => v.n >= from && v.n <= to);
  return { name: ch.name, verses };
}

/**
 * Loads the original-language (Greek NT or Greek LXX OT) text for a chapter.
 * Returns null if the chapter has no original-language file. Same shape as
 * loadChapter so the reader can treat it interchangeably.
 *
 * Susanna and Bel used to be named here as known gaps. They are Daniel 13
 * and 14 now (scripts/fetch-daniel-additions.mjs); a null from this function
 * means a genuinely absent file, not a section we chose not to ship.
 */
export async function loadOriginal(
  bookSlug: string,
  chapter: number,
): Promise<Chapter | null> {
  try {
    const file = path.join(
      DATA_DIR,
      "original",
      bookSlug,
      `${chapter}.json`,
    );
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as Chapter;
  } catch {
    return null;
  }
}

export type EnglishTaggedChapter = {
  book: string;
  chapter: number;
  verses: { n: number; tokens: Token[] }[];
};

/**
 * Loads KJV English with Strong's tags per word. Used by the Interlinear
 * column to highlight the English word that maps to the hovered Greek word.
 * Returns null when no tagged English file exists (currently NT only).
 *
 * Defensively scrubs ingestion artifacts (`<em>` italic markers, orphan
 * `G####]` Strong's-bracket fragments) so the UI is robust even if a stale
 * data file slips through.
 */
export async function loadEnglishTagged(
  bookSlug: string,
  chapter: number,
): Promise<EnglishTaggedChapter | null> {
  try {
    const file = path.join(
      DATA_DIR,
      "english-tagged",
      bookSlug,
      `${chapter}.json`,
    );
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw) as EnglishTaggedChapter;
    parsed.verses = parsed.verses.map((v) => ({
      n: v.n,
      tokens: scrubTokens(v.tokens),
    }));
    return parsed;
  } catch {
    return null;
  }
}

function scrubTokens(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (const t of tokens ?? []) {
    let w = (t.w ?? "").trim();
    w = w.replace(/<\/?[a-zA-Z][^>]*>/g, "");
    w = w.replace(/\[G\d+\]?/g, "").replace(/G\d+\]/g, "");
    w = w.replace(/[<>]/g, "").trim();
    if (!w) continue;
    out.push(t.s ? { w, s: t.s, ...(t.p ? { p: t.p } : {}) } : { w });
  }
  return out;
}

export type CrossRef = { display: string; votes: number };
export type ChapterCrossRefs = Record<string, CrossRef[]>;

export async function loadCrossRefs(
  bookSlug: string,
  chapter: number,
): Promise<ChapterCrossRefs> {
  try {
    const file = path.join(DATA_DIR, "cross-refs", bookSlug, `${chapter}.json`);
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as ChapterCrossRefs;
  } catch {
    return {};
  }
}

/** The verses that begin a paragraph in a chapter (1.7: paragraph view). */
export async function loadParagraphStarts(bookSlug: string, chapter: number): Promise<number[]> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, "paragraphs.json"), "utf8");
    return (JSON.parse(raw) as Record<string, Record<string, number[]>>)[bookSlug]?.[String(chapter)] ?? [];
  } catch {
    return [];
  }
}

/** Who wrote a book, when, and what it is, in a line each (1.7: "Before you read"). */
export type IntroFacts = { by: string; when: string; about: string };

export async function loadIntroFacts(bookSlug: string): Promise<IntroFacts | null> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, "intros", "facts.json"), "utf8");
    return (JSON.parse(raw) as { books: Record<string, IntroFacts> }).books[bookSlug] ?? null;
  } catch {
    return null;
  }
}

export async function loadIntro(bookSlug: string): Promise<string | null> {
  try {
    const file = path.join(DATA_DIR, "intros", `${bookSlug}.md`);
    return await fs.readFile(file, "utf8");
  } catch {
    return null;
  }
}

/**
 * A quotation in a book's introduction and where it stands (1.8): the words
 * as the introduction writes them, and their place in the app's Bible, or
 * the plain word that they are not that Bible's, or not yet traced
 * (data/bible/intros/quotes.json, held by lib/citations/__tests__/quotes.test.ts).
 */
export type IntroQuote = { words: string; cite: Cite };

export async function loadIntroQuotes(bookSlug: string): Promise<IntroQuote[]> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, "intros", "quotes.json"), "utf8");
    return (JSON.parse(raw) as Record<string, IntroQuote[]>)[bookSlug] ?? [];
  } catch {
    return [];
  }
}

export type CommentaryNote = {
  author: string;
  work: string;
  citation: string;
  /**
   * Where the note begins in the library's copy of its work, for a note cut
   * from a work the library holds (1.8, scripts/place-commentary.mjs): the
   * rail names the place exactly and opens it (lib/bible/commentaryWorks.ts).
   */
  at?: CommentaryAt;
  /**
   * The note is our own summary of his teaching, not his words (1.8): its
   * line says so where it would name his edition (lib/bible/commentaryWorks.ts).
   */
  summary?: true;
  text: string;
  /**
   * Where the note stops in the middle of his sentence, the words that end it,
   * as his edition prints them after the next verse's heading (2.0, build 102
   * note 3, lib/bible/noteEnds.ts): "What is this? That" runs on into "The law
   * was given by Moses". Kept apart from `text`, which stays the library's
   * words whole so the apps carry them once; read the two with noteWords.
   */
  runsOn?: string;
  /**
   * An optional editorial digest: one or two sentences, third person, in
   * Purify's voice, saying what the Father is arguing here. Never a paraphrase
   * presented as his words, which docs/editorial-standards.md forbids
   * absolutely; a summary ABOUT the text, which the same document permits.
   *
   * Optional on purpose. Most notes will not have one for a long time, and a
   * note without a digest renders exactly as it does today rather than showing
   * an empty label.
   */
  digest?: string;
  /**
   * His own lines that say what the digest says (2.0, components/bible/NoteBrief.tsx):
   * each cut whole from `text`, word for word, as his edition prints them
   * (lib/bible/__tests__/noteBrief.test.ts). With a digest, the note is told
   * briefly: our plain words, then these, and Continue reading opens the whole.
   * Kept whole in the apps' files, where `text` may be left to the library's.
   */
  passages?: string[];
  /**
   * Where our summary and its passages stand with a priest (2.0; his yes of
   * 2026-12-02: the summaries ship marked, and stay marked until a priest has
   * read them). Ours only: a reader never sees it (docs/editorial-standards.md,
   * item 27), and Admin's clergy review list finds it (lib/admin/reviewQueue.ts).
   * Every note with a digest carries one (lib/bible/__tests__/noteBrief.test.ts).
   */
  review?: NoteReview;
};
/** A summary waiting for a priest, from the day it was drafted; or read by one, on the day he read it. */
export type NoteReview =
  | { status: "awaiting-clergy-review"; drafted: string; basis?: string }
  | { status: "reviewed"; on: string };
export type ChapterCommentary = Record<string, CommentaryNote[]>;

export async function loadCommentary(
  bookSlug: string,
  chapter: number,
): Promise<ChapterCommentary> {
  try {
    const file = path.join(DATA_DIR, "commentary", bookSlug, `${chapter}.json`);
    const raw = await fs.readFile(file, "utf8");
    const notes = JSON.parse(raw) as ChapterCommentary;
    return raw.includes('"review"') ? withoutReview(notes) : notes;
  } catch {
    return {};
  }
}

/**
 * A chapter's notes without their marks for a priest. The mark is ours and stays
 * in the data file (docs/editorial-standards.md, item 27): every page and every
 * app file takes its notes through loadCommentary, so none carries it. Pure.
 */
export function withoutReview(notes: ChapterCommentary): ChapterCommentary {
  const out: ChapterCommentary = {};
  for (const [verse, list] of Object.entries(notes))
    out[verse] = list.map((note) => {
      if (!("review" in note)) return note;
      const shown = { ...note };
      delete shown.review;
      return shown;
    });
  return out;
}
