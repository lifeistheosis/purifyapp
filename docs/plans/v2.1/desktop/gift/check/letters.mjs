// Does an email go with his gift, and is what he reads true? Asked of two trees' own rule (lib/gifts/letter.ts), over every
// kind of plan RevenueCat may name, one and two at a time, and what the reader's row may say. Nothing is called: RevenueCat,
// the row and the list of dead addresses are stand-ins. Only where the two differ, or a sentence is untrue, is a line printed.
//   node docs/plans/v2.1/desktop/gift/check/letters.mjs <the tree with the mend> <the tree without it>
import { registerHooks } from "node:module"; import { existsSync } from "node:fs"; import { resolve } from "node:path"; import { pathToFileURL, fileURLToPath } from "node:url";
const trees = process.argv.slice(2, 4).map((t) => resolve(t)); if (trees.length < 2) { console.error("two trees, please"); process.exit(2); }
globalThis.said = { subs: null, spam: false };
const STAND_INS = { "server-only": "export {};", "@/lib/billing/revenuecatV2": "export const listSubscriptions = async () => globalThis.said.subs;", "@/lib/email/suppression": "export const suppressedAmong = async (a, list) => (globalThis.said.spam && list ? a : []);", "@/lib/email/giftGiven": "export const giftGivenEmail = (x) => ({ subject: x.tier, html: x.endsAt.toISOString(), text: '' });" };
registerHooks({ resolve(spec, ctx, next) {
  if (spec in STAND_INS) return { url: `data:text/javascript,${encodeURIComponent(STAND_INS[spec])}`, shortCircuit: true };
  const tree = ctx.parentURL?.startsWith("file:") ? trees.find((t) => fileURLToPath(ctx.parentURL).startsWith(`${t}/`)) : null;
  const path = tree && spec.startsWith("@/") ? resolve(tree, spec.slice(2)) : tree && spec.startsWith(".") ? resolve(fileURLToPath(ctx.parentURL), "..", spec) : null;
  if (path && !existsSync(path) && existsSync(`${path}.ts`)) return { url: pathToFileURL(`${path}.ts`).href, shortCircuit: true, format: "module-typescript" };
  return next(spec, ctx);
} });
const [now_, was_] = await Promise.all(trees.map((t) => import(pathToFileURL(`${t}/lib/gifts/letter.ts`).href)));

const NOW = new Date("2026-12-27T12:00:00Z"), DAY = 864e5, at = (d) => new Date(NOW.getTime() + d * DAY).toISOString();
const PLANS = { Plus: ["plus"], Pro: ["pro", "plus"], "a plan with no name": null }, SHOPS = { "the website": "rc_billing", Google: "play_store", Apple: "app_store", Stripe: "stripe", "a gift of RevenueCat's": "promotional", "a shop of another's": "amazon" };
const HOW = { "active": [true], "trialing": [true], "in_grace_period": [true], "in_billing_retry": [false], "paused": [false], "expired": [false], "unknown": [true, false] };
const NEXT = ["will_renew", "will_not_renew", "will_change_product", "will_pause", "requires_price_increase_consent", "has_already_renewed", "unknown", undefined];
const one = []; for (const [plan, entitlements] of Object.entries(PLANS)) for (const [shop, store] of Object.entries(SHOPS)) for (const [status, gives] of Object.entries(HOW)) for (const gives_access of gives) for (const auto_renewal_status of NEXT)
  one.push({ what: `${plan} from ${shop}, ${status}${gives.length > 1 ? (gives_access ? ", open" : ", shut") : ""}, ${auto_renewal_status ?? "not said"}`, s: { id: "s", store, entitlements, status, auto_renewal_status, gives_access, current_period_ends_at: NOW.getTime() + 12 * DAY, ends_at: NOW.getTime() + (auto_renewal_status === "has_already_renewed" ? 42 : 12) * DAY, environment: "production", ownership: "purchased", pending_payment: false, changes_product: auto_renewal_status === "will_change_product" } });
const rows = { "pays for Plus": { plus_until: at(12), pro_until: null, plus_source: "apple", auto_renew: true }, "turned Plus off": { plus_until: at(12), pro_until: null, plus_source: "google", auto_renew: false }, "pays for Plus, given Pro": { plus_until: at(12), pro_until: at(60), plus_source: "gift", auto_renew: true }, "pays for Pro": { plus_until: at(12), pro_until: at(12), plus_source: "stripe", auto_renew: true }, "Plus for life": { plus_until: "9999-12-31T00:00:00Z", pro_until: null, plus_source: "lifetime", auto_renew: null }, "pays for Pro, with Plus for life": { plus_until: "9999-12-31T00:00:00Z", pro_until: at(12), plus_source: "lifetime", auto_renew: true }, "Plus for life, given Pro": { plus_until: "9999-12-31T00:00:00Z", pro_until: at(12), plus_source: "gift", auto_renew: null }, "a gift alone": { plus_until: at(12), pro_until: null, plus_source: "gift", auto_renew: null }, nothing: null };
const admin = (row) => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }) }) });
const OURS = new Set(["rc_billing", "play_store", "app_store", "mac_app_store", "stripe"]);
const charges = (subs) => (subs ?? []).some((s) => OURS.has(s.store) && s.status !== "expired" && s.auto_renewal_status !== "will_not_renew");

let asked = 0; const differ = new Map(), untrue = new Map(), left = new Map(); const put = (m, k, eg) => { const x = m.get(k) ?? { n: 0, eg: [] }; x.n += 1; if (x.eg.length < 3) x.eg.push(eg); m.set(k, x); };
async function ask(list, what) { for (const [who, row] of Object.entries(rows)) for (const tier of ["pro", "plus"]) for (const spam of [false, true]) {
  globalThis.said = { subs: list, spam }; const gift = { tier, days: 90 }, reader = { id: "x", email: "a@example.com" }; asked += 1;
  const [a, b] = await Promise.all([now_, was_].map((m) => m.readGiftLetter(admin(row), reader, gift, NOW))), name = (x) => x.why ?? "an email"; const eg = `${tier === "pro" ? "Pro" : "Plus"} for one who by their row ${who}; RevenueCat: ${what}`;
  if (name(a) !== name(b) || a.email?.html !== b.email?.html) put(differ, `${name(b)} -> ${name(a)}`, { eg, charges: charges(list), tier, spam });
  const on = charges(list), told = who.startsWith("pays") || who.startsWith("turned"); // The rows that say they pay, on which RevenueCat is asked.
  if (tier === "pro" && !a.why && on) put(told ? untrue : left, "an email that says nothing is charged, and a store will charge", { eg });
  if (a.why === "pays-plus" && !on) put(untrue, "\"their store goes on charging them\", and none will", { eg });
  if (a.why === "turned-away" && !spam) put(untrue, "said to have called us spam", { eg }); if (spam && !a.why) put(untrue, "an email to one who called us spam", { eg });
} }
await ask(null, "it does not answer"); await ask([], "it knows of nothing"); for (const x of one) await ask([x.s], x.what);
const alone = asked; let seed = Number(process.env.SEED ?? 11); const r = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
for (let i = 0; i < 20_000; i += 1) { const two = [0, 1].map(() => one[Math.floor(r() * one.length)]); await ask(two.map((x) => x.s), two.map((x) => x.what).join(" + ")); }
console.log(`asked ${asked} times (${alone} with one plan or none, the rest with two)`);
for (const [k, x] of differ) console.log(`differs ${x.n} times, ${k}\n        ${x.eg.map((e) => e.eg).join("\n        ")}`);
const wrong = [...differ].filter(([k]) => !/^pays-plus -> (an email|turned-away)$/.test(k)); console.log(wrong.length ? `FAIL  the two differ in another way too: ${wrong.map(([k]) => k).join("; ")}` : "pass  the two differ in one way alone: from the careful line to an email, or to none because of spam");
for (const [k, x] of untrue) console.log(`FAIL  ${x.n} times: ${k}\n        ${x.eg.map((e) => e.eg).join("\n        ")}`); if (!untrue.size) console.log("pass  no email says that nothing is charged where a store will charge, and no line says that a store charges where none will");
const told_ = [...left.values()].flatMap((x) => x.eg); console.log(`note  where their row does not say that they pay, nobody asks RevenueCat, on both trees: ${[...left.values()].reduce((n, x) => n + x.n, 0)} times an old plan charges on beside that email, as in ${told_[0]?.eg}`);
process.exit(wrong.length || untrue.size ? 1 : 0);
