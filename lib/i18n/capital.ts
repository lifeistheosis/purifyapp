/**
 * The first letter of a line, as a capital, in the reader's language: for a word the phone writes small ("gestern",
 * "октябрь") that stands at the head of a line.
 *
 * Georgian keeps its letter. It has no capitals: what the standard gives as its upper case (Mtavruli, U+1C90 to U+1CBF)
 * is for a headline set whole in them, and a phone whose fonts have none draws an empty box (lib/community/discInitial.ts).
 * The first letter is taken whole, and by the language's own rule: a Turkish "i" becomes "İ".
 */
export function withCapital(words: string, locale: string): string {
  if (/^ka\b/i.test(locale)) return words;
  const first = Array.from(words)[0] ?? "";
  return first.toLocaleUpperCase(locale) + words.slice(first.length);
}
