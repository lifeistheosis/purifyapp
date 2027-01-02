// The line of Constantinople's bishops, from Bartholomew today back to the
// Apostle Andrew (2.0; the website first, the apps from 2.0 at his word of 2026-12-05).
//
// His word, 2026-12-02: "i want you to make a full entire lineage from one of
// our patriarchs all the way back to jesus".
//
// The list is the Ecumenical Patriarchate's own, kept row for row as it is
// published (data/history/succession/constantinople.json). Nothing here
// corrects it. What this file adds is a reading of it, and each reading has
// its reason beside it:
//
//  - Order. The page lists its rows newest first, but a long stretch of them
//    stands out of date order (Laurentios, of 154 to 166, between Paul II and
//    Pyrrhos of the 600s). Every row is set by its first year, then its last;
//    where two rows give the same years, SAME_YEARS says which came first.
//    A row with no years (Dometios) keeps the place the list gives it.
//  - One place for each man. A patriarch who came back to the throne has a
//    row for each term in the Ottoman centuries, and one row for all his
//    terms before them (Paul I: 337-339, 341-342, 346-351). Each man stands
//    once, at his first term, with every term he served (his word,
//    2026-11-22: each thing once on a screen).
//  - The list's Greek notes, in English: "Α´ αἰών" (the first century),
//    "12 ἡμέραι" (12 days), "ὀλίγαι ἡμέραι" (a few days), "ἔαρ" (spring).
//  - The eras are History's own (lib/history/events.ts), so the line passes
//    through the same ages of the Church as the timeline, in the reader's
//    language.
//  - Before Metrophanes I the list is the Church's tradition: the bishops of
//    Byzantium from Stachys to Probos are known from later lists, not from
//    writings of their own time. The page says so in History's own words
//    for a traditional account.
//  - A cross in the list marks a Patriarch honored as a saint, shown as
//    "St." before his name; a feast day is the list's own. The living
//    Patriarch's feast in the list is his name day, so it is not shown.
//  - Where the app has a page for the man, his row opens it (PAGES).

import source from "@/data/history/succession/constantinople.json";

import type { ChurchId } from "./churches";
import { eraForYear, HISTORY_ERAS, type Era } from "./events";

export type SuccessionRow = { saint: boolean; name: string; served: string; feast: string };

export type Bishop = {
  /** The Church whose line he stands in (lib/history/churches.ts). */
  see: ChurchId;
  /** A stable anchor for the man's row: "john-i-chrysostom". */
  id: string;
  /** His name as the list gives it, without its marks of a term. */
  name: string;
  /** What the list writes after his name (Bartholomew's title, Andrew's). */
  title?: string;
  /** The list's cross, on any of his rows. */
  saint: boolean;
  /** "November 13": the list's own feast day, written as the app writes feast days. */
  feast?: string;
  /** Each of his terms as the list gives it, in English, oldest first. */
  served: string[];
  /** Where the list gives one stretch of years for several men together, and him none of his own: that stretch, "134–185". */
  within?: string;
  /** The year that sets his place in the line and his era (never shown). */
  start: number;
  era: Era;
  /** The app's own page for him, by its slug. */
  page?: string;
  /** Before Metrophanes I: the Church's tradition, not documents of the time. */
  traditional: boolean;
  /** The Patriarch serving today. */
  today: boolean;
  /** The first of the line: the Apostle Andrew. */
  first: boolean;
};

export const SUCCESSION_SOURCE = source.source;
/** The list as the page's sources name it: its publisher and its title, as an event's sources are named. */
export const SUCCESSION_SOURCE_LABEL = `${source.source.publisher}, ${source.source.title}`;
export const SUCCESSION_ROWS: readonly SuccessionRow[] = source.rows;

/** Christ's call of Andrew, Matthew 4:18-20, in the King James Version the app's Bible carries (data/bible/matthew/4.json). */
export const THE_CALL = {
  ref: "Matthew 4:18-20",
  href: "/bible/matthew/4#v18",
  /** The verses as the page's sources name them. */
  cite: "Matthew 4:18-20, King James Version",
  text: "And Jesus, walking by the sea of Galilee, saw two brethren, Simon called Peter, and Andrew his brother, casting a net into the sea: for they were fishers. And he saith unto them, Follow me, and I will make you fishers of men. And they straightway left their nets, and followed him.",
} as const;

export { CHRIST_ICON, HE_SAID, stretchOf } from "./lineWords";

/** The first bishop the writings of his own time know (306 to 314); every one before him is the tradition's. */
export const FIRST_ATTESTED = "Metrophanes I";

/**
 * Where two rows give exactly the same years, which came first: the earlier
 * named first. The first and third the list itself sets in this order where
 * its rows stand in order; the other three stand in its stretch out of order,
 * and follow the succession of their terms (checked against a second list,
 * docs/plans/v2.0/apostolic-succession.md).
 */
export const SAME_YEARS: readonly [string, string][] = [
  ["Mark II", "Symeon I (1st term)"], // 1466
  ["Matthew II (1st term)", "Gabriel I"], // 1596
  ["Gregorios IV", "Anthimos II"], // 1623
  ["Cyril III (1st term)", "Athanasius III (2nd term)"], // 1652
  ["Parthenios IV (3rd term)", "Dionysios IV (1st term)"], // 1671 to 1673
];

/** The same man under two spellings in the list, and the one his row shows. */
const SAME_MAN: Record<string, string> = {
  "Parthenios IV": "Parthenius IV",
  "Cyril I": "Cyril I Lucaris",
  "Gennadios II": "Gennadios II Scholarios",
};

/** The men in the list the app has a page for, by the name his row shows. */
export const PAGES: Record<string, string> = {
  "Andrew the Apostle": "apostle-andrew",
  Alexandros: "patriarchs-alexander-john-paul",
  "Paul I": "paul-the-confessor",
  "Gregory the Theologian": "gregory-theologian",
  Nectarius: "nectarius-of-constantinople",
  "John I Chrysostom": "john-chrysostom",
  Proclus: "proclus-of-constantinople",
  Anatolios: "anatolius-of-constantinople",
  Eutychius: "eutychius-of-constantinople",
  "John IV the Fasting": "patriarchs-alexander-john-paul",
  "Paul IV": "patriarchs-alexander-john-paul",
  Tarasios: "tarasius-of-constantinople",
  "Photios I": "photius-the-great",
  "Stachys the Apostle": "apostle-stachys",
  "Onesimos": "apostle-onesimus",
  "Castinos": "castinus-of-byzantium",
  "Metrophanes I": "metrophanes-of-constantinople",
  "Arsacius": "arsacius-of-constantinople",
  "Atticus": "atticus-of-constantinople",
  "Sisinius I": "sisinnius-of-constantinople",
  "Maximian": "maximian-of-constantinople",
  "Flavian": "flavian-of-constantinople",
  "Gennadios I": "gennadius-of-constantinople",
  "Macedonius II": "macedonius-ii-of-constantinople",
  "John II": "john-ii-of-constantinople",
  "Epiphanius": "epiphanius-of-constantinople",
  "Menas": "menas-of-constantinople",
  "John III Scholastikos": "john-scholasticus-of-constantinople",
  "Cyriacus (Cyril)": "cyriacus-of-constantinople",
  "Thomas I": "thomas-i-of-constantinople",
  "Thomas II": "thomas-ii-of-constantinople",
  "John V": "patriarchs-john-and-george",
  "Constantine I": "constantine-i-of-constantinople",
  "Theodore I": "theodore-i-of-constantinople",
  "George I": "patriarchs-john-and-george",
  "Paul III": "paul-iii-of-constantinople",
  "Callinicus I": "callinicus-i-of-constantinople",
  "Cyrus": "cyrus-of-constantinople",
  "Germanos I": "germanus-of-constantinople",
  "Nikiforos I": "nicephorus-of-constantinople",
  "Methodius I": "methodius-of-constantinople",
  "Ignatius I": "ignatius-of-constantinople",
  "Stephanos I": "stephen-i-of-constantinople",
  "Antonios II Kauleas": "antony-kauleas-of-constantinople",
  "Nicholas I Mysticos": "nicholas-mystikos-of-constantinople",
  "Euthymios": "euthymius-of-constantinople",
  "Stephanos II": "stephen-ii-of-constantinople",
  "Tryphon": "tryphon-of-constantinople",
  "Polyeuktos": "polyeuctus-of-constantinople",
  "Nicholas II Chrysovergis": "nicholas-chrysoberges-of-constantinople",
  "Sergius II": "sergius-ii-of-constantinople",
  "Efstathius": "eustathius-of-constantinople",
  "Constantine III Leichoudis": "constantine-leichoudes-of-constantinople",
  "John VIII Xifilinos": "john-xiphilinos-of-constantinople",
  "Kosmas I of Jerusalem": "cosmas-i-of-constantinople",
  "Leo Styppis": "leo-styppes-of-constantinople",
  "Arsenios Autoreianos": "arsenius-autoreianos-of-constantinople",
  "Joseph I": "joseph-i-of-constantinople",
  "Athanasius I": "athanasius-i-of-constantinople",
  "Kallistos I": "callistus-i-of-constantinople",
  "Philotheos Kokkinos": "philotheus-kokkinos-of-constantinople",
  "Dionysios I": "dionysius-i-of-constantinople",
  "Nifon II": "niphon-ii-of-constantinople",
};

const GREEK_NOTES: [RegExp, string][] = [
  [/\((\d+) ἡμέραι\)/, "($1 days)"],
  [/\(ὀλίγαι ἡμέραι\)/, "(a few days)"],
  [/^ἔαρ\s+/, "spring "],
];
const FIRST_CENTURY = /^Α´ αἰών$/;

/** A term as the list prints it, in English, with its ranges drawn with an en dash. */
export function servedInEnglish(served: string): string {
  if (FIRST_CENTURY.test(served)) return "1st century";
  if (served.trim() === "--") return "";
  let out = served.trim();
  for (const [from, to] of GREEK_NOTES) out = out.replace(from, to);
  return out.replace(/(\d)-(\d|$)/g, "$1–$2");
}

/** The first and last year of a row's first term, for its place in the line; null when the list gives none. */
export function yearsOf(served: string): [number, number] | null {
  if (FIRST_CENTURY.test(served)) return [0, 0];
  const m = /(\d{1,4})(?:-(\d{1,4})?)?/.exec(served);
  if (!m) return null;
  const from = Number(m[1]);
  const to = m[2] ? Number(m[2]) : served.trim().endsWith("-") ? 9999 : from;
  return [from, to];
}

/** "11 June" or "June 11" as the app writes a feast day: "June 11". */
export function feastOf(feast: string): string | undefined {
  const t = feast.trim();
  if (!t) return undefined;
  const dayFirst = /^(\d{1,2}) ([A-Z][a-z]+)$/.exec(t);
  return dayFirst ? `${dayFirst[2]} ${dayFirst[1]}` : t;
}

function marksOff(name: string): { base: string; overseer: boolean } {
  const overseer = /\(overseer\)/.test(name);
  const base = name
    .replace(/\s*\((\d+)(st|nd|rd|th) term\)/, "")
    .replace(/\s*\(overseer\)/, "")
    .trim();
  return { base: SAME_MAN[base] ?? base, overseer };
}

function nameAndTitle(base: string): { name: string; title?: string } {
  // "BARTHOLOMEW, Archbishop of Constantinople-New Rome and Ecumenical Patriarch"
  const comma = /^([A-Z]+), (.+)$/.exec(base);
  if (comma) return { name: comma[1][0] + comma[1].slice(1).toLowerCase(), title: comma[2] };
  // "Andrew the Apostle and Founder of the Church of Constantinople"
  const founder = /^(.+?) and (Founder of .+)$/.exec(base);
  if (founder) return { name: founder[1], title: founder[2] };
  return { name: base };
}

export const idOf = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

type Placed = SuccessionRow & { index: number; years: [number, number] };

/** Every row of the list, oldest first, each set by its years. */
export function rowsInOrder(rows: readonly SuccessionRow[] = SUCCESSION_ROWS): Placed[] {
  const placed: Placed[] = rows.map((r, index) => ({ ...r, index, years: yearsOf(r.served) ?? [NaN, NaN] }));
  // A row with no years stands where the list puts it: just after the row the list sets before him in time.
  for (const p of placed) {
    if (Number.isNaN(p.years[0])) {
      const older = placed.slice(p.index + 1).find((q) => !Number.isNaN(q.years[0]));
      const y = (older?.years[0] ?? 0) + 0.5;
      p.years = [y, y];
    }
  }
  const tie = (a: Placed, b: Placed) => {
    for (const [first, second] of SAME_YEARS) {
      if (a.name === first && b.name === second) return -1;
      if (a.name === second && b.name === first) return 1;
    }
    // The list's own order, newest first, read backwards.
    return b.index - a.index;
  };
  return placed.sort((a, b) => a.years[0] - b.years[0] || a.years[1] - b.years[1] || tie(a, b));
}

/** The line, newest first: one place for each man, at his first term. */
export function succession(rows: readonly SuccessionRow[] = SUCCESSION_ROWS): Bishop[] {
  const ordered = rowsInOrder(rows);
  const byName = new Map<string, Bishop>();
  const line: Bishop[] = [];
  let attested = false;
  for (const row of ordered) {
    const { base, overseer } = marksOff(row.name);
    const term = servedInEnglish(row.served) + (overseer ? " (overseer)" : "");
    const known = byName.get(base);
    if (known) {
      if (term) known.served.push(term);
      known.saint ||= row.saint;
      known.feast ??= feastOf(row.feast);
      continue;
    }
    const { name, title } = nameAndTitle(base);
    if (name === FIRST_ATTESTED) attested = true;
    // "1991-": a term the list leaves open is today's (Dometios's "--" is no years at all).
    const today = /^\d+-$/.test(row.served.trim());
    const bishop: Bishop = {
      see: "constantinople",
      id: idOf(name),
      name,
      ...(title ? { title } : {}),
      saint: row.saint,
      // The living Patriarch's feast in the list is his name day.
      ...(today ? {} : feastOf(row.feast) ? { feast: feastOf(row.feast) } : {}),
      served: term ? [term] : [],
      start: row.years[0],
      era: eraForYear(Math.max(row.years[0], HISTORY_ERAS[0].from)).id,
      ...(PAGES[name] ? { page: PAGES[name] } : {}),
      traditional: !attested,
      today,
      first: line.length === 0,
    };
    byName.set(base, bishop);
    line.push(bishop);
  }
  return line.reverse();
}

/** The line in History's eras, newest first, each era with its men. */
export function successionByEra(line: Bishop[] = succession()): { era: Era; bishops: Bishop[] }[] {
  const groups: { era: Era; bishops: Bishop[] }[] = [];
  for (const b of line) {
    const last = groups[groups.length - 1];
    if (last?.era === b.era) last.bishops.push(b);
    else groups.push({ era: b.era, bishops: [b] });
  }
  return groups;
}
