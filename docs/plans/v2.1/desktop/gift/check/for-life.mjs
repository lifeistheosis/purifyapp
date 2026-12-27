// Plus for life, before and after the mend of F-58: the purchase, the daily look and the charge beside it, and the
// moment Pro is bought beside a Plus, over every combination of what RevenueCat may say and what the row may say. The two trees' own code is asked the same thing,
// and only where their answers differ is a line printed. Nothing is called: RevenueCat, the email and his phone are
// stand-ins that write down what they were asked.
//   node docs/plans/v2.1/desktop/gift/check/for-life.mjs <the tree with the mend> <the tree without it>
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const trees = process.argv.slice(2, 4).map((t) => resolve(t)); if (trees.length < 2) { console.error("two trees, please"); process.exit(2); }
const words = (names) => names.map((n) => `export const ${n} = (x) => ({ subject: "${n} " + JSON.stringify(x), html: "", text: "" });`).join("\n"); const idle = (names) => names.map((n) => `export const ${n} = async () => null;`).join("\n");
const STAND_INS = { "server-only": "export {};", "@/lib/admin/accountEmails": idle(["emailByUserId"]), "@/lib/admin/activityLog": idle(["logActivity"]), "@/lib/admin/ownerAlert": idle(["notifyOwner"]), "@/lib/admin/tableAbsent": "export const isTableAbsent = () => false;", "@/lib/email/ledger": idle(["sendEmailOnce"]), "@/lib/email/templates/account": words(["lifetimeChargedEmail", "lifetimeReminderEmail", "lifetimeThanksEmail", "plusOffForProEmail", "plusTrialOffEmail"]) };
registerHooks({
  resolve(spec, ctx, next) {
    if (spec in STAND_INS) return { url: `data:text/javascript,${encodeURIComponent(STAND_INS[spec])}`, shortCircuit: true };
    const tree = ctx.parentURL?.startsWith("file:") ? trees.find((t) => fileURLToPath(ctx.parentURL).startsWith(`${t}/`)) : null;
    const path = tree && spec.startsWith("@/") ? resolve(tree, spec.slice(2)) : tree && spec.startsWith(".") ? resolve(fileURLToPath(ctx.parentURL), "..", spec) : null;
    if (path && !existsSync(path) && existsSync(`${path}.ts`)) return { url: pathToFileURL(`${path}.ts`).href, shortCircuit: true, format: "module-typescript" };
    return next(spec, ctx);
  },
});
const code = await Promise.all(trees.map((t) => import(pathToFileURL(`${t}/lib/premium/lifetimeBilling.server.ts`).href)));

const NOW = new Date("2026-12-27T12:00:00Z"), DAY = 864e5, soon = NOW.getTime() + 2 * DAY, far = NOW.getTime() + 20 * DAY;
const shape = (store, entitlements, more = {}) => ({ id: "", store, entitlements, status: "active", auto_renewal_status: "will_renew", current_period_ends_at: soon, gives_access: true, environment: "production", ownership: "purchased", pending_payment: false, ...more });
const NAMES = { Plus: ["plus"], Pro: ["pro", "plus"], "one with no names": null, "one with an empty list of names": [] };
const shapes = []; for (const store of ["rc_billing", "play_store", "app_store", "promotional"]) for (const [name, e] of Object.entries(NAMES)) for (const [how, more] of Object.entries({ "": {}, " (far)": { current_period_ends_at: far }, " (will not renew)": { auto_renewal_status: "will_not_renew" }, " (on trial)": { status: "trialing" }, " (over)": { status: "expired", gives_access: false } })) shapes.push({ what: `${name} in ${store}${how}`, unnamed: !e?.length, s: shape(store, e, more) });
const lists = [{ what: "not read", subs: null, unnamed: false }, { what: "nothing", subs: [], unnamed: false }, ...shapes.map((a) => ({ what: a.what, subs: [{ ...a.s, id: "s1" }], unnamed: a.unnamed })), ...shapes.flatMap((a, i) => shapes.slice(i).map((b) => ({ what: `${a.what} + ${b.what}`, subs: [{ ...a.s, id: "s1" }, { ...b.s, id: "s2" }], unnamed: a.unnamed || b.unnamed })))];
const pro = new Date(NOW.getTime() + 90 * DAY).toISOString(); const row = (pro_until, plus_source) => ({ data: { pro_until, plus_source }, error: null });
const rows = { "no row": { data: null, error: null }, "no Pro": row(null, "google"), "Pro is over": row("2026-12-01T00:00:00Z", "google"), "Pro was given, not renewed since": row(pro, "gift"), "a comp of Pro": row(pro, "comp"), "Pro, and google beside it": row(pro, "google"), "Pro, and apple beside it": row(pro, "apple"), "Pro, and stripe beside it": row(pro, "stripe"), "the row cannot be read": { data: null, error: { message: "x" } } };
const g = (productId, isPro, more = {}) => ({ productId, storeTransactionId: "GPA.1", isPro, paysForPro: isPro, renewing: true, expiresAt: "2026-12-29T00:00:00Z", ...more });
const googles = { "not read": null, "nothing": [], Plus: [g("purify_plus", false)], Pro: [g("purify_pro", true)], "Plus with no number": [g("purify_plus", false, { storeTransactionId: null })] };

const chain = (answer) => new Proxy({}, { get: (_t, k) => (k === "then" ? (ok) => ok(answer) : () => chain(answer)) });
const admin = (r) => ({ from: (t) => chain(t === "plus_lifetime" ? { data: [{ user_id: "u" }], error: null } : r) });
const deps = (subs, google, log) => ({ list: async () => subs, google: async () => google, cancel: async (id) => (log.push(`cancel ${id}`), "cancelled"), cancelGoogle: async (_u, tx) => (log.push(`cancel google ${tx}`), "cancelled"), refundWeb: async (id) => (log.push(`refund ${id}`), "refunded"), refundGoogle: async (_u, p) => (log.push(`revoke ${p}`), "refunded"), emailOf: async () => "x@example.com", send: async (_a, m) => (log.push(`email ${m.kind}: ${m.subject}`), { status: "sent" }), alert: async (a) => void log.push(`his phone: ${a.title}`), log: () => undefined });
const ways = { "Plus for life is bought": (c, r, d) => c.settleOtherBilling(admin(r), "u", 7, NOW, d), "the daily look": (c, r, d) => c.remindBeforeCharge(admin(r), NOW, d), "a Plus charge on the website beside it": (c, r, d) => c.refundDoubleCharge(admin(r), "u", "RC_BILLING", "purify_plus", "k", NOW, d), "a Plus charge in Google beside it": (c, r, d) => c.refundDoubleCharge(admin(r), "u", "PLAY_STORE", "purify_plus", "k", NOW, d), "Pro is bought": (c, r, d) => { const shop = { google: "google", apple: "apple", stripe: "web" }[r.data?.plus_source]; if (!shop || r.data.pro_until !== pro) return null; return c.settleOnPro.length === 4 ? c.settleOnPro(admin(r), "u", shop, "k", d) : c.settleOnPro(admin(r), "u", "k", NOW, d); } };

let asked = 0; const other = new Map();
for (const [way, go] of Object.entries(ways)) for (const [rowIs, r] of Object.entries(rows)) for (const l of lists) for (const [googleIs, google] of Object.entries(googles)) {
  asked += 1; const [now, was] = await Promise.all(code.map(async (c) => { const log = []; await go(c, r, deps(l.subs, google, log)); return log; }));
  if (JSON.stringify(now) === JSON.stringify(was)) continue;
  const proOn = /^Pro, |given|comp|cannot be read/.test(rowIs); const kind = `${way}; ${l.unnamed ? "RevenueCat leaves one unnamed" : "RevenueCat names them all"}; ${proOn ? "Pro runs on the row, or the row cannot be read" : "no Pro on the row"}`;
  const at = other.get(kind) ?? { n: 0 }; at.n += 1; at.first ??= `the row: ${rowIs}; RevenueCat: ${l.what}; Google: ${googleIs}\n      before: ${was.join(" | ") || "nothing"}\n      now:    ${now.join(" | ") || "nothing"}`; other.set(kind, at);
}
console.log(`${asked} times both were asked; ${[...other.values()].reduce((n, x) => n + x.n, 0)} times the answers differ`);
for (const [kind, x] of other) console.log(`\n${String(x.n).padStart(6)}  ${kind}\n   e.g. ${x.first}`);
