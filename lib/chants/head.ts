/**
 * What a search engine shows for a chant's page.
 *
 * People look for a hymn by its words: nine in ten of the clicks in Google's top
 * searches ask for one song, most of them with the word "lyrics", and no chant's
 * page said it had them (his yes, 2026-12-24; docs/plans/v2.1/search-console.md).
 * The page's own heading keeps the chant's name alone.
 */
export function chantHead(title: string, line: string): { title: string; description: string } {
  return {
    title: `${title} lyrics and meaning`,
    description: `The lyrics of ${title}, line by line as it is sung, with their meaning in English. ${line}`,
  };
}
