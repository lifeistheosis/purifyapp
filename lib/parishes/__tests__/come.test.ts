// "Come with me on Sunday" as a page the friend opens (N28). What a reader would notice if this broke: a link that opens
// on the wrong day or hour, one that stays open for weeks, a name that reaches Purify, or a stranger's web address shown
// on Purify's own page.

import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { calendarFile, calendarLink } from "@/lib/parishes/calendarFile";
import {
  HOURS,
  LONGEST,
  answerOf,
  comeAt,
  coming,
  invitationOf,
  isOwn,
  isPacked,
  keep,
  mapLink,
  messageOf,
  onComing,
  opened,
  packed,
  placeLine,
  readKept,
  sayComing,
  sundaysAhead,
  titleKey,
  typed,
  whenLine,
  type Invitation,
} from "@/lib/parishes/come";

const SUNDAY: Invitation = { day: "2027-01-10", hour: "10:00", church: "St. Nicholas Orthodox Church", where: "12 Church Street, Springfield", name: "Mary" };
const TODAY = "2027-01-05";

describe("the link of an invitation", () => {
  it.each<[string, Invitation]>([
    ["English", SUNDAY],
    ["no name and no street", { ...SUNDAY, name: "", where: "" }],
    ["Greek", { day: "2027-05-02", hour: "00:00", church: "Ἅγιος Νικόλαος", where: "Θεσσαλονίκη", name: "Μαρία" }],
    ["Arabic", { day: "2027-01-17", hour: "09:30", church: "كنيسة القديس نيقولاوس", where: "بيروت، الأشرفية", name: "مريم" }],
    ["Georgian", { day: "2027-01-17", hour: "23:59", church: "წმინდა ნიკოლოზის ტაძარი", where: "თბილისი", name: "მარიამ" }],
    ["as long as it may be", { day: "2027-12-26", hour: "10:30", church: "Ж".repeat(LONGEST.church), where: "Щ".repeat(LONGEST.where), name: "Ю".repeat(LONGEST.name) }],
  ])("opens as it was made: %s", (_, made) => {
    const part = packed(made);
    expect(opened(`#${part}`, TODAY)).toEqual({ kind: "open", invitation: made });
    // Nothing in it that a messenger ends a link at, and short enough for every one of them.
    expect(part).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(part.length).toBeLessThan(520);
  });

  it("closes the day after, and shows nothing of it then", () => {
    const hash = `#${packed(SUNDAY)}`;
    expect(opened(hash, "2027-01-10").kind).toBe("open");
    expect(opened(hash, "2027-01-11")).toEqual({ kind: "passed" });
    expect(opened(hash, "2027-06-01")).toEqual({ kind: "passed" });
  });

  it("says so when a part of it was lost on the way, at any letter", () => {
    const part = packed(SUNDAY);
    for (let cut = 20; cut < part.length; cut++) expect(opened(`#${part.slice(0, cut)}`, TODAY).kind, `cut at ${cut}`).toBe("broken");
    const other = part[9] === "A" ? "B" : "A";
    expect(opened(`#${part.slice(0, 9)}${other}${part.slice(10)}`, TODAY).kind).toBe("broken");
    // A full stop or a bracket that the message's own sentence left behind it is no part of it.
    for (const after of [".", ")", ">", "。"]) expect(opened(`#${part}${after}`, TODAY).kind, after).toBe("open");
  });

  it("takes an address with no invitation for what it is", () => {
    for (const hash of ["", "#", "#main", "#content", "#start-here-and-more", "#during"]) expect(opened(hash, TODAY), hash).toEqual({ kind: "none" });
    expect(isPacked("#main")).toBe(false);
  });

  it("is refused where somebody wrote it by hand: no such day, no such hour, no church", () => {
    const made = (fields: string[]) => {
      // Sealed as a true one is, so that only what it says is wrong.
      const body = Buffer.from(fields.join("\n"), "utf8").toString("base64url");
      let sum = 7;
      for (const c of body) sum = (sum * 31 + c.charCodeAt(0)) % 4096;
      const signs = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      return `#1${signs[sum >> 6]}${signs[sum & 63]}${body}`;
    };
    expect(opened(made(["20270110", "1000", "Mary", "St. Nicholas", "Springfield"]), TODAY).kind).toBe("open");
    for (const bad of [
      ["20270231", "1000", "Mary", "St. Nicholas", ""],
      ["20271301", "1000", "Mary", "St. Nicholas", ""],
      ["19990110", "1000", "Mary", "St. Nicholas", ""],
      ["20270110", "2500", "Mary", "St. Nicholas", ""],
      ["20270110", "1000", "Mary", "  ", ""],
      ["20270110", "1000", "Mary", "St. Nicholas"],
      ["20270110", "1000", "Mary", "St. Nicholas", "", "more"],
    ]) expect(opened(made(bad), TODAY).kind, bad.join("|")).toBe("broken");
    // And what it says is cleaned as what is typed is, however it was made.
    const shown = opened(made(["20270110", "1000", "<b>Mary</b>", "https://example.com/x?y", "a@b.example"]), TODAY);
    expect(shown).toEqual({ kind: "open", invitation: { day: "2027-01-10", hour: "10:00", name: "bMaryb", church: "httpsexample.comxy", where: "ab.example" } });
  });
});

describe("what may be typed", () => {
  it("is a name or an address, and never a link", () => {
    expect(typed("Sts. Peter & Paul’s, O'Fallon (St. Louis)", 60)).toBe("Sts. Peter & Paul’s, O'Fallon (St. Louis)");
    expect(typed("https://x.example/?a=1#b @me", 60)).toBe("httpsx.examplea1b me");
    expect(typed("one\ntwo\t three  ", 60)).toBe("one two three ");
    // What turns letters round on the screen is taken out; what joins Arabic letters is a letter's own.
    expect(typed("a\u202Eb\u200Bc", 60)).toBe("abc");
    expect(typed("x".repeat(99), LONGEST.church)).toHaveLength(LONGEST.church);
  });

  it("makes an invitation only with a day, an hour and a church", () => {
    expect(invitationOf(SUNDAY)).toEqual(SUNDAY);
    expect(invitationOf({ ...SUNDAY, church: "   " })).toBeNull();
    expect(invitationOf({ ...SUNDAY, hour: "" })).toBeNull();
    expect(invitationOf({ ...SUNDAY, day: undefined })).toBeNull();
    expect(invitationOf({ day: SUNDAY.day, hour: "09:00", church: " St. Mary " })).toEqual({ day: SUNDAY.day, hour: "09:00", church: "St. Mary", where: "", name: "" });
  });
});

describe("its day and its hour", () => {
  it("offers the two Sundays ahead, never the one that is today", () => {
    expect(sundaysAhead("2027-01-05")).toEqual(["2027-01-10", "2027-01-17"]);
    expect(sundaysAhead("2027-01-09")).toEqual(["2027-01-10", "2027-01-17"]);
    expect(sundaysAhead("2027-01-10")).toEqual(["2027-01-17", "2027-01-24"]);
    expect(HOURS).toEqual([...HOURS].sort());
  });

  it("asks the friend to come a quarter of an hour early, at midnight too", () => {
    expect(comeAt("10:00")).toBe("09:45");
    expect(comeAt("09:10")).toBe("08:55");
    expect(comeAt("00:00")).toBe("23:45");
  });

  it("is named for its day: a Sunday, or another", () => {
    expect(titleKey("2027-01-10")).toBe("invite.title");
    expect(titleKey("2027-01-07")).toBe("come.other");
  });
});

describe("what is sent", () => {
  const t = (key: string, values?: Record<string, string>) => `${key}${values ? ` ${Object.values(values).join(" ")}` : ""}`;

  it("says the day, the hour and the church in the message itself, and then the link", () => {
    const { title, text, link } = messageOf(SUNDAY, t, "en");
    expect(title).toBe("invite.title");
    expect(text).toBe("invite.title\nSunday, January 10 · 10:00\u00a0AM\nSt. Nicholas Orthodox Church, 12 Church Street, Springfield");
    expect(link).toBe(`https://purifyapp.onrender.com/come#${packed(SUNDAY)}`);
    expect(answerOf(SUNDAY, t, "en")).toBe("come.answer Sunday, January 10 10:00\u00a0AM");
    expect(whenLine(SUNDAY, "ru")).toBe("Воскресенье, 10 января · 10:00");
    expect(placeLine({ church: "St. Mary", where: "" })).toBe("St. Mary");
  });

  it("asks a map for the church by its name and place alone", () => {
    for (const apple of [true, false]) {
      const asked = new URL(mapLink(SUNDAY, apple));
      expect(asked.protocol).toBe("https:");
      expect([...asked.searchParams.values()].join(" ")).toContain("St. Nicholas Orthodox Church, 12 Church Street, Springfield");
      expect(asked.href).not.toContain("Mary");
    }
  });

  it("makes a calendar's file of the same day and hour, by the clock where the church is", () => {
    const made = new Date(Date.UTC(2027, 0, 5, 7, 8, 9));
    const file = calendarFile(SUNDAY, { title: "The Divine Liturgy", note: "Come; see\nhttps://purifyapp.net", made });
    const lines = file.replace(/\r\n /g, "").split("\r\n");
    for (const line of [
      "DTSTART:20270110T100000",
      "DTEND:20270110T113000",
      "DTSTAMP:20270105T070809Z",
      "SUMMARY:The Divine Liturgy",
      "LOCATION:St. Nicholas Orthodox Church\\, 12 Church Street\\, Springfield",
      "DESCRIPTION:Come\\; see\\nhttps://purifyapp.net",
    ]) expect(lines).toContain(line);
    expect(file.endsWith("END:VCALENDAR\r\n")).toBe(true);
    // Midnight's ends on the same day, and one late in the evening on the next.
    expect(calendarFile({ ...SUNDAY, hour: "00:00" }, { title: "x", note: "y", made })).toContain("DTEND:20270110T013000");
    expect(calendarFile({ ...SUNDAY, hour: "23:30" }, { title: "x", note: "y", made })).toContain("DTEND:20270111T010000");
    // No line longer than the form allows, in a language of two or three bytes a letter too.
    const long = calendarFile({ ...SUNDAY, church: "წმინდა ნიკოლოზის ".repeat(3).trim() }, { title: "Божественная литургия ".repeat(6), note: "n", made });
    for (const line of long.split("\r\n")) expect(Buffer.byteLength(line, "utf8"), line).toBeLessThanOrEqual(75);
    expect(long.replace(/\r\n /g, "")).toContain("SUMMARY:Божественная литургия Божественная");
  });
});

describe("an Android phone's calendar", () => {
  it("opens with the same day, hour and church written in", () => {
    const asked = new URL(calendarLink(SUNDAY, { title: "The Divine Liturgy", note: "Come & see" }));
    expect(asked.origin + asked.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(Object.fromEntries(asked.searchParams)).toEqual({
      action: "TEMPLATE",
      text: "The Divine Liturgy",
      dates: "20270110T100000/20270110T113000",
      location: "St. Nicholas Orthodox Church, 12 Church Street, Springfield",
      details: "Come & see",
    });
  });
});

describe("what the phone keeps", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  });

  it("is the church, the place, the hour and the name for next week, and never the day", () => {
    expect(readKept()).toEqual({ hour: "", church: "", where: "", name: "", last: "" });
    keep(SUNDAY);
    expect(readKept()).toEqual({ hour: "10:00", church: SUNDAY.church, where: SUNDAY.where, name: "Mary", last: packed(SUNDAY) });
    expect(Object.keys(JSON.parse(store.get("purify:invite")!)).sort()).toEqual(["church", "hour", "last", "name", "where"]);
  });

  it("knows the reader's own invitation from a friend's", () => {
    expect(isOwn(`#${packed(SUNDAY)}`)).toBe(false);
    keep(SUNDAY);
    expect(isOwn(`#${packed(SUNDAY)}`)).toBe(true);
    expect(isOwn(`#${packed({ ...SUNDAY, hour: "09:00" })}`)).toBe(false);
    expect(isOwn("")).toBe(false);
  });

  it("remembers a friend's yes, tells the page of it, and takes it back", () => {
    let told = 0;
    const stop = onComing(() => told++);
    expect(coming()).toBe("");
    sayComing(packed(SUNDAY));
    expect(coming()).toBe(packed(SUNDAY));
    expect(store.get("purify:coming")).toBe(packed(SUNDAY));
    sayComing("");
    expect(coming()).toBe("");
    expect(store.has("purify:coming")).toBe(false);
    stop();
    sayComing("");
    expect(told).toBe(2);
  });

  it("reads what somebody changed by hand as nothing", () => {
    for (const bad of ["{", "7", "[]", '{"hour":"99:99","church":5,"last":"#x"}']) {
      store.set("purify:invite", bad);
      expect(readKept(), bad).toEqual({ hour: "", church: "", where: "", name: "", last: "" });
    }
  });
});

describe("nothing of an invitation reaches Purify", () => {
  const ROOT = process.cwd();
  const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

  it("is read from the address by its own page alone, and sent by nothing", () => {
    // Whoever reports a visit or a fault says the page's path, never the whole address, in which the part after the # stands.
    for (const f of ["components/analytics/AnalyticsTracker.tsx", "lib/errors/report.ts"]) {
      // The one place that reads the whole address takes a tag out of it, in the address bar.
      const code = read(f).replace("withoutTag(window.location.href)", "");
      expect(code, f).not.toMatch(/location\.hash|location\.href|location\.toString|document\.URL/);
    }
    for (const f of ["lib/parishes/come.ts", "lib/parishes/calendarFile.ts"]) expect(read(f), f).not.toMatch(/fetch\(|apiFetch|sendBeacon|supabase/);
  });
});
