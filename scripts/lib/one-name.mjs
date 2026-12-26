// Whether the words of a link and the name of the page it opens are one name (his note 5, 2026-12-23), for the test that
// reads every menu's words (lib/nav/__tests__/oneName.test.ts) and the walk that opens them (scripts/page-names-walk.mjs).

/**
 * A line's words, small, without its stops and its short joining words.
 * @param {string} line
 * @param {string} locale
 */
function wordsOf(line, locale) {
  const words = line
    .toLocaleLowerCase(locale)
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (locale === "ar" ? w.replace(/^ال/, "") : w));
  const long = words.filter((w) => w.length > 3);
  return long.length > 0 ? long : words;
}

/**
 * A word as it stands, and without the ending of one or two letters that a language may give it (Bulgarian's "the").
 * @param {string} w
 */
const forms = (w) => [w, ...(w.length > 4 ? [w.slice(0, -1)] : []), ...(w.length > 8 ? [w.slice(0, -2)] : [])];

/**
 * Whether every word of `some` stands in `all`.
 * @param {string} some
 * @param {string} all
 * @param {string} locale
 */
function standsIn(some, all, locale) {
  const there = wordsOf(all, locale);
  const asked = wordsOf(some, locale);
  return asked.length > 0 && asked.every((w) => there.some((n) => forms(w).some((f) => n.includes(f))));
}

/**
 * A link may say less than the page's name ("Support" would do for "Support Purify") or more ("New here? Start here"),
 * never another thing.
 * @param {string} words what the link says
 * @param {string} name what the page calls itself
 * @param {string} locale
 */
export const named = (words, name, locale) => standsIn(words, name, locale) || standsIn(name, words, locale);
