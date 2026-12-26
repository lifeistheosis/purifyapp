// The calendar says each thing once (his yes of 2026-12-14 to the minimalist batch, 5): the two reckonings are
// said behind the page's (i), not again at its foot; and the day's fast gives a rule line only where it tells more
// than the label (lib/calendar/fastFoods.ts, ruleRestatesLabel, tested in fastFoods.test.ts).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { SECTION_FAQ } from "@/lib/faq/sectionFaq";

const page = readFileSync(join(process.cwd(), "components/calendar/PhoneCalendar.tsx"), "utf8");

describe("the calendar, each thing once", () => {
  it("says the two reckonings behind its (i), and not at the page's foot", () => {
    expect(page).not.toContain('t("calendar.reckoningsNote")');
    expect(SECTION_FAQ.calendar[0]).toEqual({ q: "faq.calendar.q", a: ["ui.theDefaultIsTheNew"] });
    // On the Old Calendar, why two dates stand is still said on the page: no (i) answer says it.
    expect(page).toContain('t("calendar.julianNote")');
  });

  it("gives the day's fast its rule line only where the rule tells more than the label", () => {
    expect(page).toContain("{!ruleKey || ruleRestatesLabel(label, rule) ? null :");
  });
});
