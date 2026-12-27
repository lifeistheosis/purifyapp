#!/usr/bin/env node
// The whole way of a gift, from his tap to the reader's box and past it, on one machine: the real SQL on a throwaway
// Postgres, the real routes, the real screens. The people are made up, no email is sent (there is no key for it) and
// nothing outside this machine is asked. The accounts and the tables answer through a small stand-in for Supabase, below.
//
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy SUPABASE_SERVICE_ROLE_KEY=rehearsal \
//   ADMIN_EMAILS=owner@example.com REVENUECAT_WEBHOOK_SECRET=rehearsal npx next dev -p 3123 &
//   node docs/plans/v2.1/desktop/gift/rehearse.mjs [folder for pictures]     (as root, with postgresql-16 on the machine)
import { execFile, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import { answer as frame } from "../../traffic-phone/sample.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const { chromium } = createRequire(path.join(ROOT, "package.json"))("playwright");
const SITE = process.env.SITE ?? "http://localhost:3123";
const OUT = process.argv[2];
let bad = 0;
const say = (ok, what) => { if (!ok) bad++; console.log(`${ok ? "pass" : "FAIL"}  ${what}`); };

// ── A database of its own ───────────────────────────────────────────────
const BIN = "/usr/lib/postgresql/16/bin";
const ROOM = fs.mkdtempSync("/var/lib/postgresql/gift-rehearsal.");
const as = (cmd, args, input) => spawnSync("runuser", ["-u", "postgres", "--", cmd, ...args], { encoding: "utf8", input });
const gone = () => { as(`${BIN}/pg_ctl`, ["-D", `${ROOM}/data`, "-m", "immediate", "stop"]); fs.rmSync(ROOM, { recursive: true, force: true }); };
const PSQL = ["-h", ROOM, "-d", "postgres", "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose"];
const file = (sql) => { const r = as("psql", [...PSQL, "-1", "-f", "-"], sql); if (r.status) throw new Error(r.stderr.split("\n").find((l) => /ERROR/.test(l)) ?? r.stderr); };
const lit = (v) => (v === null || v === undefined ? "null" : `'${(typeof v === "object" ? JSON.stringify(v) : String(v)).replace(/'/g, "''")}'`);
const id = (s) => { if (!/^[a-z_0-9]+$/.test(s)) throw new Error(`not a column: ${s}`); return `"${s}"`; };
const run = (sql) => new Promise((done) => execFile("runuser", ["-u", "postgres", "--", "psql", ...PSQL, "-c", sql], { maxBuffer: 1 << 24 }, (e, out, err) => done(e ? { error: err.match(/ERROR:\s+(\w+): (.*)/) } : { out: out.trim() })));
const ask = async (sql) => { const r = await run(sql); if (r.error) throw new Error(r.error[0]); return r.out; };

// ── The people ──────────────────────────────────────────────────────────
const who = (n, email, name) => ({ id: `${String(n).repeat(8)}-1111-4111-8111-111111111111`, email, aud: "authenticated", role: "authenticated", user_metadata: { full_name: name }, app_metadata: { provider: "google", providers: ["google"] }, identities: [{ provider: "google" }], factors: [], created_at: "2026-10-14T00:00:00Z", last_sign_in_at: "2026-12-26T12:00:00Z" });
const OWNER = who(9, "owner@example.com", "Owner Example");
const READER = who(1, "anna@example.com", "Anna Example");
const PAYER = who(2, "peter@example.com", "Peter Example");
const TWICE = who(3, "luke@example.com", "Luke Example");
const LOST = who(4, "mary@example.com", "Mary Example");
const LIFE = who(5, "john@example.com", "John Example");
const PEOPLE = [OWNER, READER, PAYER, TWICE, LOST, LIFE];
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const EXP = 4102444800;
const session = (u) => ({ access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: u.id, exp: EXP, role: "authenticated", email: u.email, aal: "aal1" })}.x`, refresh_token: "x", expires_at: EXP, expires_in: 3600, token_type: "bearer", user: u });
const cookie = (u) => ({ name: "sb-127-auth-token", value: encodeURIComponent(JSON.stringify(session(u))), url: SITE });

// ── The stand-in for Supabase: the accounts, and the tables as the real rights let each one in ──────────────
const claims = (req) => { const t = (req.headers.authorization ?? "").replace(/^Bearer /, ""); try { return JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString()); } catch { return t === "rehearsal" ? "server" : null; } };
const COMPARE = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=" };
function condition(col, value) {
  const [op, ...rest] = value.split("."); const v = rest.join(".");
  if (op === "not") return `not (${condition(col, v)})`;
  if (op === "is") return `${id(col)} is ${v === "null" ? "null" : v === "true" ? "true" : "false"}`;
  if (op === "in") return `${id(col)}::text in (${v.slice(1, -1).split(",").map((x) => lit(x.replace(/^"|"$/g, ""))).join(",")})`;
  if (!COMPARE[op]) throw new Error(`not understood: ${col}=${value}`);
  return `${id(col)} ${COMPARE[op]} ${lit(v)}`;
}
async function rest(req, u, body) {
  const me = claims(req);
  const role = me === "server" ? "service_role" : me ? "authenticated" : "anon";
  const wear = `set local role ${role}; do $w$ begin perform set_config('request.jwt.claims', ${lit(me === "server" || !me ? {} : me)}, true); end $w$;`;
  const inside = (sql) => run(`begin; ${wear} ${sql}; commit;`);
  const name = u.pathname.split("/").pop();
  let r, list = true;
  if (u.pathname.startsWith("/rest/v1/rpc/")) {
    list = (await run(`select bool_or(proretset) from pg_proc where proname = ${lit(name)}`)).out === "t";
    r = await inside(`select coalesce(json_agg(to_json(f)), '[]') from public.${id(name)}(${Object.entries(body ?? {}).map(([k, v]) => `${id(k)} => ${lit(v)}`).join(", ")}) f`);
  } else {
    const plain = new Set(["select", "order", "limit", "offset", "on_conflict", "columns"]);
    const where = [...u.searchParams].filter(([k]) => !plain.has(k)).map(([k, v]) => condition(k, v));
    const cond = where.length ? ` where ${where.join(" and ")}` : "";
    const wanted = u.searchParams.get("select"); const cols = !wanted || wanted === "*" ? "*" : wanted.split(",").map((c) => id(c.trim())).join(",");
    const t = `public.${id(name)}`;
    const fields = body && Object.keys(Array.isArray(body) ? body[0] : body).map(id).join(",");
    if (req.method === "GET" || req.method === "HEAD") {
      const order = (u.searchParams.get("order") ?? "").split(",").filter(Boolean).map((o) => { const [c, d] = o.split("."); return `${id(c)} ${d === "desc" ? "desc" : "asc"}`; }).join(",");
      r = await inside(`select coalesce(json_agg(x), '[]') from (select ${cols} from ${t}${cond}${order ? ` order by ${order}` : ""} limit ${Number(u.searchParams.get("limit") ?? 1000)}) x`);
    } else if (req.method === "POST") {
      const on = u.searchParams.get("on_conflict"); const twice = req.headers.prefer ?? "";
      const conflict = /ignore-duplicates/.test(twice) ? " on conflict do nothing" : /merge-duplicates/.test(twice) ? ` on conflict (${on.split(",").map(id).join(",")}) do update set ${fields.split(",").map((f) => `${f} = excluded.${f}`).join(",")}` : "";
      r = await inside(`with w as (insert into ${t} (${fields}) select ${fields} from json_populate_recordset(null::${t}, ${lit(Array.isArray(body) ? body : [body])}::json)${conflict} returning *) select coalesce(json_agg(x), '[]') from (select ${cols} from w) x`);
    } else if (req.method === "PATCH") {
      r = await inside(`with w as (update ${t} set ${Object.keys(body).map((k) => `${id(k)} = (json_populate_record(null::${t}, ${lit(body)}::json)).${id(k)}`).join(",")}${cond} returning *) select coalesce(json_agg(x), '[]') from (select ${cols} from w) x`);
    } else throw new Error(`not understood: ${req.method} ${u.pathname}`);
  }
  if (r.error) return [r.error[1] === "42P01" || r.error[1] === "42883" ? 404 : r.error[1] === "42501" ? 403 : r.error[1] === "23505" ? 409 : 400, { code: r.error[1], message: r.error[2] }];
  const rows = JSON.parse(r.out || "[]");
  if (/pgrst\.object/.test(req.headers.accept ?? "")) return rows.length === 1 ? [200, rows[0]] : [406, { code: "PGRST116", details: `Results contain ${rows.length} rows`, message: "not one row" }];
  return [200, list ? rows : (rows[0] ?? null)];
}
const server = http.createServer(async (req, res) => {
  const cors = { "access-control-allow-origin": req.headers.origin ?? "*", "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*", "access-control-allow-methods": "*", "access-control-allow-credentials": "true" };
  const answer = (status, body) => { res.writeHead(status, { ...cors, "content-type": "application/json" }); res.end(body === undefined ? "" : JSON.stringify(body)); };
  try {
    if (req.method === "OPTIONS") return answer(204);
    const chunks = []; for await (const c of req) chunks.push(c);
    const text = Buffer.concat(chunks).toString(); const body = text ? JSON.parse(text) : null;
    const u = new URL(req.url, "http://127.0.0.1:54321");
    if (u.pathname === "/auth/v1/user") { const me = PEOPLE.find((p) => p.id === claims(req)?.sub); return me ? answer(200, me) : answer(401, { code: 401, msg: "no one" }); }
    if (u.pathname === "/auth/v1/token") { const me = PEOPLE.find((p) => p.email === body?.email); return me ? answer(200, session(me)) : answer(400, { error: "invalid_grant" }); }
    if (u.pathname === "/auth/v1/admin/users") return answer(200, { users: PEOPLE, aud: "authenticated" });
    if (u.pathname.startsWith("/auth/v1/admin/users/")) { const me = PEOPLE.find((p) => u.pathname.endsWith(p.id)); return me ? answer(200, me) : answer(404, {}); }
    if (u.pathname.startsWith("/rest/v1/")) return answer(...(await rest(req, u, body)));
    return answer(404, { message: "not here" });
  } catch (e) {
    if (process.env.LOUD) console.log(`  (${e.message})`);
    return answer(400, { code: "REHEARSAL", message: e.message });
  }
});

const until = async (f, ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (await f()) return true; await new Promise((r) => setTimeout(r, 150)); } return false; };
const day = (n) => new Date(Date.now() + n * 86_400_000).toISOString();
let browser;
try {
  spawnSync("chown", ["postgres", ROOM]);
  if (as(`${BIN}/initdb`, ["-D", `${ROOM}/data`, "-E", "UTF8", "--locale=C.UTF-8", "-A", "trust"]).status) throw new Error("Postgres could not be started here");
  as(`${BIN}/pg_ctl`, ["-D", `${ROOM}/data`, "-w", "-l", `${ROOM}/log`, "-o", `-c listen_addresses='' -k ${ROOM}`, "start"]);
  // As Supabase makes one, with the few tables the gift's own files lean on.
  file(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text, created_at timestamptz default now());
    create function auth.uid() returns uuid language sql stable as $f$ select nullif(nullif(current_setting('request.jwt.claims', true), '')::json->>'sub', '')::uuid $f$;
    grant usage on schema public, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
    create table public.profiles (id uuid primary key references auth.users, display_name text, handle text, joined_at timestamptz default now(), updated_at timestamptz default now(), has_password boolean, show_supporter_mark boolean default true);
    create table public.community_posts (id uuid primary key default gen_random_uuid(), user_id uuid, created_at timestamptz default now());
    create table public.community_post_replies (id uuid primary key default gen_random_uuid(), user_id uuid, post_id uuid, created_at timestamptz default now());
    create table public.shop_products (id uuid primary key default gen_random_uuid());`);
  const real = ["20260612000000_entitlements", "20260713000000_entitlements_pro", "20260718000000_gifts", "20260905000100_community_author_mark", "20260914000000_email_consent", "20260914000100_email_sends", "20261110002920_plus_events", "20261130041430_plus_for_life"];
  for (const m of real) { try { file(fs.readFileSync(path.join(ROOT, `supabase/migrations/${m}.sql`), "utf8")); } catch (e) { throw new Error(`${m}: ${e.message}`); } }
  file(`alter table public.gifts add column if not exists from_name text;
    insert into auth.users (id, email) values ${PEOPLE.map((p) => `(${lit(p.id)}, ${lit(p.email)})`).join(",")};
    insert into public.profiles (id, display_name, has_password) values ${PEOPLE.map((p) => `(${lit(p.id)}, ${lit(p.user_metadata.full_name)}, true)`).join(",")};`);
  console.log(`The real SQL is in a database of its own: ${real.length} files.`);
  await new Promise((r) => server.listen(54321, "127.0.0.1", r));

  browser = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});
  const phone = async (u) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York" });
    // Nothing leaves the machine, and only the gift's own routes and the readers' directory run: the rest of the admin
    // is answered from Traffic's sample, so no route of it can ask a service outside.
    await ctx.route((url) => !["localhost", "127.0.0.1"].includes(url.hostname), (r) => r.abort());
    await ctx.route((url) => url.port === "3123" && url.pathname.startsWith("/api/") && !/^\/api\/(gifts|admin\/(gifts|readers|badges))(\/|$)/.test(url.pathname), (r) => {
      const a = frame(r.request().url());
      return r.fulfill({ status: a?.status ?? 403, contentType: "application/json", body: JSON.stringify(a?.body ?? { error: "Not in the rehearsal." }) });
    });
    await ctx.addInitScript(() => { localStorage.setItem("purify:onboarded", "1"); localStorage.setItem("purify:whatsNewSeen", "99"); });
    if (u) await ctx.addCookies([cookie(u)]);
    const page = await ctx.newPage();
    return { ctx, page, shot: (n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png` }) : null) };
  };
  const gifts = () => ask("select coalesce(json_agg(g), '[]') from (select user_id, tier, days, message, created_by_email, claimed_at is not null as claimed from public.gifts order by created_at) g").then(JSON.parse);
  const plan = (u) => ask(`select coalesce(json_agg(e), '[]') from (select plus_until, plus_source, auto_renew from public.entitlements where user_id = ${lit(u.id)}) e`).then((s) => JSON.parse(s)[0] ?? null);
  const daysLeft = (e) => (e ? Math.round((Date.parse(e.plus_until) - Date.now()) / 86_400_000) : 0);

  // 1. His tap.
  const his = await phone(OWNER);
  await his.page.goto(`${SITE}/admin`, { waitUntil: "load", timeout: 120_000 });
  await his.page.waitForSelector("[data-adm-view]", { timeout: 60_000 });
  await his.page.waitForTimeout(1500);
  await his.page.evaluate(() => { location.hash = "tab=users"; });
  const step = async (name) => {
    await his.page.getByText(name).first().click({ timeout: 40_000 });
    await his.page.getByRole("button", { name: "Send a gift" }).click();
    await his.page.getByPlaceholder("A message with it, if you like").fill("Thank you for your help.");
    await his.page.getByRole("button", { name: /^Send Plus/ }).click();
  };
  await step(READER.user_metadata.full_name);
  const letter = his.page.frameLocator('iframe[title="The email as a reader gets it"]');
  await letter.getByText("Open your gift").waitFor({ timeout: 30_000 });
  const last = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" }).format(new Date(Date.now() + 90 * 86_400_000));
  const words = (await letter.locator("body").innerText()).replace(/\u00a0/g, " ").replace(/\s+/g, " ");
  say(words.includes(`yours until ${last}.`) && words.includes("Thank you for your help."), `his tap: the email is shown first, with his own line and the day it ends, ${last}`);
  say((await gifts()).length === 0, "looking at it makes no gift");
  await his.page.getByRole("button", { name: "Yes, send it" }).click();
  await his.page.getByText("The gift is waiting for them").waitFor({ timeout: 30_000 });
  const [g] = await gifts();
  say(g?.user_id === READER.id && g.days === 90 && g.message === "Thank you for your help." && !g.claimed, "then one gift stands in the database, for that reader, not yet opened");
  const kept = await ask("select string_agg(kind || ' ' || status, ', ') from public.email_sends");
  say(kept === "gift_given skipped", `the email reached the sender's door and stopped there, as it must without a key: "${kept}"`);
  say((await plan(READER)) === null, "nothing is written to their Plus until they open it");

  // 2. The reader taps the email's button, signed out.
  const hers = await phone(null);
  await hers.page.goto(`${SITE}/go/account/profile?via=gift_given`, { waitUntil: "load", timeout: 120_000 });
  say(new URL(hers.page.url()).pathname === "/signin", `the email's button, signed out: they are asked to sign in (${new URL(hers.page.url()).pathname})`);
  await hers.page.locator('input[type="email"]').first().fill(READER.email);
  if (!(await hers.page.locator('input[type="password"]').count())) await hers.page.getByRole("button", { name: /continue|next|sign in/i }).first().click();
  await hers.page.locator('input[type="password"]').first().fill("a-made-up-password");
  await hers.page.locator('input[type="password"]').first().press("Enter");
  const there = await until(async () => new URL(hers.page.url()).pathname === "/account/profile", 60_000);
  say(there, `then their own profile (${new URL(hers.page.url()).pathname})`);
  const box = () => hers.page.getByRole("dialog", { name: /^A gift (from |for you)/ }).count();
  say(await until(box, 40_000), "and the box opens over it by itself");
  await hers.page.waitForTimeout(1200); await hers.shot("whole-way-box");
  await hers.page.getByRole("button", { name: /^(Open your gift|Claim gift)$/ }).click();
  await hers.page.getByRole("button", { name: "Continue" }).waitFor({ timeout: 30_000 });
  await hers.page.waitForTimeout(1500); await hers.shot("whole-way-opened");
  const got = await plan(READER);
  say((await gifts())[0].claimed && got?.plus_source === "gift" && daysLeft(got) === 90, `opened: their Plus runs ${daysLeft(got)} days, from "${got?.plus_source}"`);
  await hers.page.getByRole("button", { name: "Continue" }).click();
  await hers.page.goto(`${SITE}/account/profile`, { waitUntil: "load" });
  await hers.page.waitForTimeout(5000);
  say(!(await box()), "opened once, it does not come again");

  // 3. What their plan says the day it ends is.
  await hers.page.goto(`${SITE}/plan`, { waitUntil: "load", timeout: 120_000 }).catch(() => {});
  await hers.page.waitForTimeout(4000); await hers.shot("whole-way-plan");
  const says = (await hers.page.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ");
  console.log(`note  Your plan says: ${says.match(/(Renews on|Until)[^.]{0,40}/)?.[0] ?? `(${new URL(hers.page.url()).pathname}: ${says.slice(0, 120)})`}`);

  // 4. A member who pays: no letter, and what their next renewal does to a gift.
  const store = async (type, until) => (await fetch(`${SITE}/api/billing/revenuecat`, { method: "POST", headers: { "content-type": "application/json", authorization: "rehearsal" }, body: JSON.stringify({ event: { type, id: `${type}-${until}`, app_user_id: PAYER.id, store: "PLAY_STORE", environment: "PRODUCTION", product_id: "purify_plus", entitlement_ids: ["plus"], expiration_at_ms: Date.parse(until), event_timestamp_ms: Date.now(), period_type: "NORMAL" } }) })).status;
  say((await store("INITIAL_PURCHASE", day(12))) === 200 && daysLeft(await plan(PAYER)) === 12, "a member who pays through Google Play has 12 days until their next renewal");
  await his.page.goto(`${SITE}/admin`, { waitUntil: "load" }); await his.page.waitForSelector("[data-adm-view]"); await his.page.waitForTimeout(1500);
  await his.page.evaluate(() => { location.hash = "tab=users"; });
  await step(PAYER.user_metadata.full_name);
  await his.page.getByText("They pay for their plan.").waitFor({ timeout: 30_000 });
  say(!(await his.page.locator('iframe[title="The email as a reader gets it"]').count()), "his tap on them: he is told the days would be lost, and there is no email");
  await his.page.getByRole("button", { name: "Send it anyway" }).click();
  await his.page.getByText("No email went with it").waitFor({ timeout: 30_000 });
  const member = await phone(PAYER);
  await member.page.goto(`${SITE}/account/profile`, { waitUntil: "load", timeout: 120_000 });
  await member.page.getByRole("button", { name: "Open your gift" }).click({ timeout: 60_000 });
  await member.page.getByRole("button", { name: "Continue" }).waitFor({ timeout: 30_000 }); await member.page.waitForTimeout(1500); await member.shot("pays-opened");
  const till = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" }).format(new Date((await plan(PAYER)).plus_until));
  const theirCard = (await member.page.getByRole("dialog").innerText()).replace(/\s+/g, " ");
  say(daysLeft(await plan(PAYER)) === 102 && theirCard.includes(`Until ${till}`), `sent anyway and opened in the box, they have ${daysLeft(await plan(PAYER))} days, and the card says until ${till}`);
  await member.ctx.close();
  await store("RENEWAL", day(42));
  const after = daysLeft(await plan(PAYER));
  console.log(`note  Their next renewal leaves them ${after} days: the gift's 90 are ${after < 100 ? "LOST" : "kept"}.`);

  // 5. The same tap twice, and a tap whose answer was lost on the way: one gift and one email each.
  const users = async () => {
    await his.page.goto(`${SITE}/admin`, { waitUntil: "load" }); await his.page.waitForSelector("[data-adm-view]"); await his.page.waitForTimeout(1500);
    await his.page.evaluate(() => { location.hash = "tab=users"; });
  };
  const count = async (u) => [Number(await ask(`select count(*) from public.gifts where user_id = ${lit(u.id)}`)), Number(await ask(`select count(*) from public.email_sends where kind = 'gift_given' and user_id = ${lit(u.id)}`))].join(" and ");
  const yes = his.page.getByRole("button", { name: "Yes, send it" });
  await users(); await step(TWICE.user_metadata.full_name);
  await yes.waitFor({ timeout: 30_000 }); await yes.scrollIntoViewIfNeeded();
  const b = await yes.boundingBox();
  await his.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await his.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  await his.page.getByText("The gift is waiting for them").waitFor({ timeout: 30_000 }); await his.page.waitForTimeout(1500);
  say((await count(TWICE)) === "1 and 1", `"Yes, send it" tapped twice: gifts and emails ${await count(TWICE)}`);
  await users(); await step(LOST.user_metadata.full_name); await yes.waitFor({ timeout: 30_000 });
  let lost = 0;
  await his.ctx.route((url) => url.pathname === "/api/admin/gifts", async (r) => { if (lost++) return r.fallback(); await r.fetch(); await r.abort("connectionreset"); });
  await yes.click(); await his.page.getByText("Check the connection and try again").waitFor({ timeout: 30_000 });
  await yes.click(); await his.page.getByText("The gift is waiting for them").waitFor({ timeout: 30_000 });
  say((await count(LOST)) === "1 and 1", `its answer lost on the way, and tapped again: gifts and emails ${await count(LOST)}`);

  // 6. A reader with Plus for life: he is told, no email goes, and opening it takes nothing from them.
  await ask(`insert into public.entitlements (user_id, is_supporter, plus_until, plus_source) values (${lit(LIFE.id)}, true, '2999-12-31T00:00:00Z', 'lifetime')`);
  await users(); await step(LIFE.user_metadata.full_name);
  await his.page.getByText("They have Plus for life").waitFor({ timeout: 30_000 });
  say(!(await his.page.locator('iframe[title="The email as a reader gets it"]').count()), "Plus for life: he is told a gift adds nothing, and there is no email");
  await his.page.getByRole("button", { name: "Send it anyway" }).click(); await his.page.getByText("No email went with it").waitFor({ timeout: 30_000 });
  const theirs = await phone(LIFE);
  await theirs.page.goto(`${SITE}/account/profile`, { waitUntil: "load", timeout: 120_000 });
  await theirs.page.getByRole("button", { name: "Open your gift" }).click({ timeout: 60_000 });
  await theirs.page.getByRole("button", { name: "Continue" }).waitFor({ timeout: 30_000 }); await theirs.page.waitForTimeout(1500); await theirs.shot("for-life-opened");
  const card = (await theirs.page.locator(".giftbox-card").innerText().catch(() => theirs.page.getByRole("dialog").innerText())).replace(/\s+/g, " ");
  const kept2 = JSON.parse(await ask(`select row_to_json(e) from (select plus_until, plus_source, is_supporter from public.entitlements where user_id = ${lit(LIFE.id)}) e`));
  say(Number(kept2.plus_until.slice(0, 4)) >= 2999 && kept2.is_supporter, `opened, it is still for life (${kept2.plus_until.slice(0, 10)}, from "${kept2.plus_source}"); the card: "${card}"`);
  await theirs.ctx.close();
} catch (e) {
  bad++;
  console.log(`FAIL  it stopped: ${e.message.split("\n")[0]}`);
} finally {
  await browser?.close();
  server.close(); server.closeAllConnections?.();
  gone();
}
console.log(bad ? `${bad} failed` : "the whole way holds");
process.exit(bad ? 1 : 0);
