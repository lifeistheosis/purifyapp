// Who wrote each book the Church reads at the Liturgy, by the saint's page in the app: the Calendar shows each
// reading with its writer's icon (2.1, his wish of 2026-12-11 for the readings, "I want it to also include the
// image", and his yes of 2026-12-12 to the three saints it needed: docs/plans/v2.1/calendar-revamp/).
//
// The Gospels by their Evangelists, the Acts by St. Luke, the Epistles by their Apostles, as the Church receives
// them (the Epistle to the Hebrews among St. Paul's fourteen). A book with no writer's page here (the Old
// Testament's, whose prophets mostly have none yet) shows no picture: never another saint's face over a name.

import profiledSaints from "@/data/calendar/profiled-saints.json";
import type { SaintBrief } from "@/lib/saints/brief";

/** The app's book slug (data/bible/kjv) to the slug of its writer's page. */
export const READING_WRITER: Readonly<Record<string, string>> = {
  matthew: "apostle-matthew",
  mark: "apostle-mark",
  luke: "apostle-luke",
  john: "apostle-john",
  acts: "apostle-luke",
  romans: "apostle-paul",
  "1-corinthians": "apostle-paul",
  "2-corinthians": "apostle-paul",
  galatians: "apostle-paul",
  ephesians: "apostle-paul",
  philippians: "apostle-paul",
  colossians: "apostle-paul",
  "1-thessalonians": "apostle-paul",
  "2-thessalonians": "apostle-paul",
  "1-timothy": "apostle-paul",
  "2-timothy": "apostle-paul",
  titus: "apostle-paul",
  philemon: "apostle-paul",
  hebrews: "apostle-paul",
  james: "apostle-james-brother-of-the-lord",
  "1-peter": "apostle-peter",
  "2-peter": "apostle-peter",
  "1-john": "apostle-john",
  "2-john": "apostle-john",
  "3-john": "apostle-john",
  jude: "apostle-jude",
  revelation: "apostle-john",
};

const BY_SLUG = new Map((profiledSaints as SaintBrief[]).map((s) => [s.slug, s]));

/** The writer of a reading's book, when his page is in the app and wears an icon; otherwise null. */
export function writerOf(book: string): SaintBrief | null {
  const slug = READING_WRITER[book];
  const saint = slug ? BY_SLUG.get(slug) : undefined;
  return saint?.iconUrl ? saint : null;
}
