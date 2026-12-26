// Made-up answers for a reader's card and for "Send a gift", so the step can be drawn on a dev machine. THE READER IS
// INVENTED, and example.com is no one's address. The rest of the admin's frame is answered by Traffic's own sample.
// The letter in the step is the app's own: its code runs here on a made-up plan, so nothing of it is typed twice.
//
//   answers(ROOT)(url, body, { plan }) gives { status, body }.   plan: "free", "gift", "pays", "for-life"

import { answer as frame } from "../traffic-phone/sample.mjs";
import { appCode } from "./letters.mjs";

/** One moment for every picture. */
export const NOW = Date.parse("2026-12-26T15:00:00Z");
const day = (n) => new Date(NOW + n * 86_400_000).toISOString();

const ID = "00000000-0000-4000-8000-000000000001";
export const READER = "Anna Example";
const PLANS = {
  free: null,
  gift: { plus_until: day(20), pro_until: null, plus_source: "gift", auto_renew: null, billing_issue_at: null },
  pays: { plus_until: day(12), pro_until: null, plus_source: "google", auto_renew: true, billing_issue_at: null },
  "for-life": { plus_until: "2999-12-31T00:00:00.000Z", pro_until: null, plus_source: "lifetime", auto_renew: null, billing_issue_at: null },
};
const reader = (plan) => ({
  id: ID, email: "anna@example.com", name: READER, handle: null, joinedAt: day(-73), provider: "google", lastSignInAt: day(-0.1),
  plan: PLANS[plan] ? "plus" : null, planSource: PLANS[plan]?.plus_source ?? null, badges: [], check: null, seal: null,
});

export function answers(ROOT) {
  const { giftLetter } = appCode(ROOT)("lib/gifts/letter.ts");
  return (url, body, { plan = "free" } = {}) => {
    const u = new URL(url);
    const ok = (b) => ({ status: 200, body: b });
    if (u.pathname === "/api/admin/readers") {
      const r = reader(plan);
      if (u.searchParams.get("id")) return ok({ reader: r, plan: PLANS[plan], badges: [], check: null, seal: null, orders: [], unread: [] });
      return ok({ total: 1, matched: 1, waiting: 0, offset: 0, pageSize: 50, rows: [r], summary: { joinedToday: 0, joined30: 0, signedIn7: 1, providers: { google: 1, apple: 0, email: 0, other: 0 } }, missing: [] });
    }
    if (u.pathname === "/api/admin/badges") return ok({ grants: [] });
    if (u.pathname === "/api/admin/gifts/letter") {
      if (body.toMe) return ok({ ok: true, to: "owner@example.com" });
      const { email, why } = giftLetter(PLANS[plan], { tier: body.tier, days: body.days, message: body.message }, new Date(NOW));
      return ok({ ok: true, subject: email?.subject ?? null, html: email?.html ?? null, why });
    }
    if (u.pathname === "/api/admin/gifts") return ok({ ok: true, letter: body.letter ? "sent" : "none" });
    return frame(url);
  };
}
