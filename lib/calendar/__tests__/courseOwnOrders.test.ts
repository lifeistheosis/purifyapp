import { describe, expect, it } from "vitest";

import czech from "@/data/calendar/course-proof-czech.json";
import estonia from "@/data/calendar/course-proof-estonia.json";
import finland from "@/data/calendar/course-proof-finland.json";
import georgia from "@/data/calendar/course-proof-georgia.json";
import jerusalem from "@/data/calendar/course-proof-jerusalem.json";
import ocu from "@/data/calendar/course-proof-ocu.json";
import ohrid from "@/data/calendar/course-proof-ohrid.json";
import romania from "@/data/calendar/course-proof-romania.json";
import serbia from "@/data/calendar/course-proof-serbia.json";
import { courseListing, type CourseOrder, type CourseStyle } from "@/lib/calendar/course";
import { CHURCHES } from "@/lib/calendar/churches";
import { orthodoxPascha } from "@/lib/calendar/pascha";

/**
 * The orders built from a Church's own books (his word, 2026-12-17: "do recommended"; docs/plans/jurisdictions.md):
 * the Orthodox Church of Ukraine's (its calendars and directives, 2023 to 2026), the Church of the Czech Lands and
 * Slovakia's (its yearly books, 2025 to 2027), the Romanian Church's (its calendar, 2015 to 2027), the Serbian
 * Church's, the Orthodox Church of Finland's and the Estonian Apostolic Orthodox Church's (their calendars, 2025 and
 * 2026); and the Greek and Russian orders held
 * to the Churches of Jerusalem and Georgia. Every reading the course gives a day as its own is among the readings the
 * book gives in that day's week: the books read a lesson a feast puts aside on the day before or after it, and the
 * OCU's 2025 and 2026 directives print a few days' readings together. What the books do that no rule found explains is
 * named, with the reason, and the course reads the nearest proved order's there.
 */

const OWN = /^(Epistle|Gospel|6th Hour|Vespers, (1st|2nd) reading)$/;
// Book, chapter and first verse; a book may begin a pericope a verse or two from the course's count.
const start = (ref: string) => /^((?:[123] )?[A-Za-z][A-Za-z ]*?)\s+(\d+):(\d+)/.exec(ref);
const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const sameStart = (ref: string, m: RegExpExecArray) => {
  const r = start(ref);
  return r !== null && r[1] === m[1] && r[2] === m[2] && Math.abs(Number(r[3]) - Number(m[3])) <= 2;
};
const iso = (d: Date) => d.toISOString().slice(0, 10);

function compare(days: Record<string, string[]>, style: CourseStyle, order: CourseOrder, set: (date: string) => boolean) {
  const weeks = new Map<string, Set<string>>();
  const mondayOf = (date: string) => iso(new Date(at(date).getTime() - ((at(date).getUTCDay() + 6) % 7) * 86_400_000));
  for (const [date, refs] of Object.entries(days)) {
    const week = weeks.get(mondayOf(date)) ?? new Set<string>();
    for (const m of refs.map(start)) if (m) week.add(`${m[1]}|${m[2]}|${m[3]}`);
    weeks.set(mondayOf(date), week);
  }
  const off: string[] = [];
  let agree = 0;
  for (const [date, refs] of Object.entries(days).sort()) {
    if (refs.length === 0 || set(date)) continue;
    const have = weeks.get(mondayOf(date))!;
    const near = (m: RegExpExecArray) => [-2, -1, 0, 1, 2].some((dv) => have.has(`${m[1]}|${m[2]}|${Number(m[3]) + dv}`));
    const ours = courseListing(at(date), style, order).filter(([, label]) => OWN.test(label)).map(([ref]) => ref);
    // The Czech books print a Lenten weekday's Vespers lessons, not the Sixth Hour's.
    if (ours.some((ref) => { const m = start(ref); return m !== null && !near(m) && !/^(Isaiah|Genesis|Proverbs)\b/.test(ref); })) off.push(date);
    else agree++;
  }
  return { agree, off };
}

describe("the Orthodox Church of Ukraine's order", () => {
  const days = Object.fromEntries((ocu.days as { date: string; own: string[]; saints: string[] }[]).map((d) => [d.date, [...d.own, ...d.saints]]));
  // Its winters keep their own: 2025's read again the weeks the 2024 jump had passed over (the 14th to the 18th),
  // the last such jump (it made none from 2025); 2026's read the 29th week and Sunday between Theophany's week and the
  // 32nd. The course reads the OCA's turn there.
  const SET: [string, string, string][] = [
    ["2024-12-30", "2025-02-01", "the weeks the 2024 jump passed over, read again"],
    ["2026-01-12", "2026-01-18", "the 29th week and Sunday, read again"],
  ];
  const set = (date: string) => SET.some(([a, b]) => date >= a && date <= b);

  it("gives every day the books' own readings, outside two named winter weeks", () => {
    const { agree, off } = compare(days, "new", "ocu", set);
    expect(agree).toBeGreaterThan(800);
    // A day a saint's or a feast's reading takes alone, or one the directives print without its Gospel.
    expect(off.length).toBeLessThan(agree / 18);
    // The OCA's order agrees far less: the OCU turns to Luke when the count reaches it, and reads its Sundays by it.
    expect(compare(days, "new", "slavic", set).off.length).toBeGreaterThan(off.length * 3);
  });

  it("turns to Luke with the count from the 2025 books, and as the OCA before them", () => {
    const gospel = (date: string) => courseListing(at(date), "new", "ocu").find(([, label]) => label === "Gospel")?.[0];
    expect(gospel("2023-09-18")).toBe("Luke 3:19-22");
    expect(gospel("2024-09-16")).toBe("Luke 3:19-22");
    expect(gospel("2025-09-29")).toMatch(/^Mark /);
    expect(gospel("2025-10-06")).toBe("Luke 3:19-22");
    expect(gospel("2026-09-28")).toBe("Luke 3:19-22");
  });

  it("reads the great supper in its turn, and the Forefathers' Gospel with the Sunday's own Epistle", () => {
    expect(courseListing(at("2023-12-03"), "new", "ocu").map(([ref]) => ref)).toEqual(["Ephesians 5:9-19", "Luke 14:16-24"]);
    expect(courseListing(at("2023-12-17"), "new", "ocu").map(([ref]) => ref)).toEqual(["Colossians 1:12-18", "Luke 14:16-24"]);
    expect(courseListing(at("2024-12-15"), "new", "ocu").map(([ref]) => ref)).toEqual(["Ephesians 4:1-6", "Luke 14:16-24"]);
  });
});

describe("the Church of the Czech Lands and Slovakia's order", () => {
  const days = czech.days as Record<string, string[]>;
  // From 20 December to the Publican its books keep an order no rule found in three years explains (2025 reads the
  // 16th and 15th weeks again, 2026-27 the 29th and 30th the other way about and then the 17th, 16th, 24th and 16th).
  const winter = (date: string) => {
    const d = at(date);
    const year = d.getUTCMonth() === 11 ? d.getUTCFullYear() + 1 : d.getUTCFullYear();
    const publican = new Date(orthodoxPascha(year).getTime() - 70 * 86_400_000);
    return (d.getUTCMonth() === 11 && d.getUTCDate() >= 20) || (d.getUTCMonth() <= 2 && d < publican);
  };
  // Where Matthew's weeks run out before the turn to Luke (2026) its books read the 12th week and the 17th Sunday,
  // and the Russian Church's the 11th: one year, no rule. Two days more: the Thursday's lessons read on the Wednesday
  // before the Transfiguration (2027-08-18), a saint's Epistle on the Sunday before the Forefathers (2027-12-19).
  const OWN_DAYS: Record<string, string> = {
    "2027-08-18": "the Thursday's lessons, read before the Transfiguration",
    "2027-12-19": "St Daniel's Epistle on the Sunday before the Forefathers",
  };
  const set = (date: string) => winter(date) || (date >= "2026-09-28" && date <= "2026-10-04");

  it("gives every day the books' own readings, outside the winter and the days named", () => {
    const { agree, off } = compare(days, "old", "czech", set);
    expect(agree).toBeGreaterThan(900);
    expect(off).toEqual(Object.keys(OWN_DAYS));
    // The Russian order, which turns only the Gospel to Luke, agrees far less.
    expect(compare(days, "old", "slavic", set).off.length).toBeGreaterThan(200);
  });

  it("turns the Epistle to Luke's weeks with the Gospel", () => {
    expect(courseListing(at("2025-09-29"), "old", "czech").slice(0, 2).map(([ref]) => ref)).toEqual(["Ephesians 4:25-32", "Luke 3:19-22"]);
    expect(courseListing(at("2025-10-06"), "old", "czech").slice(0, 2).map(([ref]) => ref)).toEqual(["Philippians 1:1-7", "Luke 4:37-44"]);
  });

  it("gives the 28th week's Sunday the first of Luke's no later Sunday before the Forefathers reads", () => {
    const gospel = (date: string) => courseListing(at(date), "old", "czech").find(([, label]) => label === "Gospel")?.[0];
    expect(gospel("2025-12-14")).toBe("Luke 18:18-27");
    expect(gospel("2025-12-21")).toBe("Luke 17:12-19");
    expect(gospel("2026-12-20")).toBe("Luke 17:12-19");
    expect(gospel("2027-12-19")).toBe("Luke 17:12-19");
  });

  it("is one of the two Churches whose picker line says its winter readings may differ", () => {
    expect(CHURCHES.filter((c) => c.winter).map((c) => c.id)).toEqual(["finland", "czech-slovakia"]);
  });
});

describe("the Orthodox Church of Finland's order", () => {
  const days = (finland as { days: Record<string, string[]> }).days;
  // Its 2026 winter reads the Epistle a week behind the Gospel from Theophany to the week before its Triodion (the
  // 30th's with the 31st's Gospel, the 31st's with the 32nd's, Zacchaeus with the 30th's Epistle), as its 2025 winter
  // does not: one winter, no rule. The course turns both counts together there.
  const winter = (date: string) => date >= "2026-01-02" && date <= "2026-01-18";
  // Days its pages print otherwise than the lesson, or without one.
  const OWN_DAYS: Record<string, string> = {
    "2025-02-01": "1 Thessalonians printed 4:14-23 for 5:14-23",
    "2025-02-26": "the Cheesefare Wednesday's second lesson alone",
    "2025-02-28": "the Cheesefare Friday's second lesson alone",
    "2025-07-27": "Romans printed 13:1-7 for 15:1-7",
    "2025-09-06": "2 Corinthians printed for 1 Corinthians",
    "2025-09-14": "the Elevation without its Epistle",
    "2025-10-30": "the Gospel without its Epistle",
    "2025-11-10": "the Tuesday's Epistle printed on the Monday too",
    "2025-12-29": "Mark printed 10:26-52 for 10:46-52",
    "2026-02-09": "the Gospel without its Epistle",
    "2026-02-11": "the Cheesefare Wednesday's second lesson alone",
    "2026-02-13": "the Cheesefare Friday's second lesson alone",
    "2026-09-05": "2 Corinthians printed for 1 Corinthians",
    "2026-09-23": "Ephesians begun three verses before",
  };
  const gospel = (date: string) => courseListing(at(date), "new", "finland").find(([, label]) => label === "Gospel")?.[0];

  it("gives every day its calendar's own readings, outside one winter and the days named", () => {
    const { agree, off } = compare(days, "new", "finland", winter);
    expect(agree).toBeGreaterThan(670);
    expect(off).toEqual(Object.keys(OWN_DAYS));
    // The Czech order, the nearest on the Orthodox Pascha, agrees far less.
    expect(compare(days, "new", "czech", winter).off.length).toBeGreaterThan(200);
  });

  it("reads every Sunday's Gospel as its calendar does", () => {
    const off = Object.keys(days).filter((date) => {
      const ours = at(date).getUTCDay() === 0 ? gospel(date) : undefined;
      const m = ours ? start(ours) : null;
      return m !== null && !days[date].some((ref) => sameStart(ref, m));
    });
    expect(off).toEqual([]);
  });

  it("reads each Sunday's own week to its 2025 Nativity, and the Greek order's from the Pentecost of 2026", () => {
    expect(courseListing(at("2025-10-12"), "new", "finland").map(([ref]) => ref)).toEqual(["Galatians 1:11-19", "Luke 7:11-16", "Hebrews 13:7-16", "John 17:1-13"]);
    expect(gospel("2025-12-07")).toBe("Luke 17:12-19");
    expect(gospel("2025-01-19")).toBe("Luke 18:18-27");
    expect(gospel("2025-01-26")).toBe("Luke 18:35-43");
    expect(courseListing(at("2026-10-11"), "new", "finland").map(([ref]) => ref)).toEqual(["Galatians 1:11-19", "Luke 8:5-15", "Hebrews 13:7-16", "John 17:1-13"]);
    expect(gospel("2026-10-18")).toBe("Luke 7:11-16");
    expect(gospel("2026-11-01")).toBe("Luke 16:19-31");
    expect(gospel("2026-11-29")).toBe("Luke 18:18-27");
    expect(gospel("2026-12-06")).toBe("Luke 13:10-17");
  });

  it("keeps its Triodion on the Western Pascha, and its own Saturday after the Ascension and Synaxis of the Forerunner", () => {
    expect(courseListing(at("2026-01-25"), "new", "finland").map(([ref]) => ref)).toEqual(["2 Timothy 3:10-15", "Luke 18:10-14"]);
    expect(courseListing(at("2026-05-16"), "new", "finland").map(([ref]) => ref)).toEqual(["Acts 1:1-12", "John 14:10-21"]);
    expect(courseListing(at("2026-01-07"), "new", "finland")).toEqual([]);
    expect(courseListing(at("2026-12-19"), "new", "finland").every(([, label]) => label.endsWith("Saturday Before"))).toBe(true);
    expect(CHURCHES.find((c) => c.id === "finland")).toMatchObject({ order: "finland", pascha: "western", proof: "own", winter: "nearest" });
  });
});

describe("the Romanian Church's order", () => {
  const days = romania.days as Record<string, string[]>;
  // The feasts its calendar reads alone, putting the day's own aside: the Synaxis of the Forerunner, the Three
  // Hierarchs, Sts Constantine and Helen, the Nativity and the Beheading of the Forerunner, Sts Peter and Paul, the
  // Prophet Elijah, the Protection, St Parascheva of Iași, St Demetrius, St Demetrius the New of Bucharest, the
  // Archangels, St Andrew and St Nicholas. The course reads the day's own there, as it does for the Russian Church's.
  const FEASTS = ["01-07", "01-30", "05-21", "06-24", "06-29", "07-20", "08-29", "10-01", "10-14", "10-26", "10-27", "11-08", "11-30", "12-06"];
  // And these, named: the week of Theophany, where its calendar reads a week of its own choosing (2017, 2018, 2020,
  // 2027); the winter of 2019, where it kept the blind man of Jericho for January (2019-01-27) and so Zacchaeus a
  // week later, and the next December read Matthew's 16th on the 1st; Cheesefare Friday, whose Sixth Hour it does
  // not print (2025-02-28).
  const OWN_DAYS = [
    "2017-01-02", "2017-01-03", "2017-01-04", "2018-01-02", "2018-01-03", "2018-01-04", "2019-01-27", "2019-02-03",
    "2019-12-01", "2020-01-08", "2020-01-09", "2020-01-10", "2025-02-28", "2027-01-04", "2027-01-08",
  ];
  const feast = (date: string) => FEASTS.includes(date.slice(5));

  it("gives every day its calendar's own readings, but its feasts and the days named", () => {
    const { agree, off } = compare(days, "new", "romania", feast);
    expect(agree).toBeGreaterThan(3800);
    expect(off).toEqual(OWN_DAYS);
    // Neither of the two orders it borrows from agrees nearly as well.
    expect(compare(days, "new", "greek", feast).off.length).toBeGreaterThan(1000);
    expect(compare(days, "new", "slavic", feast).off.length).toBeGreaterThan(1000);
  });

  it("reads its weekdays by the count and its Sundays as the Greek order, each with its Gospel's own Epistle", () => {
    const pair = (date: string) => courseListing(at(date), "new", "romania").slice(0, 2).map(([ref]) => ref);
    expect(pair("2025-09-22")).toEqual(["Galatians 4:28-5:10", "Mark 6:54-7:8"]);
    expect(pair("2025-10-06")).toEqual(["Ephesians 4:25-32", "Luke 3:19-22"]);
    expect(pair("2025-09-28")).toEqual(["2 Corinthians 9:6-11", "Luke 5:1-11"]);
    expect(pair("2026-01-18")).toEqual(["Colossians 1:12-18", "Luke 17:12-19"]);
    expect(courseListing(at("2025-10-12"), "new", "romania").map(([ref]) => ref)).toEqual([
      "Galatians 2:16-20",
      "Luke 8:5-15",
      "Titus 3:8-15",
      "John 17:1-13",
    ]);
  });
});

describe("the Patriarchate of Jerusalem's Sundays", () => {
  // Its calendar prints only its Sundays (2025): their Gospels are the Greek order's on the Old calendar, but on two
  // feasts read alone, the Synaxis of the Apostles (30 June) and the Church's New Year (1 September). Its Apostles are
  // often the day's saint's, so only the Gospels are held.
  const days = jerusalem.days as Record<string, string[]>;
  const FEASTS = ["2025-07-13", "2025-09-14"];

  it("reads the Greek order's Sunday Gospels, but on two feasts", () => {
    const off: string[] = [];
    let agree = 0;
    for (const [date, refs] of Object.entries(days)) {
      const gospel = courseListing(at(date), "old", "greek").find(([, label]) => label === "Gospel")?.[0];
      const m = gospel ? start(gospel) : null;
      if (!m || !refs.some((ref) => sameStart(ref, m))) {
        if (gospel && refs.length > 1) off.push(date);
        continue;
      }
      agree++;
    }
    expect(agree).toBeGreaterThan(40);
    expect(off).toEqual(FEASTS);
  });
});

describe("the Georgian Church's year", () => {
  // orthodoxy.ge's 2026 (its Julian year): the Russian order's, the Gospel's turn to Luke and the retreat to the 11th
  // week with it (2026-09-28 to 10-03 the 11th, 2026-10-05 Luke). The days it does not give the course's own are its
  // feasts and saints read alone and a few misprints (2026-03-01 prints Hebrews 9 for 11).
  const days = (georgia as { days: Record<string, string[]> }).days;

  it("gives every day the Russian order's own readings, but its feasts and saints read alone", () => {
    const { agree, off } = compare(days, "old", "slavic", () => false);
    expect(agree).toBeGreaterThan(310);
    expect(off.length).toBeLessThan(45);
    expect(compare(days, "old", "serbia", () => false).off.length).toBeGreaterThan(off.length);
  });
});

describe("the Serbian order", () => {
  // The Serbian Church publishes no day list; a Serbian publisher's (pravoslavno.rs, 2025) gives its weekdays, and the
  // Macedonian Church's own calendar its Sundays (2026). Neither jumps: Luke when the count reaches the 18th week.
  const weekdays = Object.fromEntries(
    Object.entries((serbia as { days: Record<string, string[]> }).days).filter(([date]) => at(date).getUTCDay() !== 0),
  );
  const sundays = (ohrid as { days: Record<string, string[]> }).days;

  it("gives the publisher's weekdays their own readings, but its feasts and the pages without their Gospel", () => {
    const { agree, off } = compare(weekdays, "old", "serbia", () => false);
    expect(agree).toBeGreaterThan(200);
    expect(off.length).toBeLessThan(agree / 3);
    // The Russian order, which jumps to Luke, agrees far less.
    expect(compare(weekdays, "old", "slavic", () => false).off.length).toBeGreaterThan(off.length * 2);
  });

  it("reads the Macedonian Church's Sunday Gospels, but on two feasts and the 28th week's Sunday", () => {
    const off: string[] = [];
    for (const [date, refs] of Object.entries(sundays)) {
      const gospel = courseListing(at(date), "old", "serbia").find(([, label]) => label === "Gospel")?.[0];
      const m = gospel ? start(gospel) : null;
      if (m && !refs.some((ref) => sameStart(ref, m))) off.push(date);
    }
    // The Prophet Elijah (2026-08-02), the blind man of Jericho on the 28th week's Sunday (2026-12-13), and the
    // Forefathers, whose own Gospel its calendar leaves unprinted (2026-12-27).
    expect(off).toEqual(["2026-08-02", "2026-12-13", "2026-12-27"]);
  });
});

describe("the Estonian Apostolic Orthodox Church's order", () => {
  const days = (estonia as { days: Record<string, string[]> }).days;
  // Days its calendar reads a saint alone, and days its pages print otherwise than the lesson.
  const OWN_DAYS: Record<string, string> = {
    "2025-01-08": "St Isidore and the martyrs of Yuryev, alone",
    "2025-01-09": "a martyr, alone",
    "2025-01-10": "a saint, alone",
    "2025-01-14": "a hieromartyr, alone",
    "2025-01-16": "the Chains of St Peter, alone",
    "2025-01-17": "St Anthony the Great, alone",
    "2025-02-01": "a saint's Gospel for the week's",
    "2025-02-18": "the Meatfare Tuesday's Gospel printed as the Wednesday's",
    "2025-03-01": "the Saturday of the Ascetics, alone",
    "2025-06-25": "the Thursday's lessons printed on the Wednesday",
    "2025-10-02": "another week's lessons printed",
    "2025-10-03": "another week's lessons printed",
    "2025-10-04": "another week's lessons printed",
    "2025-10-05": "a Saturday's lessons printed on the Sunday",
    "2026-01-08": "St Isidore and the martyrs of Yuryev, alone",
    "2026-01-14": "a hieromartyr, alone",
    "2026-01-16": "the Chains of St Peter, alone",
    "2026-01-22": "the lessons put aside on the 14th, read on the 22nd",
    "2026-02-10": "the Meatfare Tuesday's Gospel printed as the Wednesday's",
    "2026-10-18": "Galatians printed 1:1-19 for 1:11-19",
    "2026-10-29": "the next week's Gospel printed",
    "2026-11-24": "1 Timothy printed 18-14 for 1:8-14",
    "2026-12-06": "the 26th Sunday's Epistle printed again on St Nicholas's Sunday",
  };

  it("gives every day its calendar's own readings, but the days named", () => {
    const { agree, off } = compare(days, "new", "estonia", () => false);
    expect(agree).toBeGreaterThan(680);
    expect(off).toEqual(Object.keys(OWN_DAYS));
    // The Slavic order, which reads Luke's Sundays straight on and turns later, agrees less.
    expect(compare(days, "new", "slavic", () => false).off.length).toBeGreaterThan(off.length * 2);
  });

  it("reads the Synaxis of the Forerunner alone, and Luke 14:1-11 on the Saturday before the Forefathers", () => {
    const pair = (date: string) => courseListing(at(date), "new", "estonia").map(([ref]) => ref);
    expect(pair("2025-01-07")).toEqual([]);
    expect(pair("2026-01-07")).toEqual([]);
    expect(courseListing(at("2025-12-13"), "new", "estonia").find(([, label]) => label === "Gospel")?.[0]).toBe("Luke 14:1-11");
    expect(courseListing(at("2026-12-12"), "new", "estonia").find(([, label]) => label === "Gospel")?.[0]).toBe("Luke 14:1-11");
    // The Greek order itself reads the week's.
    expect(courseListing(at("2026-12-12"), "new", "greek").find(([, label]) => label === "Gospel")?.[0]).toBe("Luke 13:18-29");
    expect(CHURCHES.find((c) => c.id === "estonia")).toMatchObject({ order: "estonia", pascha: "orthodox", proof: "own" });
  });
});
