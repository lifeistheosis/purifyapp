/**
 * What is new in the Library, as it stood when the Library was first opened in this sitting (N24). A book stops being new
 * the moment it has been seen (lib/library/newMarks.ts), so the shelf headed "New in 2.1" lost the book a reader had just
 * opened, and its neighbours, while they were away: Back brought them to a page a shelf shorter, 325px from where they
 * had been. So the shelf keeps its books while the app is open, each without its outline once it has been seen, and is
 * gone the next time the app is opened.
 */
let kept: readonly string[] = [];

/** The keys to stand on the shelf: those it has had, in their order, and any that has become new since. */
export function arrivals(now: readonly string[]): readonly string[] {
  const more = now.filter((key) => !kept.includes(key));
  if (more.length) kept = [...kept, ...more];
  return kept;
}

/** Test seam: another sitting. */
export function closeForTests(): void {
  kept = [];
}
