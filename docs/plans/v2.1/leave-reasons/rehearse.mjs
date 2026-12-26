#!/usr/bin/env node
// A member's reply, its reason and the count, on one machine: the real SQL on a throwaway Postgres and the real routes
// on `next dev`. The people are made up, and nothing outside this machine is asked. The accounts and the tables answer
// through a small stand-in for Supabase, below.
//
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy SUPABASE_SERVICE_ROLE_KEY=rehearsal \
//   ADMIN_EMAILS=owner@example.com npx next dev -p 3123 &
//   node docs/plans/v2.1/leave-reasons/rehearse.mjs          (as root, with postgresql-16 on the machine)
import { execFile, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const SITE = "http://localhost:3123";
let bad = 0;
const same = (what, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(ok ? `pass  ${what}` : `FAIL  ${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); };

// ── A database of its own ───────────────────────────────────────────────
const BIN = "/usr/lib/postgresql/16/bin";
const ROOM = fs.mkdtempSync("/var/lib/postgresql/leaving-rehearsal.");
const as = (cmd, args, input) => spawnSync("runuser", ["-u", "postgres", "--", cmd, ...args], { encoding: "utf8", input });
const PSQL = ["-h", ROOM, "-d", "postgres", "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose"];
const file = (sql) => { const r = as("psql", [...PSQL, "-1", "-f", "-"], sql); if (r.status) throw new Error(r.stderr); };
const run = (sql) => new Promise((done) => execFile("runuser", ["-u", "postgres", "--", "psql", ...PSQL, "-c", sql], (e, out, err) => done(e ? { error: err.match(/ERROR:\s+(\w+): (.*)/) } : { out: out.trim() })));
const ask = async (sql) => { const r = await run(sql); if (r.error) throw new Error(r.error[0]); return r.out; };
const lit = (v) => (v === null || v === undefined ? "null" : `'${(typeof v === "object" ? JSON.stringify(v) : String(v)).replace(/'/g, "''")}'`);
const col = (s) => { if (!/^[a-z_0-9]+$/.test(s)) throw new Error(`not a column: ${s}`); return `"${s}"`; };

// ── The stand-in for Supabase: who asks, and the tables as the real rights let the server in ────────────────
const who = (n, email) => ({ id: `${String(n).repeat(8)}-1111-4111-8111-111111111111`, email, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" });
const OWNER = who(9, "owner@example.com");
const READER = who(1, "peter@example.com");
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const token = (u) => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: u.id, exp: 4102444800, role: "authenticated", email: u.email, aal: "aal1" })}.x`;
const cookie = (u) => `sb-127-auth-token=${encodeURIComponent(JSON.stringify({ access_token: token(u), refresh_token: "x", expires_at: 4102444800, expires_in: 3600, token_type: "bearer", user: u }))}`;
function condition(name, value) {
  const [op, ...rest] = value.split("."); const v = rest.join(".");
  if (op === "eq") return `${col(name)} = ${lit(v)}`;
  if (op === "ilike") return `${col(name)} ilike ${lit(v)}`;
  if (op === "in") return `${col(name)}::text in (${v.slice(1, -1).split(",").map((x) => lit(x.replace(/^"|"$/g, ""))).join(",")})`;
  throw new Error(`not understood: ${name}=${value}`);
}
async function rest(req, u, body) {
  if ((req.headers.authorization ?? "") !== "Bearer rehearsal") return [403, { message: "only the server asks here" }];
  const plain = ["select", "order", "limit", "offset", "on_conflict", "columns"];
  const t = `public.${col(u.pathname.split("/").pop())}`;
  const where = [...u.searchParams].filter(([k]) => !plain.includes(k)).map(([k, v]) => condition(k, v));
  const cond = where.length ? ` where ${where.join(" and ")}` : "";
  // A table's own columns, and the rows of another that point at it, as "messages:support_ticket_messages(id,body)".
  const pick = [...(u.searchParams.get("select") ?? "*").matchAll(/(\w+):(\w+)\(([^)]*)\)|([\w*]+)/g)].map(([, as_, table, cols, own]) =>
    own ? (own === "*" ? `${t}.*` : col(own)) : `(select coalesce(json_agg(m), '[]') from (select ${cols.split(",").map(col).join(",")} from public.${col(table)} k where k.ticket_id = ${t}.id) m) as ${col(as_)}`).join(",");
  let sql;
  if (req.method === "GET") {
    const order = (u.searchParams.get("order") ?? "").split(",").filter(Boolean).map((o) => `${col(o.split(".")[0])} ${o.includes(".desc") ? "desc" : "asc"}`).join(",");
    sql = `select coalesce(json_agg(x), '[]') from (select ${pick} from ${t}${cond}${order ? ` order by ${order}` : ""} limit ${Number(u.searchParams.get("limit") ?? 1000)} offset ${Number(u.searchParams.get("offset") ?? 0)}) x`;
  } else if (req.method === "POST") {
    const f = Object.keys(body).map(col);
    const again = /merge-duplicates/.test(req.headers.prefer ?? "") ? ` on conflict (${col(u.searchParams.get("on_conflict"))}) do update set ${f.map((c) => `${c} = excluded.${c}`).join(",")}` : "";
    sql = `with w as (insert into ${t} (${f}) select ${f} from json_populate_record(null::${t}, ${lit(body)}::json)${again} returning *) select coalesce(json_agg(x), '[]') from w x`;
  } else if (req.method === "DELETE" && cond) sql = `with w as (delete from ${t}${cond} returning *) select coalesce(json_agg(x), '[]') from w x`;
  else throw new Error(`not understood: ${req.method} ${u.pathname}`);
  const r = await run(`begin; set local role service_role; ${sql}; commit;`);
  if (r.error) return [r.error[1] === "42P01" ? 404 : 400, { code: r.error[1], message: r.error[2] }];
  const rows = JSON.parse(r.out);
  if (!/pgrst\.object/.test(req.headers.accept ?? "")) return [200, rows];
  return rows.length === 1 ? [200, rows[0]] : [406, { code: "PGRST116", details: `Results contain ${rows.length} rows`, message: "not one row" }];
}
const server = http.createServer(async (req, res) => {
  const answer = (status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
  try {
    const chunks = []; for await (const c of req) chunks.push(c);
    const text = Buffer.concat(chunks).toString();
    const u = new URL(req.url, "http://127.0.0.1:54321");
    if (u.pathname === "/auth/v1/user") { const me = [OWNER, READER].find((p) => (req.headers.authorization ?? "").endsWith(token(p))); return me ? answer(200, me) : answer(401, { code: 401, msg: "no one" }); }
    if (u.pathname.startsWith("/rest/v1/")) return answer(...(await rest(req, u, text ? JSON.parse(text) : null)));
    return answer(404, { message: "not here" });
  } catch (e) { return answer(400, { code: "REHEARSAL", message: e.message }); }
});

// ── The way ─────────────────────────────────────────────────────────────
const call = async (u, to, body) => {
  const r = await fetch(SITE + to, { method: body ? "POST" : "GET", headers: { ...(u ? { cookie: cookie(u) } : {}), ...(body ? { "content-type": "application/json", origin: SITE } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: r.status, body: await r.json().catch(() => null) };
};
const PETER = "7c41a9e2-0000-4000-8000-000000000001", ANNA = "b8130f5a-0000-4000-8000-000000000002", JOHN = "3f90b6d1-0000-4000-8000-000000000003", AGAIN = "5d2e8100-0000-4000-8000-000000000004";
const COUNT = "/api/admin/subscriptions/leaving", DESK = "/api/admin/support";
const reasonOf = async (id) => { const t = (await call(OWNER, DESK)).body.tickets.find((x) => x.id === id); return "leaving_reason" in t ? t.leaving_reason : "(not said)"; };
const give = (id, reason, u = OWNER) => call(u, DESK, { action: "reason", ticketId: id, reason }).then((r) => r.status);
const kept = () => ask("select coalesce(string_agg(left(ticket_id::text, 8) || ' ' || reason, ', ' order by ticket_id), 'none') from public.leaving_reasons");
try {
  spawnSync("chown", ["postgres", ROOM]);
  if (as(`${BIN}/initdb`, ["-D", `${ROOM}/data`, "-E", "UTF8", "--locale=C.UTF-8", "-A", "trust"]).status) throw new Error("Postgres could not be started here");
  as(`${BIN}/pg_ctl`, ["-D", `${ROOM}/data`, "-w", "-l", `${ROOM}/log`, "-o", `-c listen_addresses='' -k ${ROOM}`, "start"]);
  file(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $f$ select null::uuid $f$;
    create table public.shop_orders (id uuid primary key); create table public.shop_messages (id uuid primary key);
    grant usage on schema public, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;`);
  for (const m of ["20260707000000_support_tickets", "20260718000100_message_reactions"]) file(fs.readFileSync(path.join(ROOT, `supabase/migrations/${m}.sql`), "utf8"));
  file(`insert into public.support_tickets (id, email, name, subject, created_at) values
      ('${PETER}', 'peter@example.com', 'Peter Example', 'Re: Would you tell us why?', '2026-12-26T13:00:00Z'), ('${ANNA}', 'anna@example.com', 'Anna Example', 'AW: Would you tell us why?', '2026-12-25T10:00:00Z'),
      ('${JOHN}', 'john@example.com', 'John Example', 'Can I follow the fast while I travel?', '2026-12-26T08:00:00Z'), ('${AGAIN}', 'Peter@Example.com', 'Peter Example', 'Re: Re: Would you tell us why?', '2026-12-24T10:00:00Z');
    insert into public.support_ticket_messages (ticket_id, author, body) select id, 'customer', 'It is too much for me each month.' from public.support_tickets;`);
  await new Promise((r) => server.listen(54321, "127.0.0.1", r));

  console.log("Before its SQL has run");
  same("Messages opens with every request, and says nothing of a reason", [(await call(OWNER, DESK)).body.tickets.length, await reasonOf(PETER)], [4, "(not said)"]);
  same("a tap is refused as not kept, and the count is an error, never 0", [await give(PETER, "missing"), (await call(OWNER, COUNT)).status], [500, 500]);

  console.log("With it");
  file(fs.readFileSync(path.join(HERE, "reasons.sql"), "utf8"));
  same("three replies wait for a reason, from two members", (await call(OWNER, COUNT)).body, { counted: 0, since: null, reasons: [], waiting: 2, next: "TKT-7C41A9E2" });
  same("one tap", [await give(PETER, "too-expensive"), await reasonOf(PETER), await kept()], [200, "too-expensive", "7c41a9e2 too-expensive"]);
  same("another in its place", [await give(PETER, "not-using"), await kept()], [200, "7c41a9e2 not-using"]);
  same("Money counts it, and holds no name and no address", (await call(OWNER, COUNT)).body, { counted: 1, since: "2026-12-26T13:00:00+00:00", reasons: [{ reason: "not-using", count: 1 }], waiting: 1, next: "TKT-B8130F5A" });
  same("the same member's other reply does not count them twice", [await give(AGAIN, "trying"), (await call(OWNER, COUNT)).body.counted], [200, 1]);
  same("a request about something else has no reason, and takes none", [await reasonOf(JOHN), await give(JOHN, "missing")], ["(not said)", 409]);
  same("taken back", [await give(PETER, null), await reasonOf(PETER), await kept()], [200, null, "5d2e8100 trying"]);
  same("no one else gives one or reads the count: a reader, and someone signed out", [await give(PETER, "other", READER), (await call(READER, COUNT)).status, await give(PETER, "other", null), (await call(null, COUNT)).status], [404, 403, 404, 403]);
  same("and nothing of it was kept", await kept(), "5d2e8100 trying");
  same("no reply was sent or changed by it", await ask("select count(*) || ' ' || string_agg(distinct author, '') || ' ' || (select string_agg(distinct status, '') from public.support_tickets) from public.support_ticket_messages"), "4 customer open");
} catch (e) { bad++; console.log(`FAIL  ${e.message}`); }
finally {
  server.close(); server.closeAllConnections();
  as(`${BIN}/pg_ctl`, ["-D", `${ROOM}/data`, "-m", "immediate", "stop"]);
  fs.rmSync(ROOM, { recursive: true, force: true });
}
console.log(bad ? `${bad} failed.` : "The whole way holds.");
process.exit(bad ? 1 : 0);
