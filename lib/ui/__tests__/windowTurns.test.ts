// The windows that open by themselves take turns (lib/ui/windowTurns.ts). What a reader would notice if this broke: on
// January 1, a priest's welcome and a gift's box one over the other as Purify opens (filmed 2026-12-26), or one window
// after another as each is put away.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OPEN_MENU } from "@/lib/ui/inPageMove";
import { APART_MS, endTurn, mayTakeTurn, minuteGone, passTurn, resetTurnsForTests, someoneIsUp, takeTurn, waitForTurn } from "@/lib/ui/windowTurns";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

beforeEach(() => {
  resetTurnsForTests();
  vi.useFakeTimers({ now: Date.parse("2027-01-01T15:00:00Z"), toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const later = (ms: number) => vi.setSystemTime(Date.now() + ms);

describe("the windows that open by themselves", () => {
  it("come up one at a time: two that find the screen free in the same moment do not both open", () => {
    expect(mayTakeTurn("clergy")).toBe(true);
    expect(mayTakeTurn("gift")).toBe(true);
    expect(takeTurn("clergy")).toBe(true);
    expect(takeTurn("gift")).toBe(false);
    expect(takeTurn("clergy"), "asked again by the one that is up").toBe(true);
  });

  it("keep a minute between them", () => {
    takeTurn("tour");
    later(90_000);
    endTurn("tour");
    expect(mayTakeTurn("clergy")).toBe(false);
    later(APART_MS - 1);
    expect(takeTurn("clergy")).toBe(false);
    later(1);
    expect(takeTurn("clergy")).toBe(true);
  });

  it("come in order when several are due: the tour, a priest's welcome, a saved day, their year, Keep Plus, then the gift", () => {
    const due = (["gift", "keep", "wrapped", "saved", "clergy", "tour"] as const).map((which) => [which, waitForTurn(which)] as const);
    const came: string[] = [];
    for (let i = 0; i < due.length; i++) {
      const next = due.filter(([which]) => mayTakeTurn(which)).map(([which]) => which);
      expect(next, `turn ${i + 1}`).toHaveLength(1);
      expect(takeTurn(next[0])).toBe(true);
      came.push(next[0]);
      endTurn(next[0]);
      later(APART_MS);
      due.splice(due.findIndex(([which]) => which === next[0]), 1);
      i--;
    }
    expect(came).toEqual(["tour", "clergy", "saved", "wrapped", "keep", "gift"]);
  });

  it("do not come over the first week's card on Today, which waits for any of them that is due", () => {
    const stop = waitForTurn("gift");
    expect(takeTurn("today")).toBe(false);
    stop();
    expect(someoneIsUp()).toBe(false);
    expect(takeTurn("today")).toBe(true);
    expect(someoneIsUp()).toBe(true);
    expect(mayTakeTurn("tour")).toBe(false);
    // They left the page: the screen is free at once.
    passTurn("today");
    expect(takeTurn("gift")).toBe(true);
  });

  it("wait for no one who has stopped looking, or who never came up", () => {
    const stop = waitForTurn("keep");
    expect(mayTakeTurn("gift")).toBe(false);
    stop();
    expect(mayTakeTurn("gift")).toBe(true);
    // Its script did not come: the screen is free at once.
    expect(takeTurn("keep")).toBe(true);
    passTurn("keep");
    expect(takeTurn("gift")).toBe(true);
    // Passed by one that is not up: nothing.
    passTurn("keep");
    expect(mayTakeTurn("saved")).toBe(false);
  });

  it("wait after the welcome questions and after a tour a reader started, which take no turn to come up", () => {
    endTurn("questions");
    expect(mayTakeTurn("gift")).toBe(false);
    later(APART_MS);
    expect(mayTakeTurn("gift")).toBe(true);
  });

  it("keep the minute through a page loaded afresh: a reload, or an address typed", async () => {
    const tab = new Map<string, string>();
    vi.stubGlobal("window", { sessionStorage: { getItem: (k: string) => tab.get(k) ?? null, setItem: (k: string, v: string) => void tab.set(k, v), removeItem: (k: string) => void tab.delete(k) } });
    takeTurn("tour");
    endTurn("tour");
    vi.resetModules();
    const loaded = await import("@/lib/ui/windowTurns");
    expect(loaded.minuteGone).not.toBe(minuteGone);
    later(2_000);
    expect(loaded.mayTakeTurn("keep")).toBe(false);
    later(APART_MS - 2_000);
    expect(loaded.mayTakeTurn("keep")).toBe(true);
    // What the tab holds that is no time holds nobody back.
    for (const [key] of tab) tab.set(key, "not a time");
    expect(loaded.mayTakeTurn("keep")).toBe(true);
  });

  it("are not held for ever by a clock that was set back", () => {
    endTurn("tour");
    later(-3_600_000);
    expect(mayTakeTurn("saved")).toBe(true);
  });
});

describe("who takes turns", () => {
  const HOSTS: Record<string, string> = {
    "components/whats-new/tour/TourHost.tsx": "tour",
    "components/update/UpdateBridge.tsx": "store",
    "components/community/ClergyWelcomeHost.tsx": "clergy",
    "components/streak/StreakSavedHost.tsx": "saved",
    "components/billing/KeepPlusHost.tsx": "keep",
    "components/gifts/GiftBridge.tsx": "gift",
    "components/wrapped/WrappedByItself.tsx": "wrapped",
  };

  it("each takes the screen before it opens, and says when it is put away", () => {
    for (const [file, which] of Object.entries(HOSTS)) {
      const src = read(file);
      expect(src, file).toContain(`takeTurn("${which}")`);
      if (which !== "tour") expect(src, file).toContain(`endTurn("${which}")`);
    }
    // The tour ends in one place, however it ends; the questions are asked before anything else can be.
    expect(read("lib/whatsNew/tourStore.ts")).toContain('if (after.phase === "idle") endTurn("tour");');
    expect(read("components/onboarding/FirstRunGate.tsx")).toMatch(/onDone=\{\(dayOne, elsewhere\) => \{\s*setStart\(null\);[\s\S]{0,120}endTurn\("questions"\);/);
  });

  it("the website's word about the app keeps the minute too: a tap within it goes where it goes", () => {
    endTurn("app");
    expect(mayTakeTurn("keep")).toBe(false);
    later(APART_MS);
    expect(mayTakeTurn("keep")).toBe(true);
    const src = read("components/marketing/AppNudge.tsx");
    expect(src).toContain("if (seen() || inTask(window.location.pathname) || !minuteGone() || someoneIsUp()) return;");
    expect(src, "however it is put away").toMatch(/function markSeen\(\) \{\s*endTurn\("app"\);/);
  });

  it("and stands at its own height, so its two actions are seen on a small phone", () => {
    const src = read("components/marketing/AppNudge.tsx");
    expect(src).toMatch(/useDraggableSheet\(\{[^}]*\bhalf: 1,/);
    expect(src).toContain("h-[72px] w-[72px] [@media(max-height:550px)]:hidden");
  });

  it("Keep Plus waits while a menu of the top bar is open, and lets the page settle again after it", () => {
    const src = read("components/billing/KeepPlusHost.tsx");
    expect(OPEN_MENU).toBe('header [aria-expanded="true"]');
    expect(src).toContain("document.querySelector(`${OVER_THE_PAGE}, ${OPEN_MENU}`) !== null");
    expect(src).toMatch(/if \(stood\) \{\s*stood = false;\s*timer = window\.setTimeout\(\(\) => void attempt\(day\), SETTLE_MS\);/);
  });

  it("a priest's welcome, a gift's box and a saved streak wait for the bell's panel too, as for a sheet", () => {
    for (const host of ["components/community/ClergyWelcomeHost.tsx", "components/gifts/GiftBridge.tsx", "components/streak/StreakSavedHost.tsx"]) {
      expect(read(host), host).toMatch(/document\.querySelector\((?:`\$\{OVER_THE_PAGE\}, \$\{OPEN_MENU\}`|OPEN_MENU)\) !== null/);
    }
  });

  it("nothing else in the frame round every page opens a window by a timer of its own", () => {
    const walk = (dir: string): string[] => readdirSync(join(process.cwd(), dir)).flatMap((f) => (statSync(join(process.cwd(), dir, f)).isDirectory() ? (f === "__tests__" ? [] : walk(`${dir}/${f}`)) : f.endsWith(".tsx") ? [`${dir}/${f}`] : []));
    const frame = read("components/layout/RootFrame.tsx") + read("components/layout/AppFrame.tsx");
    const inFrame = walk("components").filter((f) => frame.includes(`from "@/${f.replace(/\.tsx$/, "")}"`));
    expect(inFrame.length).toBeGreaterThan(30);
    const opens = inFrame.filter((f) => /setTimeout\(/.test(read(f)) && /setOpen\(true\)/.test(read(f)));
    // Discord's question on a computer is a card in the corner: the page stays in use round it.
    expect(opens.filter((f) => !(f in HOSTS)).sort()).toEqual(["components/desktop/DiscordFirstRun.tsx"]);
    for (const f of ["components/community/ClergyWelcomeHost.tsx", "components/streak/StreakSavedHost.tsx", "components/billing/KeepPlusHost.tsx", "components/gifts/GiftBridge.tsx"]) expect(opens).toContain(f);
  });
});
