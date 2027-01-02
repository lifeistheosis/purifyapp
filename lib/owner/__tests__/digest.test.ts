import { describe, expect, it } from "vitest";

import { buildDigest, digestHasNoPersonalData, digestTokenMatches, type DigestInputs } from "../digest";

const TOKEN = "a".repeat(48);

describe("digestTokenMatches", () => {
  it("opens only for the exact bearer", () => {
    expect(digestTokenMatches(`Bearer ${TOKEN}`, TOKEN)).toBe(true);
    expect(digestTokenMatches(`bearer ${TOKEN}`, TOKEN)).toBe(true);
    expect(digestTokenMatches(`Bearer ${TOKEN}x`, TOKEN)).toBe(false);
    expect(digestTokenMatches(TOKEN, TOKEN)).toBe(false);
    expect(digestTokenMatches(null, TOKEN)).toBe(false);
  });
  it("stays closed while the token is unset or short", () => {
    expect(digestTokenMatches("Bearer ", undefined)).toBe(false);
    expect(digestTokenMatches("Bearer short", "short")).toBe(false);
  });
});

// Made up, and round so that it shows.
const inputs: DigestInputs = {
  generatedAt: "2026-11-24T18:00:00.000Z",
  accounts: { total: 1000, new7: 30, newPrev7: 40, new30: 120 },
  readers: { signedIn7: 200, signedInPrev7: 100, sessions7: 500, sessionsPrev7: 0, pageviews7: 2600 },
  plus: {
    paid: 20, trial: 0, trialsKnown: true, comped: 10, gifted: 10, legacy: 0, developer: 0, test: 0,
    bySource: { apple: 10, google: 10, gift: 10, comp: 10 },
    cancelling: 5, billingIssue: 1, estimatedMrrCents: 10000,
  },
  shop: { paidOrders30: 0, paidRevenueCents30: 0 },
  costs: { monthlyCents: 20000, from: "lines" },
  keep: { cancelled30: 10, uncancelled30: 1 },
  daily: [{ day: "2026-11-24", visitors: 100, views: 400, signups: 10 }],
  letters: { free_week_on: { sent: 12, pending: 0, skipped: 1, failed: 0 } },
  letters1: { plus_ending: { sent: 1, pending: 0, skipped: 0, failed: 0 }, plus_ended: { sent: 2, pending: 0, skipped: 0, failed: 0 }, winback: { sent: 0, pending: 0, skipped: 0, failed: 0 } },
  weeksOver: 0,
  plans: { nativity: { begun: 5, finished: 2 } },
  sources: { revenuecat: true, mercury: false, stripe: true },
};

describe("buildDigest", () => {
  it("works out the rates", () => {
    const d = buildDigest(inputs);
    expect(d.rates.plusConversionPct).toBe(2);
    expect(d.rates.cancellingPct).toBe(25);
    expect(d.rates.newAccountsChangePct).toBe(-25);
    expect(d.rates.sessionsChangePct).toBeNull();
    expect(d.rates.pageviewsPerSession).toBe(5.2);
    expect(d.rates.costsCoveredPct).toBe(42.5); // 10000 * 0.85 = 8500 of 20000
  });
  it("carries no personal data", () => {
    expect(digestHasNoPersonalData(buildDigest(inputs))).toBe(true);
    expect(digestHasNoPersonalData({ ...inputs, who: "someone@example.com" })).toBe(false);
    expect(digestHasNoPersonalData({ plus: { bySource: { "a@b.c": 1 } } })).toBe(false);
    expect(digestHasNoPersonalData({ daily: [{ day: "someone@example.com" }] })).toBe(false);
  });
});
