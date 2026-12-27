import { describe, expect, it } from "vitest";

import { commemorationsOn, paschaInfo, shiftForStyle, type CalStyle } from "@/lib/calendar/orthodox";
import { GREAT_FEASTS, feastDate } from "@/lib/shop/feasts";

import {
  dayLead,
  greatFeastOn,
  hourPrayer,
  paschaCount,
  TRIODION_DAYS,
  type DayLead,
} from "../greeting";

// What Today's first screen is made of: who leads the day, Pascha's count, and the prayer behind Begin. Real calendar
// data only, read as Today reads it // (lib/calendar/useChurchDay.ts).

const civil = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d, 12));

/** What useChurchDay hands the greeting, and the lookup day it uses. */
function churchDay(today: Date, style: CalStyle = "new") {
  const lookup = shiftForStyle(today, style);
  const commemorations = commemorationsOn(today, style);
  const headline = commemorations.find((c) => c.kind === "feast") ?? commemorations[0];
  return { day: { today, headline }, lookup };
}

function leadOn(today: Date, style: CalStyle = "new"): DayLead | null {
  const { day, lookup } = churchDay(today, style);
  return dayLead(day, lookup);
}

describe("who leads the day", () => {
  it("leads 8 November with the Synaxis", () => {
    expect(leadOn(civil(2026, 11, 8))).toEqual({
      name: "Synaxis of the Holy Archangel Michael and All the Bodiless Powers",
      kind: "feast",
    });
  });

  it("calls a great feast one", () => {
    expect(leadOn(civil(2026, 11, 21))).toEqual({
      name: "Entrance of the Most Holy Theotokos into the Temple",
      kind: "great-feast",
    });
  });

  it("lets the day's saint lead on a day with no feast", () => {
    expect(leadOn(civil(2026, 10, 28))).toEqual({
      name: "Great-martyr Paraskeva of Iconium",
      kind: "saint",
    });
  });

  it("keeps a fixed great feast thirteen days later on the old calendar", () => {
    expect(leadOn(civil(2026, 12, 4), "old")).toMatchObject({ name: "Entrance of the Most Holy Theotokos into the Temple", kind: "great-feast" });
    expect(leadOn(civil(2026, 11, 21), "old")?.kind).not.toBe("great-feast");
  });

  it("names the feasts reckoned from Pascha, which the menaion's days do not carry", () => {
    for (const key of ["entry-into-jerusalem", "pascha", "ascension", "pentecost"]) {
      const feast = GREAT_FEASTS.find((f) => f.key === key)!;
      const day = feastDate(feast, 2027);
      for (const style of ["new", "old"] as const) {
        expect(leadOn(day, style), `${key} ${style}`).toMatchObject({ name: feast.name, kind: "great-feast" });
      }
    }
  });

  it("finds each fixed great feast as the calendar's own feast of its day, so its page opens from the title", () => {
    for (const feast of GREAT_FEASTS) {
      if ("fromPascha" in feast.on) continue;
      const day = civil(2026, feast.on.month, feast.on.day);
      expect(greatFeastOn(day, day)?.key, feast.key).toBe(feast.key);
      expect(churchDay(day).day.headline?.name, feast.key).toBe(feast.name);
    }
    expect(greatFeastOn(civil(2026, 11, 8), civil(2026, 11, 8))).toBeNull();
  });

  it("offers the hour's prayers the Pray rail leads with", () => {
    expect(hourPrayer("morning", null)).toEqual({ href: "/prayers/morning", titleKey: "today.prayNow.morningFallback", minutes: 8 });
    expect(hourPrayer("evening", null)).toEqual({ href: "/prayers/evening", titleKey: "today.prayNow.eveningFallback", minutes: 8 });
    // A rule of the reader's own leads, as on the rail.
    expect(hourPrayer("evening", { part: "evening", href: "/prayers/personal/evening", minutes: 12 })).toEqual({
      href: "/prayers/personal/evening",
      titleKey: "prayers.mine.eveningTitle",
      minutes: 12,
    });
  });
});

// Pascha's count on the date line (round 3 r3-21, the owner's pick A).
describe("Pascha's count on the date line", () => {
  it("counts the days to the next Pascha from the Triodion, and says so on the day itself", () => {
    expect(paschaCount(70)).toEqual({ key: "calendar.daysUntilPascha", count: 70 });
    expect(paschaCount(1)).toEqual({ key: "calendar.daysUntilPascha", count: 1 });
    expect(paschaCount(0)).toEqual({ key: "prayers.paschaToday" });
    expect(paschaInfo(civil(2026, 11, 13)).daysAway).toBe(170);
  });

  // The fifty, 12 (his yes of 2026-12-14, "keep it simplified, better on the eyes"): "139 days until
  // Pascha" in December was noise in the lead.
  it("says nothing before the Sunday of the Publican and the Pharisee, seventy days out", () => {
    expect(TRIODION_DAYS).toBe(70);
    expect(paschaCount(71)).toBeNull();
    expect(paschaCount(139)).toBeNull();
    // The day after Pascha counts to next year's, so it says nothing either.
    const after = paschaInfo(civil(2027, 5, 3));
    expect(after.daysAway).toBeGreaterThan(300);
    expect(paschaCount(after.daysAway)).toBeNull();
    // The Triodion opens on the Sunday the calendar names: Pascha 2027 is May 2, the Publican on February 21.
    expect(paschaInfo(civil(2027, 2, 21)).daysAway).toBe(70);
    expect(paschaCount(paschaInfo(civil(2027, 2, 21)).daysAway)).not.toBeNull();
    expect(paschaCount(paschaInfo(civil(2027, 2, 20)).daysAway)).toBeNull();
  });
});
