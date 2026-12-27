// What every trial of the gift shares: the bench's switches, made-up people, their sessions, and the routes as they are
// really called (by the website with its cookie, by the store apps with a bearer and their own origin).
import { createECDH, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

export const SITE = process.env.SITE ?? "http://localhost:3123";
const BENCH = Number(process.env.BENCH_PORT ?? 54321);
const door = async (path, body, method = body === undefined ? "GET" : "POST") => { const r = await fetch(`http://127.0.0.1:${BENCH + 78}${path}`, { method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) }); const j = await r.json(); if (!r.ok) throw new Error(`${path}: ${j?.error}`); return j; };
export const sql = async (q) => (await door("/sql", { sql: q })).out;
export const rows = async (q) => JSON.parse((await sql(`select coalesce(json_agg(x), '[]') from (${q}) x`)) || "[]");
export const faults = (list = []) => door("/faults", list);
/** One made-up failure, for one person or one gift alone (`about`: their id), beside any others. */
export const fault = async (f) => { if (f.with && f.times !== 0) await door("/fault", { times: 1, ...f.with, about: f.about }); return door("/fault", f); };
export const mails = () => door("/mails");
export const clearMails = () => door("/mails", undefined, "DELETE");
export const mailMode = (mode, more = {}) => door("/mail", { mode, ...more });
/** What the website asked of the world outside, RevenueCat above all; answered on this machine. */
export const asked = () => door("/asked");
export const revenuecatSilent = (down) => door("/bought", { down });
/** Everything RevenueCat remembers, by member. */
export const owned = () => door("/owned");
export const calls = () => door("/calls");
export const clearCalls = () => door("/calls", undefined, "DELETE");
export const revoke = (sid, on = true) => door("/revoke", { sid, on });
/** From now on each step on this person's plan and gifts waits: next() says who stands there, go() lets one take its step, done as it should, or failing before it is done, or done with its answer lost. */
export const hold = (p, on = true) => door("/hold", { user: p.id, on });
export const next = (p, want, quiet) => door("/next", { user: p.id, want, quiet });
export const go = (p, n, when, how) => door("/go", { user: p.id, n, when, how });

let n = 0;
/** A made-up person with an account. */
export async function person(name = "Anna Example", more = {}) {
  // An address is one account: a trial that follows another in the same run meets the owner who is there already, made anew.
  const [there] = more.email ? await rows(`select id from auth.users where lower(email) = lower('${more.email}') limit 1`) : [];
  const id = there?.id ?? randomUUID();
  return door("/person", { id, name, email: more.email ?? `reader-${Date.now().toString(36)}-${++n}@example.com`, ...more });
}
export const session = (p, o = {}) => door("/session", { id: p.id, ...o });
export const cookieOf = (s) => `sb-127-auth-token=${encodeURIComponent(JSON.stringify(s))}`;

let ip = 0;
/** One call to the site. `as`: a session (cookie), or { bearer } as the apps do. */
export async function call(path, { method = "POST", body, as, bearer, origin, headers = {}, raw, from, timeout = 60_000 } = {}) {
  const r = await fetch(`${SITE}${path}`, {
    method, redirect: "manual", signal: AbortSignal.timeout(timeout),
    headers: { "content-type": "application/json", "x-forwarded-for": from ?? `10.9.${(++ip >> 8) & 255}.${ip & 255}`, ...(as ? { cookie: cookieOf(as) } : {}), ...(bearer ? { authorization: `Bearer ${bearer.access_token}` } : {}), ...(origin ? { origin } : {}), ...headers },
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch { /* not json */ }
  return { status: r.status, json, text, headers: r.headers };
}
const ROUTE = readFileSync(`${process.env.TREE}/app/api/gifts/claim/route.ts`, "utf8");
/** Where a gift's days are written: by the table's own function, which writes the whole row, or since audit F-66 by a change of the row, or the making of one. */
export const DAYS = /writeGrant/.test(ROUTE) ? { method: "PATCH|POST", path: "^/rest/v1/entitlements$" } : { path: "upsert_entitlement" };
/** How it is marked as opened: by a function of the table, or since F-66 by a change of the gift while it waits. (Putting it back is a change too, and asks for its mark.) */
export const MARK = /rpc\("claim_gift"/.test(ROUTE) ? { path: "claim_gift" } : { method: "PATCH", path: "^/rest/v1/gifts$", asks: "claimed_at=is.null" };
/** Where the gift is read. Since F-66 that is only when the answer to its marking was lost, to see whose mark it carries: so that answer is lost too. */
export const GIFT = { method: "GET", path: "^/rest/v1/gifts$", ...(MARK.asks ? { with: { ...MARK, when: "after", how: "drop" } } : {}) };
export const claim = async (p, giftId, more = {}) => call("/api/gifts/claim", { body: { giftId }, as: await session(p), ...more });
export const gift = async (p, { tier = "plus", days = 90, message = null, id = randomUUID() } = {}) => { await sql(`insert into public.gifts (id, user_id, tier, days, message, created_by_email) values ('${id}', '${p.id}', '${tier}', ${days}, ${message === null ? "null" : `'${message.replace(/'/g, "''")}'`}, 'owner@example.com')`); return id; };
export const plan = async (p) => (await rows(`select plus_until, pro_until, plus_source, auto_renew, is_supporter, billing_issue_at from public.entitlements where user_id = '${p.id}'`))[0] ?? null;
export const claimedAt = async (id) => (await rows(`select claimed_at from public.gifts where id = '${id}'`))[0]?.claimed_at ?? null;

const DAY = 86_400_000;
export const daysFrom = (iso, from = Date.now()) => (iso ? (Date.parse(iso) - from) / DAY : null);
/** Days left, to a tenth, or a word. */
export const left = (iso) => (!iso ? "none" : new Date(iso).getUTCFullYear() >= 2900 ? "for life" : `${(Math.round(daysFrom(iso) * 10) / 10).toFixed(1)}`);
export const say = (e) => (e ? `plus ${left(e.plus_until)}, pro ${left(e.pro_until)}, "${e.plus_source}"${e.auto_renew === null ? "" : `, renews ${e.auto_renew}`}` : "no row");

const RC = { PLAY_STORE: "play_store", APP_STORE: "app_store", RC_BILLING: "rc_billing" };
/** One event as RevenueCat sends it; its own memory of what they pay for is written first (`until`: days from now, or a day). */
export async function store(p, type, until, how = {}) {
  const e = await happens(p, type, until, how); const r = await tell(e);
  if (r.status !== 200) throw new Error(`the store's event was refused: ${r.status} ${r.text.slice(0, 200)}`);
  return r.json;
}
/** The same in two steps, for a trial that sends an event late, twice, or beside another. First it happens at the store: RevenueCat's memory, and the event it will send. `known`: what else its API says of the plan (bench.mjs), `more`: what else the event says. */
export async function happens(p, type, until, { shop = "PLAY_STORE", pro = false, period = "NORMAL", start = Date.now(), product = pro ? "purify_pro" : "purify_plus", id = randomUUID(), known = {}, more = {} } = {}) {
  const ends = typeof until === "number" ? Date.now() + until * DAY : Date.parse(until);
  await door("/bought", { user: p.id, product, store: RC[shop] ?? shop.toLowerCase(), until: ends, pro, renewing: !["CANCELLATION", "EXPIRATION"].includes(type), ...(["INITIAL_PURCHASE", "RENEWAL"].includes(type) ? { refunded: false } : {}), ...known });
  return { type, id, app_user_id: p.id, store: shop, environment: "PRODUCTION", product_id: product, entitlement_ids: pro ? ["pro", "plus"] : ["plus"], purchased_at_ms: start, expiration_at_ms: ends, event_timestamp_ms: Date.now(), period_type: period, ...more };
}
/** ...then the website is told of it. */
export const tell = (event) => call("/api/billing/revenuecat", { headers: { authorization: "rehearsal" }, body: { event } });
/** How RevenueCat answers a question about this one person, by the names in bench.mjs; its older door the same way, unless said. */
export const mood = (p, v2, v1 = v2) => door("/mood", { user: p.id, v2, v1 });
/** What stands on their row, written as the code before wrote it: days from now, and the store's name. */
export const stands = (p, { source, plus, pro = null }) => sql(`insert into public.entitlements (user_id, plus_source, plus_until, pro_until) values ('${p.id}', '${source}', now() + interval '${plus} days', ${pro === null ? "null" : `now() + interval '${pro} days'`}) on conflict (user_id) do update set plus_source = excluded.plus_source, plus_until = excluded.plus_until, pro_until = excluded.pro_until`);
/** What was asked of the stores for them (their own words: revoke, refund, cancel), and what they were written, in order. */
export const took = async (p) => (await asked()).filter((c) => c.method === "POST" && c.path.includes(p.id.slice(0, 8))).map((c) => `${c.path.split("/").pop()} ${decodeURIComponent(c.path).split("/").at(-2) === "actions" ? decodeURIComponent(c.path).split("/").at(-3).replace(/^(GPA\.|sub_)(\d)[^/]*/, "$1$2") : decodeURIComponent(c.path).split("/").at(-2)}${c.status === 200 ? "" : ` (${c.status})`}`);
export const wrote = async (p) => (await mails()).filter((m) => [m.body.to].flat().includes(p.email)).map((m) => m.body.subject);
export const logged = async (p, action) => (await rows(`select detail from public.admin_activity_log where entity_id = '${p.id}' and action = '${action}'`)).map((r) => r.detail);

const browser = createECDH("prime256v1"); browser.generateKeys(); const seal = randomBytes(16).toString("base64url");
/** The owner's made-up phone: what rings on it can be read here, and nowhere else. */
const mine = `/${randomBytes(6).toString("hex")}`; // each trial has a phone of its own, and hears no other's
export const phone = (owner) => sql(`delete from public.push_subscriptions where user_id = '${owner.id}'; insert into public.push_subscriptions (endpoint, user_id, p256dh, auth) values ('https://push.example.com${mine}', '${owner.id}', '${browser.getPublicKey("base64url")}', '${seal}')`);
export const rung = async () => { const ece = createRequire(`${process.env.TREE}/package.json`)("http_ece"); return (await door("/rung")).filter((r) => r.to === mine).map((r) => ({ at: r.at, ...JSON.parse(ece.decrypt(Buffer.from(r.sealed, "base64"), { version: "aes128gcm", privateKey: browser, authSecret: seal }).toString()) })); };
/** The clock goes on by so many days: every date in these tables goes back by as many, with no trigger woken. */
export const later = async (days) => { await door("/bought", { days }); return sql(`begin; set local session_replication_role = replica;
  update public.entitlements set plus_until = case when plus_until < '2900-01-01' then plus_until - interval '${days} days' else plus_until end, pro_until = pro_until - interval '${days} days', billing_issue_at = billing_issue_at - interval '${days} days', updated_at = updated_at - interval '${days} days';
  update public.plus_weeks set starts_at = starts_at - interval '${days} days', ends_at = ends_at - interval '${days} days', prior_plus_until = prior_plus_until - interval '${days} days', settled_at = settled_at - interval '${days} days';
  update public.gifts set created_at = created_at - interval '${days} days', claimed_at = claimed_at - interval '${days} days'; commit;`); };

/** The same, and the stores' kept words go back with it: for whatever reads them (audit F-53, F-61). */
export const laterWords = async (days) => { await later(days); return sql(`update public.plus_events set ${["created_at", "event_at", "purchased_at", "expires_at"].map((c) => `${c} = ${c} - interval '${days} days'`).join(", ")}`); };

let good = 0, bad = 0;
export const check = (ok, what) => { if (ok) good++; else bad++; console.log(`${ok ? "pass" : "FAIL"}  ${what}`); return ok; };
export const note = (s) => console.log(`note  ${s}`);
export const end = () => { console.log(`\n${good} pass, ${bad} fail`); process.exitCode = bad ? 1 : 0; };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
