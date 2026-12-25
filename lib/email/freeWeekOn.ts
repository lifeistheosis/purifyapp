import { christmasCard, endDay, FREE_ROWS, PLUS_ROWS, site } from "./christmasCard";
import type { EmailContent } from "./templates/build";

/**
 * The free week is on (his word, 2026-12-25: "can you send out emails also telling users that [weren't] on plans before
 * that they have been switched to premium"), on the Christmas card (./christmasCard.ts).
 *
 * A NOTICE ABOUT THEIR OWN ACCOUNT, which is what the privacy page leaves ("No marketing email unless you ask for it"):
 * what was put on it, until when, that it costs nothing and ends by itself. No price, nothing to buy, no hurry. It goes
 * only to the accounts that were given the week (lib/email/freeWeekOn.server.ts), once.
 */
export function freeWeekOnEmail(opts: { endsAt: Date }): EmailContent {
  const day = endDay(opts.endsAt);
  return christmasCard({
    subject: `You have Purify Plus until ${day}`,
    preheader: "Our Christmas gift to you. It is on your account now.",
    // The name stays whole when the line breaks.
    title: "You have Purify\u00a0Plus",
    line: `Merry Christmas. It is on your account now, free until ${day}. Nothing to pay, and nothing to cancel.`,
    lists: [
      [`Yours until ${day}`, PLUS_ROWS],
      ["Always free", FREE_ROWS],
    ],
    button: { href: site("/"), text: "Open Purify" },
    after: "Or open the app, signed in with this email.",
    greeting: "Christ is born. Glorify Him.",
    why: "You are getting this because your account was given our free Christmas week of Purify Plus.",
  });
}
