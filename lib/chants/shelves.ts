import { sameRecording } from "./media";
import type { ChantIndexRow, ChantIndexVariant } from "./types";

/**
 * The library's shelves (2.1; his word of 2026-12-12, "use your shelves and yes play straight
 * through", to docs/plans/v2.1/player-revamp/README.md): a shelf for each kind of chant, each
 * chant on exactly one, in the order a shelf plays them. Pure, so the home, the chant card's
 * previous and next, and the tests read one list (lib/chants/__tests__/shelves.test.ts).
 *
 * A chant added to the library takes its place here: the test refuses a chant on no shelf, or
 * on two. Languages are not shelves: a chant is sung in several, and a shelf for each would show
 * the same chant on one screen as many times (Psalm 135 five), against his rule of each thing
 * once; the home chooses a language instead, and the shelves keep what is sung in it.
 */
export const SHELVES = [
  { id: "theotokos", chants: ["agni-parthene"] },
  { id: "psalms", chants: ["psalm-117", "psalm-135"] },
  { id: "pascha", chants: ["paschal-canon"] },
  { id: "lent", chants: ["terrifying-judgement"] },
  { id: "prayer", chants: ["prayer-rope-anthem"] },
] as const satisfies readonly { id: string; chants: readonly string[] }[];

export type ShelfId = (typeof SHELVES)[number]["id"];

/** The words a shelf is called by. */
export function shelfKey(id: ShelfId): string {
  return `chants.shelf.${id}`;
}

/** The shelf a chant stands on, or null for a chant on none. */
export function shelfOf(slug: string): ShelfId | null {
  return SHELVES.find((s) => (s.chants as readonly string[]).includes(slug))?.id ?? null;
}

/** A chant's shelf, in the order it plays, from the index: where previous, next and straight-through go. */
export function shelfRows(index: readonly ChantIndexRow[], slug: string): ChantIndexRow[] {
  const shelf = SHELVES.find((s) => (s.chants as readonly string[]).includes(slug));
  if (!shelf) return [];
  const bySlug = new Map(index.map((r) => [r.slug, r]));
  return shelf.chants.map((c) => bySlug.get(c)).filter((r): r is ChantIndexRow => Boolean(r));
}

/** A version's language without its script: "sr-Latn" is Serbian. */
export function baseLanguage(code: string): string {
  return code.split("-")[0].toLowerCase();
}

/** Whether a chant has a version in a language (null: any). */
export function sungIn(row: ChantIndexRow, language: string | null): boolean {
  return language == null || row.variants.some((v) => baseLanguage(v.language) === language);
}

/** The languages the library is sung in: the reader's own first, then by how many chants, then by code. */
export function languagesIn(index: readonly ChantIndexRow[], readerLanguage: string): string[] {
  const count = new Map<string, number>();
  for (const row of index) {
    for (const lang of new Set(row.variants.map((v) => baseLanguage(v.language)))) count.set(lang, (count.get(lang) ?? 0) + 1);
  }
  const own = baseLanguage(readerLanguage);
  return [...count.keys()].sort((a, b) => Number(b === own) - Number(a === own) || count.get(b)! - count.get(a)! || a.localeCompare(b));
}

/**
 * The shelves the home shows, in their order: each chant once (the chant at the top stands on
 * none below it), only what is sung in the language chosen, and no shelf with nothing on it.
 */
export function homeShelves(
  index: readonly ChantIndexRow[],
  { featured, language }: { featured: string | null; language: string | null },
): { id: ShelfId; rows: ChantIndexRow[] }[] {
  const bySlug = new Map(index.map((r) => [r.slug, r]));
  return SHELVES.map((s) => ({
    id: s.id,
    rows: s.chants
      .map((c) => bySlug.get(c))
      .filter((r): r is ChantIndexRow => Boolean(r) && r!.slug !== featured && sungIn(r!, language)),
  })).filter((s) => s.rows.length > 0);
}

/**
 * What follows a recording played to its end (his "yes play straight through"): the next chant on
 * its chant's shelf, in the same language where the next is sung in it (else null, and the caller
 * plays the reader's own first version), or null at the shelf's end and for a recording that is
 * no chant's.
 */
export function followOn(
  index: readonly ChantIndexRow[],
  finishedSrc: string,
): { from: ChantIndexRow; row: ChantIndexRow; variant: ChantIndexVariant | null } | null {
  for (const from of index) {
    const played = from.variants.find((v) => sameRecording(finishedSrc, v.audio.src));
    if (!played) continue;
    const shelf = shelfRows(index, from.slug);
    const at = shelf.findIndex((r) => r.slug === from.slug);
    const row = at >= 0 ? shelf[at + 1] : undefined;
    if (!row) return null;
    const language = baseLanguage(played.language);
    return { from, row, variant: row.variants.find((v) => baseLanguage(v.language) === language) ?? null };
  }
  return null;
}
