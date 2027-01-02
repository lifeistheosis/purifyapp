/**
 * The words one page of the open book holds (N24, components/reading/OpenBook.tsx): whole sentences from the place the
 * reader stopped, as many as the page has room for. A page never ends in dots: where the sentence there is longer than
 * the page, it ends at the last comma, semicolon or colon that fits, as a page of a book ends and the next goes on.
 *
 * Pure, for its test (lib/reading/__tests__/pageWords.test.ts).
 */

/** About what the page holds on a phone of 434 points, in its letters. */
export const PAGE_WORDS = 200;

/** Endings that close no sentence: a name's or a book's short form, a number's. */
const SHORT = /(?:\b(?:St|Sts|SS|Mr|Dr|Fr|Ps|Pss|Gen|Ex|Exod|Lev|Num|Deut|Josh|Judg|Sam|Kgs|Chr|Prov|Eccl|Isa|Jer|Ezek|Dan|Hos|Mic|Zech|Mal|Matt|Mk|Lk|Jn|Rom|Cor|Gal|Eph|Phil|Col|Thess|Tim|Tit|Heb|Jas|Pet|Rev|[Cc]h|[Cc]hap|v|vv|[Cc]f|viz|i\.e|e\.g|etc|vol|p|pp|no|sq|sqq|ib|ibid|lib|cap|tom|op|cit)|\b[A-Z]|\b[ivxlcIVXLC]+|\d)\.$/;

/** The sentences of a text, each where it starts. */
export function sentencesOf(text: string): { at: number; words: string }[] {
  const out: { at: number; words: string }[] = [];
  let from = 0;
  // A stop, whatever closes after it (a quotation mark, a bracket), then a space or the end.
  const stop = /[.!?]+["'”’)\]]*(?=\s|$)/g;
  for (let m = stop.exec(text); m; m = stop.exec(text)) {
    const end = m.index + m[0].length;
    const words = text.slice(from, end);
    if (m[0].startsWith(".") && SHORT.test(text.slice(from, m.index + 1))) continue;
    // What follows begins a sentence: not a small letter ("Ah! what love").
    const next = /\S/.exec(text.slice(end));
    if (next && /\p{Ll}/u.test(next[0])) continue;
    push(words);
    from = end;
  }
  if (text.slice(from).trim()) push(text.slice(from));
  return out;

  function push(words: string) {
    const lead = words.length - words.trimStart().length;
    out.push({ at: from + lead, words: words.trim() });
  }
}

/** The end of a clause inside a sentence: a mark that may stand last on a page. */
const CLAUSE = /[,;:](?=\s)/g;

/** Room left on a page that is worth beginning another sentence or paragraph in. */
const WORTH = 60;

/**
 * The page's words, beginning with the sentence that holds the letter at `at`. Every following sentence that still fits
 * comes too, and of the next, where there is room, as much as ends at a clause. A sentence too long for the page is begun
 * nearer the place, at the clause that holds it, and ends at a clause.
 */
export function pageWords(text: string, at = 0, room = PAGE_WORDS): string {
  const clean = text.replace(/\s+/g, " ");
  const all = sentencesOf(clean);
  if (all.length === 0) return "";
  let k = 0;
  while (k + 1 < all.length && all[k + 1].at <= at) k++;
  let words = all[k].words;
  if (words.length > room) {
    // The clause the place is in, when what follows it still fills the page; the sentence's own beginning otherwise.
    const inside = Math.max(0, at - all[k].at);
    let start = 0;
    for (const m of words.matchAll(CLAUSE)) if (m.index + 1 <= inside && words.length - (m.index + 2) >= room * 0.6) start = m.index + 2;
    return toClause(words.slice(start), room);
  }
  let n = k + 1;
  for (; n < all.length && words.length + 1 + all[n].words.length <= room; n++) words = `${words} ${all[n].words}`;
  const left = room - words.length - 1;
  if (n < all.length && left >= WORTH) {
    const begun = toClause(all[n].words, left);
    if (/[,;:]$/.test(begun)) words = `${words} ${begun}`;
  }
  return words;
}

/**
 * A page of running text: a paragraph from the place in it, and where it ends before the page does, the next, as in a book.
 * A line break parts two paragraphs. Nothing stands after a paragraph that was not finished.
 */
export function pageOf(paragraphs: readonly string[], at = 0, room = PAGE_WORDS): string {
  const out: string[] = [];
  let left = room;
  for (const text of paragraphs) {
    const clean = text.replace(/\s+/g, " ").trim();
    const words = pageWords(clean, out.length === 0 ? at : 0, left);
    if (!words) continue;
    out.push(words);
    left -= words.length + 1;
    if (left < WORTH || !clean.endsWith(words)) break;
  }
  return out.join("\n");
}

/** As much of a sentence as the page holds, ending at a clause; at a word where it has none. */
function toClause(words: string, room: number): string {
  if (words.length <= room) return words;
  let end = -1;
  for (const m of words.matchAll(CLAUSE)) {
    if (m.index + 1 > room) break;
    if (m.index + 1 >= room * 0.35) end = m.index + 1;
  }
  if (end > 0) return words.slice(0, end);
  const space = words.lastIndexOf(" ", room);
  return words.slice(0, space > 0 ? space : room);
}
