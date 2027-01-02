// Find a parish's lands (components/parishes/lands/ParishLands.tsx): which stands where.

/**
 * The places after a tap on the land in `place`: it and the great one, the first, trade places, and the two others stay
 * where they are, so nothing moves but what the reader asked for.
 */
export function traded(places: readonly number[], place: number): number[] {
  const next = [...places];
  if (place <= 0 || place >= next.length) return next;
  [next[0], next[place]] = [next[place], next[0]];
  return next;
}
