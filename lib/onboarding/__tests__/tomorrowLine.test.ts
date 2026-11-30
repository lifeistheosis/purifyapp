// The first week's "Tomorrow" line names the next step once (2.0, suggestions.md item 27 and SCOPE B8):
// it read "Tomorrow: Pentecost: the Descent of the Holy Spirit", two colons in one line. The step is
// named as its page is, the feast's own name, in every language the app speaks; his word of
// 2026-11-30 to incorporate the recommended items.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { WEEK_STEPS } from "@/lib/onboarding/week";

const dir = path.join(process.cwd(), "lib/i18n/messages");
const catalogs = Object.fromEntries(
  fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Record<string, string>]),
);

describe("the week's Tomorrow line", () => {
  it("never carries two colons in English", () => {
    const en = catalogs.en;
    for (const step of Object.values(WEEK_STEPS)) {
      const line = en["onboard.week.tomorrow"].replace("{title}", en[step.titleKey] ?? "");
      expect((line.match(/:/g) ?? []).length, `${step.key}: ${line}`).toBeLessThanOrEqual(1);
    }
  });

  it("names Pentecost by the feast's own name in every language", () => {
    for (const [lang, c] of Object.entries(catalogs)) {
      expect(c["onboard.week.pentecost"], lang).toBe(c["profile.theme.pentecost"]);
      expect(c["onboard.week.pentecost"], lang).not.toMatch(/:/);
    }
  });
});
