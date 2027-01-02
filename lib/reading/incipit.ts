import { num } from "@/lib/saints/parts";

/**
 * The name of a chapter that has none: its own first words (N24; he photographed The Abgar Documents, whose twenty
 * chapters stood as twenty bare numbers). It is how a hymn and a psalm were always called, "O Gladsome Light", "Blessed
 * is the man": the words are the book's own, whole, and never cut with dots.
 *
 * They end where the sentence itself takes a breath, at the last stop inside ROOM letters, so a name is a phrase and not
 * a slice: "There are two ways, one of life and one of death". A sentence with no stop that soon runs on to its first.
 *
 * Pure, and held over every chapter of the library by lib/reading/__tests__/incipit.test.ts.
 */

/** The most letters a name takes before it looks for a place to end. Two lines and a half on a phone. */
export const ROOM = 88;
/** The most of a title a list shows: three lines on a phone. */
export const TITLE_ROOM = 110;
/** Fewer than these say nothing by themselves ("But for the rest"), so the phrase goes on to its next breath. */
const LEAST = 30;
/** As far as a sentence with no stop is followed. */
const FAR = 170;
/** No more of a paragraph than this is looked at: a name is made for every chapter of a work as its contents open. */
const READ = 600;

/** What an edition prints before a chapter's first word: "5.", "XVIII.", "§54.", "(3)", and a commentary's verses, "45-48." */
const NUMBER = /^(?:[§(\[]\s*)?(?:\d{1,4}(?:\s?[-\u2013]\s?\d{1,4})?|[IVXLCDM]{1,8})(?:[)\].:]|\.\s*[-\u2013\u2014]+)+\s*/;
/** Where a sentence with no stop may end: before the clause that only adds to it. */
const ADDS = /\s(?=(?:because|which|who|whom|whose|that|when|where|whereas|while|so that|lest|unless|although|though|since)\s)/g;
/** Words a name never ends on: what they lead to has been left off. */
const LEADS = /[\s,;:]+(?:and|but|or|nor|for|that|which|who|whom|as|if|when|to|of|in|on|at|by|from|with|over|under|into|upon|through|the|a|an|his|her|their|our|my|this|these|those|so|then|says|say|saying)$/iu;
/** An edition prints a chapter's first word in capitals ("VERY numerous", "I PERCEIVE you"). Names stay as they are. */
const LOUD = /^((?:[IAO]\s)?)(\p{Lu}{2,}(?:['’]\p{Lu}+)?)(?=\s)/u;
const NAMES = new Set(["LORD", "GOD", "JESUS", "CHRIST"]);
/** A short form whose full stop ends nothing. */
const SHORT = /(?:^|[\s("“'‘])(?:S|SS|St|Sts|Mt|Mr|Dr|Fr|Rev|cf|viz|i\.e|e\.g|c|ch|chap|v|vv|ver|Ps|Gen|Ex|Lev|Num|Deut|Matt|Mk|Lk|Jn|Rom|Cor|Gal|Eph|Phil|Col|Thess|Tim|Tit|Heb|Pet|Isa|Jer|Prov|[A-Z])$/;
const DASH = /[\u2012-\u2015]/;

/** How many letters at the start are the edition's own number; 0 where it prints none. */
export function editionNumber(text: string): number {
  return NUMBER.exec(text)?.[0].length ?? 0;
}

/**
 * How many letters at a chapter's start only say its number again: "5. To speak of and admire him fully", under "Chapter 5"
 * (his yes of December 26, 2026: the edition's own "5." is left off the page). The words stay whole for a copy, a search and
 * a highlight's place (components/reading/MarkedText.tsx, `hush`); they are not drawn. A paragraph's own number in a
 * chapter of several, and the verses a homily is on ("45-48."), say something else and stay.
 */
export function saidAgain(text: string, n: number): number {
  const number = NUMBER.exec(text)?.[0] ?? "";
  const said = number.match(/\d+|[IVXLCDM]+/g) ?? [];
  return said.length === 1 && num(said[0]) === n ? number.length : 0;
}

/** Where the text can stop: the index one past the last letter kept, and whether the stop itself is kept. */
function stops(text: string, far: number): { end: number; full: boolean }[] {
  const out: { end: number; full: boolean }[] = [];
  for (let i = 1; i < Math.min(text.length, far); i++) {
    const c = text[i];
    if (DASH.test(c) || c === "…" || (c === "(" && i > 1)) {
      out.push({ end: i, full: false });
      continue;
    }
    if (!",;:.!?".includes(c)) continue;
    const after = /^["'”’)\]]*(\s|$)/.exec(text.slice(i + 1));
    // "4,000", "9:15", "i.e.": a stop inside a word or a number is none.
    if (!after) {
      if (!DASH.test(text[i + 1] ?? "")) continue;
    }
    if (c === "." && SHORT.test(text.slice(0, i))) continue;
    // A question and a cry keep their mark, and the quotation marks that close on them.
    const marked = c === "!" || c === "?";
    const closes = /^["'”’)\]]*/.exec(text.slice(i + 1))?.[0].length ?? 0;
    out.push({ end: marked ? i + 1 + closes : i, full: marked || c === "." });
  }
  return out;
}

/** The first word in the letters it is spoken in. */
function quieter(words: string): string {
  return words.replace(LOUD, (all, before: string, word: string) => (NAMES.has(word) ? all : before + (before ? word.toLowerCase() : word[0] + word.slice(1).toLowerCase())));
}

/** Quotation marks and brackets that open and never close, or close what was never opened, are left off. */
function balanced(words: string): string {
  let out = words;
  for (const [open, close] of [["“", "”"], ["(", ")"], ["[", "]"]] as const) {
    const opened = out.split(open).length - 1;
    const closed = out.split(close).length - 1;
    if (opened > closed) {
      const at = out.lastIndexOf(open);
      // What an unclosed bracket holds is an aside: the name ends before it, unless it opens the name.
      out = open !== "“" && at > LEAST ? out.slice(0, at) : out.slice(0, at) + out.slice(at + 1);
    } else if (closed > opened) {
      const at = out.indexOf(close);
      out = out.slice(0, at) + out.slice(at + 1);
    }
  }
  if ((out.split('"').length - 1) % 2 === 1) out = out.replace('"', "");
  out = out.replace(/[\s,;:.\u2012-\u2015-]+$/u, "").trim();
  while (LEADS.test(out)) out = out.replace(LEADS, "").replace(/[\s,;:]+$/u, "");
  return out;
}

/** The first words of a text, as its name; null for a text with no words. */
export function incipit(text: string, room: number = ROOM): string | null {
  const whole = text.slice(0, READ).replace(/\s+/g, " ").trim();
  const after = quieter(whole.slice(editionNumber(whole)).trim());
  // An edition's own "..." is a gap in its text, and a name never ends on one.
  const gap = after.search(/…|\.\.\./);
  const said = gap >= LEAST ? after.slice(0, gap).trim() : after;
  if (!/\p{L}/u.test(said)) return null;
  if (said.length <= room) return balanced(said) || null;
  const all = stops(said, FAR).filter((s) => s.end >= LEAST);
  const near = all.filter((s) => s.end <= room);
  // A whole sentence before a part of one; then as much of the sentence as the room holds.
  const pick = near.filter((s) => s.full).at(-1) ?? near.at(-1);
  if (pick) return balanced(said.slice(0, pick.end)) || null;
  // None so soon: the sentence without the clause that only adds to it, else on to its first stop.
  const adds = [...said.slice(0, room + 24).matchAll(ADDS)].map((m) => m.index).filter((at) => at >= 36);
  const end = adds.at(-1) ?? all[0]?.end ?? said.slice(0, room + 1).lastIndexOf(" ");
  return balanced(said.slice(0, end)) || null;
}

/**
 * A title short enough for a list: whole up to `room`, else its first clauses, ended where the title itself pauses. Some
 * run to 260 letters ("Of the three kinds of monks, and how the fourth ..."). The chapter's own head shows it whole.
 */
export function inShort(title: string, room: number = TITLE_ROOM): string {
  const said = title.replace(/\s+/g, " ").trim().replace(/[.;:,]+$/, "");
  if (said.length <= room) return said;
  const all = stops(said, said.length).filter((s) => s.end >= LEAST);
  const end = all.filter((s) => s.end <= room).at(-1)?.end ?? all[0]?.end;
  return end ? balanced(said.slice(0, end)) || said : said;
}
