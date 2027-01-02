// The first word ever about a reader who has no row yet, where that word gives no day; by HTTP to both built sites.
// The readers are made-up accounts of my own (row18-…), a fresh one for each line. Nothing is taken away.
import { execFileSync } from "node:child_process";
const PG = ["-h", "127.0.0.1", "-p", "54332", "-U", "postgres", "-d", "postgres", "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1"];
const sql = (q) => execFileSync("psql", PG, { input: q, encoding: "utf8" }).trim();
const D = 86_400_000, MIN = 60_000;
const free = sql("select u.id from auth.users u left join entitlements e on e.user_id = u.id where u.email like 'row18-%' and e.user_id is null limit 60").split("\n");
let n = 0;
const day = (v, now) => (v ? `${((new Date(v) - now) / D).toFixed(2)} d` : "none");
const row = (id, now) => { const r = JSON.parse(sql(`select row_to_json(e) from entitlements e where user_id = '${id}'`) || "null"); return r ? `plus ${day(r.plus_until, now)}, pro ${day(r.pro_until, now)}, renews ${r.auto_renew}, trouble ${r.billing_issue_at ? "yes" : "no"}, by ${r.plus_source}` : "no row"; };
const post = async (port, id, pro, type, until, more = {}) => {
  const t = Date.now();
  const event = { id: `norow-${port}-${++n}-${t}`, type, app_user_id: id, original_app_user_id: id, aliases: [id], store: "APP_STORE", environment: "PRODUCTION", product_id: pro ? "purify_pro:monthly" : "purify_plus:monthly", entitlement_ids: [pro ? "pro" : "plus"], period_type: "NORMAL", price: 4.99, currency: "USD", price_in_purchased_currency: 4.99, takehome_percentage: 0.85, is_family_share: false, purchased_at_ms: t - 31 * D, event_timestamp_ms: t, expiration_at_ms: until, transaction_id: `tx-${n}`, original_transaction_id: `o-${id}`, ...more };
  const r = await fetch(`http://127.0.0.1:${port}/api/billing/revenuecat`, { method: "POST", headers: { authorization: "made-up", "content-type": "application/json" }, body: JSON.stringify({ api_version: "1.0", event }) });
  return `${r.status} ${(await r.text()).replaceAll(id, "…").slice(0, 70)}`;
};
for (const [side, port] of [["LIVE", 3104], ["NEW", 3105]]) for (const pro of [false, true]) {
  console.log(`\n${side}, ${pro ? "Pro" : "Plus"}`);
  const now = Date.now(), paid = now - 3 * MIN, grace = now + 16 * D;
  const story = async (what, words) => { const id = free.pop(); for (const [type, until, more] of words) console.log(`  ${what.padEnd(30)} ${type.padEnd(15)} ${await post(port, id, pro, type, until, more)}   ${row(id, now)}`); };
  await story("cancellation, then failure", [["CANCELLATION", paid, { cancel_reason: "BILLING_ERROR" }], ["BILLING_ISSUE", paid, { grace_period_expiration_at_ms: grace }], ["EXPIRATION", paid, { expiration_reason: "BILLING_ERROR" }]]);
  await story("a change of plan, day over", [["PRODUCT_CHANGE", paid, { new_product_id: "x" }], ["RENEWAL", now + 365 * D]]);
  await story("renewal off, day over", [["CANCELLATION", paid, { cancel_reason: "UNSUBSCRIBE" }], ["UNCANCELLATION", paid]]);
  await story("over, and never heard of", [["EXPIRATION", paid, { expiration_reason: "BILLING_ERROR" }]]);
  await story("revoked by the developer", [["INITIAL_PURCHASE", now + 30 * D], ["CANCELLATION", Date.now() - MIN, { cancel_reason: "DEVELOPER_INITIATED" }], ["EXPIRATION", Date.now() - MIN, { expiration_reason: "DEVELOPER_INITIATED" }]]);
  await story("no day at all", [["BILLING_ISSUE", null, { grace_period_expiration_at_ms: grace }], ["CANCELLATION", undefined, { cancel_reason: "BILLING_ERROR" }]]);
}
