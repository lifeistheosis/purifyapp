/**
 * The import card's photos as he sets them (his word, 2026-12-12, and his yes the same day:
 * docs/plans/v2.1/import-next.md): the first photo is the cover, any photo can be made the cover, left out
 * or brought back, and a photo can be cut out of its background and put back as it was. The order here is
 * the order the shop shows them in. Each move hands back a new list; nothing is changed in place.
 */

export type Shot = {
  url: string;
  /** In our own storage (copied on the import's tick, or a cut-out): only these can be cut out. */
  ours: boolean;
  /** The photo as it came, while this one is its cut-out: Undo puts it back. */
  original?: string;
  /** Left out of the listing; kept here so it can be brought back. */
  out?: boolean;
};

/** A listing's photos at most (the reader's MAX_IMAGES, the products route's media cap). */
export const MAX_SHOTS = 15;

export function shotsOf(urls: readonly string[], ours: boolean): Shot[] {
  return urls.slice(0, MAX_SHOTS).map((url) => ({ url, ours }));
}

/** Where the cover is: the first photo not left out, or -1 when every one is. */
export function coverAt(shots: readonly Shot[]): number {
  return shots.findIndex((s) => !s.out);
}

/** The photo at i first, the rest in their order after it. */
export function makeCover(shots: readonly Shot[], i: number): Shot[] {
  if (i <= 0 || i >= shots.length) return [...shots];
  const moved = { ...shots[i]!, out: false };
  return [moved, ...shots.slice(0, i), ...shots.slice(i + 1)];
}

export function setOut(shots: readonly Shot[], i: number, out: boolean): Shot[] {
  return shots.map((s, at) => (at === i ? { ...s, out } : s));
}

/** The cut-out in its place, the photo it was made from kept for Undo. A second cut keeps the first original. */
export function cutDone(shots: readonly Shot[], i: number, url: string): Shot[] {
  return shots.map((s, at) => (at === i ? { ...s, url, ours: true, original: s.original ?? s.url } : s));
}

export function undoCut(shots: readonly Shot[], i: number): Shot[] {
  return shots.map((s, at) => {
    if (at !== i || !s.original) return s;
    const { original, ...rest } = s;
    return { ...rest, url: original };
  });
}

/** What the listing keeps, in the shop's order. */
export function keptUrls(shots: readonly Shot[]): string[] {
  return shots.filter((s) => !s.out).map((s) => s.url).slice(0, MAX_SHOTS);
}

/** A list kept on this device before, if it still reads as one. */
export function shotsFrom(raw: unknown): Shot[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Shot[] = [];
  for (const r of raw.slice(0, MAX_SHOTS)) {
    if (!r || typeof r !== "object") return null;
    const s = r as Record<string, unknown>;
    if (typeof s.url !== "string" || typeof s.ours !== "boolean") return null;
    out.push({
      url: s.url,
      ours: s.ours,
      ...(typeof s.original === "string" ? { original: s.original } : {}),
      ...(s.out === true ? { out: true } : {}),
    });
  }
  return out;
}
