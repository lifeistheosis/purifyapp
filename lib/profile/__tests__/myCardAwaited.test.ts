// The reader's card on a first visit, and after a save (his note 31): the page holds the card's outline while the
// website is asked, stops when it cannot answer, asks once for two pieces of one page, and shows a saved change at once.
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MyProfile } from "../publicProfile";

const UID = "00000000-0000-4000-8000-000000000031";
const site = vi.hoisted(() => ({ asked: 0, answer: (() => {}) as (v: unknown) => void }));
/** React's two hooks, stood in for, so that these run here as they are: a draw reads the store, then runs its effects. */
vi.mock("react", () => ({
  useSyncExternalStore: (_: unknown, now: () => unknown) => now(),
  useEffect: (run: () => void) => run(),
}));
vi.mock("../client", () => ({
  fetchMyProfile: () => {
    site.asked += 1;
    return new Promise((r) => (site.answer = r));
  },
}));
vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => ({ id: UID }) }));

const PROFILE = { handle: "anna", name: "Anna", avatar: null, status: null, cosmetics: {}, badges: [], patronSaint: null, tier: null } as unknown as MyProfile;

/** What the column shows, with the frame and the card in it each asking for themselves. */
async function page() {
  const m = await import("../myCard");
  return {
    m,
    shows() {
      const awaited = m.useMyCardAwaited();
      const card = m.useMyCard({ fresh: true });
      return awaited ? "outline" : (card?.name ?? "plain");
    },
  };
}
const answered = async (v: unknown) => {
  site.answer(v);
  await new Promise((r) => setTimeout(r, 0));
};

describe("the reader's card, first seen from a device", () => {
  let held: Map<string, string>;
  beforeEach(() => {
    vi.resetModules();
    site.asked = 0;
    held = new Map();
    vi.stubGlobal("window", {
      addEventListener: () => {},
      localStorage: { getItem: (k: string) => held.get(k) ?? null, setItem: (k: string, v: string) => held.set(k, v) },
    });
  });

  it("is an outline until the website answers, and is asked for once by the two pieces of the page", async () => {
    const { shows } = await page();
    expect(shows()).toBe("outline");
    expect(shows()).toBe("outline");
    expect(site.asked).toBe(1);
    await answered({ ok: true, profile: PROFILE });
    expect(shows()).toBe("Anna");
    expect(site.asked, "an answer just come is the answer").toBe(1);
  });

  it("gives way to the plain top when the website cannot answer, never an outline for good", async () => {
    const { shows } = await page();
    expect(shows()).toBe("outline");
    await answered({ ok: false, status: 0, code: "offline", error: "" });
    expect(shows()).toBe("plain");
  });

  it("is there with the page on every later visit, and takes a saved change at once", async () => {
    held.set("purify.myCard", JSON.stringify({ uid: UID, card: PROFILE, at: Date.now() - 60_000 }));
    const { m, shows } = await page();
    expect(shows()).toBe("Anna");
    m.rememberMyCard({ ...PROFILE, name: "Anna Maria" });
    expect(shows()).toBe("Anna Maria");
    expect(JSON.parse(held.get("purify.myCard")!).card.name).toBe("Anna Maria");
  });
});
