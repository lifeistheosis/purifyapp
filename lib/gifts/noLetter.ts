/**
 * Why a gift goes without an email, in the words he reads before he sends one: on a reader's card
 * (components/admin/tabs/GiftLetterStep.tsx) and on the older form (components/admin/tabs/SubscriptionsTab.tsx).
 * Which of them is true of a reader is decided on the server (lib/gifts/letter.ts).
 *
 *   pays         They pay, and the days given are lost: each event of a store subscription writes its own last day over
 *                them. AUDIT F-53. ONCE IT IS MENDED THIS LINE GOES, HERE AND IN letter.ts.
 *   pays-plus    Pro, for one whose Plus will charge again and who does not pay for Pro. The two stand side by side (audit F-58).
 *   for-life     Plus, for one with Plus for life.
 *   turned-away  They called an email of Purify's spam. Nothing but a receipt or an answer goes to them after that.
 */
export const NO_LETTER = {
  pays: "They pay for their plan. A gift's days are lost at their next renewal, or when they turn it off, so no email goes with it.",
  "pays-plus": "They pay for Plus. Pro runs beside it for its whole time, and their store goes on charging them for Plus. No email goes with it.",
  "for-life": "They have Plus for life, so a gift adds nothing. No email goes with it.",
  "turned-away": "They marked an email from Purify as spam, so no email goes with it. The gift waits in Purify until they open it.",
} as const;

export type WhyNoLetter = keyof typeof NO_LETTER;
