import type { CollectionSlug } from "./feelings";

/**
 * The one passage the Library's front page answers each feeling with (N24, his "How you feel" row of 1.8): a Father's own
 * words, out of that feeling's collection (lib/reading/collections.ts), short enough to be read where they stand. The
 * collection holds the rest. Named by its place, "<saint>/<work>#<section>.<paragraph>", and read from the collection, so
 * there is one copy of the words; lib/reading/__tests__/library.test.ts holds each to a passage that is there.
 *
 * REVIEW. The choice is ours and waits for a future clergy review with the collections (COLLECTIONS_REVIEW).
 */
export const VOICES: Record<CollectionSlug, string> = {
  love: "john-chrysostom/homilies-on-1-corinthians#33.40",
  anger: "john-chrysostom/homilies-on-hebrews#22.28",
  hatred: "augustine-of-hippo/sermon-on-the-mount#42.0",
  fear: "john-chrysostom/homilies-on-matthew#22.20",
  grief: "john-chrysostom/homilies-on-john#63.13",
  despondency: "john-cassian/institutes#191.0",
  envy: "gregory-the-dialogist/morals-on-the-book-of-job#5.138",
  loneliness: "cyril-of-alexandria/commentary-on-john#952.1",
};
