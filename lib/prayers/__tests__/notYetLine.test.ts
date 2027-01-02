// Begin on Today from eleven to five, in any language but English, opened the Midday prayers in English without a word
// (January 1, 2027): the page that says it is the prayer's own, and the prayer opened over Today is not seen there.

import { createElement as h, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push() {}, replace() {}, prefetch() {}, back() {} }),
  useSearchParams: () => new URLSearchParams(),
}));

import { UpgradeModalProvider } from "@/components/billing/UpgradeModal";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { PrayerRuleReader } from "@/components/prayers/PrayerRuleReader";
import { OverPage } from "@/components/prayers/screen/OverPage";
import { LOCALES } from "@/lib/i18n/locales";
import { getMessages } from "@/lib/i18n";
import { libraryRule } from "@/lib/prayers/library";
import { NOT_YET_SAID_KEY, notYetSaid, sayNotYet } from "@/lib/prayers/notYetSaid";
import { doorAt } from "@/lib/prayers/screenDoors";
import type { Rule } from "@/lib/prayers/types";

const draw = (locale: string, node: ReactNode) =>
  renderToString(h(MessagesProvider, { locale, messages: getMessages(locale as never) } as never, h(UpgradeModalProvider, null, node) as never));
const over = (locale: string, href: string) => draw(locale, h(OverPage, { door: doorAt(href)!, open: null }));
const line = (locale: string) => (getMessages(locale as never) as Record<string, string>)["prayers.reader.notInYourLanguage"];
const times = (html: string, words: string) => html.split(words).length - 1;

describe("a prayer begun from Today whose words are not in the reader's language", () => {
  it("says so first, over its first prayer, in every language but English", () => {
    const others = LOCALES.map((l) => l.code).filter((l) => l !== "en");
    expect(others.length).toBe(20);
    for (const locale of others) {
      const html = over(locale, "/prayers/midday");
      expect(times(html, line(locale)), locale).toBe(1);
      expect(html.indexOf(line(locale)), locale).toBeLessThan(html.indexOf("data-step"));
    }
    expect(over("en", "/prayers/midday")).not.toContain("data-not-yet");
  });

  it("says nothing where the words are in the reader's language", () => {
    expect(over("de", "/prayers/morning")).not.toContain("data-not-yet");
    expect(over("ru", "/prayers/morning")).toContain("data-not-yet");
  });

  it("is said by an Hour before its line on bowing, and once on the prayer's own page, under Begin", () => {
    expect(over("de", "/prayers/hours/sixth-hour")).toContain("data-not-yet");
    const own = draw("de", h(PrayerRuleReader, { rule: libraryRule("midday", "en") as Rule, ruleHref: "/prayers/midday", titleKey: "prayers.rule.midday.title" } as never));
    expect(times(own, line("de"))).toBe(1);
    expect(own).not.toContain("data-not-yet");
  });
});

describe("said once", () => {
  afterEach(() => void vi.unstubAllGlobals());
  const device = (setItem?: () => void) => {
    const had = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: { getItem: (k: string) => had.get(k) ?? null, setItem: setItem ?? ((k: string, v: string) => void had.set(k, v)) } });
    return had;
  };

  it("of each prayer, in each language", () => {
    const had = device();
    expect(notYetSaid("ru", "midday")).toBe(false);
    sayNotYet("ru", "midday");
    sayNotYet("ru", "midday");
    sayNotYet("ru", "evening");
    expect(notYetSaid("ru", "midday")).toBe(true);
    expect(notYetSaid("sr", "midday")).toBe(false);
    expect(notYetSaid("ru", "morning")).toBe(false);
    expect(had.get(NOT_YET_SAID_KEY)).toBe("ru/midday ru/evening");
  });

  it("as long as the page lives, on a device that keeps nothing", () => {
    device(() => {
      throw new Error("refused");
    });
    sayNotYet("ka", "midday");
    expect(notYetSaid("ka", "midday")).toBe(true);
  });
});
