// The heresies the councils name (1.8).
//
// The owner, 2026-10-19: "adding all the formally condemned heresies", and on
// the list: "So the heresy list. I agree. Do that." The list is every error a
// council the whole Orthodox Church receives condemned BY NAME, and each one
// carries the council's own words against it (`condemnation`), copied from a
// public-domain text the app already hosts:
//
//   - the canons, letters and decrees of the Seven Councils in data/councils/,
//     from Percival, NPNF II vol. 14, The Seven Ecumenical Councils (1900);
//   - the tome of 1351 against Barlaam and Akindynos, as data/history/
//     hesychast-councils.json quotes it (Migne PG 151, tr. Vasiliev, 1929).
//
// From 2.0 each heresy's file in data/heresies holds them (lib/heresies/load.ts),
// and lib/heresies/__tests__/conciliar.test.ts holds every quoted line to its
// document, letter for letter (spacing aside), so nothing here can drift from
// the text it cites.
//
// The Quinisext (692) joined in 1.8 with its canons (data/councils/third-
// constantinople/the-canons-of-trullo.json): its canon XCV names the
// Valentinians, Marcionites and Manichaeans.
//
// NOT YET IN: errors condemned by name only in councils whose text the app
// does not carry in a public-domain English: the council of 879 to 880 (the
// Filioque) and Constantinople 1872 (phyletism). They are added as their
// texts are found and hosted, never from memory.
//
// The definitions and responses below are ours, written as canonically as
// possible, each resting on the council texts and the Fathers it links, with
// no quotation of five words or more inside them. They ship under the owner's
// standing note of 2026-10-16 (docs/editorial-standards.md, Clergy item 8,
// and item 18 for this file) and carry `review` so a future reviewer finds
// them all.

import "server-only";

import type { Heresy } from "./heresies";
import { HERESIES } from "./heresies";
import { allHeresyFiles, type Condemnation, type OtherCouncil } from "./load";

export type { Condemnation } from "./load";

export const HERESY_REVIEW = { status: "awaiting-clergy-review", drafted: "2026-10-21" } as const;

/** The council's own words against each error, the strongest first. */
export const CONDEMNATIONS: Record<string, Condemnation[]> = Object.fromEntries(
  allHeresyFiles().map((f) => [f.slug, f.condemnations]),
);

/** The councils outside the Seven, each named with the history page or the hosted document that tells of it. */
export const OTHER_COUNCILS: Record<string, OtherCouncil[]> = Object.fromEntries(
  allHeresyFiles()
    .filter((f) => f.otherCouncils?.length)
    .map((f) => [f.slug, f.otherCouncils!]),
);

/** The heresies whose words are ours and wait for a priest: each carries `review` in its file. */
export const CONCILIAR_HERESIES: Heresy[] = HERESIES.filter((h) =>
  allHeresyFiles().some((f) => f.slug === h.slug && f.review),
);
