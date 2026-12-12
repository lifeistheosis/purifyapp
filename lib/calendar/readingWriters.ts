// Who wrote each book the Church reads at the Liturgy and, in Lent, at the Hours and Vespers, by the saint's page
// in the app: the Calendar shows each reading with its writer's icon (2.1, his wish of 2026-12-11 for the
// readings, "I want it to also include the image", his yes of 2026-12-12 to the three saints it needed,
// docs/plans/v2.1/calendar-revamp/, and his words the same day for the Old Testament's, "add moses isaiah and
// solomon too" and "add ezekiel jeremiah zechariah joel and amos too").
//
// The Gospels by their Evangelists, the Acts by St. Luke, the Epistles by their Apostles, as the Church receives
// them (the Epistle to the Hebrews among St. Paul's fourteen); the five books of the Law by Moses, and each
// prophet's book by its prophet (Lamentations and the Epistle of Jeremiah by Jeremiah), as the app's read-aloud
// covers give them (lib/readAloud/covers.ts). A book with no writer here (Job, Baruch, Joshua, Judges, Jonah and
// the other books whose writers have no page yet) shows no picture: never another saint's face over a name.

import profiledSaints from "@/data/calendar/profiled-saints.json";
import type { SaintBrief } from "@/lib/saints/brief";

/** The app's book slug (data/bible) to the slug of its writer's page. */
export const READING_WRITER: Readonly<Record<string, string>> = {
  genesis: "prophet-moses",
  exodus: "prophet-moses",
  leviticus: "prophet-moses",
  numbers: "prophet-moses",
  deuteronomy: "prophet-moses",
  isaiah: "prophet-isaiah",
  jeremiah: "prophet-jeremiah",
  lamentations: "prophet-jeremiah",
  "epistle-of-jeremiah": "prophet-jeremiah",
  ezekiel: "prophet-ezekiel",
  daniel: "prophet-daniel",
  joel: "prophet-joel",
  amos: "prophet-amos",
  obadiah: "prophet-obadiah",
  micah: "prophet-micah",
  nahum: "prophet-nahum",
  habakkuk: "prophet-habakkuk",
  zephaniah: "prophet-zephaniah",
  haggai: "prophet-haggai",
  zechariah: "prophet-zechariah",
  malachi: "prophet-malachi",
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

/**
 * A writer with no page in the app whose books still wear his icon: King Solomon, for Proverbs, Ecclesiastes,
 * the Song and Wisdom (Proverbs at Vespers on nearly every weekday of Lent). The calendar keeps no day of his own and every
 * saint's page carries one, so he has no page until the clergy say what day it is; his icon is the cut of his
 * read-aloud cover, its rights in lib/saints/iconRights.ts.
 */
export const ICON_ONLY_WRITER: Readonly<Record<string, { name: string; iconUrl: string }>> = {
  solomon: { name: "King Solomon", iconUrl: "/saints/icons/king-solomon.jpg" },
};

/** The app's book slug to an icon-only writer of ICON_ONLY_WRITER. */
export const READING_ICON_ONLY: Readonly<Record<string, string>> = {
  proverbs: "solomon",
  ecclesiastes: "solomon",
  "song-of-solomon": "solomon",
  wisdom: "solomon",
};

/** A reading's writer: his page's slug where he has one, his name, and his icon. */
export type ReadingWriter = { slug: string | null; name: string; iconUrl: string };

const BY_SLUG = new Map((profiledSaints as SaintBrief[]).map((s) => [s.slug, s]));

/** The writer of a reading's book, when his page is in the app and wears an icon or his icon stands alone; otherwise null. */
export function writerOf(book: string): ReadingWriter | null {
  const slug = READING_WRITER[book];
  const saint = slug ? BY_SLUG.get(slug) : undefined;
  if (saint?.iconUrl) return { slug: saint.slug, name: saint.name, iconUrl: saint.iconUrl };
  const alone = ICON_ONLY_WRITER[READING_ICON_ONLY[book] ?? ""];
  return alone ? { slug: null, ...alone } : null;
}
