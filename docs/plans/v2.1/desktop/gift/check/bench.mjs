#!/usr/bin/env node
// The bench: a throwaway Postgres with EVERY migration of the tree, a stand-in for Supabase's accounts and tables, one
// for RevenueCat, which remembers what each made-up person really pays for, a catcher for every email, and a switch
// that makes any single step fail, before or after it is written. Made-up people alone; nothing leaves this machine.
//
//   run.mjs starts and stops it. By hand: node bench.mjs <the tree>, which stays up until it is stopped.
//   Its doors, from BENCH_PORT (54321): +0 Supabase, +1 the mail, +78 the switches, +79 everybody else (RevenueCat).
import { execFile, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const TREE = path.resolve(process.argv[2] ?? ".");
const PORT = Number(process.env.BENCH_PORT ?? 54321);
const BIN = "/usr/lib/postgresql/16/bin";
const ROOM = fs.mkdtempSync("/var/lib/postgresql/gift-check.");
const as = (cmd, args, input) => spawnSync("runuser", ["-u", "postgres", "--", cmd, ...args], { encoding: "utf8", input, maxBuffer: 1 << 26 });
const PSQL = ["-h", ROOM, "-d", "postgres", "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose"];
const file = (sql) => { const r = as("psql", [...PSQL, "-1", "-f", "-"], sql); return r.status ? (r.stderr.split("\n").find((l) => /ERROR/.test(l)) ?? r.stderr.slice(0, 300)) : null; };
const lit = (v) => (v === null || v === undefined ? "null" : `'${(typeof v === "object" ? JSON.stringify(v) : String(v)).replace(/'/g, "''")}'`);
const id = (s) => { if (!/^[a-z_0-9]+$/i.test(s)) throw new Error(`not a column: ${s}`); return `"${s}"`; };
const run = (sql) => new Promise((done) => execFile("runuser", ["-u", "postgres", "--", "psql", ...PSQL, "-c", sql], { maxBuffer: 1 << 26 }, (e, out, err) => done(e ? { error: err.match(/ERROR:\s+(\w+): (.*)/) ?? [err, "XX000", err.slice(0, 300)] } : { out: out.trim() })));

process.on("exit", () => { as(`${BIN}/pg_ctl`, ["-D", `${ROOM}/data`, "-m", "immediate", "stop"]); fs.rmSync(ROOM, { recursive: true, force: true }); });
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(0));

// ── The database ─────────────────────────────────────────────────────────
spawnSync("chown", ["postgres", ROOM]);
if (as(`${BIN}/initdb`, ["-D", `${ROOM}/data`, "-E", "UTF8", "--locale=C.UTF-8", "-A", "trust"]).status) throw new Error("no Postgres");
as(`${BIN}/pg_ctl`, ["-D", `${ROOM}/data`, "-w", "-l", `${ROOM}/log`, "-o", `-c listen_addresses='' -k ${ROOM} -c max_connections=200 -c fsync=off -c timezone=UTC`, "start"]);
const STUBS = `create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; create role supabase_auth_admin nologin; create role authenticator nologin; create role dashboard_user nologin;
create schema auth; create schema extensions; create schema storage; create schema realtime;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{}', encrypted_password text, created_at timestamptz default now(), last_sign_in_at timestamptz, email_confirmed_at timestamptz default now(), deleted_at timestamptz);
create table auth.identities (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users on delete cascade, provider text, created_at timestamptz default now());
create function auth.uid() returns uuid language sql stable as $f$ select nullif(nullif(current_setting('request.jwt.claims', true), '')::json->>'sub', '')::uuid $f$;
create function auth.role() returns text language sql stable as $f$ select nullif(current_setting('request.jwt.claims', true), '')::json->>'role' $f$;
create function auth.jwt() returns jsonb language sql stable as $f$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $f$;
create table storage.buckets (id text primary key, name text, public boolean default false, owner uuid, file_size_limit bigint, allowed_mime_types text[], created_at timestamptz default now(), updated_at timestamptz default now());
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid, metadata jsonb, created_at timestamptz default now(), updated_at timestamptz default now());
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $f$ select string_to_array(name, '/') $f$;
create publication supabase_realtime;
grant usage on schema public, auth, extensions, storage to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`;
const stubError = file(STUBS); if (stubError) throw new Error(stubError);

// ── The people ───────────────────────────────────────────────────────────
const PEOPLE = new Map();
const REVOKED = new Set(); // sessions ended at the auth server
async function person(p) {
  const u = { aud: "authenticated", role: "authenticated", user_metadata: { full_name: p.name }, app_metadata: { provider: "google", providers: ["google"] }, identities: [{ provider: "google" }], factors: [], created_at: "2026-10-14T00:00:00Z", last_sign_in_at: "2026-12-26T12:00:00Z", ...p };
  PEOPLE.set(u.id, u);
  const r = await run(`insert into auth.users (id, email, created_at) values (${lit(u.id)}, ${lit(u.email)}, ${lit(u.created_at)}) on conflict (id) do update set email = excluded.email; insert into public.profiles (id, display_name) values (${lit(u.id)}, ${lit(p.name)}) on conflict (id) do update set display_name = excluded.display_name;`);
  if (r.error) console.log("person:", r.error[2]);
  return u;
}

// ── The switches ─────────────────────────────────────────────────────────
let faults = []; // { method?, path, when: "before"|"after", how: "500"|"drop"|"hang", ms?, late?, times? }; ms: it waits before it is done; late: done at once, and its answer waits. Without `when` it is only slow
let calls = [];
let mails = []; let mail = { mode: "ok" };
const pick = (method, where, about = "") => { const f = faults.find((x) => (!x.method || x.method.split("|").includes(method)) && new RegExp(x.path).test(where) && (!x.about || about.includes(x.about)) && (!x.asks || about.includes(x.asks)) && (x.times === undefined || x.times > 0)); if (f && f.times !== undefined) f.times--; return f; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// A person whose plan and gifts are held: each step on them waits until the trial lets it go, and says how it ends, so that a trial can choose the order (orders.mjs).
const HELD = new Map(); // person -> { n, last, waiting: Map(n -> { what, go }) }
const held = (path, about) => { if (HELD.size && /^\/rest\/v1\/(entitlements|gifts|rpc\/(claim_gift|upsert_entitlement))$/.test(path)) for (const [who, h] of HELD) if (about.includes(who)) return h; return null; };

// ── The tables, as PostgREST answers for them ────────────────────────────
const claims = (req) => { const t = (req.headers.authorization ?? "").replace(/^Bearer /i, ""); if (t === "rehearsal") return "server"; try { const c = JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString()); return c; } catch { return null; } };
const COMPARE = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=", like: "like", ilike: "ilike" };
function condition(col, value) {
  if (col === "or" || col === "and") return `(${split(value.slice(1, -1)).map((p) => { const [c, ...r] = p.split("."); return condition(c, r.join(".")); }).join(col === "or" ? " or " : " and ")})`;
  const [op, ...rest] = value.split("."); const v = rest.join(".");
  if (op === "not") return `not (${condition(col, v)})`;
  if (op === "is") return `${id(col)} is ${v === "null" ? "null" : v === "true" ? "true" : "false"}`;
  if (op === "in") return v === "()" ? "false" : `${id(col)}::text in (${split(v.slice(1, -1)).map((x) => lit(x.replace(/^"|"$/g, ""))).join(",")})`;
  if (op === "cs") return `${id(col)} @> ${lit(v)}::jsonb`;
  if (!COMPARE[op]) throw new Error(`not understood: ${col}=${value}`);
  return `${id(col)} ${COMPARE[op]} ${lit(/like/.test(op) ? v.replace(/\*/g, "%") : v)}`;
}
const split = (s) => { const out = []; let depth = 0, q = false, cur = ""; for (const c of s) { if (c === '"') q = !q; if (!q && c === "(") depth++; if (!q && c === ")") depth--; if (c === "," && !depth && !q) { out.push(cur); cur = ""; } else cur += c; } if (cur) out.push(cur); return out; };
async function rest(req, u, body) {
  const me = claims(req);
  const role = me === "server" ? "service_role" : me ? "authenticated" : "anon";
  const wear = `set local role ${role}; do $w$ begin perform set_config('request.jwt.claims', ${lit(me === "server" || !me ? { role } : me)}, true); end $w$;`;
  const inside = (sql) => run(`begin; ${wear} ${sql}; commit;`);
  const name = u.pathname.split("/").pop();
  let r, list = true, all;
  if (u.pathname.startsWith("/rest/v1/rpc/")) {
    list = (await run(`select bool_or(proretset) from pg_proc where proname = ${lit(name)}`)).out === "t";
    const args = req.method === "GET" ? Object.fromEntries(u.searchParams) : (body ?? {});
    r = await inside(`select coalesce(json_agg(to_json(f)), '[]') from public.${id(name)}(${Object.entries(args).map(([k, v]) => `${id(k)} => ${Array.isArray(v) ? `array(select json_array_elements_text(${lit(JSON.stringify(v))}::json))` : lit(v)}`).join(", ")}) f`);
  } else {
    const plain = new Set(["select", "order", "limit", "offset", "on_conflict", "columns"]);
    const where = [...u.searchParams].filter(([k]) => !plain.has(k)).map(([k, v]) => condition(k, v));
    const cond = where.length ? ` where ${where.join(" and ")}` : "";
    const wanted = u.searchParams.get("select"); const cols = !wanted || wanted === "*" ? "*" : split(wanted).map((c) => c.trim()).map((c) => (c === "*" ? "*" : c.includes(":") ? `${id(c.split(":")[1])} as ${id(c.split(":")[0])}` : id(c))).join(",");
    const t = `public.${id(name)}`;
    const fields = body && Object.keys(Array.isArray(body) ? (body[0] ?? {}) : body).map(id).join(",");
    if (req.method === "GET" || req.method === "HEAD") {
      const order = (u.searchParams.get("order") ?? "").split(",").filter(Boolean).map((o) => { const [c, d] = o.split("."); return `${id(c)} ${d === "desc" ? "desc" : "asc"}`; }).join(",");
      // Never more than 1,000 rows in one answer, whatever is asked, as the real one; a count that is asked for is of all of them.
      if (/count=/.test(req.headers.prefer ?? "")) { const c = await inside(`select count(*) from ${t}${cond}`); if (!c.error) all = Number(c.out); }
      r = req.method === "HEAD" && all !== undefined ? { out: "[]" } : await inside(`select coalesce(json_agg(x), '[]') from (select ${cols} from ${t}${cond}${order ? ` order by ${order}` : ""} limit ${Math.min(1000, Number(u.searchParams.get("limit") ?? 1000))} offset ${Number(u.searchParams.get("offset") ?? 0)}) x`);
    } else if (req.method === "POST") {
      const on = u.searchParams.get("on_conflict"); const twice = req.headers.prefer ?? "";
      const conflict = /ignore-duplicates/.test(twice) ? " on conflict do nothing" : /merge-duplicates/.test(twice) ? ` on conflict (${(on ?? "id").split(",").map(id).join(",")}) do update set ${fields.split(",").map((f) => `${f} = excluded.${f}`).join(",")}` : "";
      r = await inside(`with w as (insert into ${t} (${fields}) select ${fields} from json_populate_recordset(null::${t}, ${lit(JSON.stringify(Array.isArray(body) ? body : [body]))}::json)${conflict} returning *) select coalesce(json_agg(x), '[]') from (select ${cols} from w) x`);
    } else if (req.method === "PATCH") {
      r = await inside(`with w as (update ${t} set ${Object.keys(body).map((k) => `${id(k)} = (json_populate_record(null::${t}, ${lit(body)}::json)).${id(k)}`).join(",")}${cond} returning *) select coalesce(json_agg(x), '[]') from (select ${cols} from w) x`);
    } else if (req.method === "DELETE") {
      if (!cond) throw new Error("a delete with no condition");
      r = await inside(`with w as (delete from ${t}${cond} returning *) select coalesce(json_agg(x), '[]') from (select ${cols} from w) x`);
    } else throw new Error(`not understood: ${req.method} ${u.pathname}`);
  }
  if (r.error) return [r.error[1] === "42P01" || r.error[1] === "42883" ? 404 : r.error[1] === "42501" ? 403 : r.error[1] === "23505" ? 409 : 400, { code: r.error[1], message: r.error[2] }];
  const rows = JSON.parse(r.out || "[]");
  const count = /count=/.test(req.headers.prefer ?? "") ? { "content-range": `${rows.length ? `0-${rows.length - 1}` : "*"}/${all ?? rows.length}`, "access-control-expose-headers": "content-range" } : {};
  if (/pgrst\.object/.test(req.headers.accept ?? "")) return rows.length === 1 ? [200, rows[0], count] : [406, { code: "PGRST116", details: `Results contain ${rows.length} rows`, message: "Cannot coerce the result to a single JSON object" }];
  if (req.method === "POST" && !u.pathname.includes("/rpc/") && !/return=representation/.test(req.headers.prefer ?? "")) return [201, undefined, count];
  if (req.method === "PATCH" && !/return=representation/.test(req.headers.prefer ?? "")) return [204, undefined, count];
  return [200, list ? rows : (rows[0] ?? null), count];
}

const read = async (req) => { const chunks = []; for await (const c of req) chunks.push(c); const t = Buffer.concat(chunks).toString(); try { return t ? JSON.parse(t) : null; } catch { return t; } };
const supabase = http.createServer(async (req, res) => {
  const cors = { "access-control-allow-origin": req.headers.origin ?? "*", "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*", "access-control-allow-methods": "*", "access-control-allow-credentials": "true" };
  const answer = (status, body, more = {}) => { res.writeHead(status, { ...cors, "content-type": "application/json", ...more }); res.end(body === undefined ? "" : JSON.stringify(body)); };
  if (req.method === "OPTIONS") return answer(204);
  const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const body = await read(req);
  const me = claims(req); const who = me === "server" ? "server" : me?.email ?? "nobody";
  const note = { method: req.method, path: u.pathname + (u.search ? decodeURIComponent(u.search) : ""), who, body: body && JSON.stringify(body).slice(0, 400) };
  calls.push(note);
  const about = `${JSON.stringify(body ?? "")} ${decodeURIComponent(u.search)} ${me?.sub ?? ""}`; const h = held(u.pathname, about);
  const f = h ? await new Promise((go) => { h.waiting.set(++h.n, { what: note, go }); h.last = Date.now(); }) : pick(req.method, u.pathname, about);
  if (f) note.fault = `${f.when} ${f.how}`;
  const fail = async () => { if (f.how === "drop") return req.socket.destroy(); if (f.how === "hang") { await wait(f.ms ?? 60_000); return req.socket.destroy(); } return answer(Number(f.how) || 500, { code: "XX000", message: "a made-up failure" }); };
  try {
    if (f?.ms && f.how !== "hang") await wait(f.ms);
    if (f?.when === "before") return void (await fail());
    let out;
    if (u.pathname === "/auth/v1/user" && req.method === "GET") {
      const p = me && me !== "server" ? PEOPLE.get(me.sub) : null;
      out = !p ? [401, { code: 401, error_code: "bad_jwt", msg: "invalid JWT" }] : me.exp * 1000 < Date.now() ? [403, { code: 403, error_code: "bad_jwt", msg: "invalid JWT: token is expired" }] : REVOKED.has(me.session_id) ? [403, { code: 403, error_code: "session_not_found", msg: "Session from session_id claim in JWT does not exist" }] : [200, p];
    } else if (u.pathname === "/auth/v1/token") {
      const p = body?.email ? [...PEOPLE.values()].find((x) => x.email === body.email) : body?.refresh_token ? PEOPLE.get(String(body.refresh_token).split("|")[0]) : null;
      const dead = body?.refresh_token && REVOKED.has(String(body.refresh_token).split("|")[1]);
      out = p && !dead ? [200, session(p, {})] : [400, { code: 400, error_code: body?.refresh_token ? "refresh_token_not_found" : "invalid_credentials", msg: "Invalid" }];
    } else if (u.pathname === "/auth/v1/logout") out = [204];
    else if (u.pathname === "/auth/v1/admin/users") {
      const want = (u.searchParams.get("filter") ?? "").toLowerCase(); const page = Number(u.searchParams.get("page") ?? 1);
      out = me !== "server" ? [401, { msg: "no" }] : [200, { users: page > 1 ? [] : [...PEOPLE.values()].filter((x) => !want || x.email.toLowerCase().includes(want)), aud: "authenticated" }];
    } else if (u.pathname.startsWith("/auth/v1/admin/users/")) { const p = PEOPLE.get(u.pathname.split("/").pop()); out = me !== "server" ? [401, { msg: "no" }] : p ? [200, p] : [404, { msg: "User not found" }]; }
    else if (u.pathname.startsWith("/rest/v1/")) out = await rest(req, u, body);
    else out = [404, { message: "not here" }];
    note.status = out[0]; if (f?.late) await wait(f.late);
    if (f?.when === "after") return void (await fail());
    return answer(...out);
  } catch (e) {
    note.status = `400 ${e.message}`;
    return answer(400, { code: "BENCH", message: e.message });
  }
});
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function session(p, { aal = "aal1", exp = Math.floor(Date.now() / 1000) + 3600 * 24, sid = "live" } = {}) {
  return { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: p.id, exp, role: "authenticated", email: p.email, aal, session_id: sid })}.x`, refresh_token: `${p.id}|${sid}`, expires_at: exp, expires_in: Math.max(0, exp - Math.floor(Date.now() / 1000)), token_type: "bearer", user: p };
}

// ── The mail ─────────────────────────────────────────────────────────────
const post = http.createServer(async (req, res) => {
  const body = await read(req);
  mails.push({ at: new Date().toISOString(), path: req.url, key: req.headers["idempotency-key"] ?? null, auth: req.headers.authorization ?? null, mode: mail.mode, body });
  const answer = (s, b) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(b)); };
  if (mail.ms) await wait(mail.ms);
  if (mail.mode === "drop") return req.socket.destroy();
  if (mail.mode === "refuse") return answer(422, { name: "validation_error", message: "Invalid `to` field.", statusCode: 422 });
  if (mail.mode === "quota") return answer(429, { name: "daily_quota_exceeded", message: "You have reached your daily email quota.", statusCode: 429 });
  if (mail.mode === "500") return answer(500, { name: "internal_server_error", message: "x", statusCode: 500 });
  return answer(200, { id: `mail-${mails.length}` });
});

// ── Everybody else: the website's server asks nothing of the world but this (preload.mjs) ────────────────
// RevenueCat answers as its documents say, from what the trial says each person bought (lib.mjs store()).
let asked = []; let rcDown = false; const BOUGHT = new Map(); // person -> [{ product, store, until, pro, renewing, refunded, and, when a trial says so: named, status, environment, ownership, pending, nextUntil, renewal }]
const MOOD = new Map(); // person -> { v1, v2 }: how RevenueCat answers a question about them; nothing said, it answers well
const iso = (ms) => new Date(ms).toISOString(); const live = (s) => s.until > Date.now() && !s.refunded;
const MOODS = {
  "503": () => [503, { code: 7225, message: "made-up silence" }], "500": () => [500, { code: 7000, message: "made-up error" }], "wrong key": () => [401, { code: 7225, message: "Invalid API Key." }], "too many questions": () => [429, { type: "rate_limit_error", message: "Rate limit exceeded", retryable: true, backoff_ms: 1000 }],
  "never seen them": () => [404, { type: "resource_missing", message: "not found" }], "words, not JSON": () => [200, undefined, "<html>down for a moment</html>"], "no list": () => [200, { object: "list" }], "an empty list": (v) => [200, v === "v2" ? { object: "list", items: [], next_page: null } : { subscriber: { entitlements: {}, subscriptions: {} } }],
};
async function revenuecat(c, u) {
  const v1 = u.pathname.match(/^\/v1\/subscribers\/([^/]+)(?:\/subscriptions\/([^/]+)\/(cancel|revoke))?$/); const v2 = u.pathname.match(/^\/v2\/projects\/[^/]+\/(?:customers\/([^/]+)\/subscriptions|subscriptions\/([^/]+)\/actions\/(cancel|refund))$/);
  const who = v1?.[1] ?? v2?.[1] ?? [...BOUGHT].find(([, subs]) => subs.some((s) => s.id === v2?.[2]))?.[0]; const mood = MOOD.get(who)?.[v1 ? "v1" : "v2"];
  if (rcDown) return MOODS["503"]();
  if (mood === "a second late" && !c.told) { const said = await revenuecat({ ...c, told: true }, u); await wait(1_000); return said; }
  if (mood === "slow") await wait(9_000); if (mood === "hangs up") return null; if (MOODS[mood]) return MOODS[mood](v1 ? "v1" : "v2"); if (mood === "ends nothing" && c.method === "POST") return MOODS["500"]();
  const end = (s, how) => { if (!s) return [404, { code: 7259 }]; if (how !== "cancel" && !live(s)) return [422, { code: 7000, message: "nothing to give back" }]; s.renewing = false; if (how !== "cancel") s.refunded = true; return [200, {}]; };
  if (v1 && c.method === "POST") return end((BOUGHT.get(v1[1]) ?? []).find((s) => s.store === "play_store" && [s.product, s.id].includes(decodeURIComponent(v1[2]))), v1[3]);
  if (v2 && c.method === "POST") return end([...BOUGHT.values()].flat().find((s) => s.id === v2[2]), v2[3]);
  const of = (key) => (subs) => { const s = subs.filter((x) => live(x) && (key === "plus" || x.pro)).sort((a, b) => b.pro - a.pro)[0]; return s && mood !== "no names" ? { [key]: { expires_date: iso(s.until), product_identifier: s.product } } : {}; };
  if (v1) { const subs = BOUGHT.get(v1[1]) ?? []; return [200, { subscriber: { original_app_user_id: v1[1], entitlements: { ...of("plus")(subs), ...of("pro")(subs) }, subscriptions: Object.fromEntries(subs.map((s) => [s.product, { store: s.store, expires_date: iso(s.until), unsubscribe_detected_at: s.renewing ? null : iso(Date.now()), refunded_at: s.refunded ? iso(Date.now()) : null, store_transaction_id: s.id, period_type: s.status === "trialing" ? "trial" : s.store === "promotional" ? "promotional" : "normal", is_sandbox: s.environment === "sandbox", ownership_type: s.ownership === "family_shared" ? "FAMILY_SHARED" : "PURCHASED", billing_issues_detected_at: s.status === "in_grace_period" ? iso(Date.now()) : null }])) } }]; }
  const names = (s) => (mood === "no names" ? {} : { entitlements: { object: "list", items: live(s) ? (s.named ?? (s.pro ? ["plus", "pro"] : ["plus"])).map((lookup_key) => (mood === "names by number" ? { id: `entl${lookup_key.length}a1b2` } : { object: "entitlement", id: `entl_${lookup_key}`, lookup_key })) : [], next_page: null } });
  if (v2) return [200, { object: "list", items: (BOUGHT.get(v2[1]) ?? []).map((s) => ({ object: "subscription", id: s.id, customer_id: v2[1], store: s.store, status: live(s) ? (s.status ?? "active") : "expired", gives_access: live(s), auto_renewal_status: s.renewal ?? (s.renewing && live(s) ? "will_renew" : "will_not_renew"), current_period_ends_at: s.periodEnd ?? s.until, ends_at: s.nextUntil ?? s.until, environment: s.environment ?? "production", ownership: s.ownership ?? "purchased", pending_payment: s.pending ?? false, pending_changes: s.changes ? { product: { object: "product", id: "prod_next", store_identifier: s.changes } } : null, ...names(s) })), next_page: null }];
  return [404, { code: 7000, message: "not here" }];
}
let rung = []; // what the owner's phone was sent, still sealed: the trial holds its key (lib.mjs)
const others = http.createServer(async (req, res) => {
  const c = await read(req); const u = new URL(c.url); if (u.hostname === "push.example.com") rung.push({ at: Date.now(), to: u.pathname, sealed: c.sealed });
  const said = u.hostname === "push.example.com" ? [201, null] : c.refused ? [503, null] : u.hostname === "api.revenuecat.com" ? await revenuecat(c, u) : [503, { error: "nothing leaves this machine" }];
  asked.push({ at: new Date().toISOString(), method: c.method, host: u.hostname, path: u.pathname, status: said?.[0] ?? "hung up" }); if (!said) return req.socket.destroy();
  res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ status: said[0], body: said[1], text: said[2] }));
});

// ── The switches' own door ───────────────────────────────────────────────
const control = http.createServer(async (req, res) => {
  const body = await read(req); const u = new URL(req.url, "http://x");
  const answer = (b, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(b ?? null)); };
  try {
    if (u.pathname === "/sql") { const r = await run(body.sql); return r.error ? answer({ error: `${r.error[1]} ${r.error[2]}` }, 400) : answer({ out: r.out }); }
    if (u.pathname === "/faults") { faults = body ?? []; return answer(faults); }
    if (u.pathname === "/fault") { if (body.times === 0) faults = faults.filter((x) => !["method", "path", "when", "how", "about"].every((k) => x[k] === body[k])); else faults.push(body); return answer(faults); } // times: 0 takes the same one away
    if (u.pathname === "/mails") { const m = mails; if (req.method === "DELETE") mails = []; return answer(m); }
    if (u.pathname === "/mail") { mail = body ?? { mode: "ok" }; return answer(mail); }
    if (u.pathname === "/calls") { const c = calls; if (req.method === "DELETE") calls = []; return answer(c); }
    if (u.pathname === "/asked") return answer(asked);
    if (u.pathname === "/rung") return answer(rung);
    if (u.pathname === "/mood") { MOOD.set(body.user, body); return answer(body); }
    if (u.pathname === "/owned") return answer(Object.fromEntries(BOUGHT)); // what RevenueCat remembers of everybody, what we turned off or gave back included
    if (u.pathname === "/bought") { // one event of a store, or (days) every period moved back, or (down) no answer at all
      if (body.down !== undefined) rcDown = body.down;
      else if (body.days) for (const s of [...BOUGHT.values()].flat()) { s.until -= body.days * 86_400_000; if (s.periodEnd) s.periodEnd -= body.days * 86_400_000; }
      else { const all = BOUGHT.get(body.user) ?? []; const was = all.find((s) => s.product === body.product && s.store === body.store); if (was) Object.assign(was, body); else all.push({ id: body.store === "play_store" ? `GPA.${all.length}-${body.user.slice(0, 8)}` : `sub_${all.length}_${body.user.slice(0, 8)}`, ...body }); BOUGHT.set(body.user, all); }
      return answer(BOUGHT.get(body.user) ?? null);
    }
    if (u.pathname === "/hold") { if (body.on) HELD.set(body.user, { n: 0, last: Date.now(), waiting: new Map() }); else { const h = HELD.get(body.user); HELD.delete(body.user); for (const w of h?.waiting.values() ?? []) w.go(undefined); } return answer(true); }
    if (u.pathname === "/next") { // who stands before a step of theirs: asked until `want` of them do, or until nobody new has come for `quiet` ms
      const h = HELD.get(body.user), t = Date.now(); while (h.waiting.size < body.want && Date.now() - Math.max(h.last, t) < body.quiet) await wait(2);
      return answer([...h.waiting].map(([n, w]) => ({ n, method: w.what.method, path: w.what.path, body: w.what.body })));
    }
    if (u.pathname === "/go") { const h = HELD.get(body.user), w = h.waiting.get(body.n); h.waiting.delete(body.n); h.last = Date.now(); w.go(body.when ? { when: body.when, how: body.how } : undefined); return answer(true); }
    if (u.pathname === "/person") return answer(await person(body));
    if (u.pathname === "/session") { const p = PEOPLE.get(body.id); return answer(session(p, body)); }
    if (u.pathname === "/revoke") { if (body.on === false) REVOKED.delete(body.sid); else REVOKED.add(body.sid); return answer([...REVOKED]); }
    return answer({ error: "?" }, 404);
  } catch (e) { return answer({ error: e.message }, 500); }
});

// ── Every migration, in order; the free week last, over people who are already there ─────────────────────
const dir = path.join(TREE, "supabase/migrations"); const missed = [];
const all = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const last = all.filter((f) => /_start_christmas_week\.sql$/.test(f));
for (const f of all.filter((x) => !last.includes(x))) { const e = file(fs.readFileSync(path.join(dir, f), "utf8")); if (e) missed.push(`${f}: ${e.replace(/^.*ERROR:\s*/, "").slice(0, 160)}`); }
console.log(`migrations: ${all.length - missed.length - last.length} of ${all.length - last.length} laid down (the start of the week waits for its people)`);
for (const m of missed) console.log("  missed", m);
await new Promise((r) => supabase.listen(PORT, "127.0.0.1", r));
await new Promise((r) => post.listen(PORT + 1, "127.0.0.1", r));
await new Promise((r) => control.listen(PORT + 78, "127.0.0.1", r));
await new Promise((r) => others.listen(PORT + 79, "127.0.0.1", r));
console.log("up");
