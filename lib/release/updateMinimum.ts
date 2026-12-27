/**
 * A minimum for every update (his word, 2026-12-09: "we must have a sustainable minimum for every
 * single update ... and a counter for the next or upcoming update", then "actually lets do 10-20
 * saints", and his picks the same hour; CLAUDE.md, "A minimum for every update").
 *
 * From 2.1, every update adds at least these, counted by id against what the last store build
 * carried (data/release/content-baseline.json, written by scripts/content-baseline.mjs). An update
 * short of them waits: lib/release/__tests__/updateMinimum.test.ts refuses its store release (the update
 * prompt raised past the last store build). A test build may carry the next version's name before then
 * (his word, 2026-12-18: "Yes, name it 2.1").
 * The counter on the admin's Strategy reads the same sums (app/api/admin/next-update).
 */

export type ContentKind = "saints" | "chants" | "history" | "prayers";

export const CONTENT_KINDS: ContentKind[] = ["saints", "chants", "history", "prayers"];

export const UPDATE_MINIMUM: Record<ContentKind, { min: number; aim: number | null }> = {
  saints: { min: 10, aim: 20 },
  chants: { min: 2, aim: null },
  history: { min: 2, aim: null },
  prayers: { min: 2, aim: null },
};

/**
 * What one update alone goes without, by his typed word and its day. Edgar's yes of 2026-12-27, 06:50 UTC, to "Is this
 * the right note for January 1, even if no new chant comes in time?": 2.1 goes with one new chant or none. It bends
 * nothing else: 2.1's other three stand, and from 2.2 all four do again.
 */
const GOES_WITHOUT: Readonly<Record<string, Partial<Record<ContentKind, string>>>> = {
  "2.1": { chants: "2026-12-27" },
};

/** The day he let this version go short of this kind, or null: it keeps the minimum. */
export function goesWithout(version: string, kind: ContentKind): string | null {
  return GOES_WITHOUT[version]?.[kind] ?? null;
}

/** The counter's labels: short nouns (the text design standard). */
export const KIND_LABEL: Record<ContentKind, string> = {
  saints: "New saints",
  chants: "New chants",
  history: "New history stories",
  prayers: "New prayers",
};

export type ContentIds = Record<ContentKind, string[]>;

export type KindProgress = {
  kind: ContentKind;
  label: string;
  /** How many of this kind the tree has that the last store build did not. */
  added: number;
  min: number;
  aim: number | null;
  met: boolean;
};

/** Each kind's new ones against the last store build's, in the counter's order. */
export function minimumProgress(baseline: ContentIds, current: ContentIds): KindProgress[] {
  return CONTENT_KINDS.map((kind) => {
    const had = new Set(baseline[kind]);
    const added = current[kind].filter((id) => !had.has(id)).length;
    const { min, aim } = UPDATE_MINIMUM[kind];
    return { kind, label: KIND_LABEL[kind], added, min, aim, met: added >= min };
  });
}

/** The update being made: the last store build's version, one step on ("2.0" to "2.1"). */
export function nextVersion(shipped: string): string {
  const [major, minor] = shipped.split(".").map((n) => Number(n));
  if (!Number.isFinite(major) || !Number.isFinite(minor)) throw new Error(`not a version: ${shipped}`);
  return `${major}.${minor + 1}`;
}

/**
 * Why a store release of a version is refused, or null: the version moving past the last store
 * build's on the stores. Until then the update is being made and the counter only counts.
 */
export function bumpRefusal(version: string, shipped: string, progress: KindProgress[]): string | null {
  if (version === shipped) return null;
  const short = progress.filter((p) => !p.met && !goesWithout(version, p.kind));
  if (short.length === 0) return null;
  return `${version} is short of the minimum every update keeps: ${short
    .map((p) => `${p.kind} ${p.added} of ${p.min}`)
    .join(", ")} (CLAUDE.md, "A minimum for every update"). Its day moves instead.`;
}
