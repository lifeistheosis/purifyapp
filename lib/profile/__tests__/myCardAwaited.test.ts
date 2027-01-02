// The reader's card on a first visit, and after a save (his note 31): the page holds the card's outline while the
// website is asked, stops when it cannot answer, asks once for two pieces of one page, and shows a saved change at once.
import { readFileSync } from "node:fs";

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MyProfile } from "../publicProfile";

const UID = "00000000-0000-4000-8000-000000000031";
const site = vi.hoisted(() => ({ asked: 0, answer: (() => {}) as (v: unknown) => void, uid: "" }));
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
vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => ({ id: site.uid }) }));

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
    site.uid = UID;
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

  it("waits a few seconds and no more: then the plain top, and an answer that still comes is drawn", async () => {
    vi.useFakeTimers();
    try {
      const { m, shows } = await page();
      expect(shows()).toBe("outline");
      vi.advanceTimersByTime(m.CARD_WAIT_MS - 1);
      expect(shows()).toBe("outline");
      vi.advanceTimersByTime(1);
      expect(m.useMyCardAwaited(), "no outline for good").toBe(false);
      const late = site.answer;
      expect(shows(), "the next look may ask again").toBe("plain");
      expect(site.asked).toBe(2);
      late({ ok: true, profile: PROFILE });
      await vi.advanceTimersByTimeAsync(0);
      expect(shows()).toBe("Anna");
      // The second question's own limit takes nothing back.
      await vi.advanceTimersByTimeAsync(m.CARD_WAIT_MS * 2);
      expect(shows()).toBe("Anna");
    } finally {
      vi.useRealTimers();
    }
  });

  it("is never another reader's, when one has signed in before a late answer", async () => {
    const { shows } = await page();
    expect(shows()).toBe("outline");
    site.uid = "00000000-0000-4000-8000-000000000032";
    await answered({ ok: true, profile: PROFILE });
    expect(shows()).toBe("plain");
    expect(held.has("purify.myCard")).toBe(false);
  });

  it("holds back neither the days nor the way to the account", () => {
    const page = readFileSync("components/profile/ProfileTabClient.tsx", "utf8");
    const [after] = page.split("{awaited ? (")[1].split("{/* A computer:");
    expect(after.indexOf("<LifeKeptHere")).toBeGreaterThan(after.indexOf(")}"));
    expect(after).toContain('data-profile-account=""');
    expect(page).toContain("if (!known) return outlines;");
  });

  it("is there with the page on every later visit, and takes a saved change at once", async () => {
    held.set("purify.myCard", JSON.stringify({ uid: UID, card: PROFILE, at: Date.now() - 60_000 }));
    const { m, shows } = await page();
    expect(shows()).toBe("Anna");
    m.rememberMyCard({ ...PROFILE, name: "Anna Maria" });
    expect(shows()).toBe("Anna Maria");
    expect(JSON.parse(held.get("purify.myCard")!).card.name).toBe("Anna Maria");
  });

  it("knows every badge they hold, kept off their profile or not, and asks again for a card that does not say", async () => {
    const badge = (id: string) => ({ id, since: null });
    // As a version before it kept one, a minute ago: young enough to stand, and asked for again.
    held.set("purify.myCard", JSON.stringify({ uid: UID, card: { ...PROFILE, badges: [badge("early_reader")] }, at: Date.now() - 60_000 }));
    const { m } = await page();
    expect(m.useMyCard()?.holds).toBeUndefined();
    expect(site.asked).toBe(1);
    await answered({ ok: true, profile: { ...PROFILE, badges: [badge("early_reader")], allBadges: [badge("psalter"), badge("early_reader")] } });
    expect(m.useMyCard()?.holds).toEqual(["psalter", "early_reader"]);
    expect(JSON.parse(held.get("purify.myCard")!).card.holds).toEqual(["psalter", "early_reader"]);
    expect(site.asked, "one that says it is not").toBe(1);
  });
});
