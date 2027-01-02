// What each part of Plus is shown with on the Plus page. Drawn anew for the update notes' N72, his words: "a revamped purify
// plus paywall page". What a reader gets is said plainly and shown: every part is a tile, its picture made of the app's own
// component or file for it, its name, and one plain line (components/billing/PlusParts.tsx).
//
// Nothing here is written for the page but the lines. Every word a picture shows is the app's own: a verse of John 1 as the
// Bible holds it, its Greek and its cross-references from the chapter's own files, Psalm 50:1 as the Compare preview holds it
// to each Bible's file, a plan's own name, the places of a council's Thread. The addresses below are kept here, not read from
// their registries, so the Plus page does not carry the registry of every icon's rights (220 KB) for a few pictures;
// lib/premium/__tests__/plusParts.test.ts holds each to its registry.
//
// Pure, so the tests can hold it.

import type { AmbienceId } from "@/lib/ambience/ambience";
import type { BibleId } from "@/lib/bible/downloads/catalog";
import { CHANT_SAVING } from "@/lib/chants/saving";
import { TRY_CHAPTER, TRY_WORDS } from "@/lib/premium/plusTry";
import type { ReadingTheme } from "@/lib/reader/readingModes";

/** Each part's one plain line, by its row's id: what a reader can do with it, in a few words. Its whole line stands on its own page (lib/premium/plusRows.ts, `body`). */
export const PART_LINES: Readonly<Record<string, string>> = {
  "word-study": "plusNew.line.words",
  "reading-modes": "plusNew.line.looks",
  "cross-refs": "plusNew.line.refs",
  journal: "plusNew.line.journal",
  offline: "plusNew.line.offline",
  ambience: "plusNew.line.ambience",
  compare: "plusNew.line.compare",
  plans: "plusNew.line.plans",
  remember: "plusNew.line.remember",
  florilegium: "plusNew.line.florilegium",
  sync: "plusNew.line.sync",
  "immersive-history": "plusNew.line.history",
  profile: "plusNew.line.profile",
  "supporter-mark": "plusNew.line.mark",
  "discord-frames": "plusNew.line.discord",
};

/** The parts whose picture needs the page's whole width: a verse in two languages, three looks, two pages side by side, a map. */
export const WIDE_PARTS: readonly string[] = ["word-study", "reading-modes", "compare", "immersive-history", "discord-frames"];

export type TileSize = "wide" | "small";

/**
 * How wide each tile stands, in the rows' order, two small ones to a line. The part a lock was for stands first and wide
 * (`led`). A run of small ones that would leave a hole at its end gives its last one the whole line.
 */
export function tileSizes(ids: readonly string[], led = false): TileSize[] {
  const sizes = ids.map<TileSize>((id, i) => (WIDE_PARTS.includes(id) || (led && i === 0) ? "wide" : "small"));
  let run = 0;
  for (let i = 0; i <= sizes.length; i += 1) {
    if (sizes[i] === "small") {
      run += 1;
      continue;
    }
    if (run % 2 === 1) sizes[i - 1] = "wide";
    run = 0;
  }
  return sizes;
}

/** Word study: John 1:1 in the Greek beside the English, the word the study preview opens on marked in it. */
export const PART_WORD = { ...TRY_CHAPTER, verse: 1, strongs: TRY_WORDS[0].strongs, lemma: TRY_WORDS[0].lemma } as const;

/** The reading modes worn: three that Plus adds, as unlike each other as they are, a dark one, a flower and a river. */
export const PART_MODES: readonly ReadingTheme[] = ["candlelight", "rose", "jordan"];

/** Cross-references: John 1:3, one of the verses the Try preview offers, and how many of its echoes are named. */
export const PART_REFS = { ...TRY_CHAPTER, verse: 3, most: 3 } as const;

/**
 * The journal's covers: three of the pictures its cover picker offers (lib/journal/covers.ts, COVERS), by the file's name,
 * which is what a page keeps. None of a work that stands in Greece or Italy (lib/marketing/heritagePictures.ts): this is
 * where Plus is sold. St Mary Magdalene's icon is in Clinton, Massachusetts, St Nicholas's in the Kirillo-Belozersky
 * monastery in Russia.
 */
export const PART_COVERS: readonly string[] = ["mary-magdalene.v3.jpg", "nicholas-the-wonderworker.v2.jpg", "alexander-nevsky.jpg"];

/**
 * Listen offline: the Prayer Rope Anthem as a saved recording, its own cover (data/chants/prayer-rope-anthem.json, carried in
 * the apps) and the check it wears once it is kept. Shown only while keeping a chant is part of Plus (lib/chants/saving.ts):
 * otherwise the picture would promise what is free.
 */
export const PART_OFFLINE = CHANT_SAVING === "plus" ? ({ slug: "prayer-rope-anthem", cover: "/audio/art/anthem.jpg" } as const) : null;

/** Ambience: the sounds whose paintings stand in it, the three its line names: rain, morning birds and a bell. None of the three is on the heritage list. */
export const PART_SOUNDS: readonly AmbienceId[] = ["rain", "birds", "bell"];

/** Compare: beside the app's English, the Greek Church's own text (lib/premium/tryCompare.ts). */
export const PART_COMPARE: BibleId = "grc-lxx-patriarchal";

/** The plans: the one a reader begins with most simply, a chapter of St John a day, and how many of its days stand read in the picture. */
export const PART_PLAN = { id: "john", days: 21, read: 9 } as const;

/**
 * The Florilegium: two Fathers' faces, as a gathering of their lines wears them (lib/florilegium/pictures.ts), each with its
 * shape and where the face is. The same rule as the journal's: St Gregory the Theologian's and St Cyril of Jerusalem's.
 */
export const PART_FATHERS: readonly { file: string; shape: number; point: readonly [number, number] }[] = [
  { file: "gregory-theologian.v2.jpg", shape: 0.667, point: [0.64, 0.29] },
  { file: "cyril-of-jerusalem.v2.jpg", shape: 0.801, point: [0.42, 0.32] },
];

/** The marked verse a reader finds again on another device: John 1:5, as a highlight marks it. */
export const PART_MARKED = { ...TRY_CHAPTER, verse: 5 } as const;

/** History: the places of the Council of Florence's Thread the map names, in the order it went through them. */
export const PART_PLACES: readonly string[] = ["Constantinople", "Ferrara", "Florence"];
