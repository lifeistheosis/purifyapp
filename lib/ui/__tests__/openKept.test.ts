// What a reader opened on a page is open still when they come back to it (../openKept.ts): a chapter of the prayer
// book, and "Every day of the plan". Before, Back found the chapter shut and the daily rule open in its place.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const at = vi.hoisted(() => ({ back: false }));
vi.mock("@/lib/ui/scrollReset", async (original) => ({ ...(await original<object>()), cameBack: () => at.back }));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), usePathname: () => "/here/" }));

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { PlanPath } from "@/components/plans/PlanPath";
import { PrayerBookContents } from "@/components/prayers/PrayerBookContents";
import en from "@/lib/i18n/messages/en.json";
import { READING_PLANS } from "@/lib/plans/plans";
import { keepOpen, openKept, resetOpenKeptForTests } from "../openKept";

const draw = (piece: ReturnType<typeof createElement>) =>
  renderToStaticMarkup(createElement(MessagesProvider, { locale: "en", messages: en, children: piece } as ComponentProps<typeof MessagesProvider>));

beforeEach(() => {
  at.back = false;
  resetOpenKeptForTests();
});

describe("what a reader had open", () => {
  it("is given back to one who came back, and not to a fresh visit", () => {
    keepOpen("/prayers/ prayer-book", 1);
    expect(openKept("/prayers/ prayer-book", 0)).toBe(0);
    at.back = true;
    expect(openKept("/prayers/ prayer-book", 0)).toBe(1);
    expect(openKept("/elsewhere/ prayer-book", 0)).toBe(0);
  });

  it("holds all shut as well as one open, and lets the oldest go first", () => {
    at.back = true;
    keepOpen("a", null);
    expect(openKept<number | null>("a", 0)).toBeNull();
    for (let i = 0; i < 24; i += 1) keepOpen(`p${i}`, i);
    expect(openKept<number | null>("a", 0)).toBe(0);
    expect(openKept("p0", -1)).toBe(0);
  });
});

describe("the pages draw it so from the first", () => {
  it("the prayer book's chapter", () => {
    const open = () => [...draw(createElement(PrayerBookContents, { hourNow: null })).matchAll(/data-chapter-at="(\d)" aria-expanded="true"/g)].map((m) => m[1]).join();
    keepOpen("/here/ prayer-book", 1);
    expect(open()).toBe("0");
    at.back = true;
    expect(open()).toBe("1");
  });

  it("every day of the plan", () => {
    const plan = READING_PLANS[0];
    const days = () => (draw(createElement(PlanPath, { plan, progress: undefined, today: 0, justRead: null, bookName: (s) => s, onToggle: () => {} })).match(/data-plan-day=/g) ?? []).length;
    keepOpen(`/here/ days of ${plan.id}`, true);
    const shut = days();
    at.back = true;
    expect(days()).toBe(shut + plan.days.length);
  });

  it("and each tap is kept", () => {
    expect(readFileSync(join(process.cwd(), "components/prayers/PrayerBookContents.tsx"), "utf8")).toContain("keepOpen(next.at);");
    expect(readFileSync(join(process.cwd(), "components/plans/PlanPath.tsx"), "utf8")).toMatch(/keep\(!all\);\s*setAll\(!all\);/);
  });
});
