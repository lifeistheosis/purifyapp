import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * A member who opens the app with no signal keeps Plus (found by 2.1's gate,
 * December 27, 2026; 1.9 and 2.0 have the fault too). "Could not ask" was
 * taken for "no" and written over what the phone knew: the Plus button came
 * back, a plan they were in the middle of asked them to join, and their
 * collections locked.
 *
 * What stays shut on a guess: whatever the server gives, and what is fetched
 * unasked.
 */
const world = vi.hoisted(() => ({
  user: null as { id: string } | null,
  authError: null as unknown,
  row: null as Record<string, unknown> | null,
  rowError: null as unknown,
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: async () => ({ data: { user: world.user }, error: world.authError }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: world.row, error: world.rowError }) }) }) }),
  }),
}));
vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => true, nativePlatform: () => "android" }));
vi.mock("@/lib/dev/options", () => ({ devPlusCookiePresent: () => false }));
vi.mock("@/lib/accounts/gate", () => ({ deviceMatchesAccount: () => true }));
vi.mock("@/lib/entitlements/entitlements", async (original) => ({
  ...(await original<typeof import("@/lib/entitlements/entitlements")>()),
  plusEnforcedFor: () => true,
}));

const { AuthApiError, AuthRetryableFetchError, AuthSessionMissingError, AuthUnknownError } = await import("@supabase/supabase-js");
const PLUS = { is_supporter: false, plus_until: "2099-01-01T00:00:00Z", plus_source: "play", pro_until: null };
const ENDED = { ...PLUS, plus_until: "2020-01-01T00:00:00Z" };
const KEY = "purify:plusFeatures";
let store: Map<string, string>;

const says = (user: typeof world.user, row: typeof world.row) => Object.assign(world, { user, row, authError: null, rowError: null });
const cannotAsk = {
  "no signal": () => Object.assign(world, { user: null, row: null, authError: new AuthRetryableFetchError("Failed to fetch", 0), rowError: null }),
  "a server that answers 500": () => Object.assign(world, { user: null, row: null, authError: new AuthApiError("Database error", 500, "unexpected_failure"), rowError: null }),
  "too many questions, 429": () => Object.assign(world, { user: null, row: null, authError: new AuthApiError("Too many", 429, "over_request_rate_limit"), rowError: null }),
  "an answer that is no JSON": () => Object.assign(world, { user: null, row: null, authError: new AuthUnknownError("Unexpected token '<'", null), rowError: null }),
  "a row that cannot be read": () => Object.assign(world, { user: { id: "u1" }, row: null, authError: null, rowError: { message: "upstream" } }),
};
/** The app opened again: nothing remembered but what the phone keeps. */
async function opened() {
  vi.resetModules();
  const features = await import("@/lib/entitlements/usePlusFeatures");
  const client = await import("@/lib/entitlements/client");
  return {
    features: await features.plusFeaturesNow(),
    heard: await features.plusFeaturesHeard(),
    tier: await client.getClientPremiumTier(),
    plan: await client.getClientPlan(),
    sync: await client.canSync(),
    kept: store.get(KEY) ?? null,
  };
}

beforeEach(() => {
  store = new Map();
  const localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  vi.stubGlobal("window", Object.assign(new EventTarget(), { localStorage, setTimeout }));
});

describe.each(Object.keys(cannotAsk) as (keyof typeof cannotAsk)[])("%s", (how) => {
  it("a member keeps what is on the phone; nothing is given or fetched on it", async () => {
    says({ id: "u1" }, PLUS);
    expect(await opened()).toMatchObject({ features: true, heard: true, tier: "plus", plan: { tier: "plus" }, sync: true, kept: "1" });
    cannotAsk[how]();
    expect(await opened()).toEqual({ features: true, heard: false, tier: "unknown", plan: "unknown", sync: false, kept: "1" });
  });

  it("a free reader stays free, and a phone never asked stays shut with nothing written", async () => {
    cannotAsk[how]();
    expect(await opened()).toMatchObject({ features: false, heard: false, kept: null });
    says({ id: "u1" }, null);
    expect(await opened()).toMatchObject({ features: false, tier: "free", plan: { tier: "free" }, kept: "0" });
    cannotAsk[how]();
    expect(await opened()).toMatchObject({ features: false, heard: false, kept: "0" });
  });
});

describe("a no that was heard", () => {
  it("closes everything: Plus that has ended, a reader who signed out, and an account that is refused", async () => {
    for (const no of [
      () => Object.assign(world, { user: null, row: null, authError: new AuthApiError("User not found", 403, "user_not_found"), rowError: null }),
      () => says({ id: "u1" }, ENDED), () => Object.assign(world, { user: null, row: null, authError: new AuthSessionMissingError(), rowError: null })]) {
      says({ id: "u1" }, PLUS);
      await opened();
      no();
      expect(await opened()).toMatchObject({ features: false, heard: false, tier: "free", plan: { tier: "free" }, sync: false, kept: "0" });
    }
  });
});

describe("who listens", () => {
  it("the collections take the shared answer, and the week only one that was heard", async () => {
    const { readFileSync } = await import("node:fs");
    const gate = readFileSync("components/florilegium/FlorilegiumGate.tsx", "utf8");
    expect(gate).toContain("plusFeaturesNow().then(");
    expect(gate).not.toContain("getClientEntitlements");
    expect(readFileSync("lib/readAloud/week.ts", "utf8")).toContain("if (!(await plusFeaturesHeard())) return;");
    // The plan's own page never sends a phone that last knew a plan to the offer: only a heard "free" does.
    const plan = readFileSync("components/premium/PlanScreen.tsx", "utf8");
    expect(plan).toContain('const holds = (cachedPremiumTier() ?? "free") !== "free";');
    expect(plan).toContain("for (let i = 0; i < 3 || holds; i++) {");
  });
});
