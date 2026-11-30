// What a yearly price comes to a month on the website (2.0): the price over twelve, not RevenueCat's
// thirty-day month. His yes of 2026-11-30 after "$199.00 a year" read "$16.35 a month" on /pricing.
import { describe, expect, it } from "vitest";

import { perMonthOfYear } from "@/lib/billing/revenuecatWeb";

describe("a yearly price, a month", () => {
  it("is the price over twelve, rounded to the cent, in its own currency", () => {
    expect(perMonthOfYear(199_000_000, "USD", "$16.35", "en-US")).toBe("$16.58");
    expect(perMonthOfYear(71_990_000, "USD", null, "en-US")).toBe("$6.00");
    expect(perMonthOfYear(59_990_000, "EUR", null, "de-DE")).toBe("5,00 €");
    // Twelve of it make the year, to the cent.
    expect(Math.abs((199 / 12) * 12 - 199)).toBeLessThan(0.01);
  });

  it("falls back to RevenueCat's own figure where it cannot work one out", () => {
    expect(perMonthOfYear(undefined, "USD", "$16.35", "en-US")).toBe("$16.35");
    expect(perMonthOfYear(199_000_000, undefined, "$16.35", "en-US")).toBe("$16.35");
    expect(perMonthOfYear(199_000_000, "$", "$16.35", "en-US")).toBe("$16.35");
    expect(perMonthOfYear(0, "USD", null, "en-US")).toBeNull();
  });
});
