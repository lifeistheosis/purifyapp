import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * What is promised to a reader without Plus is what a free account keeps: the days prayed and the names carried. The
 * bookmarks, highlights and notes on every device are Plus's (lib/premium/plusRows.ts, "sync"). Until 2.1's last build
 * the welcome, You, the foot of Prayers on a computer, the page to sign up and Saved said a sign-in alone carried them.
 */
const ROOT = join(__dirname, "../../..");
const read = (f: string) => readFileSync(join(ROOT, f), "utf8");

/** Lines still in the catalogs that promise a free reader what Plus alone carries. */
const FALSE_FOR_A_FREE_READER = ["onboard.account.body", "ui.yourReadingOnEveryDevice", "prayers.deviceNote", "signin.subtitle", "signup.subtitle", "study.whatYouVeBookmarkedAnd"];

const SHOWN: Record<string, string> = {
  "components/onboarding/first/Screens.tsx": "account.publicBody",
  "components/onboarding/OnboardingFlow.tsx": "account.publicBody",
  "components/onboarding/RoadCards.tsx": "account.publicBody",
  "lib/onboarding/useWeekHold.ts": "account.publicBody",
  "components/you/YouIdentity.tsx": "streak.onEveryDevice",
  "components/prayers/PrayersDesktop.tsx": "ui.syncLockedBody",
  "app/(app)/saved/page.tsx": "ui.syncLockedBody",
};

describe("a free account is promised what it keeps", () => {
  it.each(Object.entries(SHOWN))("%s says the true line", (file, key) => {
    const code = read(file);
    expect(code).toContain(`"${key}"`);
    for (const no of FALSE_FOR_A_FREE_READER) expect(code, no).not.toContain(`"${no}"`);
  });

  it("the page to sign up tells a search engine no more than that", () => {
    const said = /description:\s*"([^"]+)"/.exec(read("app/(auth)/signup/page.tsx"))?.[1] ?? "";
    expect(said).toContain("the days you have prayed and the names you carry");
    expect(said).not.toMatch(/highlight|note|bookmark/i);
  });

  it("You's line stands in every language, and is not Plus's own name", () => {
    const dir = "lib/i18n/messages";
    for (const f of readdirSync(join(ROOT, dir)).filter((n) => n.endsWith(".json"))) {
      const m = JSON.parse(read(`${dir}/${f}`)) as Record<string, string>;
      expect(m["streak.onEveryDevice"], f).toBeTruthy();
      expect(m["streak.onEveryDevice"], f).not.toBe(m["ui.yourReadingOnEveryDevice"]);
    }
  });
});
