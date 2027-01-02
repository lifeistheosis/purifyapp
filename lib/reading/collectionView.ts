import "server-only";

import type { ShownCite } from "@/lib/citations/cite";
import { shownCite } from "@/lib/citations/shown";

import { READING_ICON_ONLY, writerOf } from "@/lib/calendar/readingWriters";
import { isCarried } from "@/lib/media/carried";
import { getSaint } from "@/lib/saints/saints";
import { SITE_URL } from "@/lib/site";

import { FEELING_COVERS } from "./authorCovers";
import { allCards } from "./cards";
import { coverSrc } from "./coverArt";
import { PASSAGES, type Passage } from "./collections";
import { COLLECTION_SLUGS, type CollectionSlug, type FeelingDoor } from "./feelings";
import { apart, pictureOf, tileOf, type TileCard } from "./select";

// The place under a passage is the line every quotation in the app has
// (1.8, lib/citations): its rules began here and live there now.
export { markOf, placeOf } from "@/lib/citations/shown";

/**
 * A Purify collection's page, as the server hands it over (1.8): each passage
 * with its words, where it opens, and its exact place, read from the registry
 * and the work itself, never typed (lib/reading/collections.ts). Only what the
 * page shows: the passages, and the books the Fathers' passages come from as
 * covers to open. No word here is in the reader's language: the page looks
 * its words up on the device, and the passages stay in their English.
 */

/**
 * A passage and its line: the words, and where they stand, as every
 * quotation's line names it (lib/citations/cite.ts, ShownCite): the book,
 * chapter and verses and the translation; or the author, the work by its
 * own numbering ("Institutes 8.21") and its edition.
 */
export type ShownPassage = Extract<ShownCite, { kind: "scripture" | "father" }> & { text: string; face: PassageFace | null };

/**
 * Whose face stands beside a passage's line (2.1, his ask of 2026-12-19: "better incorporate icons and imagery"):
 * the Father who wrote it, or the writer of the Scripture book it is from, as the Calendar's readings wear him
 * (lib/calendar/readingWriters.ts). Null where the book has no writer with a picture (the Psalms, Sirach): the
 * line then wears the book's plate, never another saint's face over words that are not his.
 */
export type PassageFace = { slug: string; iconUrl?: string };

function faceOf(p: Passage): PassageFace | null {
  if (p.kind === "father") {
    const saint = getSaint(p.saint);
    return saint ? { slug: saint.slug, ...(saint.iconUrl ? { iconUrl: saint.iconUrl } : {}) } : null;
  }
  const writer = writerOf(p.book);
  if (!writer) return null;
  return { slug: writer.slug ?? READING_ICON_ONLY[p.book], iconUrl: writer.iconUrl };
}

export type CollectionPageData = {
  slug: CollectionSlug;
  passages: ShownPassage[];
  /** The books the Fathers' passages come from, once each, in the order they first appear. */
  sources: TileCard[];
  /** The icon its door wears on the reading room's row, which leads its page (the door's picture carried in), and
   * where the faces in it are, so the band keeps them at every width. */
  cover: { src: string; focusY: number; drawn: string; fallback: string | null } | null;
  /** The other feelings' doors, as the room draws them, for the foot of the page. */
  others: FeelingDoor[];
};

/**
 * The head's picture. `src` is the key the door's picture travels by (FeelingsRow's data-carry); what is drawn in
 * the apps is the AVIF they carry, since they carry no JPEG of a cover (lib/media/carried.ts), with the website's
 * JPEG behind it for a phone that cannot draw an AVIF. Gate on 2.1's export: the head asked the website for
 * /covers/feelings/grief.v1.jpg, so with no signal a reader saw the cross plate in its place.
 */
function headCover(src: string, focusY: number, native: boolean): NonNullable<CollectionPageData["cover"]> {
  // In the apps a cover's address is the website's (coverSrc): its JPEG is not in the bundle.
  const path = src.startsWith(SITE_URL) ? src.slice(SITE_URL.length) : src;
  const avif = path.endsWith(".jpg") ? path.replace(/\.jpg$/, ".avif") : null;
  if (!native || !avif || !isCarried(avif)) return { src, focusY, drawn: src, fallback: null };
  return { src, focusY, drawn: avif, fallback: src.startsWith(SITE_URL) ? src : `${SITE_URL}${src}` };
}

/** One passage with the line that says where it stands: a collection's, and the one the Library's front page shows. */
export function shown(p: Passage): ShownPassage {
  const cite = shownCite(
    p.kind === "scripture"
      ? { kind: "scripture", book: p.book, chapter: p.chapter, from: p.from, ...(p.to !== undefined ? { to: p.to } : {}) }
      : { kind: "work", saint: p.saint, work: p.work, section: p.section, paragraph: p.paragraph },
  );
  if (!cite || (cite.kind !== "scripture" && cite.kind !== "father")) {
    // lib/reading/__tests__/collections.test.ts holds every passage to a place that exists.
    throw new Error(`A collection's passage names a place the app does not have: ${JSON.stringify(p)}`);
  }
  return { ...cite, text: p.text, face: faceOf(p) };
}

export function collectionPage(slug: CollectionSlug, native: boolean): CollectionPageData {
  const passages = PASSAGES[slug];
  const cards = new Map(allCards(native).map((c) => [c.key, c]));
  const seen = new Set<string>();
  const sources: TileCard[] = [];
  for (const p of passages) {
    if (p.kind !== "father") continue;
    const key = `${p.saint}/${p.work}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const card = cards.get(key);
    if (card) sources.push(tileOf(card));
  }
  // Never two of one picture side by side (lib/reading/select.ts, apart).
  const door = (s: CollectionSlug): FeelingDoor => {
    const art = FEELING_COVERS[s];
    return { slug: s, count: PASSAGES[s].length, ...(art ? { cover: { src: coverSrc(art, native) } } : {}) };
  };
  const art = FEELING_COVERS[slug];
  return {
    slug,
    passages: passages.map(shown),
    sources: apart(sources, pictureOf),
    cover: art ? headCover(coverSrc(art, native), art.focusY, native) : null,
    others: COLLECTION_SLUGS.filter((s) => s !== slug).map(door),
  };
}
