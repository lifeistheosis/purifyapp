// Who meets the welcome on the website's front page, and when (2.1; lib/onboarding/openPurify.ts). On a computer the page
// is seen first and the welcome waits for a tap on "Open Purify"; everywhere else it opens as it did.
//
// The real gate, on a document just wide enough for a part that draws no element, as
// lib/errors/__tests__/openedByTap.test.ts does. What the welcome shows is not asked here: it says how it began, and ends
// when told.

import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CHROME = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";
const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36";

const at = vi.hoisted(() => ({
  pathname: "/",
  push: vi.fn(),
  user: null as null | { created_at: string; user_metadata: Record<string, unknown> },
  /** Whether the first steps' code comes when it is asked for. */
  here: true,
  /** How the welcome came up, each time it did, and the end of the last. */
  began: [] as string[],
  tapped: false,
  over: (() => {}) as (end: FirstStepsEnd) => void,
  end: (() => {}) as (dayOne: { key: string; href: string } | null, elsewhere?: boolean) => void,
}));

vi.mock("next/navigation", () => ({ usePathname: () => at.pathname, useRouter: () => ({ push: at.push }) }));
vi.mock("@/components/onboarding/OnboardingFlow", () => ({
  OnboardingFlow: ({ startAt, tapped, onDone }: { startAt: string; tapped: boolean; onDone: typeof at.end }) => {
    if (at.began.at(-1) !== startAt) at.began.push(startAt);
    at.tapped = tapped;
    at.end = onDone;
    return null;
  },
}));
vi.mock("@/lib/errors/partIsHere", () => ({ partIsHere: async () => at.here }));
// The steps are a part loaded on its own, and React's own wait for one is not what is asked here.
vi.mock("next/dynamic", async () => {
  const { useState, useEffect, createElement: draw } = await import("react");
  return {
    default: (load: () => Promise<React.ComponentType<object>>) =>
      function Loaded(props: object) {
        const [Part, setPart] = useState<React.ComponentType<object> | null>(null);
        useEffect(() => void load().then((P) => setPart(() => P)), []);
        return Part && draw(Part, props);
      },
  };
});
vi.mock("@/components/onboarding/first/FirstSteps", () => ({
  FirstSteps: ({ startAt, tapped, onDone }: { startAt: string; tapped: boolean; onDone: typeof at.over }) => {
    if (at.began.at(-1) !== `first:${startAt}`) at.began.push(`first:${startAt}`);
    at.tapped = tapped;
    at.over = onDone;
    return null;
  },
}));
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ auth: { getSession: async () => ({ data: { session: at.user && { user: at.user } } }) } }) }));
vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => at.user }));
vi.mock("@/lib/ab/device", () => ({ abTick: () => {} }));
vi.mock("@/lib/analytics/moreCount", () => ({ countAccountIfNew: () => {} }));
vi.mock("@/lib/onboarding/count", () => ({ countReturns: () => {} }));

import type { FirstStepsEnd } from "@/components/onboarding/first/FirstSteps";
import { FirstRunGate } from "@/components/onboarding/FirstRunGate";
import { askToOpen, isOpening, markOpening } from "@/lib/onboarding/openPurify";
import { fraction } from "@/lib/ab/assign";
import { writeFirstMark } from "@/lib/onboarding/firstSteps";
import { FIRST_STEPS_SHARE } from "@/lib/onboarding/flags";
import { markOnboarded, readWeek, setResumeStage } from "@/lib/onboarding/state";
import { resetTurnsForTests } from "@/lib/ui/windowTurns";

function storage() {
  const kept = new Map<string, string>();
  return {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void kept.set(k, v),
    removeItem: (k: string) => void kept.delete(k),
    key: (i: number) => [...kept.keys()][i] ?? null,
    get length() {
      return kept.size;
    },
  };
}

/** A device whose own draw meets a new reader's first steps, or the welcome there was (lib/onboarding/firstSteps.ts). */
const drawn = (firstSteps: boolean) => {
  let n = 0;
  while (fraction(`device${n}`, "first-steps") < FIRST_STEPS_SHARE !== firstSteps) n++;
  const kept = storage();
  kept.setItem("purify:ab.seed", `device${n}`);
  return kept;
};

/** Turns of the loop and not a time: on a busy machine one wait is over before React has drawn. */
const settle = async () => {
  for (let turn = 0; turn < 8; turn++) await new Promise((resolve) => setTimeout(resolve, 3));
};
let leave: () => void = () => {};

/** A visitor's browser. What it keeps stays from one visit to the next; `sameTab` keeps the tab's own too. */
let device = drawn(false);
let tab = storage();

async function visit({ path = "/", agent = CHROME, more = {}, sameTab = false }: { path?: string; agent?: string; more?: object; sameTab?: boolean } = {}) {
  leave();
  at.pathname = path;
  at.began = [];
  at.push.mockClear();
  if (!sameTab) tab = storage();
  const noop = () => {};
  const doc = { nodeType: 9, addEventListener: noop, removeEventListener: noop, activeElement: null, documentElement: { style: {} }, body: { dataset: {} }, defaultView: null, querySelector: () => null, querySelectorAll: () => [] };
  const win = Object.assign(new EventTarget(), { document: doc, navigator: { userAgent: agent, maxTouchPoints: 0 }, location: { pathname: path, search: "" }, localStorage: device, sessionStorage: tab, HTMLIFrameElement: class {}, event: undefined }, more);
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("navigator", win.navigator);
  vi.stubGlobal("localStorage", device);
  const { createRoot } = await import("react-dom/client");
  const place = { nodeType: 1, nodeName: "DIV", tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml", ownerDocument: doc, addEventListener: noop, removeEventListener: noop, textContent: "", firstChild: null };
  const root = createRoot(place as unknown as Element);
  root.render(createElement(FirstRunGate));
  leave = () => {
    root.unmount();
    leave = noop;
  };
  await settle();
}

const account = (made: number) => ({ created_at: new Date(Date.now() - made).toISOString(), user_metadata: {} });
/** The tap on "Open Purify": whether the welcome came up for it, and the link is not followed. */
const tap = async () => {
  const taken = askToOpen();
  await settle();
  return taken;
};

beforeEach(() => {
  device = drawn(false);
  at.user = null;
  at.tapped = false;
});
afterEach(async () => {
  leave();
  await settle();
  resetTurnsForTests();
  vi.unstubAllGlobals();
});

describe("a new visitor on a computer", () => {
  it("sees the front page until they open Purify, and a skip takes them in", async () => {
    await visit();
    expect(at.began).toEqual([]);
    expect(await tap()).toBe(true);
    expect(at.began).toEqual(["welcome"]);
    expect(at.tapped).toBe(true);

    markOnboarded();
    at.end(null);
    await settle();
    expect(at.push.mock.calls).toEqual([["/prayers/today"]]);
    // Asked once: the next tap is a plain way in.
    expect(isOpening()).toBe(false);
    expect(await tap()).toBe(false);
  });

  it("goes to their first step when they answer, and nowhere else", async () => {
    await visit();
    await tap();
    markOnboarded();
    at.end({ key: "pray", href: "/prayers/morning" });
    expect(at.push.mock.calls).toEqual([["/prayers/morning"]]);
  });

  it("is let go to a page they chose from the welcome", async () => {
    await visit();
    await tap();
    markOnboarded();
    at.end(null, true);
    expect(at.push).not.toHaveBeenCalled();
    expect(isOpening()).toBe(false);
  });

  it("who left halfway sees the front page again, and goes on from there at the tap", async () => {
    await visit();
    await tap();
    setResumeStage("assessment");
    await visit();
    expect(at.began).toEqual([]);
    expect(await tap()).toBe(true);
    expect(at.began).toEqual(["level"]);
  });

  it("whose sign-in left the page is not asked to tap again when it comes back", async () => {
    await visit();
    await tap();
    setResumeStage("reminders");
    at.end(null, true);
    expect(isOpening()).toBe(true);
    // Back with an account, and back without one.
    for (const user of [account(1000), null]) {
      at.user = user;
      await visit({ sameTab: true });
      expect(at.began).toEqual(["reminders"]);
    }
  });
});

describe("as before", () => {
  it("someone signed in who was never asked is asked as they come home", async () => {
    at.user = account(1000);
    await visit();
    expect(at.began).toEqual(["level"]);
    at.user = account(90 * 86_400_000);
    device = drawn(false);
    await visit();
    expect(at.began).toEqual(["returning"]);
  });

  it("a phone's browser is never asked on the front page, and its links go where they say", async () => {
    await visit({ agent: ANDROID });
    expect(at.began).toEqual([]);
    expect(await tap()).toBe(false);
    expect(at.began).toEqual([]);
  });

  it("the apps and the Windows app ask on their own home, with no tap", async () => {
    await visit({ more: { Capacitor: { isNativePlatform: () => true, getPlatform: () => "android" } } });
    expect(at.began).toEqual(["welcome"]);
    await visit({ path: "/prayers/today", more: { __TAURI__: { core: { invoke: async () => {} } } } });
    expect(at.began).toEqual(["welcome"]);
    // A computer's browser is not asked there: it came for that page.
    await visit({ path: "/prayers/today" });
    expect(at.began).toEqual([]);
  });

  it("a tab that has been opened does not open the page for the next visit", async () => {
    await visit();
    markOpening();
    await visit();
    expect(at.began).toEqual([]);
  });
});

describe("a new reader's first steps, for the part of them who meet them", () => {
  beforeEach(() => {
    device = drawn(true);
  });

  it("come up at the tap in place of the welcome, and a skip takes them in to Today", async () => {
    await visit();
    expect(at.began).toEqual([]);
    expect(await tap()).toBe(true);
    expect(at.began).toEqual(["first:welcome"]);
    expect(at.tapped).toBe(true);
    markOnboarded();
    at.over({ to: "today" });
    await settle();
    expect(at.push.mock.calls).toEqual([["/prayers/today"]]);
    expect(readWeek().at).toBe(0);
    expect(await tap()).toBe(false);
  });

  it("end on their first day, which going to it takes", async () => {
    await visit();
    await tap();
    markOnboarded();
    at.over({ to: "first-day", key: "jesusPrayer", href: "/prayers/jesus-prayer" });
    expect(at.push.mock.calls).toEqual([["/prayers/jesus-prayer"]]);
    expect(readWeek().at).toBe(1);
  });

  it("go back to the front page with one step back, and come up again at the next tap", async () => {
    await visit();
    await tap();
    // They had been as far as the account, and came all the way back: the next tap begins at the beginning.
    setResumeStage("assessment");
    at.over({ to: "back" });
    await settle();
    expect(at.push).not.toHaveBeenCalled();
    expect(isOpening()).toBe(false);
    expect(await tap()).toBe(true);
    expect(at.began.at(-1)).toBe("first:welcome");
  });

  it("are gone on with where they were left, whatever the draw says by then", async () => {
    await visit();
    writeFirstMark({ at: "background", from: "welcome", route: "new", seen: ["prayer", "account", "background"] });
    device.setItem("purify:ab.seed", drawn(false).getItem("purify:ab.seed")!);
    setResumeStage("assessment");
    await visit();
    await tap();
    expect(at.began).toEqual(["first:level"]);
  });

  it("whose code does not come leave the welcome in their place", async () => {
    at.here = false;
    await visit();
    expect(await tap()).toBe(true);
    expect(at.began).toEqual(["welcome"]);
    at.here = true;
  });

  it("never take over from the welcome: whoever stands in the middle of it finishes it", async () => {
    await visit();
    setResumeStage("assessment");
    await visit();
    await tap();
    expect(at.began).toEqual(["level"]);
  });

  it("are not for an account that has been here before, and are for a new one", async () => {
    at.user = account(90 * 86_400_000);
    await visit();
    expect(at.began).toEqual(["returning"]);
    at.user = account(1000);
    device = drawn(true);
    await visit();
    expect(at.began).toEqual(["first:level"]);
  });
});
