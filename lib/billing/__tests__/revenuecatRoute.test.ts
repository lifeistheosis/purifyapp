// The RevenueCat webhook route (audit F-09): the one door through which Plus
// is granted. It must refuse anything without the shared secret, write only
// for a real account and only what an event speaks for, and answer 500 on a
// failed write so RevenueCat sends it again.

import { beforeEach, describe, expect, it, vi } from "vitest";

const USER = "44444444-4444-4444-8444-444444444444";
const SECRET = "rc_secret_value";

const state = vi.hoisted(() => ({
  writeError: null as null | { message: string },
  /** What was written to a member's row, one write after another. */
  wrote: [] as Record<string, unknown>[],
  /** What the read of Plus for life answers. */
  lifetime: { data: null, error: null } as { data: null | { refunded_at: string | null }; error: null | { code?: string; message: string } },
  lifecycle: [] as unknown[],
  emails: [] as unknown[],
  kept: [] as [Record<string, unknown>, Record<string, unknown> | undefined][],
  keepError: null as null | { code?: string; message: string },
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) =>
      table === "plus_events"
        ? {
            upsert: async (row: Record<string, unknown>, opts?: Record<string, unknown>) => {
              if (!state.keepError) state.kept.push([row, opts]);
              return { error: state.keepError };
            },
          }
        : {
            // Plus for life, which nobody here holds unless a test says so, and their row, with no plan on it.
            select: () => ({ eq: () => ({ maybeSingle: async () => (table === "entitlements" ? { data: { plus_until: null, plus_source: null, pro_until: null, updated_at: null }, error: null } : state.lifetime) }) }),
            // Their row is there and is changed (webhookGrant.test.ts has the member who has none).
            update: (values: Record<string, unknown>) => ({
              eq: (_col: string, user_id: string) => {
                const select = async () => {
                  if (state.writeError) return { data: null, error: state.writeError };
                  // Without the clock of the write.
                  state.wrote.push(Object.fromEntries(Object.entries({ user_id, ...values }).filter(([column]) => column !== "updated_at")));
                  return { data: [{ pro_until: null }], error: null };
                };
                const over = { select, is: () => over };
                return over;
              },
            }),
          },
  }),
}));
vi.mock("@/lib/billing/applyLifecycle", () => ({
  writeLifecycleState: async (_db: unknown, user: unknown, effects: unknown) => void state.lifecycle.push([user, effects]),
  sendLifecycleEmail: async (...args: unknown[]) => void state.emails.push(args),
}));
vi.mock("next/server", async (importOriginal) => {
  const real = await importOriginal<typeof import("next/server")>();
  // Outside a request scope after() throws; the route then sends inline, which is what a test sees.
  return { ...real, after: () => { throw new Error("no request scope"); } };
});

const { POST } = await import("@/app/api/billing/revenuecat/route");
const { __resetPlusEvents } = await import("@/lib/billing/plusEvents");

const EXPIRES = Date.UTC(2027, 0, 1);
function deliver(event: Record<string, unknown>, auth: string | null = SECRET) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (auth !== null) headers.authorization = auth;
  return POST(new Request("https://purifyapp.net/api/billing/revenuecat", { method: "POST", headers, body: JSON.stringify({ event }) }) as never);
}

beforeEach(() => {
  process.env.REVENUECAT_WEBHOOK_SECRET = SECRET;
  state.writeError = null;
  state.wrote.length = 0;
  state.lifetime = { data: null, error: null };
  state.lifecycle.length = 0;
  state.emails.length = 0;
  state.kept.length = 0;
  state.keepError = null;
  __resetPlusEvents();
});

describe("the RevenueCat webhook", () => {
  it("refuses every write without the shared secret, and fails closed while none is set", async () => {
    const purchase = { type: "INITIAL_PURCHASE", app_user_id: USER, store: "PLAY_STORE", expiration_at_ms: EXPIRES };
    expect((await deliver(purchase, null)).status).toBe(403);
    expect((await deliver(purchase, "Bearer something-else")).status).toBe(403);
    delete process.env.REVENUECAT_WEBHOOK_SECRET;
    expect((await deliver(purchase)).status).toBe(503);
    expect(state.wrote).toHaveLength(0);
  });

  it("forgives the whitespace a pasted secret carries", async () => {
    process.env.REVENUECAT_WEBHOOK_SECRET = `  ${SECRET}\n`;
    expect((await deliver({ type: "TEST" }, ` ${SECRET} `)).status).toBe(200);
  });

  it("grants Plus to the account until the period's end, by the store it was bought in", async () => {
    const res = await deliver({ type: "INITIAL_PURCHASE", app_user_id: USER, store: "PLAY_STORE", expiration_at_ms: EXPIRES });
    expect(res.status).toBe(200);
    expect(state.wrote).toEqual([{ user_id: USER, plus_until: new Date(EXPIRES).toISOString(), plus_source: "google" }]);
    await deliver({ type: "RENEWAL", app_user_id: USER, store: "APP_STORE", expiration_at_ms: EXPIRES });
    expect(state.wrote[1].plus_source).toBe("apple");
    await deliver({ type: "RENEWAL", app_user_id: USER, store: "STRIPE", expiration_at_ms: EXPIRES });
    expect(state.wrote[2].plus_source).toBe("stripe");
  });

  it("records the website's Web Billing as the website, never as Google Play", async () => {
    // RC_BILLING is how the website sells Plus. It fell to the default and was
    // recorded as "google" until 2026-11-09, so a website member was told to
    // fix a failed renewal in Google Play and the console sent refunds there.
    await deliver({ type: "INITIAL_PURCHASE", app_user_id: USER, store: "RC_BILLING", expiration_at_ms: EXPIRES });
    expect(state.wrote[0].plus_source).toBe("stripe");
  });

  it("grants a promotional entitlement as a comp, and test money as a test, never as a paying member", async () => {
    await deliver({ type: "INITIAL_PURCHASE", app_user_id: USER, store: "PROMOTIONAL", expiration_at_ms: EXPIRES });
    expect(state.wrote[0].plus_source).toBe("comp");
    await deliver({ type: "INITIAL_PURCHASE", app_user_id: USER, store: "PLAY_STORE", environment: "SANDBOX", expiration_at_ms: EXPIRES });
    expect(state.wrote[1].plus_source).toBe("test");
    await deliver({ type: "INITIAL_PURCHASE", app_user_id: USER, store: "TEST_STORE", expiration_at_ms: EXPIRES });
    expect(state.wrote[2].plus_source).toBe("test");
    // Access is still granted: testing must work.
    expect(state.wrote[2].plus_until).toBe(new Date(EXPIRES).toISOString());
    await deliver({ type: "INITIAL_PURCHASE", app_user_id: USER, store: "PLAY_STORE", environment: "PRODUCTION", expiration_at_ms: EXPIRES });
    expect(state.wrote[3].plus_source).toBe("google");
  });

  it("says unknown for a store it cannot name, rather than guessing Google Play", async () => {
    await deliver({ type: "INITIAL_PURCHASE", app_user_id: USER, store: "PADDLE", expiration_at_ms: EXPIRES });
    expect(state.wrote[0].plus_source).toBe("unknown");
  });

  it("writes only what an event speaks for: never a supporter's mark, and Pro's day only on Pro's own event", async () => {
    await deliver({ type: "RENEWAL", app_user_id: USER, store: "PLAY_STORE", expiration_at_ms: EXPIRES });
    expect(Object.keys(state.wrote[0]).sort()).toEqual(["plus_source", "plus_until", "user_id"]);
    await deliver({ type: "RENEWAL", app_user_id: USER, store: "PLAY_STORE", expiration_at_ms: EXPIRES, entitlement_ids: ["pro"] });
    expect(state.wrote[1]).toMatchObject({ pro_until: new Date(EXPIRES).toISOString() });
    expect(state.wrote[1]).not.toHaveProperty("is_supporter");
  });

  it("writes nothing for a test, a pre-login id, or an event with no period, and says why", async () => {
    expect(await (await deliver({ type: "TEST" })).json()).toEqual({ ok: true, test: true });
    expect(await (await deliver({ type: "INITIAL_PURCHASE", app_user_id: "$RCAnonymousID:abc", expiration_at_ms: EXPIRES })).json()).toEqual({
      ok: true,
      skipped: "non-account user",
    });
    expect((await (await deliver({ type: "TRANSFER", app_user_id: USER })).json()).skipped).toMatch(/no expiry/);
    expect(state.wrote).toHaveLength(0);
  });

  it("answers 500 when the grant could not be written, so RevenueCat sends it again, and records nothing after it", async () => {
    state.writeError = { message: "db down" };
    expect((await deliver({ type: "RENEWAL", app_user_id: USER, store: "PLAY_STORE", expiration_at_ms: EXPIRES })).status).toBe(500);
    expect(state.lifecycle).toHaveLength(0);
  });

  it("records a failed renewal charge once the grant is written, and sends its email", async () => {
    await deliver({ type: "BILLING_ISSUE", app_user_id: USER, store: "PLAY_STORE", expiration_at_ms: EXPIRES, event_timestamp_ms: EXPIRES - 86_400_000 });
    expect(state.wrote).toHaveLength(1);
    expect(state.lifecycle).toHaveLength(1);
    expect(state.emails).toHaveLength(1);
  });

  // A failed charge names the month that was paid, already past, and the store's days of grace beside it. Plus stopped at
  // the first of the two until 2027-01-02, while the store was still trying the charge, and "Your Plus has ended" went out.
  it("keeps what they pay for through the store's days of grace, whichever of the two words lands last", async () => {
    const paidTo = EXPIRES - 60_000;
    const grace = EXPIRES + 16 * 86_400_000;
    for (const pro of [false, true]) {
      const of = { app_user_id: USER, store: "APP_STORE", expiration_at_ms: paidTo, event_timestamp_ms: EXPIRES, entitlement_ids: pro ? ["pro"] : ["plus"] };
      const failed = { ...of, type: "BILLING_ISSUE", grace_period_expiration_at_ms: grace };
      const beside = { ...of, type: "CANCELLATION", cancel_reason: "BILLING_ERROR" };
      for (const words of [[failed, beside], [beside, failed]]) {
        state.wrote.length = 0;
        state.lifecycle.length = 0;
        for (const word of words) expect((await deliver(word)).status).toBe(200);
        const day = new Date(grace).toISOString();
        expect(state.wrote).toEqual([{ user_id: USER, plus_until: day, plus_source: "apple", ...(pro ? { pro_until: day } : {}) }]);
        // That the card failed, and that it does not renew as it stands, is written all the same.
        expect(state.lifecycle).toHaveLength(2);
      }
    }
  });

  // What the same words do where the store has given days of grace already: givenPro.test.ts, "never mended".
  it("ends it on the day the store names when it gives no days of grace, and when they left by themselves", async () => {
    const of = { app_user_id: USER, store: "PLAY_STORE", expiration_at_ms: EXPIRES, event_timestamp_ms: EXPIRES };
    const named = { user_id: USER, plus_until: new Date(EXPIRES).toISOString(), plus_source: "google" };
    for (const word of [
      { type: "BILLING_ISSUE", grace_period_expiration_at_ms: null },
      { type: "BILLING_ISSUE" },
      // They turn it off while the month still runs. Said once it is over, it ends nothing (lastDayOf).
      { type: "CANCELLATION", cancel_reason: "UNSUBSCRIBE", event_timestamp_ms: EXPIRES - 5 * 86_400_000 },
      { type: "CANCELLATION", cancel_reason: "CUSTOMER_SUPPORT" },
      { type: "EXPIRATION", expiration_reason: "BILLING_ERROR" },
      // The field belongs to a failed charge alone: no other word is made longer by it.
      { type: "EXPIRATION", grace_period_expiration_at_ms: EXPIRES + 86_400_000 },
    ]) {
      state.wrote.length = 0;
      await deliver({ ...of, ...word });
      expect(state.wrote, word.type).toEqual([named]);
    }
  });

  it("asks again when it cannot tell whether they hold Plus for life, once their access is written, and not where that changes nothing", async () => {
    const renewal = { type: "RENEWAL", app_user_id: USER, store: "PLAY_STORE", expiration_at_ms: EXPIRES };
    state.lifetime = { data: null, error: { message: "made-up failure" } };
    // Taken for a "no", a charge beside Plus for life would stand, and nobody would hear of it.
    expect((await deliver(renewal)).status).toBe(500);
    expect((await deliver({ ...renewal, type: "BILLING_ISSUE" })).status).toBe(500);
    expect(state.wrote).toHaveLength(2);
    expect(state.emails).toHaveLength(0);
    expect((await deliver({ ...renewal, type: "EXPIRATION" })).status).toBe(200);
    expect((await deliver({ ...renewal, entitlement_ids: ["pro"] })).status).toBe(200);
    // A database where nobody can hold it yet says that nobody does.
    state.lifetime = { data: null, error: { code: "PGRST205", message: "Could not find the table 'public.plus_lifetime' in the schema cache" } };
    expect((await deliver(renewal)).status).toBe(200);
  });

  it("answers 400 to a body that is not JSON", async () => {
    const res = await POST(new Request("https://purifyapp.net/api/billing/revenuecat", { method: "POST", headers: { authorization: SECRET }, body: "{nope" }) as never);
    expect(res.status).toBe(400);
  });
});

// 1.9, admin item A2: every event is kept for the admin's Plus over time, and
// keeping it can never change what RevenueCat is told.
describe("the RevenueCat webhook keeps each event", () => {
  const PURCHASE = {
    id: "evt-1",
    type: "INITIAL_PURCHASE",
    app_user_id: USER,
    store: "PLAY_STORE",
    environment: "PRODUCTION",
    period_type: "NORMAL",
    product_id: "plus_monthly",
    price: 4.99,
    currency: "EUR",
    price_in_purchased_currency: 4.59,
    takehome_percentage: 0.7275,
    country_code: "DE",
    transaction_id: "GPA.1234-5678",
    event_timestamp_ms: Date.UTC(2026, 10, 9, 12),
    purchased_at_ms: Date.UTC(2026, 10, 9, 12),
    expiration_at_ms: EXPIRES,
  };

  it("with its store, price and dates, linked to the account, once however often it is delivered", async () => {
    expect((await deliver(PURCHASE)).status).toBe(200);
    expect(state.kept).toHaveLength(1);
    const [row, opts] = state.kept[0];
    expect(row).toMatchObject({
      event_id: "evt-1",
      user_id: USER,
      type: "INITIAL_PURCHASE",
      store: "PLAY_STORE",
      environment: "PRODUCTION",
      period_type: "NORMAL",
      product_id: "plus_monthly",
      price_usd: 4.99,
      currency: "EUR",
      price_in_currency: 4.59,
      takehome: 0.7275,
      event_at: "2026-11-09T12:00:00.000Z",
      expires_at: new Date(EXPIRES).toISOString(),
    });
    expect(opts).toEqual({ onConflict: "event_id", ignoreDuplicates: true });
    // No country, and not the store's order number, which could trace the
    // buyer once the account is gone.
    expect(JSON.stringify(row)).not.toContain("DE");
    expect(JSON.stringify(row)).not.toContain("GPA.");
    expect(state.wrote).toHaveLength(1);
  });

  it("for a purchase made before sign-in too, linked to no one, while access is written for nobody", async () => {
    const res = await deliver({ ...PURCHASE, id: "evt-anon", app_user_id: "$RCAnonymousID:abc" });
    expect(await res.json()).toMatchObject({ skipped: "non-account user" });
    expect(state.kept[0][0]).toMatchObject({ event_id: "evt-anon", user_id: null });
    expect(state.wrote).toHaveLength(0);
  });

  it("but not the dashboard's test button, nor an event with no id", async () => {
    await deliver({ type: "TEST", id: "evt-test" });
    await deliver({ ...PURCHASE, id: undefined });
    expect(state.kept).toHaveLength(0);
  });

  it("answers RevenueCat exactly the same while the table is not there, and stops asking for a while", async () => {
    state.keepError = { code: "PGRST205", message: "Could not find the table 'public.plus_events' in the schema cache" };
    const res = await deliver(PURCHASE);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, user: USER, plus_until: new Date(EXPIRES).toISOString() });
    expect(state.wrote).toHaveLength(1);
    state.keepError = null;
    await deliver({ ...PURCHASE, id: "evt-2" });
    expect(state.kept).toHaveLength(0);
  });

  it("and the same when keeping it fails outright", async () => {
    state.keepError = { message: "connection reset" };
    expect((await deliver(PURCHASE)).status).toBe(200);
    expect(state.wrote).toHaveLength(1);
  });

  it("while a failed access write is still a 500, so RevenueCat sends it again, and the retry is kept once", async () => {
    state.writeError = { message: "db down" };
    expect((await deliver(PURCHASE)).status).toBe(500);
    expect(state.kept).toHaveLength(1);
  });
});

