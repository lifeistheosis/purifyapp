/**
 * The Greek behind the words of a World English verse's card (2.1, his N60: "tap a word to see its
 * meaning, plus the Greek"). With Interlinear on, the page draws the Greek beside the verse and the card
 * asks it there (components/bible/WebVerse.tsx). With it off, the page has no Greek: the card reads its
 * own verse's as it rises, as the app's own English does (components/bible/VerseRow.tsx).
 */
import type { WebGreekVerse } from "@/components/bible/WebVerse";

import { loadInterlinear, loadStrongs, loadWebGreek } from "./chapterData";
import type { StrongsEntry } from "./strongs";
import { webWordParts } from "./webGreek";
import { greekFor } from "./wordAlign";

/** A word of the card that opens its Greek: the part of the verse it is, and its place in the Greek. */
export type WebWordGreek = { part: number; greek: number };

/**
 * What each word of the card opens, or null. The card splits its words at the spaces alone, and the page
 * at a dash between two words too ("sins”—he said"), so a word of the card can be two parts: it opens the
 * Greek of the first of them that has any, and the words after it keep their own.
 */
export function webWordsGreek(words: string, greek: Pick<WebGreekVerse, "tokens" | "links"> | undefined): (WebWordGreek | null)[] {
  const parts = webWordParts(words);
  const { tokens, links } = greek ?? {};
  const tags = tokens?.length && links?.length === parts.length ? parts.map((p, k) => ({ w: p.word, s: links[k] ? String(links[k]) : undefined })) : null;
  const out: (WebWordGreek | null)[] = [];
  let joined = false;
  parts.forEach((p, k) => {
    if (!p.word) return;
    if (!joined) out.push(null);
    const g = tags?.[k].s ? greekFor(tags, tokens!, k) : null;
    if (g !== null) out[out.length - 1] ??= { part: k, greek: g };
    joined = p.after === "";
  });
  return out;
}

/** The places in the card of the words that open their Greek: the ones it underlines. */
export const webWordsThatOpen = (words: readonly (WebWordGreek | null)[]): ReadonlySet<number> => new Set(words.flatMap((w, i) => (w ? [i] : [])));

/** One verse's Greek and the lexicon, or null where its chapter has none beside it. */
export async function loadWebGreekVerse(
  book: string,
  chapter: number,
  verse: number,
): Promise<{ greek: Pick<WebGreekVerse, "tokens" | "links">; strongs: Record<string, StrongsEntry> } | null> {
  const places = (await loadWebGreek(book))?.chapters[String(chapter)];
  const run = places?.at.find(([first, last]) => verse >= first && verse <= last);
  const links = places?.links?.[String(verse)];
  if (!run || !links) return null;
  const [first, , appChapter, appFirst] = run;
  const [lines, strongs] = await Promise.all([loadInterlinear(book, appChapter), loadStrongs()]);
  return { greek: { tokens: lines?.tokens[appFirst + (verse - first)], links }, strongs: strongs ?? {} };
}
