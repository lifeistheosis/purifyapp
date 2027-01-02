import "server-only";

import { loadChapter, loadCommentary } from "@/lib/bible/load";
import { chantBySlug, forPage, indexRow } from "@/lib/chants/registry.server";
import type { ChantIndexVariant, ChantLine } from "@/lib/chants/types";
import { SAINTS, type Saint } from "@/lib/saints/saints";
import { PATH_CHANT, PATH_CHURCH, PATH_ROW, PATH_WALL, PATH_WHO } from "./frontPath";

/**
 * What the front page's pieces show, read from the library itself (lib/marketing/frontPath.ts): the Gospel's verses, a
 * Father's words on each, the chant's words and the saints' lines. Nothing here is written for the page.
 */

/** The verses that stand under Read, and which of them is open when the page comes. */
export const PATH_VERSES = { book: "john", chapter: 1, from: 1, to: 5, first: 5 } as const;
/** Who speaks on them, and the work he speaks in. */
export const PATH_FATHER = { slug: "john-chrysostom", work: "homilies-on-john" } as const;

/**
 * Where his words on each verse begin and end in the site's own notes on the chapter: whole sentences of his, cut from
 * them word for word (lib/marketing/__tests__/frontPath.test.ts). The five were chosen by hand, once: each speaks of its
 * own verse, and is understood by someone who has read nothing else.
 */
const SPEAKS: Readonly<Record<number, readonly [from: string, to: string]>> = {
  1: ["If He is Creator of all things, He must be first;", "both creatures and ages, are after Him."],
  2: ["As therefore the expression,", "has declared to us His Co-eternity."],
  3: ["That is to say, that of created things, not one,", "without the power of the Son."],
  4: ["Since when \"life\" has come to be with us,", "and death cannot overcome it."],
  5: ["Therefore do not thou shut thy doors", "and thou shalt enjoy great happiness."],
};

export type PathVerse = {
  n: number;
  text: string;
  /** His words on it, and the homily they are from, named as the library names it. */
  words: string;
  work: string;
};

/** A passage of `text` from where `from` begins to where `to` ends, or null where they are not in it in that order. */
export function between(text: string, from: string, to: string): string | null {
  const a = text.indexOf(from);
  const b = a < 0 ? -1 : text.indexOf(to, a);
  return b < 0 ? null : text.slice(a, b + to.length);
}

let kept: Promise<PathVerse[]> | null = null;

/** The verses with his words on them, read once: the chapter's notes are a megabyte, and the page is made for each visit. */
export function pathVerses(): Promise<PathVerse[]> {
  return (kept ??= readVerses());
}

async function readVerses(): Promise<PathVerse[]> {
  const { book, chapter, from, to } = PATH_VERSES;
  const [text, notes] = await Promise.all([loadChapter(book, chapter), loadCommentary(book, chapter)]);
  const father = saintBySlug(PATH_FATHER.slug);
  // His own words alone: a note that is our summary of him is never quoted as his.
  const his = Object.values(notes).flat().filter((note) => note.author === father?.name && !note.summary);
  const verses: PathVerse[] = [];
  for (const verse of text?.verses ?? []) {
    if (verse.n < from || verse.n > to) continue;
    const [start, end] = SPEAKS[verse.n];
    for (const note of his) {
      const words = between(note.text, start, end);
      if (!words) continue;
      verses.push({ n: verse.n, text: verse.text, words, work: note.work });
      break;
    }
  }
  return verses;
}

export type PathChant = { slug: string; key: string; variant: ChantIndexVariant; lines: ChantLine[]; cover?: { src: string; whole?: string } };

/** The chant under Sing, as its own page shows it, or null where it is no longer kept. */
export function pathChant(): PathChant | null {
  const chant = chantBySlug(PATH_CHANT.slug);
  if (!chant) return null;
  const lines = forPage(chant).variants.find((v) => v.id === PATH_CHANT.variant)?.lines;
  const variant = indexRow(chant).variants.find((v) => v.id === PATH_CHANT.variant);
  return lines && variant ? { slug: chant.slug, key: chant.key, variant, lines, cover: chant.cover && { src: chant.cover.src, whole: chant.cover.whole } } : null;
}

export type PathPictures = Record<(typeof PATH_CHURCH)[number]["picture"], string>;

export type PathSaint = { slug: string; name: string; line: string };

const saintBySlug = (slug: string): Saint | undefined => SAINTS.find((s) => s.slug === slug);

const asShown = (slug: string): PathSaint | null => {
  const saint = saintBySlug(slug);
  return saint ? { slug, name: saint.name, line: PATH_WHO[slug] ?? "" } : null;
};

export function pathFather(): PathSaint {
  return asShown(PATH_FATHER.slug)!;
}

/** Every saint the page can show, once each, the phone's row first and in its order. */
export function pathSaints(): PathSaint[] {
  return [...new Set([...PATH_ROW, ...PATH_WALL.flat()])].flatMap((slug) => asShown(slug) ?? []);
}

/** What each picture under Learn shows (what they are, and whose: docs/licensing/SECTION_MEDIA.md). */
export const pathPictures = (): PathPictures => ({
  chalice: "A silver chalice of the early 7th century, from the church of St. Sergius at Kaper Koraon in Syria: an Apostle with the Gospel, and the Cross",
  evangelist: "St. Matthew writing his Gospel, white-bearded, in a blue tunic, seated on a gold ground beside a desk with his inkwell and tools.",
  apostles: "Icon of the Synaxis of the Twelve Apostles: the apostles standing close together on a gold ground, four of them in front with haloes holding scrolls and books.",
});
