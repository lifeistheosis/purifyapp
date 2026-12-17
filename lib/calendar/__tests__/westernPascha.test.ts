import { describe, expect, it } from "vitest";

import { orthodoxPascha, westernPascha } from "@/lib/calendar/pascha";

// The Western (Gregorian) Pascha, which the Orthodox Church of Finland keeps (lib/calendar/course.ts, "finland").
describe("the Western Pascha", () => {
  it("falls on the Gregorian Easter of each year", () => {
    const dates: Record<number, string> = {
      2000: "2000-04-23", 2019: "2019-04-21", 2024: "2024-03-31", 2025: "2025-04-20", 2026: "2026-04-05",
      2027: "2027-03-28", 2028: "2028-04-16", 2038: "2038-04-25", 2049: "2049-04-18",
    };
    for (const [year, date] of Object.entries(dates)) expect(westernPascha(Number(year)).toISOString().slice(0, 10)).toBe(date);
  });

  it("is the Orthodox Pascha's day in the years they meet, and never after it", () => {
    for (let year = 2000; year <= 2100; year++) {
      const western = westernPascha(year).getTime();
      const orthodox = orthodoxPascha(year).getTime();
      expect(western <= orthodox, String(year)).toBe(true);
    }
    expect(westernPascha(2025).getTime()).toBe(orthodoxPascha(2025).getTime());
  });
});
