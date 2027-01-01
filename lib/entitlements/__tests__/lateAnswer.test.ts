import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * An answer about Plus that comes after the page has stopped waiting still counts (the Overseer's word, January 1, 2027).
 * On a very slow first opening it was thrown away, and a member saw the Plus button until the next page.
 */
const world = vi.hoisted(() => ({ here: "anna" as string | null, who: 0, row: 0, data: null as Record<string, unknown> | null, fails: false }));
const after = (ms: number) => new Promise((r) => setTimeout(r, ms));

vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => (world.here ? { id: world.here } : null) }));
vi.mock("@/lib/supabase/askWho", () => ({
  askWho: async () => {
    await after(world.who);
    return world.here ? { data: { user: { id: world.here } }, error: null } : { data: { user: null }, error: { status: 400 } };
  },
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            await after(world.row);
            return world.fails ? { data: null, error: { message: "upstream" } } : { data: world.data, error: null };
          },
        }),
      }),
    }),
  }),
}));
vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => true, nativePlatform: () => "android" }));
vi.mock("@/lib/dev/options", () => ({ devPlusCookiePresent: () => false }));

import { getClientPlan, getClientPremiumTier } from "../client";

const PLUS = { is_supporter: false, plus_until: "2099-01-01T00:00:00Z", plus_source: "play", pro_until: null };

beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(world, { here: "anna", who: 0, row: 0, data: PLUS, fails: false });
});
afterEach(() => vi.useRealTimers());

describe.each([
  ["the tier", getClientPremiumTier, 3_000, "plus"],
  ["the plan", getClientPlan, 3_500, expect.objectContaining({ tier: "plus", source: "play" })],
] as const)("%s", (_name, ask, limit, plus) => {
  const asked = () => {
    const late: unknown[] = [];
    const answers: unknown[] = [];
    void ask((t: unknown) => void late.push(t)).then((t) => answers.push(t));
    return { late, answers };
  };

  it("is waited for no longer than before, and the answer that comes later is taken", async () => {
    Object.assign(world, { who: 2_500, row: 2_500 });
    const { late, answers } = asked();
    await vi.advanceTimersByTimeAsync(limit);
    expect({ late, answers }).toEqual({ late: [], answers: ["unknown"] });
    await vi.advanceTimersByTimeAsync(5_000 - limit);
    expect({ late, answers }).toEqual({ late: [plus], answers: ["unknown"] });
  });

  it("is not taken for another reader: one signed out, another signed in", async () => {
    for (const next of [null, "ben"]) {
      Object.assign(world, { here: "anna", row: 5_000 });
      const { late, answers } = asked();
      await vi.advanceTimersByTimeAsync(4_000);
      world.here = next;
      await vi.advanceTimersByTimeAsync(4_000);
      expect({ late, answers }, String(next)).toEqual({ late: [], answers: ["unknown"] });
    }
  });

  it("says nothing late when it could not be read, and nothing twice when it came in time", async () => {
    Object.assign(world, { row: 5_000, fails: true });
    const slow = asked();
    await vi.advanceTimersByTimeAsync(6_000);
    expect(slow).toEqual({ late: [], answers: ["unknown"] });
    Object.assign(world, { row: 1_000, fails: false });
    const quick = asked();
    await vi.advanceTimersByTimeAsync(6_000);
    expect(quick).toEqual({ late: [], answers: [plus] });
  });
});

describe("who takes it", () => {
  const read = (file: string) => readFileSync(file, "utf8");

  it("the top bar, unless something newer was asked, and what was known stays for an unknown", () => {
    const hook = read("lib/entitlements/usePremiumTier.ts");
    expect(hook).toMatch(/const take = \(t: PremiumTier\) => \{\s*if \(!alive \|\| mine !== asked\) return;/);
    expect(hook).toContain('void getClientPremiumTier(take).then((t) => t !== "unknown" && take(t));');
  });

  it("the plan's page, which then stops asking and never says free over it", () => {
    const page = read("components/premium/PlanScreen.tsx");
    expect(page).toContain("const p = await getClientPlan(take);");
    expect(page.match(/known\) return/g)).toHaveLength(2);
  });

  it("but no sheet comes up by it: that one asks again on the next page", () => {
    expect(read("components/billing/KeepPlusHost.tsx")).toContain("await getClientPlan();");
  });
});
