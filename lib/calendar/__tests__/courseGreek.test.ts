import { describe, expect, it } from "vitest";

import cyprus from "@/data/calendar/course-proof-cyprus.json";
import { CHURCH_SETTING_OPEN } from "@/lib/calendar/churches";
import { courseListing, coursePosition } from "@/lib/calendar/course";
import { dayReadings, readingsOptionsFor } from "@/lib/calendar/orthodox";

/**
 * The Greek order of the daily course (lib/calendar/course.ts, order "greek"), proved against the Church of Cyprus's
 * own yearly directives, 2015 to 2023 (data/calendar/course-proof-cyprus.json, read from the books by
 * scripts/course-proof/cyprus.py; the books are the Metropolis of Paphos's, impaphou.org):
 *   - every week the books name by its series (the Epistles' week and the Gospels' week of Matthew or Luke), against
 *     the place the order gives each weekday of it;
 *   - every Sunday's Epistle and Gospel the books give as the Sunday's own (not a saint's who outranks it), by
 *     reference: the same book, and verses that meet, within a verse (the Greek Bible numbers a few verses one apart
 *     from the English, as John 1:44 for 1:43, and keeps a few lessons a little longer, as 2 Corinthians 11:21 for
 *     11:31).
 * A difference is a fault in the rule unless it is named below with the books' own reason.
 */

type Side = { label: string | null; ref: string | null } | null;
type CyprusSunday = { date: string; apostolos: Side; evangelion: Side };
type CyprusWeek = { monday: string; apostoloi?: string | null; evangelia?: string | null };
const data = cyprus as unknown as { weeks: CyprusWeek[]; sundays: CyprusSunday[] };

/** The weeks the books name otherwise than the order, each with why. */
const WEEKS_OWN: Record<string, string> = {
  // "Luke 19" for the week of the 1st of January when it is a Monday: a week of the forefeast's own readings. The
  // straight count gives the 16th, as the books name the same week when it begins on the 30th or 31st (2018-12-31,
  // 2019-12-30).
  "2018-01-01": "the 19th of Luke, a week of the forefeast",
  "2024-01-01": "the 19th of Luke, a week of the forefeast",
  // After Theophany the 2019 and 2022 books count back from the Triodion (the 33rd and the 16th of Luke the week before
  // the Publican), which the order keeps; the 2021 and 2023 books went back instead to Matthew's weeks unread in the
  // autumn, 2021's with the 12th and 13th Epistles.
  "2021-02-08": "Matthew's 16th week with the 12th Epistles",
  "2021-02-15": "Matthew's 17th week with the 13th Epistles",
  "2023-01-30": "Matthew's 15th week",
  // The 2022 book read the 25th Epistles twice (2022-11-28 and 2022-12-05), a week behind the straight count until
  // January; every other year counts straight on to Theophany.
  "2022-12-05": "the 25th Epistles again",
  "2022-12-12": "a week behind",
  "2022-12-19": "a week behind",
  "2022-12-26": "a week behind",
};

/** The Sundays the books read otherwise than the order, each with why. */
const SUNDAYS_OWN: Record<string, string> = {
  // The 19th Sunday's Epistle a week before its place (the straight count gives the 20th's): the 2022 book's own, as
  // its weeks in December.
  "2022-10-30 apostolos": "the 19th Sunday's Epistle",
  // Misprints: the label is the Sunday's and the reference another's. The 3rd of Luke with the 6th's Gospel (Luke
  // 8:26-39), which the same books print again on the 6th; the 2017 and 2019 books print the 3rd's own (7:11-16).
  "2016-10-09 evangelion": "the 3rd of Luke printed with the 6th's reference",
  "2018-10-07 evangelion": "the 3rd of Luke printed with the 6th's reference",
  "2023-10-08 evangelion": "the 3rd of Luke printed with the 6th's reference",
  // The 1st of Luke with the 2nd's (Luke 6:31-36), printed again the next Sunday.
  "2019-09-22 evangelion": "the 1st of Luke printed with the 2nd's reference",
  // The 22nd and 23rd Sundays' labels with the next Sundays' Epistles; the other books print each its own.
  "2016-11-20 apostolos": "the 22nd Sunday printed with the 23rd's Epistle",
  "2016-11-27 apostolos": "the 23rd Sunday printed with the 24th's Epistle",
  // The 26th Sunday's Epistle printed as Ephesians 4:8-19 for 5:8-19, as the 2015 book prints it.
  "2017-12-03 apostolos": "Ephesians 4 for 5",
  "2023-12-03 apostolos": "Ephesians 4 for 5",
  // Zacchaeus with the 31st Sunday's Epistle (1 Timothy 1:15-17) under the 32nd's label, in the two books (of the
  // same calendar, Pascha on 16 April) whose year reads the blind man of Jericho nowhere; the 2016, 2018, 2020 and
  // 2021 books read the 32nd's own (1 Timothy 4:9-15), which the order keeps.
  "2017-01-22 apostolos": "the 31st Sunday's Epistle with Zacchaeus",
  "2023-01-22 apostolos": "the 31st Sunday's Epistle with Zacchaeus",
  // The leave-taking of the Dormition on a Sunday, which the book gives the feast's own pair.
  "2020-08-23 apostolos": "the leave-taking of the Dormition",
  "2020-08-23 evangelion": "the leave-taking of the Dormition",
};

const NUMERALS: Record<string, number> = { Α: 1, Β: 2, Γ: 3, Δ: 4, Ε: 5, Ζ: 7, Η: 8, Θ: 9, Ι: 10, Κ: 20, Λ: 30 };
function greekNumber(s: string): number | null {
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith("ΣΤ", i)) { total += 6; i++; continue; }
    const n = NUMERALS[s[i]];
    if (!n) return null;
    total += n;
  }
  return total || null;
}

const BOOKS: Record<string, string> = {
  ΜΑΤΘ: "Matthew", ΜΑΤ: "Matthew", ΜΑΡΚ: "Mark", ΛΟΥΚ: "Luke", ΙΩ: "John", ΙΩΑΝ: "John", ΠΡΑΞ: "Acts", ΠΡ: "Acts",
  ΡΩΜ: "Romans", ΑΚΟΡ: "1 Corinthians", ΒΚΟΡ: "2 Corinthians", ΓΑΛ: "Galatians", ΕΦ: "Ephesians", ΕΦΕΣ: "Ephesians",
  ΦΙΛΙΠ: "Philippians", ΚΟΛ: "Colossians", ΚΟΛΟΣ: "Colossians", ΑΤΙΜ: "1 Timothy", ΒΤΙΜ: "2 Timothy", ΤΙΤ: "Titus",
  ΕΒΡ: "Hebrews", ΒΠΕΤΡΟΥ: "2 Peter", ΑΙΩΑΝ: "1 John",
};

type Place = { book: string; from: number; to: number };
const key = (chapter: number, verse: number) => chapter * 1000 + verse;

/** A reference as the books print it ("ΛΟΥΚ. Η' 5 - 15", "Β' ΚΟΡ. ΙΑ' 21 - ΙΒ' 9"): its book and first verses. */
function fromGreek(ref: string): Place | null {
  const m = /^\s*([ΑΒ]'\s*)?([Α-Ω]+)\.?\s*([Α-Ω]+)'\s*,?\s*(\d+)\s*(?:-\s*(?:([Α-Ω]+)'\s*,?\s*)?(\d+))?/.exec(ref.replace(/[῾᾿]/g, ""));
  if (!m) return null;
  const book = BOOKS[`${m[1] ? m[1][0] : ""}${m[2]}`];
  const chapter = greekNumber(m[3]);
  if (!book || !chapter) return null;
  const toChapter = m[5] ? greekNumber(m[5]) : chapter;
  if (!toChapter) return null;
  return { book, from: key(chapter, Number(m[4])), to: key(toChapter, Number(m[6] ?? m[4])) };
}

/** A reference as the course gives it ("Luke 8:5-15", "2 Corinthians 11:31-12:9"): its book and first verses. */
function fromCourse(ref: string): Place | null {
  const m = /^((?:[123] )?[A-Z][a-z]+)\s+(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?/.exec(ref);
  if (!m) return null;
  const chapter = Number(m[2]);
  return { book: m[1], from: key(chapter, Number(m[3])), to: key(m[4] ? Number(m[4]) : chapter, Number(m[5] ?? m[3])) };
}

/** The same lesson: one book, and verses that meet, within a verse. */
const same = (a: Place | null, b: Place | null) => !!a && !!b && a.book === b.book && a.from <= b.to + 1 && b.from <= a.to + 1;

/** A saint's or a feast-day's own reading that outranks the Sunday's: not the course's. */
function saints(label: string): boolean {
  const l = label.replace(/\s+/g, "").replace(/T/g, "Τ");
  if (!/^(ΤΟΥ|ΤΗΣ|ΤΩΝ)/.test(l)) return false;
  return !/^(ΤΗΣΚΥΡΙΑΚΗΣ|ΤΩΝΑΓΙΩΝΠΑΝΤΩΝ|ΤΗΣΕΟΡΤΗΣ|ΤΟΥΤΡΙΩΔΙΟΥ|ΤΟΥΑΝΤΙΠΑΣΧΑ)/.test(l);
}

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const addDays = (iso: string, n: number) => new Date(at(iso).getTime() + n * 864e5).toISOString().slice(0, 10);

describe("the Greek order, against the Church of Cyprus's books", () => {
  it("names every week's Epistles and Gospels as the books do", () => {
    let checked = 0;
    const misses: string[] = [];
    for (const w of data.weeks) {
      const e = /^(\d+) ΕΠΙΣΤΟΛΩΝ$/.exec(w.apostoloi ?? "");
      const g = /^(\d+) (ΜΑΤΘΑΙΟΥ|ΛΟΥΚΑ)$/.exec(w.evangelia ?? "");
      if (!e && !g) continue;
      if (w.monday in WEEKS_OWN) continue;
      for (let i = 0; i < 6; i++) {
        const day = addDays(w.monday, i);
        const pos = coursePosition(at(day), "new", "greek");
        // The Publican's week and the next are the Triodion's own, read by their distance from Pascha.
        if (pos.region === "triodion" || pos.kind !== "week") continue;
        checked++;
        const wantE = e ? Number(e[1]) : null;
        const wantG = g ? (g[2] === "ΛΟΥΚΑ" ? 17 + Number(g[1]) : Number(g[1])) : null;
        if ((wantE !== null && pos.epistleWeek !== wantE) || (wantG !== null && pos.gospelWeek !== wantG)) {
          misses.push(`${day}: books ${w.apostoloi} / ${w.evangelia}, order ${pos.epistleWeek} / ${pos.gospelWeek}`);
        }
      }
    }
    expect(misses).toEqual([]);
    expect(checked).toBeGreaterThan(1400);
  });

  it("reads every Sunday's own Epistle and Gospel as the books do", () => {
    let checked = 0;
    const misses: string[] = [];
    for (const s of data.sundays) {
      const listing = courseListing(at(s.date), "new", "greek");
      for (const [which, side] of [["apostolos", s.apostolos], ["evangelion", s.evangelion]] as const) {
        if (!side?.ref || !side.label || saints(side.label)) continue;
        const want = fromGreek(side.ref);
        if (!want) continue;
        if (`${s.date} ${which}` in SUNDAYS_OWN) continue;
        checked++;
        if (!listing.some(([ref]) => same(fromCourse(ref), want))) {
          misses.push(`${s.date} ${which}: books ${side.label} ${side.ref} | order ${listing.map(([r]) => r).join("; ") || "none"}`);
        }
      }
    }
    expect(misses).toEqual([]);
    expect(checked).toBeGreaterThan(750);
  });

  it("names only differences the books still show", () => {
    const weeks = new Set(data.weeks.map((w) => w.monday));
    for (const monday of Object.keys(WEEKS_OWN)) expect(weeks.has(monday), monday).toBe(true);
    const sundays = new Set(data.sundays.map((s) => s.date));
    for (const key of Object.keys(SUNDAYS_OWN)) expect(sundays.has(key.slice(0, 10)), key).toBe(true);
  });
});

describe("the Greek order in the day's readings", () => {
  const has = (refs: { book: string; chapter: number; from?: number }[], book: string, chapter: number) =>
    refs.some((r) => r.book.toLowerCase().includes(book) && r.chapter === chapter);

  it("is given the course in its own order, not the OCA's list", () => {
    expect(readingsOptionsFor("new", "greek")).toEqual({ official: false, style: "new", order: "greek" });
    expect(readingsOptionsFor("new", "slavic").official).toBe(true);
  });

  it("reads the Canaanite woman on the Sunday before the Publican where the Slavic reads Zacchaeus", () => {
    // 2027: Pascha 2 May, the Publican 21 February; five free Sundays after Theophany, the last the Canaanite woman's.
    const day = at("2027-02-14");
    const greek = dayReadings(day, readingsOptionsFor("new", "greek")).readings;
    const slavic = dayReadings(day, readingsOptionsFor("new", "slavic")).readings;
    expect(has(greek, "matthew", 15)).toBe(true);
    expect(has(greek, "luke", 19)).toBe(false);
    expect(has(slavic, "luke", 19)).toBe(true);
  });

  it("follows the Slavic order for every reader while the Church setting is shut", () => {
    expect(CHURCH_SETTING_OPEN || readingsOptionsFor("new").order === "slavic").toBe(true);
  });
});
