import { christmasCard, endDay, FREE_ROWS, PLUS_ROWS, site } from "./christmasCard";
import type { EmailContent } from "./templates/build";

/**
 * The end of the free week, told once (his word, 2026-12-25: "yes add the
 * keep plus button (or maybe a pop up? and email) ensure its a new unique
 * email though and designed"), on the Christmas card (./christmasCard.ts).
 *
 * A NOTICE, NOT AN OFFER. The privacy page says "No marketing email unless
 * you ask for it", and that what we do send is about something a reader has
 * with us, their membership among it. So the subject and the heading say what
 * changes and when, both lists say what is true on January 2, nobody is given
 * a price or hurried, and doing nothing is said to be fine. It goes to nobody
 * who did not use the week (lib/email/keepPlus.server.ts).
 *
 * Pure: every word and the whole page are tested in
 * lib/email/__tests__/keepPlus.test.ts.
 */
export const ENDS = PLUS_ROWS;
export const STAYS = FREE_ROWS;
export { endDay };

export function keepPlusEmail(opts: { endsAt: Date }): EmailContent {
  const day = endDay(opts.endsAt);
  return christmasCard({
    subject: `Your free week of Plus ends ${day}`,
    preheader: "Keep it, or do nothing. Nothing was charged, and nothing will be.",
    title: `Your free week ends ${day}`,
    line: "It was our Christmas gift to you. Nothing was charged, and nothing will be.",
    lists: [
      [`Ends ${day}`, ENDS],
      ["Stays free", STAYS],
    ],
    button: { href: site("/pricing"), text: "Keep Plus" },
    after: "Or do nothing. Purify stays free.",
    greeting: "Merry Christmas, and a blessed new year.",
    why: "You are getting this because your account had our free Christmas week of Purify Plus.",
  });
}
