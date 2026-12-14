/**
 * Which rows of a rule say where their prayer comes from (2.1, the fifty, 26,
 * his yes of 2026-12-14): the first of each run of prayers from one source, so
 * "From Morning prayers" stands once over the prayers it names and not under
 * every one of them. A row with no source to say (the names, a part, a prayer
 * already prayed) ends a run.
 */
export function sourceOnce(sources: readonly (string | null)[]): boolean[] {
  return sources.map((source, i) => source !== null && source !== (i > 0 ? sources[i - 1] : null));
}
