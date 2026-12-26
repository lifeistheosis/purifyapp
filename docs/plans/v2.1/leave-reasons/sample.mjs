// Made-up answers for Messages and for Money's Members, so the drawing can be made on a dev machine. EVERY READER,
// WORD AND FIGURE HERE IS INVENTED, and example.com is no one's address. The rest of the admin's frame is answered by
// Traffic's own sample. The letter quoted under a reply is the app's own: its code runs here on a made-up day, and the
// count is the app's own too, run on these replies.
//
//   answers(ROOT)(url, body, state) gives { status, body }.   state: { unread: true } the reasons cannot be read
//   Each call of answers(ROOT) keeps the reasons it is given, as the server would.

import { answer as frame } from "../traffic-phone/sample.mjs";
import { appCode } from "../gift-email/letters.mjs";

/** One moment for every picture. */
export const NOW = Date.parse("2026-12-26T15:00:00Z");
const at = (days, hours = 0) => new Date(NOW - days * 86_400_000 - hours * 3_600_000).toISOString();
const id = (n) => `${n}-0000-4000-8000-000000000000`;

export const PETER = id("7c41a9e2");
/** The other reply that has no reason yet. */
const ANNA = id("b8130f5a");
const NAMES = ["Peter Example", "Maria Example", "John Example", "Sofia Example", "Luke Example", "Irene Example", "Mark Example", "Thekla Example", "Paul Example", "Nina Example", "Anna Example"];
const WORDS = "Thank you for asking. I love the chants, but it is too much for me each month right now. I will keep reading on the free side.";
/** The replies before Peter's, each with the reason it was given. */
const BEFORE = ["not-using", "too-expensive", "too-expensive", "trying", "not-using", "missing", "too-expensive", "not-using", "too-expensive"];
const at9 = (i) => at(4 + i * 8.6);

export function answers(ROOT) {
  const app = appCode(ROOT);
  const { cancelQuestionEmail } = app("lib/email/templates/account.ts");
  const { SUPPORT_EMAIL } = app("lib/legal/entity.ts");
  const { countLeaving } = app("lib/support/leaving.ts");
  const { ticketNumber } = app("lib/support/ticketNumber.ts");
  const letter = cancelQuestionEmail({ endsOn: new Date("2027-01-04T12:00:00Z") });
  const quoted = `On Fri, Dec 25, 2026 at 9:02 AM Purify <${SUPPORT_EMAIL}> wrote:\n\n${letter.text.replace(/%%\w+%%/g, "https://purifyapp.net/account").split("\n").map((l) => `> ${l}`).join("\n")}`;
  const mail = (n) => `${NAMES[n].split(" ")[0].toLowerCase()}@example.com`;

  const ticket = (tid, n, subject, body, status, when, more = []) => ({
    id: tid, email: mail(n), name: NAMES[n], subject, status, order_id: null, user_id: null, created_at: when, updated_at: when,
    messages: [{ id: `${tid}-m`, author: "customer", body, created_at: when, reaction: null }, ...more],
  });
  const why = `Re: ${letter.subject}`;
  const leaving = [
    ticket(PETER, 0, why, `${WORDS}\n\n${quoted}`, "open", at(0, 2)),
    ticket(ANNA, 10, why, "I wanted more of the Fathers to read, and I did not find them.", "open", at(1, 6)),
    ...BEFORE.map((_, i) => ticket(id(`5d2e8${String(100 + i)}`), i + 1, why, "Thank you. I did not find the time for it this month.", i === 0 ? "pending" : "resolved", at9(i))),
  ];
  const others = [
    ticket(id("3f90b6d1"), 2, "Can I follow the fast while I travel?", "I am away for two weeks and would like to keep the fast days with me.", "open", at(0, 5)),
    ticket(id("91c7e045"), 3, "The Psalter in large letters", "Is there a way to make the letters of the Psalter larger?", "open", at(1, 3)),
  ];
  const reasons = new Map(BEFORE.map((r, i) => [leaving[i + 2].id, r]));

  return (url, body, { unread = false, none = false } = {}) => {
    const u = new URL(url);
    const ok = (b) => ({ status: 200, body: b });
    if (u.pathname === "/api/admin/support") {
      if (body?.action === "reason") {
        if (unread) return { status: 500, body: { error: "The reason was not kept." } };
        if (body.reason) reasons.set(body.ticketId, body.reason);
        else reasons.delete(body.ticketId);
        return ok({ ok: true });
      }
      if (u.searchParams.get("summary")) return ok({ open: 4 });
      return ok({ tickets: [leaving[0], others[0], leaving[1], others[1], ...leaving.slice(2)].map((t) => (leaving.includes(t) && !unread ? { ...t, leaving_reason: reasons.get(t.id) ?? null } : t)) });
    }
    if (u.pathname === "/api/admin/support/reader") {
      const t = [...leaving, ...others].find((x) => x.id === u.searchParams.get("ticket"));
      const plus = leaving.includes(t);
      return ok({
        reader: { email: t.email, name: t.name, userId: null, since: at(60) }, orders: [], gifts: [], supplierByProduct: {}, imageByProduct: {}, stockByProduct: {}, failed: [],
        plan: plus ? { tier: "plus", until: "2027-01-04T12:00:00Z", source: "google", renews: null, store: "google" } : null,
      });
    }
    if (u.pathname === "/api/admin/subscriptions/leaving") {
      if (unread) return { status: 500, body: { error: "Why members leave could not be read." } };
      const { next, ...count } = countLeaving((none ? [] : leaving).map((t) => ({ id: t.id, email: t.email, created_at: t.created_at, reason: reasons.get(t.id) ?? null })));
      return ok({ ...count, next: next ? ticketNumber(next) : null });
    }
    if (u.pathname === "/api/admin/subscriptions/members") {
      const one = (n, over) => ({ userId: id(`c0de000${n}`), name: NAMES[n], email: mail(n), tier: "Plus", source: "google", comped: false, startDate: at(40 + n), nextBilling: at(-20 + n), setToEnd: false, endReason: null, ...over });
      return ok({ enriched: true, revenuecat: true, members: [
        one(0, { setToEnd: true, endReason: "UNSUBSCRIBE", nextBilling: "2027-01-04T12:00:00Z" }),
        one(1, { source: "apple", setToEnd: true, endReason: "UNSUBSCRIBE", nextBilling: "2027-01-11T12:00:00Z" }),
        one(4), one(5, { source: "apple" }), one(7),
      ] });
    }
    return frame(url);
  };
}
