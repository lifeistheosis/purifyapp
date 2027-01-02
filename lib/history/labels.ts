// The words History shows for its eras and its certainty levels, in the
// reader's language (1.7).
//
// Until 1.7 these were English strings in lib/history/events.ts, so a reader
// in Greek met "Age of Persecution" and "Historically Attested" on a
// translated page. The registry keeps its English (the website's structured
// data and the search's aliases read it); every screen asks the catalogs,
// through the keys below. lib/history/__tests__/calmHistory.test.ts holds
// the English catalog to the registry, word for word, so the two cannot
// drift.

import type { Certainty, Era } from "./events";

export const eraKey = (id: Era, part: "label" | "short" | "blurb") => `study.history.era.${id}.${part}`;
export const certaintyKey = (id: Certainty, part: "label" | "gloss") => `study.history.certainty.${id}.${part}`;
