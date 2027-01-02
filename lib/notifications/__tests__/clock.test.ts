import { describe, expect, it } from "vitest";

import { clockLine, clockParts, endsOnce } from "../clock";
import { prayersLine } from "../line";

/** How Settings, Notifications writes a time of day (N55): as the reader's language does, its figures apart from "AM". */
describe("a time of day", () => {
  it("is in two parts where the language counts to twelve, its figures first", () => {
    expect(clockParts("07:00", "en")).toEqual({ clock: "7:00", half: "AM" });
    expect(clockParts("21:30", "en")).toEqual({ clock: "9:30", half: "PM" });
    for (const locale of ["ar", "el", "fil", "ur"]) {
      const { clock, half } = clockParts("21:30", locale);
      expect(clock, locale).toMatch(/^\S+$/);
      expect(half, locale).toBeTruthy();
    }
  });

  it("is in one where it counts to twenty-four, in the language's own figures", () => {
    for (const locale of ["de", "fr", "ru", "ka", "tr"]) expect(clockParts("21:30", locale), locale).toEqual({ clock: "21:30", half: null });
    expect(clockParts("21:30", "ne")).toEqual({ clock: "२१:३०", half: null });
  });

  it("keeps together where a line turns", () => {
    expect(clockLine("22:00", "en")).toBe("10:00\u00a0PM");
    expect(clockLine("22:00", "de")).toBe("22:00");
  });

  it("ends a sentence with one point, where the hour's own half ends in one", () => {
    expect(endsOnce(`Έρχεται στις ${clockLine("18:00", "el")}.`)).toBe("Έρχεται στις 6:00\u00a0μ.μ.");
    expect(endsOnce("It comes at 6:00\u00a0PM.")).toBe("It comes at 6:00\u00a0PM.");
  });
});

describe("Settings' own line", () => {
  const t = (key: string) => ({ "prayers.push.morning": "Morning", "prayers.push.evening": "Evening" })[key] ?? key;

  it("says when the prayers come, and the one that is on alone", () => {
    const both = { kind: "subscribed", times: { morning: "07:00", evening: "21:00" } } as const;
    expect(prayersLine(both, t, "en")).toBe("Morning 7:00\u00a0AM · Evening 9:00\u00a0PM");
    expect(prayersLine({ kind: "subscribed", times: { morning: null, evening: "21:30" } }, t, "en")).toBe("Evening 9:30\u00a0PM");
  });

  it("says nothing of them with neither on, blocked, or not read yet", () => {
    expect(prayersLine({ kind: "subscribed", times: { morning: null, evening: null } }, t, "en")).toBeNull();
    for (const kind of ["not-subscribed", "denied", "unsupported"] as const) expect(prayersLine({ kind }, t, "en")).toBeNull();
    expect(prayersLine(undefined, t, "en")).toBeNull();
  });
});
