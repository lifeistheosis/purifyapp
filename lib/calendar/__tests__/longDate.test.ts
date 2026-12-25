// The calendar's long date, in the reader's language.
//
// The heading over the calendar's feast panel read "Friday · November 13,
// 2026" on every phone until 1.6, whatever the phone was set to: the screen
// asked for the date without saying whose language to write it in.

import { describe, expect, it } from "vitest";

import { formatLongDate, formatLongDateDual } from "../orthodox";

const at = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d, 12));

describe("formatLongDateDual", () => {
  const days = [at(2026, 11, 13), at(2027, 1, 1), at(2027, 5, 2), at(2028, 2, 29), at(2026, 12, 31)];

  it("writes English exactly as it did, with or without being told the language", () => {
    for (const d of days) {
      expect(formatLongDateDual(d, "new", "en")).toBe(formatLongDateDual(d, "new"));
      expect(formatLongDateDual(d, "old", "en")).toBe(formatLongDateDual(d, "old"));
    }
    expect(formatLongDateDual(at(2026, 11, 13), "new", "en")).toBe("Friday · November 13, 2026");
    expect(formatLongDateDual(at(2026, 11, 13), "old", "en")).toBe("Friday · November 13 / October 31, 2026");
  });

  it("writes the reader's language when told it", () => {
    const greek = formatLongDateDual(at(2026, 11, 13), "new", "el");
    expect(greek).toBe(formatLongDate(at(2026, 11, 13), "el"));
    expect(greek).toContain("2026");
    expect(greek).toMatch(/\p{Script=Greek}/u);
    expect(greek).not.toMatch(/Friday|November/);
    const russian = formatLongDateDual(at(2026, 11, 13), "new", "ru");
    expect(russian).toMatch(/\p{Script=Cyrillic}/u);
    expect(russian).not.toMatch(/Friday|November/);
  });

  it("keeps both reckonings on the Old Calendar, thirteen days apart, in that language", () => {
    const greek = formatLongDateDual(at(2026, 11, 13), "old", "el");
    // November 13 by the civil date, October 31 by the Church's.
    expect(greek).toMatch(/13/);
    expect(greek).toMatch(/31/);
    expect(greek).toContain(" / ");
    expect(greek).toContain("2026");
    expect(greek).not.toMatch(/November|October|Friday/);
  });

  it("gives each date its own year from January 1 to 13, when the two stand in two years", () => {
    // It read "January 10 / December 28, 2027" until 2026-12-25 (his note 30): that December 28 is in 2026.
    expect(formatLongDateDual(at(2027, 1, 10), "old", "en")).toBe("Sunday · January 10, 2027 / December 28, 2026");
    for (let day = 1; day <= 31; day++) {
      const d = at(2027, 1, day);
      const church = new Date(d.getTime() - 13 * 86_400_000);
      const english = formatLongDateDual(d, "old", "en");
      expect(english).toBe(formatLongDateDual(d, "old"));
      if (day <= 13) {
        expect(english).toContain(`January ${day}, 2027 / December ${church.getUTCDate()}, 2026`);
      } else {
        expect(english).toContain(`January ${day} / January ${church.getUTCDate()}, 2027`);
        expect(english).not.toContain("2026");
      }
    }
    for (const locale of ["de", "el", "ru", "ro", "sr", "ka", "ar"]) {
      const said = formatLongDateDual(at(2027, 1, 10), "old", locale);
      const digits = said.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)));
      const [civil, church] = digits.split(" / ");
      expect(civil, locale).toContain("2027");
      expect(church, locale).toContain("2026");
      expect(church, locale).not.toContain("2027");
    }
  });
});
