// Whose picture stands by what a reader learns (update notes, N32: "the verse remember design system could look way
// better"). A verse has the saint of its book, as the Florilegium draws it (lib/florilegium/pictures.ts). A Father's words have
// his face, and his alone: Abba Moses speaks in a book of St. John Cassian's, so he has the house's plate, and the book's
// author never stands in for him. A set has an icon of its own, and a line of it the picture of whoever says that line: the
// council's that decreed it, the Father's who wrote it. A reader's own words have none.
//
// __tests__/faces.test.ts holds every quote the app offers and every line of the sets to it.

import { FATHER_ICONS, bookPicture, linePicture, passagePicture, type SourcePicture } from "@/lib/florilegium/pictures";
import { avifFor, streamedUrl } from "@/lib/media/streamed";
import { COVER_FACES } from "@/lib/today/saintFaces";
import { allSayings } from "@/lib/today/saying";

import type { LearnItem } from "./items";
import { SETS_LIVE, setOfKey, type SetLine } from "./sets";

/** A name as its words: "St. Gregory the Theologian" and the page gregory-theologian are both "gregory theologian". */
const nameWords = (name: string): string =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w && !["st", "saint", "the", "of"].includes(w))
    .join(" ");

/** The sayings name their speaker by hand, or say that he has no page. */
const IN_SAYINGS = new Map<string, string | null>(allSayings().map((s) => [s.attribution, s.speaker ?? null]));
const BY_NAME = new Map([...Object.keys(FATHER_ICONS), ...Object.keys(COVER_FACES)].map((slug) => [nameWords(slug), slug]));

/**
 * The page of the saint a quote is under, by the name on the quote alone; null where the app has no picture of him. A saying
 * kept before January 2, 2027 has St. Anthony's name as the old translation of his Life has it, Antony.
 */
export function speakerOf(by: string): string | null {
  const name = by.replace("Antony", "Anthony");
  const said = IN_SAYINGS.get(name);
  return said !== undefined ? said : (BY_NAME.get(nameWords(name)) ?? null);
}

/** The face beside a Father's words. */
export function quotePicture(by: string, native: boolean): SourcePicture | null {
  const slug = speakerOf(by);
  return slug ? linePicture({ kind: "father", text: "", author: by, saintSlug: slug }, native) : null;
}

/**
 * The icon of each set: the Holy Trinity, by St. Andrei Rublev, for the Creed; the Fathers at Ephesus, by Dionisius (1502), for
 * the Councils; St. Gregory Palamas for the essence and the energies; the Mother of God of Vladimir for the Theotokos. Shapes
 * and places read off the pictures. Their records: docs/licensing/SECTION_MEDIA.md, COVER_ICONS.md.
 */
export function setPicture(id: string, native: boolean): SourcePicture | null {
  const own = (src: string, avif: string | null, shape: number, point: readonly [number, number]): SourcePicture => ({ key: `set:${id}`, src, avif, shape, point, looks: "ahead", fallback: null });
  if (id === "creed") return own("/theology/subjects/trinity.jpg", null, 0.806, [0.5, 0.26]);
  if (id === "councils") {
    const src = streamedUrl("/covers/councils/ephesus-ferapontov.v1.jpg", native);
    return own(src, avifFor(src, native), 0.8, [0.5, 0.2]);
  }
  if (id === "energies") return { key: `set:${id}`, ...FATHER_ICONS["gregory-palamas"], avif: null, looks: "ahead", fallback: null };
  if (id === "theotokos") return passagePicture({ picture: "theotokos" }, native);
  return null;
}

/**
 * Each of the seven Councils' own icon, the one at the head of its page (lib/councils/page.ts, which would bring all of
 * History with it), and where in it the faces of its Fathers are, read off the pictures. The apps carry its AVIF.
 */
const COUNCIL_ICONS: Readonly<Record<string, { file: string; shape: number; point: readonly [number, number] }>> = {
  "first-nicaea": { file: "first-council-of-nicaea.v1", shape: 0.784, point: [0.5, 0.33] },
  "first-constantinople": { file: "first-council-of-constantinople.v1", shape: 0.789, point: [0.5, 0.36] },
  ephesus: { file: "council-of-ephesus.v1", shape: 0.963, point: [0.5, 0.36] },
  chalcedon: { file: "council-of-chalcedon.v1", shape: 0.907, point: [0.5, 0.3] },
  "second-constantinople": { file: "second-council-of-constantinople.v1", shape: 1.063, point: [0.5, 0.33] },
  "third-constantinople": { file: "third-council-of-constantinople.v1", shape: 0.92, point: [0.5, 0.32] },
  "second-nicaea": { file: "second-council-of-nicaea.v1", shape: 1.527, point: [0.5, 0.33] },
};

export function councilIcon(slug: string, native: boolean): SourcePicture | null {
  const icon = COUNCIL_ICONS[slug];
  if (!icon) return null;
  const src = streamedUrl(`/history/media/${icon.file}.jpg`, native);
  return { key: `council:${slug}`, src, avif: avifFor(src, native), shape: icon.shape, point: icon.point, looks: "ahead", fallback: null };
}

/** Whether a line is of a text that is nobody's book, as the Creed is: the set's icon is its own then. */
const isTheSets = (line: SetLine) => !/^\/(councils|saints)\//.test(line.cite.href);

/** A set's line: the icon of the council that says it, the face of the Father who does, or the set's own. */
function linePictureOf(id: string, line: SetLine, native: boolean): SourcePicture | null {
  if (isTheSets(line)) return setPicture(id, native);
  const [, room, slug] = line.cite.href.split("/");
  return room === "councils" ? councilIcon(slug, native) : quotePicture(line.by, native);
}

/** The picture of anything a reader learns. In the apps a book's cover can change: what draws one asks useCoversVersion(). */
export function learnPicture(item: LearnItem, native: boolean): SourcePicture | null {
  if (item.kind === "own") return null;
  if (item.kind === "verse") return bookPicture(item.book, native);
  const set = SETS_LIVE ? setOfKey(item.key) : null;
  return set ? linePictureOf(set.set.id, set.line, native) : quotePicture(item.by, native);
}

/**
 * The name its picture wears in the sheet, so the one tapped is found again in what it opens. A line with its set's icon has
 * the name of the set's card; any other has its own, so one saint's face never turns into another's on the way.
 */
export function faceName(item: Pick<LearnItem, "key">): string {
  const set = SETS_LIVE ? setOfKey(item.key) : null;
  return set && isTheSets(set.line) ? `set:${set.set.id}` : item.key;
}
