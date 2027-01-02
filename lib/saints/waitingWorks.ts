/**
 * Works of the library that wait for a priest's word (docs/editorial-standards.md, the clergy queue, says what is asked).
 *
 * Like a picture that waits (./iconRights.ts), such a work stands in a build for Ven's own phone alone, so that he can show it
 * to his priest (lib/build/testBuild.ts): on its saint's page (`waitsForAWord` in ./saints.ts), in the reading room
 * (lib/reading/entries.ts), and in the story of its saint where the story quotes it (`waits` in the story's file,
 * docs/plans/update-notes/saints/story/). Its words are counted all the same (data/reading/stats.json).
 *
 * When the priest has said Yes: take its key out of this list, and its mark off those places. ./__tests__/waitingWorks.test.ts
 * holds them together, so none is forgotten.
 */
export const WAITING_WORKS: readonly `${string}/${string}`[] = ["polyeuctus-of-melitene/acts-of-polyeuctus"];
