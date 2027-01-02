// A journal page's cover (1.9, Plus, docs/1.9-build/JOURNAL.md: "a cover...
// from Purify's own artwork whose source is verified"; his voice note, "where
// you can add an image as the banner"). Only the icons whose rights are
// settled as verified (lib/saints/iconRights.ts: opened and looked at, public
// domain or CC0, with their source) are offered: never one used with an
// iconographer's permission, which was given for the app's own pages, and
// never a picture with no recorded source. Nor a saint's picture made from a
// CC BY or CC BY-SA photograph (from 2026-11-11, St Victorinus's fresco):
// its photographer must be named wherever it is shown, and a banner, a
// shared page and its link preview have no room for the name. Nor one that
// still waits for somebody who knows icons (`waits`). They ship inside
// the apps (public/saints/icons), so a cover shows with no signal.
//
// Pure: lib/journal/__tests__/covers.test.ts holds the list to the registry.

import { ICON_RIGHTS, ICONS_URL_PREFIX } from "@/lib/saints/iconRights";

export type Cover = {
  /** The file's name, which is what a page keeps. */
  id: string;
  src: string;
  /** What the picture shows, from the registry, checked against the image. */
  alt: string;
  /** Under the cover: its licence and where it is from. */
  credit: string;
};

export const COVERS: readonly Cover[] = Object.entries(ICON_RIGHTS)
  .filter(([, r]) => r.status === "verified" && !r.waits && !/^cc by/i.test(r.license))
  .map(([file, r]) => ({ id: file, src: `${ICONS_URL_PREFIX}${file}`, alt: r.alt, credit: `${r.license} · ${r.source}` }));

const BY_ID = new Map(COVERS.map((c) => [c.id, c]));

/**
 * The names of icons cut again with more of their own pixels in 2.1, the same
 * picture and the same crop (docs/plans/v2.1/pictures/icons.mjs), and the name
 * each has now. A page keeps its cover by the file's name, so a page written
 * before still opens with its cover.
 */
export const RECUT: Readonly<Record<string, string>> = {
  "seraphim-of-sarov.v2.jpg": "seraphim-of-sarov.v3.jpg",
  "athanasius-the-great.v3.jpg": "athanasius-the-great.v4.jpg",
  "macarius-the-great.jpg": "macarius-the-great.v2.jpg",
  "apostle-peter.v2.jpg": "apostle-peter.v3.jpg",
  "meletius-of-antioch.v2.jpg": "meletius-of-antioch.v3.jpg",
  "eustathius-of-antioch.v2.jpg": "eustathius-of-antioch.v3.jpg",
  "gregory-the-dialogist.v2.jpg": "gregory-the-dialogist.v3.jpg",
  "gregory-palamas.v2.jpg": "gregory-palamas.v3.jpg",
  "mary-of-egypt.v2.jpg": "mary-of-egypt.v3.jpg",
  "apostle-james-zebedee.v2.jpg": "apostle-james-zebedee.v3.jpg",
  "florian-of-lorch.v2.jpg": "florian-of-lorch.v3.jpg",
  "arsenius-the-great.jpg": "arsenius-the-great.v2.jpg",
  // His icon of 1497 in place of a print (January 2027): a page that chose the old one opens with this.
  "prophet-malachi.jpg": "prophet-malachi.v3.jpg",
  "prophet-malachi.v2.jpg": "prophet-malachi.v3.jpg",
  "apostle-john.v2.jpg": "apostle-john.v3.jpg",
  "jerome-of-stridon.v2.jpg": "jerome-of-stridon.v3.jpg",
  "apostle-jude.v2.jpg": "apostle-jude.v3.jpg",
  "apostle-paul.v2.jpg": "apostle-paul.v3.jpg",
  "mary-magdalene.v2.jpg": "mary-magdalene.v3.jpg",
  "seven-sleepers-of-ephesus.jpg": "seven-sleepers-of-ephesus.v2.jpg",
  "apostle-matthias.v2.jpg": "apostle-matthias.v3.jpg",
  "hilarion-the-great.jpg": "hilarion-the-great.v2.jpg",
  "apostle-matthew.v2.jpg": "apostle-matthew.v3.jpg",
  "spyridon-of-trimythous.v2.jpg": "spyridon-of-trimythous.v3.jpg",
  "theotokos.jpg": "theotokos.v2.jpg",
  // Another icon of him, whole and larger (January 2027): a page that chose the old one opens with this.
  "anthony-the-great.jpg": "anthony-the-great.v3.jpg",
  "anthony-the-great.v2.jpg": "anthony-the-great.v3.jpg",
};

/** A cover by the name a page keeps, or null for one this build does not offer. */
export function coverById(id: string | undefined | null): Cover | null {
  if (!id) return null;
  return BY_ID.get(id) ?? BY_ID.get(RECUT[id] ?? "") ?? null;
}
