// The chant before and after one, in the Chants list's own order: where the
// chant card's previous and next go (2.0; his word of 2026-11-30, "optimize
// the players design in regards to spacing and music player options (replay
// etc skip)"). A music player's skip goes from song to song, so the card steps
// chant to chant; a chant's other recordings stay on its page's versions.
// Pure (lib/chants/__tests__/neighbours.test.ts).

export type Neighbour = { slug: string };

/** The chants either side of `slug`, or null at either end of the list (or when it is not in it). */
export function chantNeighbours<R extends Neighbour>(rows: readonly R[], slug: string): { previous: R | null; next: R | null } {
  const i = rows.findIndex((r) => r.slug === slug);
  if (i < 0) return { previous: null, next: null };
  return { previous: rows[i - 1] ?? null, next: rows[i + 1] ?? null };
}

/** The address a step opens: the chant's page, asked to play as it arrives, in the language
 *  playing where one is given (2.1, the shelves: chantHref). */
export const STEP_PLAY = "play";
export function stepHref(slug: string, language?: string | null): string {
  return `/chants/${slug}?${STEP_PLAY}=1${language ? `&${CHANT_LANG}=${encodeURIComponent(language)}` : ""}`;
}

/** The address of a chant's page, opened on its version in a language (2.1, the shelves' choice). */
export const CHANT_LANG = "lang";
export function chantHref(slug: string, language?: string | null): string {
  return `/chants/${slug}${language ? `?${CHANT_LANG}=${encodeURIComponent(language)}` : ""}`;
}

/** The language a chant's page was opened in, if any. */
export function openedInLanguage(search: string): string | null {
  return new URLSearchParams(search).get(CHANT_LANG);
}

/** Whether a page was opened by a step, to start playing once it can. */
export function openedToPlay(search: string): boolean {
  return new URLSearchParams(search).get(STEP_PLAY) === "1";
}

/** The name a chant's icon travels under, from where it is pressed into its own page and back (lib/ui/routeMotion.ts). */
export function chantCarry(slug: string): string {
  return `chant:${slug}`;
}
