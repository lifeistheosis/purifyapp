// A story's words outside it: the first sentence, which stands under the saint's name on Today, and the words the last card
// leaves. Both are read from the story, so nobody writes them twice. Pure: scripts/stories.mjs reads them too.

import type { Cite, ShownCite } from "@/lib/citations/cite";
import type { ReaderType } from "@/lib/onboarding/readerType";
import { WAITING_WORKS } from "@/lib/saints/waitingWorks";

import type { SceneWord } from "./scenes";

/**
 * One card. `scene` is a word of the shelf (./scenes.ts): without one the card shows the saint's icon, or stands alone where it
 * is one quotation. `cite` says where its quotation stands, and `shown` is the line under it: the card reads no other file, so
 * scripts/stories.mjs writes the line with the words (lib/today/__tests__/story.test.ts holds both to the book). `by`, on the
 * last card, is whose words those are: they stand under them on the picture that is sent. `needsCard`, on the last card too: its
 * words say "him" of one whom only the card names, so they are not left alone under the saint's name.
 */
export type StoryCard = { scene?: SceneWord; title?: string; day?: string; text: string; gloss?: string; cite?: Cite; shown?: ShownCite; by?: string; needsCard?: true };
/** What the last card opens: it alone changes with the reader (lib/onboarding/road.ts). */
export type StoryDoor = { label: string; href: string };
/** `waits`: a book it quotes (lib/saints/waitingWorks.ts), or the saint's own icon (`iconWaits`, lib/saints/iconRights.ts), waits for a priest's word. */
export type SaintStory = { slug: string; minutes: number; waits?: true; cards: StoryCard[]; doors: Record<ReaderType, StoryDoor> };

/** Whether it quotes, or opens after its last card, a book that waits for a priest's word: then the story waits with it. */
export const quotesWaiting = (story: Pick<SaintStory, "cards" | "doors">): boolean =>
  WAITING_WORKS.some(
    (key) =>
      story.cards.some(({ cite }) => cite?.kind === "work" && `${cite.saint}/${cite.work}` === key) ||
      Object.values(story.doors).some(({ href }) => href.split("#")[0] === `/saints/${key}`),
  );

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** The day it tells of, as the calendar writes it ("01-17"): the one its first card names. Null where that card names none. */
export const dayOf = (story: Pick<SaintStory, "cards">): string | null => {
  const [, month = "", day = ""] = /^([A-Z][a-z]+) (\d{1,2})$/.exec(story.cards[0].day ?? "") ?? [];
  const at = MONTHS.indexOf(month);
  return at < 0 ? null : `${String(at + 1).padStart(2, "0")}-${day.padStart(2, "0")}`;
};

/** Two lines under his name on a phone. */
const ONE_GLANCE = 90;

/** Its first sentence: the reason to tap. At most 70 letters (scripts/stories.mjs). */
export const hookOf = (story: Pick<SaintStory, "cards">): string => /^.*?[.?!](?=\s|$)/.exec(story.cards[0].text)?.[0] ?? story.cards[0].text;
/** What the last card leaves with the reader, in its marks, or null where it quotes nobody. */
export const lastWordsOf = (story: Pick<SaintStory, "cards">): string | null => /“[^”]*”(?!.*“)/.exec(story.cards[story.cards.length - 1].text)?.[0] ?? null;
/** What stands under his name for the rest of the day once the story is read: those words, where one glance takes them in and they can stand alone, else the first sentence still. */
export const keptOf = (story: Pick<SaintStory, "cards">): string => {
  const words = lastWordsOf(story);
  return words && words.length <= ONE_GLANCE && !story.cards[story.cards.length - 1].needsCard ? words : hookOf(story);
};
/** Whose those words are, where they are not his own: a verse's place, or what the card says of a hymn. Under his name alone they would be heard as his. */
export const fromOf = (story: Pick<SaintStory, "cards">): string | null => {
  const { by } = story.cards[story.cards.length - 1];
  return by && by !== story.cards[0].title && keptOf(story) === lastWordsOf(story) ? by : null;
};
