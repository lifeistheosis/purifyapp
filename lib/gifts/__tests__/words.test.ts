// What a gift's card says of its length and its last day. What would go wrong if this broke: a reader's card with
// English in the middle of it, a year said as twelve months and five days, or a word parted across two lines.

import { describe, expect, it, vi } from "vitest";

/** A phone whose engine carries no Georgian and no Nepali, as Chromium's does not. */
const poor = vi.hoisted(() => ({ on: false }));
vi.mock("@/lib/i18n/deviceDates", async (real) => {
  const own = await real<typeof import("@/lib/i18n/deviceDates")>();
  const writesDatesIn = (l: string) => (poor.on && (l === "ka" || l === "ne") ? false : own.writesDatesIn(l));
  return { ...own, writesDatesIn, dateLocale: (l: string) => (writesDatesIn(l) ? l : "en") };
});

import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";

import { endings, giftLength, giftSpan, giftUntil, sentences, whole } from "../words";

const LENGTHS = [7, 10, 30, 60, 90, 180, 365, 730];
const on = (month: number) => new Date(2027, month, 26, 12);
const plain = (words: string) => words.replace(/\u00a0/g, " ").replace(/\u2060/g, "");
const until = (month: number, code: string) => plain(giftUntil(on(month), code, (day) => getMessages(code)["yourPlan.until"].replace("{date}", day)));

describe("a gift's length", () => {
  it("is counted as a person counts it", () => {
    expect([7, 14, 10, 30, 90, 180, 365, 730, 45].map(giftSpan)).toEqual([[1, "week"], [2, "week"], [10, "day"], [1, "month"], [3, "month"], [6, "month"], [1, "year"], [2, "year"], [45, "day"]]);
    expect(LENGTHS.map((d) => giftLength(d, "en"))).toEqual(["1 week", "10 days", "1 month", "2 months", "3 months", "6 months", "1 year", "2 years"]);
  });

  it("is said in each of the app's languages, with its own plurals", () => {
    expect(giftLength(90, "de")).toBe("3 Monate");
    expect(giftLength(180, "ru")).toBe("6 месяцев");
    expect(giftLength(90, "ru")).toBe("3 месяца");
    for (const { code } of LOCALES) for (const d of LENGTHS) if (code !== "en" && code !== "fil") expect(giftLength(d, code), `${code} ${d}`).not.toBe(giftLength(d, "en"));
  });
});

describe("Georgian and Nepali on a phone that has neither", () => {
  it("are written here exactly as an engine that has them writes them", () => {
    const both = <T,>(say: () => T) => {
      poor.on = false;
      const theirs = say();
      poor.on = true;
      const ours = say();
      poor.on = false;
      return [ours, theirs];
    };
    for (const code of ["ka", "ne"])
      for (const d of LENGTHS) {
        const [ours, theirs] = both(() => giftLength(d, code));
        expect(ours, `${code} ${d}`).toBe(theirs);
      }
    for (let month = 0; month < 12; month++) {
      const [ours, theirs] = both(() => until(month, "ne"));
      expect(ours, `ne ${month}`).toBe(theirs);
    }
  });
});

describe("the last day", () => {
  it("is said as the language says a date", () => {
    expect(until(2, "en")).toBe("Until March 26, 2027");
    expect(until(2, "de")).toBe("Bis zum 26. März 2027");
    expect(until(11, "ru")).toBe("До 26 декабря 2027 г.");
  });

  it("bends the month where until bends it, which no device does", () => {
    expect([0, 6, 11].map((m) => until(m, "sr"))).toEqual(["До 26. јануара 2027.", "До 26. јула 2027.", "До 26. децембра 2027."]);
    expect([0, 7, 11].map((m) => until(m, "ka"))).toEqual(["2027 წლის 26 იანვრამდე", "2027 წლის 26 აგვისტომდე", "2027 წლის 26 დეკემბრამდე"]);
    // Written whole here, so they must begin as the app's own strings for it do.
    expect(getMessages("sr")["yourPlan.until"]).toBe("До {date}");
    expect(getMessages("ka")["yourPlan.until"]).toBe("{date}-მდე");
  });

  it("never parts from its number, nor an ending from its word, but where the letters are too large to keep it", () => {
    expect(giftUntil(on(2), "en", (day) => `Until ${day}`)).toBe("Until March\u00a026,\u00a02027");
    expect(giftUntil(on(2), "en", (day) => `Until ${day}`, (w) => w)).toBe("Until March 26, 2027");
    expect(whole("3 months")).toBe("3\u00a0months");
    expect(endings("საჩუქარი Purify-სგან")).toBe("საჩუქარი Purify-\u2060სგან");
  });
});

describe("a giver's own line", () => {
  it("stands a sentence to a line when it is two or three short ones", () => {
    expect(sentences("Thank you for your help. God bless you.")).toEqual(["Thank you for your help.", "God bless you."]);
    expect(sentences("Many years! May God keep you. We love you.")).toEqual(["Many years!", "May God keep you.", "We love you."]);
    expect(sentences("Danke für deine Hilfe. Gott segne dich.")).toHaveLength(2);
    expect(sentences("გმადლობთ დახმარებისთვის. ღმერთმა დაგლოცოთ.")).toHaveLength(2);
    expect(sentences("شكرًا لك على مساعدتك. بارك الله فيك.")).toHaveLength(2);
  });

  it("is left as it was written otherwise: a long one, one sentence, its own lines, or a stop that may end nothing", () => {
    for (const line of [
      "May it help you to pray, all through the year.",
      "Thank you for everything you have done for our parish this year. God bless you.",
      "Many years!\nGod bless you. We love you.",
      "Pray to St. Nicholas for us.",
      "With love from Fr. John.",
      "Christ is born! Glorify Him! Many years! God bless you!",
      "Thank you so much... and God bless you.",
    ])
      expect(sentences(line), line).toEqual([line]);
  });
});
