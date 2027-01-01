// r5-lib.mjs : a world with one clock for the server and its database, made-up devices, and everything a push service was handed.
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import crypto from "node:crypto";
export const BASE = process.env.BASE ?? "http://localhost:3102"; const R = "/home/user/checker/rig"; export const CLOCK = `${R}/clock.txt`;
export const sql = (q) => execFileSync("psql", ["-h", "/var/lib/postgresql/house", "-p", "54332", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAtc", q], { encoding: "utf8", maxBuffer: 1 << 28 }).trim();
export const ID = (n) => `00000000-0000-4000-8000-0000000000${n}`; export const WHO = { catherine: ID(31), newday: ID(32), noname: ID(33), plus: ID(34), ended: ID(35), owner: ID(36), ambassador: ID(37), mallory: ID(38), arabic: ID(39), priest: ID(40), freeweek: ID(41), pro: ID(42) };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export function house() {
  sql(`create schema if not exists rig; create table if not exists rig.clock(moment timestamptz, set_at timestamptz); delete from rig.clock;
  create or replace function rig.stamp() returns trigger language plpgsql security definer as $f$ declare c rig.clock; begin select * into c from rig.clock limit 1; if found then new.created_at := c.moment + (clock_timestamp() - c.set_at); end if; return new; end $f$;
  drop trigger if exists rig_stamp on public.community_notifications; create trigger rig_stamp before insert on public.community_notifications for each row execute function rig.stamp();`);
}
export function clock(iso) { const m = new Date(iso).toISOString(); sql(`delete from rig.clock; insert into rig.clock values ('${m}', clock_timestamp())`); fs.writeFileSync(CLOCK, m); return m; }
const keys = new Map();
export async function token(who) { if (keys.has(who)) return keys.get(who); const r = await fetch("http://127.0.0.1:3199/auth/v1/token?grant_type=password", { method: "POST", headers: { "content-type": "application/json", apikey: "drawing" }, body: JSON.stringify({ email: `${who}@example.com`, password: "made-up-pass" }) }); const j = await r.json(); if (!j.access_token) throw new Error(`no token for ${who}: ${JSON.stringify(j)}`); keys.set(who, j.access_token); return j.access_token; }
export async function call(who, method, path, body, more = {}) { const r = await fetch(BASE + path, { method, headers: { ...(body !== undefined ? { "content-type": "application/json" } : {}), ...(who ? { authorization: `Bearer ${await token(who)}` } : {}), ...more }, body: body === undefined ? undefined : JSON.stringify(body) }); const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t.slice(0, 200); } return { status: r.status, j }; }
export const said = async (clear = true) => (await fetch(`http://127.0.0.1:3198/log${clear ? "?clear=1" : ""}`)).json();
/** What was handed to the push services, once it has been quiet for `quiet` ms. */
export async function heard(quiet = 450, most = 6000) { let n = -1, since = Date.now(); const t0 = Date.now(); for (;;) { const l = await said(false); if (l.length !== n) { n = l.length; since = Date.now(); } if (Date.now() - since > quiet || Date.now() - t0 > most) break; await wait(60); } return said(true); }
export const cron = async () => { const r = await fetch(`${BASE}/api/cron/push-deliver`, { headers: { "x-cron-secret": "made-up" } }); return r.json(); };
export const limits = () => sql("delete from rate_limits");
const browsers = {};
export function device(name, who, platform, zone, { morning = null, evening = null } = {}) {
  const q = (x) => (x === null ? "null" : `'${x}'`);
  if (platform === "web") { const e = crypto.createECDH("prime256v1"); e.generateKeys(); const auth = crypto.randomBytes(16).toString("base64url"); browsers[name] = { priv: e.getPrivateKey().toString("base64url"), auth }; fs.writeFileSync(`${R}/browsers.json`, JSON.stringify(browsers)); sql(`insert into push_subscriptions (endpoint, user_id, p256dh, auth, morning_time, evening_time${zone === null ? "" : ", timezone"}) values ('https://push.made-up.example/push/${name}', '${WHO[who]}', '${e.getPublicKey().toString("base64url")}', '${auth}', ${q(morning)}, ${q(evening)}${zone === null ? "" : `, '${zone}'`})`); }
  else sql(`insert into device_push_tokens (token, user_id, platform, morning_time, evening_time${zone === null ? "" : ", timezone"}) values ('${name}', '${WHO[who]}', '${platform}', ${q(morning)}, ${q(evening)}${zone === null ? "" : `, '${zone}'`})`);
}
export const noDevices = () => { sql("delete from push_subscriptions; delete from device_push_tokens"); for (const k of Object.keys(browsers)) delete browsers[k]; };
/** My own reckoning of a device's clock, sharing nothing with the tree: minutes of the day, or null where no zone is known. */
export function local(iso, zone) { if (!zone || zone === "UTC" || zone === "Etc/Unknown") return null; const p = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)); const [h, m] = p.split(":").map(Number); return h * 60 + m; }
export const night = (iso, zone) => { const m = local(iso, zone); return m !== null && (m >= 1320 || m < 420); };
let bad = 0, good = 0; export const say = (ok, what, more = "") => { if (ok) good++; else bad++; if (!ok || !process.env.BRIEF) console.log(`${ok ? "ok  " : "NO  "} ${what}${more ? "  ·  " + more : ""}`); return ok; };
export const end = () => { console.log(bad ? `${bad} NO, ${good} yes` : `all ${good} yes`); process.exitCode = bad ? 1 : 0; };
export const brief = (l) => l.map((x) => `${x.device ?? x.error}: ${x.title ?? ""}${x.kind ? ` [${x.kind}]` : x.tag ? ` {${x.tag}}` : ""}`).sort().join(" | ");
