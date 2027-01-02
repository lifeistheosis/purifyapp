// The ages of Orthodox History, as its front page and their own pages show them (2.2, N16: "i want structure,
// simplicity, and better formatting and flow").
//
// The history was one list of every event, fifteen screens long. It is eleven ages now, each a chapter: the front shows
// the ages in order, an age's page its events in order, and each page leads to the next. The ages themselves, their years
// and their words, are the registry's (lib/history/events.ts, HISTORY_ERAS).
//
// An age is shown by the event that opens it, on the front and large at the head of its own page. So its picture, its
// first year and the order of its events say one thing, and nobody chooses which event matters more than another.

import { eraById, HISTORY_ERAS, publishedEvents, type Era, type HistoryEventMeta } from "./events";

/** The published events of an age, in the order they happened. */
export function ageEvents(era: Era): HistoryEventMeta[] {
  return publishedEvents().filter((e) => e.era === era);
}

/** The event that opens an age. Every age has one (lib/history/__tests__/ages.test.ts). */
export function opening(era: Era): HistoryEventMeta {
  const first = ageEvents(era)[0];
  if (!first) throw new Error(`The age "${era}" has no event`);
  return first;
}

/** An age of one event has no page of its own: its door opens the event (.claude/rules/design.md, "One page for one thing"). */
export const hasPage = (era: Era): boolean => ageEvents(era).length > 1;

/** Where an age's door leads. */
export const ageHref = (era: Era): string => (hasPage(era) ? `/history/ages/${era}` : `/history/${opening(era).slug}`);

/** The ages that have a page. */
export const AGES_WITH_PAGES: Era[] = HISTORY_ERAS.map((e) => e.id).filter(hasPage);

/** The age after this one; none after the last, which leads to the Liturgy today (LITURGY_TODAY). */
export function nextAge(era: Era): Era | null {
  const at = HISTORY_ERAS.findIndex((e) => e.id === era);
  return HISTORY_ERAS[at + 1]?.id ?? null;
}

/** The years of an age. The last one has no end yet, so `to` is null there. */
export function ageYears(era: Era): { from: number; to: number | null } {
  const { from, to } = eraById(era);
  return { from, to: nextAge(era) ? to : null };
}

/** What a picture of an event is called as it goes from page to page with the reader (lib/ui/routeMotion.ts). */
export const eventCarry = (slug: string): string => `history:${slug}`;

/** An event's small cut, 216 square, for a row (scripts/history-tiles.mjs makes both). */
export const smallCut = (slug: string) => `/history/media/small/${slug}.v1`;
/** The cut that stands for its age on the front, 540 by 648. */
export const frontCut = (slug: string) => `/history/media/front/${slug}.v1`;

/**
 * Where the large picture of an age's opening event is cut from, across its page: the faces in it. A picture not named
 * here is cut from its middle.
 */
export const OPENING_FOCUS: Record<string, string> = {
  pentecost: "50% 33%",
  "edict-of-milan": "50% 12%",
  "council-of-ephesus": "50% 60%",
  "first-iconoclasm": "50% 100%",
  "mission-of-cyril-and-methodius": "50% 9%",
  "great-schism-1054": "50% 28%",
  "hesychast-councils": "50% 20%",
  "moscow-patriarchate-established": "50% 0%",
  "bolshevik-persecution": "30% 50%",
};

/**
 * Where the history ends: the Liturgy today, in an ordinary parish. No Patriarchate's church stands here, since the page
 * takes no side between the Churches (.claude/rules/content.md), and a newcomer sees what waits behind the door of the
 * church near them. The photograph is credited under it, because it stands here as itself.
 */
export const LITURGY_TODAY = {
  href: "/start/first-liturgy",
  picture: frontCut("liturgy-today"),
  credit: {
    says: "All Saints Orthodox Church, Bloomington, Indiana. Photograph by Vmenkov, shown in part.",
    licence: "CC BY-SA 3.0",
    deed: "https://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/wiki/File:Monroe_County_-_All_Saints_Orthodox_Church_-_divine_liturgy_-_P1040498.JPG",
  },
} as const;
