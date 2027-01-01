import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { StreakView } from "../useStreak";

// The rope as Today draws it (1.8, the owner's pick B of round 5): "N days"
// and its line over this week's seven knots, today's lit once kept; nothing
// while the Day 1 card shows; and the evening card, the same rope with
// today's knot breathing. No red and no flame anywhere in either. The streak
// and the Day 1 card are set here; the week is the device's own today.

const live = vi.hoisted(() => ({ view: null as unknown as StreakView, dayOne: false }));
vi.mock("@/lib/streak/useStreak", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../useStreak")>()),
  useStreak: () => live.view,
}));
vi.mock("@/lib/onboarding/useDayOne", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/onboarding/useDayOne")>()),
  useDayOneShown: () => live.dayOne,
  // What the rope and the evening card ask since 1.9: the same answer for a
  // new reader; a reader who is back is held by lib/onboarding's own test.
  useStreakWaits: () => live.dayOne,
}));

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { StreakAtRisk } from "@/components/streak/StreakAtRisk";
import { StreakRope, StreakRow } from "@/components/today/StreakRow";
import { getMessages } from "@/lib/i18n";
import { todayKey } from "@/lib/rhythm/dayKey";

import { dayNumber, keyFromNumber } from "../compute";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const en = getMessages("en");

function draw(node: Parameters<typeof createElement>[0], props: Record<string, unknown> = {}): string {
  return renderToString(createElement(MessagesProvider, { locale: "en", messages: en } as ProviderProps, createElement(node, props)));
}

function view(over: Partial<StreakView>): StreakView {
  const today = todayKey();
  const strip = Array.from({ length: 7 }, (_, i) => ({ date: keyFromNumber(dayNumber(today) - 6 + i), state: "missed" as const }));
  return { ready: true, signedIn: false, current: 0, best: 0, keptToday: false, atRisk: false, saved: false, strip, ...over };
}

/** The knots drawn: one of 13px for each day but today kept, which is 17px. */
const knots = (out: string) => (out.match(/size-\[1[37]px\]/g) ?? []).length;
const RED = /text-streak|border-streak|bg-streak|crimson|rgb\(193/;

describe("the rope on Today, drawn", () => {
  it("is the count and its line over seven knots, today larger once kept, and nothing glowing", () => {
    const today = todayKey();
    const strip = view({}).strip.map((d) => (d.date === today ? { ...d, state: "kept" as const } : d));
    live.view = view({ current: 1, best: 1, keptToday: true, strip });
    live.dayOne = false;
    const out = draw(StreakRow, { className: "mt-4" });
    expect(out).toContain("1 day");
    expect(out).toContain(en["streak.rope.kept"]);
    expect(knots(out)).toBe(7);
    expect(out.match(/size-\[17px\]/g)).toHaveLength(1);
    // Told by its size, never by light (his rule "No spotlight, no glow").
    expect(out).not.toMatch(/-lit\b|shadow|glow/);
    expect(out).not.toMatch(RED);
    expect(out).not.toMatch(/<svg[^>]*>(?:(?!<\/svg>).)*flame/i);
  });

  it("asks for today while it is not kept, with no knot larger and no zero shown (1.9)", () => {
    // A reader who has kept days before, and none in the run now.
    live.view = view({ best: 4 });
    live.dayOne = false;
    const out = draw(StreakRow);
    expect(out).toMatch(/<span aria-hidden="true" hidden="" class="[^"]*tabular-nums[^"]*">0 days<\/span>/);
    expect(out).toContain(en["streak.rope.keep"]);
    expect(knots(out)).toBe(7);
    expect(out).not.toContain("size-[17px]");
  });

  it("is not drawn for a reader with no day kept: no zero as a first sight (1.9)", () => {
    live.view = view({});
    live.dayOne = false;
    expect(draw(StreakRow)).toBe("");
    live.view = view({ current: 1, best: 1, keptToday: true });
    expect(draw(StreakRow)).not.toBe("");
  });

  it("stands on the page, without a box, on Today and since round 3 on You (1.9)", () => {
    live.view = view({ best: 2 });
    live.dayOne = false;
    expect(draw(StreakRow)).not.toContain("rounded-[17px] border");
    expect(draw(StreakRope)).not.toContain("rounded-[17px] border");
  });

  it("is not drawn at all while the Day 1 card shows, and comes back after", () => {
    live.view = view({ best: 2 });
    live.dayOne = true;
    expect(draw(StreakRow)).toBe("");
    live.dayOne = false;
    expect(draw(StreakRow)).not.toBe("");
  });

  it("gives way from 6 pm to the evening card: the rope with today's knot breathing, and no red", () => {
    live.view = view({ current: 3, best: 3, atRisk: true });
    live.dayOne = false;
    expect(draw(StreakRow)).toBe("");
    const out = draw(StreakAtRisk, { waitsForDayOne: true });
    expect(out).toContain("3 days");
    expect(out).toContain(en["streak.atRiskBody"]);
    expect(out).toContain(en["streak.atRiskTitle.other"].replace("{count}", "3"));
    expect(knots(out)).toBe(7);
    expect(out.match(/rope-knot-pulse/g)).toHaveLength(1);
    expect(out).toMatch(/href="\/prayers\/(morning|midday|evening)"/);
    expect(out).not.toMatch(RED);
    expect(out).not.toContain("streak-pulse");
  });

  it("waits for the Day 1 card on Today only: /prayers/today has none", () => {
    live.view = view({ current: 3, best: 3, atRisk: true });
    live.dayOne = true;
    expect(draw(StreakAtRisk, { waitsForDayOne: true })).toBe("");
    expect(draw(StreakAtRisk)).toContain("3 days");
  });
});

// The same rope on the You tab (1.8, note 71): the owner's pick A of r3-25,
// where it took the red flame card's place (refinement 4). There it is always
// drawn: the Day 1 card and the evening card are Today's.
describe("the rope on You, drawn", () => {
  it("is the rope, with no flame and no red, whatever Today is showing", () => {
    for (const [over, dayOne] of [[{ best: 2 }, true], [{ current: 3, best: 3, atRisk: true }, false]] as const) {
      live.view = view(over);
      live.dayOne = dayOne;
      const out = draw(StreakRope, { className: "you-rope" });
      expect(out).toContain("you-rope");
      expect(knots(out)).toBe(7);
      expect(out).not.toMatch(RED);
      expect(out).not.toMatch(/streak-pulse|StreakFlame|flame/i);
    }
  });

  it("holds its height until the streak is read, only where a kept day is stored (data-kept, 1.9)", () => {
    live.view = view({ ready: false });
    live.dayOne = false;
    const hold = /^<div aria-hidden="true" data-rope-hold="" class="hidden h-\[92px\] \[html\[data-kept\]_&amp;\]:block[^"]*"><\/div>$/;
    expect(draw(StreakRope)).toMatch(hold);
    expect(draw(StreakRow)).toMatch(hold);
  });

  it("is not drawn on You either for a reader with no day kept", () => {
    live.view = view({});
    live.dayOne = false;
    expect(draw(StreakRope)).toBe("");
  });

  it("puts nothing in its place on You, not even an invitation: no zero, no open knots, no \"Start your streak\" (2.1)", () => {
    // His yes of 2026-12-14 to the minimalist batch, 1. Round 3 of the fifteen screens put one
    // invitation in words here ("Start your streak today: one prayer or one chapter.").
    live.view = view({});
    live.dayOne = false;
    const out = draw(StreakRope, { className: "you-rope" });
    expect(out).toBe("");
    expect(out).not.toContain(en["streak.start"]);
    // From the first day kept it is the rope.
    live.view = view({ current: 1, best: 1, keptToday: true });
    expect(knots(draw(StreakRope, {}))).toBe(7);
    expect(draw(StreakRope, {})).not.toMatch(RED);
  });
});
