import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { StreakView } from "../useStreak";

// The streak card on the website's Today and the account page, never a zero (2.1, his yes of
// 2026-12-14 to the minimalist batch, 1: no "0-day streak" box and no "missed" labels). Nothing
// before a first day is kept, as the bar's flame and the rope; a lapsed streak names the way back
// and the best, not a 0; and a day not kept is named by its day alone.

const live = vi.hoisted(() => ({ view: null as unknown as StreakView }));
vi.mock("@/lib/streak/useStreak", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../useStreak")>()),
  useStreak: () => live.view,
}));

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { StreakCard } from "@/components/streak/StreakCard";
import { WeekStrip } from "@/components/streak/WeekStrip";
import { getMessages } from "@/lib/i18n";
import { todayKey } from "@/lib/rhythm/dayKey";

import { dayNumber, keyFromNumber } from "../compute";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const en = getMessages("en");

function draw<P extends object>(node: (props: P) => ReturnType<typeof StreakCard>, props: P): string {
  return renderToString(createElement(MessagesProvider, { locale: "en", messages: en } as ProviderProps, createElement(node, props)));
}

function view(over: Partial<StreakView>): StreakView {
  const today = todayKey();
  const strip = Array.from({ length: 7 }, (_, i) => ({ date: keyFromNumber(dayNumber(today) - 6 + i), state: "missed" as const }));
  return { ready: true, signedIn: false, current: 0, best: 0, keptToday: false, atRisk: false, saved: false, strip, ...over };
}

const zero = /\b0-day streak\b|\b0 days?\b/;

describe("the streak card, never a zero", () => {
  it("is not drawn for a reader with no day kept, and holds its room only where a kept day is stored", () => {
    live.view = view({});
    expect(draw(StreakCard, {})).toBe("");
    live.view = view({ ready: false });
    const hold = draw(StreakCard, {});
    expect(hold).toContain("data-streak-card-hold");
    // Hidden unless the prepaint has marked a kept day, so a new reader's page never closes a gap.
    expect(hold).toMatch(/class="[^"]*\bhidden [^"]*\[html\[data-kept\]_&amp;\]:block/);
  });

  it("says the count and the day while a streak is going", () => {
    live.view = view({ current: 3, best: 5, keptToday: true });
    const out = draw(StreakCard, {});
    expect(out).toContain("3-day streak");
    expect(out).toContain(en["streak.keptShort"]);
    expect(out).toContain("best 5 days");
  });

  it("names the way back and the best once a streak has lapsed, never a 0", () => {
    live.view = view({ current: 0, best: 5 });
    const out = draw(StreakCard, {});
    expect(out).not.toMatch(zero);
    expect(out).toContain(en["streak.startShort"]);
    expect(out).toContain("best 5 days");
    expect(out).toContain("first-letter:uppercase");
  });

  it("names a day not kept by its day alone: no \"missed\"", () => {
    live.view = view({ current: 0, best: 5 });
    const out = draw(WeekStrip, { strip: live.view.strip });
    const labels = [...out.matchAll(/<li [^>]*aria-label="([^"]+)"/g)].map((m) => m[1]);
    expect(labels).toHaveLength(7);
    for (const label of labels) {
      expect(label).not.toMatch(/missed/i);
      expect(label).toMatch(/^[A-Z][a-z]+day$/);
    }
  });
});
