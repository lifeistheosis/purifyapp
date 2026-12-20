// Round 12 of the suggestions, built for 2.1 at his yes of 2026-12-20 (docs/plans/v2.1/suggestions/round-12.md,
// "His answers"): each item's rule, so the screen does not drift back.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
const catalogs = () =>
  fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => f.endsWith(".json")).map((f) => [f, JSON.parse(read(`lib/i18n/messages/${f}`))] as const);

describe("17. Learn to pray promises no lesson that is not made", () => {
  it("the foot's list of lessons to come is gone from the page and from every language", () => {
    expect(read("app/(app)/prayers/learning/page.tsx")).not.toMatch(/MoreComing/);
    for (const [file, words] of catalogs()) expect(words["prayers.learningMoreComing"], file).toBeUndefined();
  });
});

describe("18. You says one line about signing in", () => {
  it("Sign in, and under it one quiet line: optional, and what it adds; nothing over it", () => {
    const who = read("components/you/YouIdentity.tsx");
    expect(who).toContain('`${t("common.optional")} · ${t("ui.yourReadingOnEveryDevice")}`');
    expect(who).not.toMatch(/privateOnThisDeviceNo|you-hero-line/);
  });
});

describe("1. You says the streak once", () => {
  it("You's bar leaves the flame out, its streak row says it; the other tabs keep the flame", () => {
    const header = read("components/mobile/MobileHeader.tsx");
    expect(header).toContain("{streak ? <TopBarStreak /> : null}");
    expect(header).toMatch(/streak = true,/);
    for (const file of ["components/mobile/YouMobile.tsx", "app/(app)/account/(you)/loading.tsx"]) {
      const bars = read(file).match(/<MobileHeader [^>]*\/>/g) ?? [];
      expect(bars.length, file).toBeGreaterThan(0);
      for (const bar of bars) expect(bar, file).toContain("streak={false}");
    }
    for (const file of ["components/today/TodayMobileV3.tsx", "components/mobile/PrayersMobile.tsx", "components/mobile/BibleMobile.tsx", "components/mobile/DiscoverMobile.tsx"]) {
      expect(read(file), file).not.toContain("streak={false}");
    }
  });
});
