// What stands on the website ahead of the version that will tell of it (data/release/ahead.json).
//
// A version tells of what its own build carries. The website goes on between that build and its day, so a saint can be
// on the website and in no app of that version. Such a thing is left out of the version's marks
// (scripts/new-in-release.mjs), of its counts (the admin's, and scripts/herald.mjs) and so of its note, and the next
// version finds it new by itself. Plain JavaScript, because the scripts and the website both read it.

/**
 * Whether an address is on the website and not in `version`: a thing on the list, or what stands under one.
 *
 * @param {{ notIn: string; things: string[] }} ahead
 * @param {string} version
 * @param {string} href
 * @returns {boolean}
 */
export function isAhead(ahead, version, href) {
  return ahead.notIn === version && ahead.things.some((at) => href === at || href.startsWith(`${at}/`));
}

/**
 * Where an id of the four counted kinds opens. A prayer opens at its own name, an Hour and an akathist under theirs.
 *
 * @param {string} kind
 * @param {string} id
 * @returns {string}
 */
export function hrefOf(kind, id) {
  return `/${kind}/${kind === "prayers" ? id.replace(/^rules\//, "") : id}`;
}

/**
 * The ids of each kind that `version` itself carries: the tree's, less what is ahead of it.
 *
 * @template {Record<string, string[]>} T
 * @param {T} ids
 * @param {{ notIn: string; things: string[] }} ahead
 * @param {string} version
 * @returns {T}
 */
export function ownIds(ids, ahead, version) {
  return /** @type {T} */ (Object.fromEntries(Object.entries(ids).map(([kind, list]) => [kind, list.filter((id) => !isAhead(ahead, version, hrefOf(kind, id)))])));
}
