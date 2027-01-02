import "server-only";

import { SAINTS } from "@/lib/saints/saints";

import { allCards } from "./cards";
import { PASSAGES } from "./collections";
import { shown, type ShownPassage } from "./collectionView";
import { COLLECTION_SLUGS, type CollectionSlug } from "./feelings";
import { OPENINGS } from "./openings";
import { VOICES } from "./voices";

/**
 * What the Library's front page shows besides its books (N24), read on the server as the room's cards are
 * (lib/reading/cards.ts, buildRoom) and written into the page: the words on the open book, a Father's answer to each
 * feeling, and the Fathers themselves, the one with the most works first.
 */
export type FeelingVoice = { slug: CollectionSlug; count: number; passage: ShownPassage };
export type FatherOnPage = { slug: string; name: string; works: number; iconUrl?: string };
export type LibraryFront = { openings: Record<string, string>; voices: FeelingVoice[]; fathers: FatherOnPage[] };

/** How many Fathers stand on the page: two rows of four on a phone. */
const FATHERS = 8;

export function libraryFront(native: boolean): LibraryFront {
  const openings = Object.fromEntries(Object.entries(OPENINGS).map(([key, o]) => [key, o!.words]));
  const voices = COLLECTION_SLUGS.map((slug) => {
    const passage = PASSAGES[slug].find((p) => p.kind === "father" && `${p.saint}/${p.work}#${p.section}.${p.paragraph}` === VOICES[slug]);
    if (!passage) throw new Error(`The feeling "${slug}" names a passage its collection does not have: ${VOICES[slug]}`);
    return { slug, count: PASSAGES[slug].length, passage: shown(passage) };
  });
  return { openings, voices, fathers: fathersOf(native).slice(0, FATHERS) };
}

/** Everyone who wrote a work in the Library and has his own page, by how many he wrote. */
export function fathersOf(native: boolean): FatherOnPage[] {
  const works = new Map<string, number>();
  for (const c of allCards(native)) if (c.byline === "by" && c.authorSlug) works.set(c.authorSlug, (works.get(c.authorSlug) ?? 0) + 1);
  return SAINTS.filter((s) => works.has(s.slug))
    .map((s) => ({ slug: s.slug, name: s.name, works: works.get(s.slug)!, ...(s.iconUrl ? { iconUrl: s.iconUrl } : {}) }))
    .sort((a, b) => b.works - a.works || a.name.localeCompare(b.name));
}
