import { everyWord, nameTyped, ownPlain, pastHonours, plain, plainWords, standsIn } from "@/lib/search/words";

import type { SaintFeast } from "./feastIndex";

/**
 * The saints a nameday may be kept for, by the name typed: a saint of that
 * own name first, then the name anywhere in his, then every word of it in any
 * order, then his other names; each part keeps the list's order
 * (./feastIndex.ts). A title typed
 * before the name is passed over: "st nicholas" and "Saint Nicholas" both ask
 * for Nicholas, and so does "Holy Nicholas" (lib/search/words.ts).
 */
export function findFeasts(feasts: readonly SaintFeast[], query: string, limit = 5): SaintFeast[] {
  const name = nameTyped(query);
  const line = plain(name);
  if (!line) return [];
  const words = plainWords(name);
  const score = (f: SaintFeast): number => {
    if (ownPlain(f.name).startsWith(line)) return 0;
    if (standsIn(line, plain(f.name))) return 1;
    if (everyWord(words, plainWords(f.name))) return 2;
    return everyWord(words, plainWords(`${f.name} ${f.also ?? ""}`)) ? 3 : -1;
  };
  const found = feasts.map((f) => ({ f, s: score(f) })).filter((x) => x.s >= 0);
  if (!found.length) {
    const bare = pastHonours(query);
    return bare ? findFeasts(feasts, bare, limit) : [];
  }
  return found
    .sort((a, b) => a.s - b.s)
    .slice(0, Math.max(0, limit))
    .map((x) => x.f);
}
