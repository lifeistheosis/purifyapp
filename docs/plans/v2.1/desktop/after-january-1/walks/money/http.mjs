// The words of a failed card, by HTTP to both built sites, and what the member then reads on their own plan page.
// One made-up reader. It takes nothing away: their row is put back by name, a letter made on the way is moved a year back.
import { execFileSync } from "node:child_process";
process.env.TODAY_PORT = "3104"; process.env.ROUND_PORT = "3105";
const { launch, open } = await import("/home/user/checker/house/walk/lib.mjs");

const PG = ["-h", "127.0.0.1", "-p", "54332", "-U", "postgres", "-d", "postgres", "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1"];
const sql = (q) => execFileSync("psql", PG, { input: q, encoding: "utf8" }).trim();
const ME = "00000000-0000-4000-8000-000000000034", D = 86_400_000, MIN = 60_000, now = Date.now();
const COLS = "is_supporter, plus_until, plus_source, updated_at, pro_until, billing_issue_at, auto_renew, pro_period, pro_period_started_at";
let n = 0;
const say = (t) => console.log(t);
const day = (v) => (v ? `${((new Date(v) - now) / D).toFixed(2)} d` : "none");
const row = () => { const r = JSON.parse(sql(`select row_to_json(e) from entitlements e where user_id = '${ME}'`) || "null"); return r && `plus ${day(r.plus_until)}, pro ${day(r.pro_until)}, renews ${r.auto_renew}, card trouble ${r.billing_issue_at ? "yes" : "no"}, by ${r.plus_source}`; };
const post = async (port, type, until, more = {}) => {
  const t = Date.now();
  const event = { id: `http-${port}-${++n}-${t}`, type, app_user_id: ME, original_app_user_id: ME, aliases: [ME], store: "PLAY_STORE", environment: "PRODUCTION", product_id: "purify_plus:monthly", entitlement_ids: ["plus"], period_type: "NORMAL", price: 4.99, currency: "USD", price_in_purchased_currency: 4.99, takehome_percentage: 0.85, is_family_share: false, purchased_at_ms: now - 31 * D, event_timestamp_ms: t, expiration_at_ms: until, transaction_id: `tx-${n}`, original_transaction_id: "tx-http", ...more };
  const r = await fetch(`http://127.0.0.1:${port}/api/billing/revenuecat`, { method: "POST", headers: { authorization: more.secret ?? "made-up", "content-type": "application/json" }, body: JSON.stringify({ api_version: "1.0", event }) });
  return `${r.status} ${(await r.text()).slice(0, 90)}`;
};
const keep = sql(`select row_to_json(e) from entitlements e where user_id = '${ME}'`).replaceAll("'", "''");
const paid = now - 3 * MIN, grace = now + 16 * D, ahead = now + 20 * D;
const age = () => sql(`update email_sends set created_at = created_at - interval '400 days', sent_at = sent_at - interval '400 days', dedupe_key = dedupe_key || ':aged:' || ${Date.now()} || ${++n} where user_id = '${ME}' and created_at > now() - interval '30 days'`);
const fresh = (until = paid, pro = null) => { age(); sql(`update entitlements set plus_until = to_timestamp(${until / 1000}), plus_source = 'google', pro_until = ${pro ? `to_timestamp(${pro / 1000})` : "null"}, auto_renew = true, billing_issue_at = null where user_id = '${ME}'`); };
const b = await launch();
try {
  for (const [side, port, site] of [["LIVE", 3104, "today"], ["NEW", 3105, "round"]]) {
    say(`\n${side}`);
    for (const order of ["issue first", "cancellation first"]) {
      fresh(); say(` ${order}: before        ${row()}`);
      const two = { issue: () => post(port, "BILLING_ISSUE", paid, { grace_period_expiration_at_ms: grace }), off: () => post(port, "CANCELLATION", paid, { cancel_reason: "BILLING_ERROR" }) };
      for (const k of order === "issue first" ? ["issue", "off"] : ["off", "issue"]) say(`   after ${k.padEnd(5)}  ${await two[k]()}  ${row()}`);
    }
    for (const kind of ["ven", "d1440"]) {
      const o = await open(b, { site, path: "/plan", reader: "plus", kind: kind === "ven" ? "p390" : kind, scale: kind === "ven" ? 2.8125 : 2, wait: 3500, over: kind === "ven" ? { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2.8125, isMobile: true, hasTouch: true } : {} });
      const text = await o.page.evaluate(() => document.querySelector("main")?.innerText.replace(/\s+/g, " ").slice(0, 260));
      say(`   /plan ${kind} at ${new URL(o.page.url()).pathname}: ${text}`);
      if (o.said.length || o.bad.length) say(`   said: ${[...o.said, ...o.bad].slice(0, 4).join(" | ").slice(0, 400)}`);
      await o.page.screenshot({ path: `/home/user/checker/shots/r17/plan7-${side.toLowerCase()}-${kind}.png` });
      await o.ctx.close();
    }
    say(`   no secret      ${await post(port, "EXPIRATION", paid, { secret: "wrong" })}  ${row()}`);
    say(`   plan changed   ${await post(port, "PRODUCT_CHANGE", paid, { new_product_id: "purify_plus:annual" })}  ${row()}   (the day it names is over: nothing may move)`);
    say(`   renewal off    ${await post(port, "CANCELLATION", paid, { cancel_reason: "UNSUBSCRIBE" })}  ${row()}   (the same)`);
    say(`   renewal on     ${await post(port, "UNCANCELLATION", paid)}  ${row()}   (the same)`);
    say(`   over           ${await post(port, "EXPIRATION", paid, { expiration_reason: "BILLING_ERROR" })}  ${row()}   (the store's word that it is over)`);
    fresh(); await post(port, "BILLING_ISSUE", paid, { grace_period_expiration_at_ms: grace }); say(`   mended         ${await post(port, "RENEWAL", now + 30 * D)}  ${row()}`);
    fresh(); say(`   no grace       ${await post(port, "BILLING_ISSUE", paid, { grace_period_expiration_at_ms: null })}  ${row()}`);
    fresh(ahead); say(`   plan changed   ${await post(port, "PRODUCT_CHANGE", ahead, { new_product_id: "purify_plus:annual" })}  ${row()}   (a good month: the day it names is ahead)`);
    fresh(ahead); say(`   renewal off    ${await post(port, "CANCELLATION", ahead, { cancel_reason: "UNSUBSCRIBE" })}  ${row()}   (a good month)`);
    fresh(ahead); say(`   a refund       ${await post(port, "CANCELLATION", now - MIN, { cancel_reason: "CUSTOMER_SUPPORT", price: -4.99 })}  ${row()}`);
    fresh(); say(`   sandbox        ${await post(port, "BILLING_ISSUE", paid, { grace_period_expiration_at_ms: grace, environment: "SANDBOX" })}  ${row()}`);
    say(`   letters        ${sql(`select coalesce(string_agg(kind || ' ' || status, ', '), 'none') from email_sends where user_id = '${ME}' and created_at > now() - interval '30 days'`)}`);
  }
} finally {
  await b.close(); age();
  sql(`update entitlements e set (${COLS}) = (select ${COLS} from json_populate_record(null::entitlements, '${keep}'::json)) where user_id = '${ME}'`);
  say(`\nas before: ${sql(`select row_to_json(e) from entitlements e where user_id = '${ME}'`).replaceAll("'", "''") === keep}   ${row()}`);
}
