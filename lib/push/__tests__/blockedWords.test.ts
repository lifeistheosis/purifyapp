import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * What a reader is told when notifications are blocked, on a phone.
 *
 * Both places that turn reminders on (the welcome questions and Account,
 * Notifications) told a phone's reader what a browser's is told: "blocked at
 * the browser level, re-enable them in your site settings and refresh", or
 * "blocked in your browser settings". A phone has no site settings and
 * nothing to refresh, and an iPhone never asks a second time, so its own
 * Settings are the only way back. In the apps both now say the phone's
 * settings (onboard.reminders.blockedPhone), and Account says the device's
 * words rather than "your browser does not support Web Push" when reminders
 * cannot run at all.
 */

const REPO = join(__dirname, "..", "..", "..");
const LANGS = ["ar", "bg", "de", "el", "en", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
const catalog = (lang: string) =>
  JSON.parse(readFileSync(join(REPO, "lib", "i18n", "messages", `${lang}.json`), "utf8")) as Record<string, string>;
const source = (...parts: string[]) => readFileSync(join(REPO, ...parts), "utf8");

describe("the phone's words for blocked notifications", () => {
  const en = catalog("en");

  it("speak of the phone and not of a browser", () => {
    expect(en["onboard.reminders.blockedPhone"]).toMatch(/phone/);
    expect(en["onboard.reminders.blockedPhone"]).not.toMatch(/browser|site|refresh/i);
  });

  it("are in all 21 languages, each its own and none the browser's", () => {
    for (const lang of LANGS) {
      const m = catalog(lang);
      const phone = m["onboard.reminders.blockedPhone"];
      expect(phone, lang).toBeTruthy();
      expect(phone, lang).not.toBe(m["onboard.reminders.blocked"]);
      if (lang !== "en") expect(phone, lang).not.toBe(en["onboard.reminders.blockedPhone"]);
      expect(phone.includes(String.fromCharCode(0x2014)), lang).toBe(false);
    }
  });

  it("are what the welcome questions say on a phone", () => {
    const flow = source("components", "onboarding", "OnboardingFlow.tsx");
    expect(flow).toMatch(/isNativeClient\(\)\s*\?\s*t\("onboard\.reminders\.blockedPhone"\)\s*:\s*t\("onboard\.reminders\.blocked"\)/);
  });

  it("are said over the switches of Account, Notifications, with the phone's own page one tap away", () => {
    const card = source("components", "notifications", "Blocked.tsx");
    expect(card).toMatch(/native\s*\?\s*"notices\.blocked"\s*:\s*"notices\.blockedBrowser"/);
    expect(card).toMatch(/native\s*\?\s*"notices\.allow"\s*:\s*"notices\.allowBrowser"/);
    expect(card).toMatch(/native\s*\?\s*"onboard\.reminders\.unsupported"\s*:\s*"ui\.yourBrowserDoesNotSupport"/);
    expect(card).toMatch(/\{native \? \(\s*<button type="button" onClick=\{\(\) => void openPhoneSettings\(\)\}/);
    for (const key of ["notices.blocked", "notices.allow", "notices.openSettings"]) expect(en[key], key).not.toMatch(/browser|site|refresh/i);
  });

  it("are what the tapped switch itself says, for a prayer and for an alert", () => {
    const why = source("lib", "push", "alerts.ts");
    expect(why).toContain('const BLOCKED = { phone: "onboard.reminders.blockedPhone", browser: "ui.notificationsAreBlockedAtThe" } as const;');
    expect(why).toContain("return native ? BLOCKED.phone : BLOCKED.browser;");
    expect(why).toContain('return native ? "onboard.reminders.unsupported" : "ui.yourBrowserDoesNotSupport";');
    for (const key of ["onboard.reminders.blockedPhone", "ui.notificationsAreBlockedAtThe", "onboard.reminders.unsupported", "ui.yourBrowserDoesNotSupport", "profile.followFailed", "prayers.push.failed"]) {
      for (const lang of LANGS) expect(catalog(lang)[key], `${lang} ${key}`).toBeTruthy();
    }
  });
});
