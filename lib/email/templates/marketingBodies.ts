import { pointLine, siteUrl, type EmailDay, type EmailPoint } from "./build";

/**
 * The words of Purify's marketing email: everything whose job is to bring a
 * reader back or show them something new. Only the words live here. The
 * footer, the unsubscribe link, the one-click headers and the postal address
 * are added per reader by lib/email/marketing.ts, which is the only thing that
 * sends these, and only to readers who switched the list on.
 */

export type MarketingBody = {
  subject: string;
  heading: string;
  paragraphs: string[];
  /** A list of days, for the Sunday calendar. */
  lines?: readonly EmailDay[];
  /** Paragraphs that follow the list. */
  after?: string[];
  /** One line under the heading, in italics: a release's own name. */
  deck?: string;
  /**
   * A picture under the heading, twice as wide as it is drawn. Its alt text
   * is a sentence in its own right, because many readers see only that.
   */
  image?: { src: string; alt: string; width: number; height: number };
  /**
   * A short list after the paragraphs, each line with a mark and a name of
   * its own: what a release brings. The name is set without its full stop.
   * A point may carry a screenshot of the thing itself.
   */
  points?: EmailPoint[];
  action?: { label: string; href: string };
  /**
   * The kit's card for the one thing to do next (lib/email/kit.ts
   * saintCard): the week's saint, with a small line, the name, its epithet
   * and the saint's own picture, never one on the heritage list. Its button
   * is the action's. A body without one ends on the plain button.
   */
  card?: { small: string; name: string; epithet?: string | null; picture?: string | null };
  /**
   * The Church season the letter is sent in, which the kit's look wears: the
   * Nativity Fast, with the day of the forty (docs/brand/kit/email/README.md,
   * "The Nativity Fast").
   */
  season?: { kind: "nativity-fast"; day: number };
  /** A line the kit's foot opens with, before why the email came: "Dates follow the new calendar." */
  footNote?: string;
  /**
   * A body that sells on a newsletter's list (the winback, on the library's), so its foot says it is a
   * promotional email (lib/email/consent.ts listKind, lib/email/identity.ts).
   */
  promotional?: boolean;
};

/**
 * The lines the campaign route previews and runs the copy rules over, in the
 * order a reader meets them. One function, so a line that is sent cannot be a
 * line that was never checked. The week's days are left out, as they always
 * were: they are names from the calendar, not copy.
 */
export function bodyLines(body: Pick<MarketingBody, "paragraphs" | "deck" | "image" | "points" | "after">): string[] {
  return [
    ...(body.deck ? [body.deck] : []),
    ...(body.image ? [body.image.alt] : []),
    ...body.paragraphs,
    ...(body.points ?? []).map(pointLine),
    ...(body.after ?? []),
  ];
}

/**
 * "A month on". One email, thirty days after a membership ends, never a
 * second.
 *
 * It was account mail in the first cut. It is not: its purpose is to bring a
 * member back, which is the "come back" email the privacy page promised Purify
 * does not send, so it is marketing, sent only to readers who turned on the
 * library list. The board says tie it to the EIKON Box, the concrete thing a
 * member loses, and that is only true for Pro, which is what the box comes
 * with.
 */
export function winbackBody(opts: { wasPro: boolean }): MarketingBody {
  return {
    promotional: true,
    subject: "A month on from your Purify membership",
    heading: "A month on",
    paragraphs: opts.wasPro
      ? [
          "It has been a month since your Purify membership ended.",
          "This month's EIKON Box went out to members, and next month's will too. If you would like to be one of them again, your account page has the way back.",
          "Either way, the library is yours, and it stays free.",
        ]
      : [
          "It has been a month since your Purify Plus membership ended.",
          "If you would like it back, your account page has the way. Either way, the library is yours, and it stays free.",
        ],
    action: { label: "Your account", href: siteUrl("/account") },
  };
}
