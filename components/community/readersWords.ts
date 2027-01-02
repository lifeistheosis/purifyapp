/**
 * A reader's own words, wherever the app draws them: the name they chose, a
 * post and its replies, their parish, what they wrote under "About me".
 *
 * They are theirs: a long dash or a star a reader typed is not the app's.
 * scripts/mock-check.mjs cannot tell them from the app's words, so each place
 * that draws them says so on itself, and the check lists it instead of
 * failing. The feed said so first; a reader's profile sheet did not, and the
 * gate's third run found a long dash in a reader's "About me" (2026-11-11).
 *
 * One mark, written here alone
 * (lib/community/__tests__/profileReadersWords.test.ts). Spread on the element
 * that holds the reader's words, and on nothing of the app's own.
 */
export const READERS_WORDS = { "data-mock-allow": "sparkle emdash", "data-mock-why": "a reader's own words" } as const;
