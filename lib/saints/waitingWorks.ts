/**
 * Works of the library that wait for a priest's word (docs/editorial-standards.md, the clergy queue, says what is asked).
 *
 * Like a picture that waits (./iconRights.ts), such a work stands in a build for Ven's own phone alone, so that he can show it
 * to his priest (lib/build/testBuild.ts): on its saint's page and in the reading room (`waitsForAWord` in ./saints.ts), where a
 * reader asks who said a line (lib/quotes/find.ts), and in the story of its saint where the story quotes it (`waits` in the
 * story's file, docs/plans/update-notes/saints/story/). The registry of works (lib/reading/entries.ts) knows it all the same, so
 * the line under its words is right, and its words are counted (data/reading/stats.json).
 *
 * When the priest has said Yes: take its key out of this list, and its mark off the saint's page and the story.
 * ./__tests__/waitingWorks.test.ts holds them together, so none is forgotten.
 */
export const WAITING_WORKS: readonly `${string}/${string}`[] = [
  "polyeuctus-of-melitene/acts-of-polyeuctus",
  "leander-of-seville/letters-of-gregory-to-leander",
  "pacian-of-barcelona/discourse-on-baptism",
  "pacian-of-barcelona/exhortation-to-repentance",
  "pacian-of-barcelona/letters-to-sympronian",
];
