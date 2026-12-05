// The words of the day's feast thread (lib/community/feast.ts), and the day
// it belongs to. Pure, so the tests hold them.
//
// The thread asks for the readers' own words and supplies none about the
// feast: no summary of the saint, no teaching. The library has the saint's
// life, and the thread links to it.

import type { Commemoration } from "@/lib/calendar/orthodox";

/** New York, where the day turns for the one shared feed. */
export const COMMUNITY_ZONE = "America/New_York";

/** "2026-10-02": the community's day at this instant. */
export function communityDay(now: Date): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: COMMUNITY_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** The words a saint's thread opens its title with; the feed's card shows the name after them. */
export const REMEMBER = "Today we remember ";

/** The two calendars a feast thread is opened for (2.0, his word of 2026-12-05). */
export type FeastCalendar = "new" | "old";

/**
 * What a feast thread's card names: the saint after "Today we remember", or a feast by its own
 * name. Only the card reads this; the thread's title stays as it was written.
 */
export function feastHeadline(title: string | null | undefined): { name: string; saint: boolean } {
  const t = (title ?? "").trim();
  return t.startsWith(REMEMBER) ? { name: t.slice(REMEMBER.length).trim(), saint: true } : { name: t, saint: false };
}

/**
 * Whether a reader sees a post, by the calendar it keeps (2.0, his word of 2026-12-05: "if the
 * user that is in the community tab ... they're going to see only the message that talks about
 * the saint of the day for the new calendars ... For the old calendars, they're only going to see
 * their own specific message for the old calendar saint of the day. For Purify and for mods and
 * developers, allow them to see both"). Every post that is not a feast thread is everyone's. A
 * thread written before there were two is the New Calendar's.
 */
export function feastShownTo(
  post: { category?: string | null; feast_calendar?: FeastCalendar | null },
  calendar: FeastCalendar,
  staff: boolean,
): boolean {
  if (post.category !== "feast" || staff) return true;
  return (post.feast_calendar ?? "new") === calendar;
}

export function feastThreadText(c: Pick<Commemoration, "name" | "kind" | "slug" | "saint">): {
  title: string;
  body: string;
  slug: string | null;
} {
  const name = (c.saint?.name ?? c.name).trim();
  const slug = c.saint?.slug ?? null;
  if (c.kind === "feast") {
    return {
      title: name.slice(0, 160),
      body: "Today the Church keeps this feast. Share a thought, a prayer, or a line that has stayed with you.",
      slug,
    };
  }
  return {
    title: `${REMEMBER}${name}`.slice(0, 160),
    body: "Share a thought, a prayer, or a line from their life that has stayed with you.",
    slug,
  };
}
