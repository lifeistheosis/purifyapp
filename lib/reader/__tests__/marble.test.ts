// 2026 Marble, the look of Purify 2026 Wrapped (N85): given once, kept for good, on the phone and with the account.

import { afterEach, describe, expect, it, vi } from "vitest";

import { KEEPSAKE_KEY, KEEPSAKE_META } from "@/lib/reader/christmas";
import { KEEPSAKES, giveMarble, joinKept, keep, keptLooks, readKept } from "@/lib/reader/keepsakes";
import { KEPT_EVENT, MARBLE, MARBLE_DAYS, MARBLE_KEY, MARBLE_META, cleanMarble } from "@/lib/reader/marble";
import { THEME_PREPAINT } from "@/lib/reader/prepaint";
import { dayOf, packDays } from "@/lib/wrapped/floor";

const MINE = KEEPSAKES.find((k) => k.look === MARBLE)!;

function device(start: Record<string, string> = {}) {
  const store = new Map(Object.entries(start));
  const localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  vi.stubGlobal("window", { localStorage });
  return { store, localStorage };
}

/** What the script before the first paint leaves on the root. */
function painted(stored: Record<string, string>) {
  const attrs: Record<string, string> = {};
  new Function("localStorage", "document", THEME_PREPAINT)(device(stored).localStorage, { documentElement: { setAttribute: (k: string, v: string) => void (attrs[k] = v) } });
  return attrs;
}

afterEach(() => vi.unstubAllGlobals());

describe("2026 Marble, kept", () => {
  it("is a day, and a day kept is never moved", () => {
    for (const bad of ["yes", "2027-13-01", "1999-01-01", "", 1, null, undefined, {}]) expect(cleanMarble(bad), String(bad)).toBeNull();
    const { store } = device();
    keep(MINE, "2027-07-01");
    keep(MINE, "2027-08-15");
    expect(readKept(MINE)).toBe("2027-07-01");
    expect([...store.keys()]).toEqual([MARBLE_KEY]);
  });

  it("joins the phone and the account, each look for itself, and neither takes one away", () => {
    const { store } = device({ [MARBLE_KEY]: "2027-07-01" });
    expect(joinKept({ [KEEPSAKE_META]: "2026-12-09" })).toEqual({ [MARBLE_META]: "2027-07-01" });
    expect(store.get(KEEPSAKE_KEY)).toBe("2026-12-09");
    expect(joinKept({ [KEEPSAKE_META]: "2026-12-09", [MARBLE_META]: "2027-07-01" })).toEqual({});
    device();
    expect(joinKept({ [MARBLE_META]: "2027-07-02" })).toEqual({});
    expect(readKept(MINE)).toBe("2027-07-02");
    for (const nothing of [null, undefined, "x", {}]) expect(joinKept(nothing)).toEqual({ [MARBLE_META]: "2027-07-02" });
  });

  it("is said on the root beside 2026 Christmas, before the first paint and after", () => {
    const both = { [KEEPSAKE_KEY]: "2026-12-12", [MARBLE_KEY]: "2027-07-01" };
    for (const stored of [both, { [MARBLE_KEY]: "2027-07-01" }, { [KEEPSAKE_KEY]: "2026-12-12" }, {}] as Record<string, string>[]) {
      expect(painted(stored)["data-keepsakes"] ?? null).toBe(keptLooks());
    }
    device(both);
    expect(keptLooks()).toBe("christmas2026 marble2026");
  });

  it("is given once, said to the account at once, and lays the floor of their own days on this phone", async () => {
    const { store } = device();
    const said: string[] = [], root: Record<string, string> = {};
    Object.assign(window, { dispatchEvent: (e: Event) => said.push(e.type) });
    vi.stubGlobal("document", { documentElement: { setAttribute: (k: string, v: string) => void (root[k] = v), style: { setProperty: (k: string, v: string) => void (root[k] = v), removeProperty: (k: string) => void delete root[k] } } });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:floor");
    const days = Array.from({ length: 40 }, (_, i) => dayOf(200 + i));

    // No account, or too few days of their own: the look is theirs all the same, on Purify's floor.
    await giveMarble(null, null);
    await giveMarble("one", days.slice(0, 12));
    expect([...store.keys()]).toEqual([MARBLE_KEY]);
    expect(root).toEqual({ "data-keepsakes": "marble2026" });
    expect(said).toEqual([KEPT_EVENT, KEPT_EVENT]);

    await giveMarble("one", days);
    expect(JSON.parse(store.get(MARBLE_DAYS)!)).toEqual({ one: packDays(days) });
    expect(root["--floor"]).toBe('url("blob:floor")');
    vi.restoreAllMocks();
  });
});
