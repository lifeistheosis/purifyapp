#!/usr/bin/env node
// The free week of Plus on a real Postgres (supabase/migrations/20261225151427_plus_week.sql). A scratch database takes
// the project's own files for the Plus table, Pro, the Community mark, the email columns and Plus for life, then the free
// week's file twice (it must run twice), then every kind of account goes through the week and out again: the start (and
// two starts at once), a renewal, a cancellation, a plan's end, a purchase and a gift during the week, Plus for life
// bought and refunded, the end by the real timer (pg_cron, as on Supabase), and the way back. Then everyone who has Plus
// of their own, one of each kind, whose row the end must not write at all, and a purchase that lands in the very moment of
// it, from either side. What the daily email job makes of the rows is lib/email/__tests__/freeWeek.test.ts. Needs Postgres
// 16 with pg_cron on this machine, run as root.
//
//   node docs/plans/v2.1/free-week/sqltest.mjs
//   node docs/plans/v2.1/free-week/sqltest.mjs --paste    print what the owner pastes: the file without its comments,
//                                                         and the one line that starts the week (tested here as one paste)

import { execFileSync, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const BIN = "/usr/lib/postgresql/16/bin";
const file = (name) => fs.readFileSync(path.join(ROOT, "supabase/migrations", name), "utf8");
const WEEK = file(fs.readdirSync(path.join(ROOT, "supabase/migrations")).find((f) => f.endsWith("_plus_week.sql")));
const PASTE = `${WEEK.split("\n").filter((l) => l.trim() && !l.trimStart().startsWith("--")).join("\n")}\n\n${WEEK.match(/^--\s+(select \* from public\.start_plus_week\('christmas-2026'.*;)$/m)[1]}\n`;
if (process.argv.includes("--paste")) {
  process.stdout.write(PASTE);
  process.exit(0);
}
let dir;
const asPg = (cmd) => execFileSync("su", ["postgres", "-s", "/bin/sh", "-c", cmd], { stdio: "pipe" }).toString();
const args = () => ["-h", dir, "-p", "54331", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt", "-f", "-"];
const q = (sql) => {
  const r = spawnSync("psql", args(), { input: sql, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${r.stderr}\n${sql.slice(0, 300)}`);
  return r.stdout.trim();
};
const qAsync = (sql) => new Promise((resolve) => {
  const p = spawn("psql", args());
  let out = "";
  p.stdout.on("data", (d) => (out += d));
  p.stderr.on("data", (d) => (out += d));
  p.on("close", () => resolve(out.trim()));
  p.stdin.end(sql);
});
const results = [];
const check = (what, got, want) => {
  const pass = String(got) === String(want);
  results.push(pass);
  console.log(`${pass ? "pass" : "FAIL"}  ${what}${pass ? "" : `: got ${got}, want ${want}`}`);
};

const STAND_IN = `
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text, created_at timestamptz not null default now());
create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
create table public.profiles (id uuid primary key references auth.users (id) on delete cascade, joined_at timestamptz default now());
create table public.community_posts (id uuid primary key default gen_random_uuid(), user_id uuid, body text, created_at timestamptz default now(), updated_at timestamptz);
create table public.community_post_replies (id uuid primary key default gen_random_uuid(), user_id uuid, body text, created_at timestamptz default now());
`;
const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const row = (n) => q(`select plus_until, plus_source, pro_until, auto_renew, is_supporter, billing_issue_at from public.entitlements where user_id = '${id(n)}'`) || "no row";
const access = (n) => q(`select coalesce((select (plus_until > now() or coalesce(pro_until > now(), false)) || ' ' || plus_source from public.entitlements where user_id = '${id(n)}'), 'no row')`);
/** What the RevenueCat webhook does (app/api/billing/revenuecat/route.ts): read, then write the date it was told. */
const event = (n, until, source, pro = false) =>
  q(`select public.upsert_entitlement('${id(n)}', coalesce((select is_supporter from public.entitlements where user_id = '${id(n)}'), false), ${until}, '${source}',
       ${pro ? until : `(select pro_until from public.entitlements where user_id = '${id(n)}')`})`);
const days = (n) => q(`select round(extract(epoch from plus_until - now()) / 86400, 2) from public.entitlements where user_id = '${id(n)}'`);
const START = "select * from public.start_plus_week('christmas-2026', date_trunc('hour', now()) + interval '7 days 12 hours')";
const snap = () => JSON.parse(q("select coalesce(json_agg(e order by user_id), '[]') from public.entitlements e"));

/** A new scratch server with the project's Plus tables as they stand before the free week. */
const open = () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "free-week-pg-"));
  execFileSync("chown", ["postgres:postgres", dir]);
  asPg(`${BIN}/initdb -D ${dir}/data -A trust -U postgres >/dev/null`);
  fs.appendFileSync(`${dir}/data/postgresql.conf`, "\nshared_preload_libraries = 'pg_cron'\ncron.database_name = 'postgres'\ncron.use_background_workers = on\nmax_worker_processes = 20\n");
  asPg(`${BIN}/pg_ctl -D ${dir}/data -o "-p 54331 -k ${dir} -c listen_addresses=''" -l ${dir}/log -w start >/dev/null`);
  q(STAND_IN);
  for (const f of ["20260612000000_entitlements.sql", "20260713000000_entitlements_pro.sql", "20260905000100_community_author_mark.sql", "20260914000100_email_sends.sql", "20261130041430_plus_for_life.sql"]) q(file(f));
};
const close = () => {
  try { asPg(`${BIN}/pg_ctl -D ${dir}/data -m immediate stop >/dev/null`); } catch { /* never started */ }
  fs.rmSync(dir, { recursive: true, force: true });
};
const timeComes = () =>
  q(`update public.plus_weeks set ends_at = now() - interval '1 minute' where kind = 'running' and settled_at is null;
     update public.entitlements e set plus_until = w.ends_at from public.plus_weeks w where w.user_id = e.user_id and w.kind = 'running' and w.settled_at is null and e.plus_source = 'comp'`);
/** The week's time comes, and the timer, set to look every second, does the rest. */
const timerEnds = async () => {
  timeComes();
  q("select cron.alter_job(jobid, schedule := '1 second') from cron.job where jobname = 'plus-week-end'");
  for (const t0 = Date.now(); Date.now() - t0 < 20000 && q("select count(*) from public.plus_weeks where kind = 'running' and settled_at is null") !== "0"; ) await new Promise((r) => setTimeout(r, 200));
  await new Promise((r) => setTimeout(r, 300));
};

try {
  open();

  // 1 never had Plus; 2 left long ago; 3 a supporter; 4 pays on Google Play; 5 Pro on the website; 6 complimentary, 10
  // days left; 7 a gift, 3 days left; 8 Plus for life; 9 no end; 10 buys in the week; 11 opens a gift in the week; 12 a
  // late message in the week; 14 a trial on the App Store; 15 pays, then buys Plus for life; 16 left two days ago.
  q(`insert into auth.users (id) select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid from generate_series(1, 16) n where n <> 13;
     insert into public.profiles (id) select id from auth.users;
     insert into public.community_posts (user_id, body) values ('${id(1)}', 'a'), ('${id(2)}', 'b'), ('${id(4)}', 'c');
     insert into public.entitlements (user_id, is_supporter, plus_until, plus_source, pro_until, auto_renew) values
       ('${id(2)}', false, now() - interval '80 days', 'google', null, false),
       ('${id(3)}', true, null, null, null, null),
       ('${id(4)}', false, now() + interval '20 days', 'google', null, true),
       ('${id(5)}', false, now() + interval '300 days', 'stripe', now() + interval '300 days', true),
       ('${id(6)}', false, now() + interval '10 days', 'comp', null, null),
       ('${id(7)}', false, now() + interval '3 days', 'gift', null, null),
       ('${id(9)}', false, '2099-01-01', 'legacy', null, null),
       ('${id(12)}', false, now() - interval '40 days', 'apple', null, false),
       ('${id(14)}', false, now() + interval '2 days', 'apple', null, false),
       ('${id(15)}', false, now() + interval '15 days', 'google', null, true),
       ('${id(16)}', true, now() - interval '5 days', 'google', null, false);
     select public.grant_plus_lifetime('${id(8)}', 'cs_8', 'pi_8', 24900, null, null)`);
  const before = snap();

  q(WEEK);
  check("the file gives nothing by itself", JSON.stringify(snap()), JSON.stringify(before));
  q(WEEK); // It must run twice.

  // Two taps on Run at the same moment: one start, one answer.
  const [a, b] = await Promise.all([qAsync(START), qAsync(START)]);
  check("two starts at once give the same answer", a.split("|").slice(0, 3).join("|") + " / " + b.split("|").slice(0, 3).join("|"), "7|4|2 / 7|4|2");
  check("the start says the timer is set", a.split("|")[4].startsWith("yes"), true);
  const during = snap();
  check("never had Plus: Plus now, complimentary", access(1), "true comp");
  check("left long ago: Plus now, and renewal unknown so no 'ends in three days'", `${access(2)} ${during.find((r) => r.user_id === id(2)).auto_renew}`, "true comp null");
  check("a supporter: Plus now, still a supporter", `${access(3)} ${during.find((r) => r.user_id === id(3)).is_supporter}`, "true comp true");
  for (const n of [4, 5, 8, 9, 14, 15]) check(`account ${n} is untouched`, JSON.stringify(during.find((r) => r.user_id === id(n))), JSON.stringify(before.find((r) => r.user_id === id(n))));
  check("complimentary, 10 days left: 17 now", days(6), "17.00");
  check("a gift, 3 days left: 10 now, still a gift", `${days(7)} ${access(7)}`, "10.00 true gift");
  check("a new reader's posts carry the Plus mark for the week", q(`select author_plus_until > now() from public.community_posts where user_id = '${id(1)}'`), "t");

  // During the week.
  q(`insert into auth.users (id) values ('${id(13)}')`);
  q(START);
  check("an account made after the start has nothing", row(13), "no row");
  event(10, "now() + interval '30 days'", "google");
  check("bought Plus during the week: theirs", `${access(10)} ${days(10)}`, "true google 30.00");
  q(`update public.entitlements set plus_until = plus_until + interval '30 days', plus_source = 'gift' where user_id = '${id(11)}'`);
  event(12, "now() - interval '40 days'", "apple");
  check("a late message cannot cut the week short", access(12), "true comp");

  // The members' own week.
  event(4, "now() + interval '50 days'", "google");
  check("a renewal is written as the store said, and the week waits", `${days(4)} ${q(`select starts_at is null from public.plus_weeks where user_id = '${id(4)}'`)}`, "50.00 t");
  event(4, "now() + interval '50 days'", "google");
  event(4, "now() - interval '1 minute'", "google");
  check("their plan ends: seven days begin, and no second 'ends in three days'", `${days(4)} ${access(4)} ${q(`select auto_renew is null from public.entitlements where user_id = '${id(4)}'`)}`, "7.00 true comp t");
  event(4, "now() - interval '1 minute'", "google");
  check("the same message twice does not add another week", days(4), "7.00");
  event(14, "now()", "apple");
  check("a trial that ends: seven days begin", `${days(14)} ${access(14)}`, "7.00 true comp");
  event(5, "now() - interval '1 minute'", "stripe", true);
  check("a Pro plan ends: seven days of Plus, not Pro", `${days(5)} ${access(5)} ${q(`select pro_until > now() from public.entitlements where user_id = '${id(5)}'`)}`, "7.00 true comp f");
  q(`select public.grant_plus_lifetime('${id(15)}', 'cs_15', 'pi_15', 24900, null, null)`);
  check("a member buys Plus for life: for life, the week still waiting", `${q(`select extract(year from plus_until) from public.entitlements where user_id = '${id(15)}'`)} ${q(`select starts_at is null from public.plus_weeks where user_id = '${id(15)}'`)}`, "2999 t");
  // Seven days later: their own week is over, and is not given again.
  q(`update public.plus_weeks set ends_at = now() - interval '1 minute' where user_id = '${id(4)}'`);
  event(4, "now() - interval '1 minute'", "google");
  check("their week once used is over", access(4), "false google");

  // The end, by the real timer.
  await timerEnds();
  check("the timer ended the week by itself", q("select count(*) from public.plus_weeks where kind = 'running' and settled_at is null"), 0);
  check("and then took itself away", q("select count(*) from cron.job"), 0);
  const after = snap();
  const same = (n) => {
    const strip = (r) => r && JSON.stringify({ ...r, updated_at: 0 });
    return strip(after.find((r) => r.user_id === id(n))) === strip(before.find((r) => r.user_id === id(n)));
  };
  for (const [n, who] of [[1, "never had Plus: no row again"], [2, "left long ago"], [3, "the supporter"], [12, "the late message"], [16, "left five days ago"]]) check(`put back exactly as before: ${who}`, same(n), true);
  check("bought during the week: still theirs", access(10), "true google");
  check("the gift opened during the week: still theirs", access(11), "true gift");
  check("the Plus mark is off the new reader's posts", q(`select author_plus_until is null from public.community_posts where user_id = '${id(1)}'`), "t");
  check("run again later, it gives nothing", q(START).split("|").slice(0, 3).join("|") + " " + (JSON.stringify(snap()) === JSON.stringify(after)), "7|4|2 true");

  // Plus for life refunded after the week: the member's waiting week begins.
  q("update public.plus_lifetime set prior_plus_until = now() - interval '1 day' where stripe_payment_intent = 'pi_15'; select public.refund_plus_lifetime('pi_15')");
  check("Plus for life refunded: their week begins", `${days(15)} ${access(15)}`, "7.00 true comp");

  // The way back, on a second offer.
  const b2 = snap();
  q("select * from public.start_plus_week('test-two', now() + interval '7 days')");
  check("a second offer starts once the first is over", access(1), "true comp");
  q("select public.end_plus_weeks('test-two')");
  const unlike = snap().filter((r) => { const o = b2.find((x) => x.user_id === r.user_id); return !o || JSON.stringify({ ...o, updated_at: 0 }) !== JSON.stringify({ ...r, updated_at: 0 }); });
  check("the way back: only Plus that was given with days left keeps its extra week", unlike.map((r) => Number(r.user_id.slice(-3))).join(","), "4,5,6,7,11,14,15".split(",").filter((n) => ["comp", "gift"].includes(b2.find((x) => x.user_id === id(Number(n)))?.plus_source)).join(","));

  // Nobody but the owner may call them.
  for (const role of ["anon", "authenticated"]) {
    const r = spawnSync("psql", args(), { input: `set role ${role}; select public.end_plus_weeks('christmas-2026')`, encoding: "utf8" });
    check(`${role} may not end it`, /permission denied/.test(r.stderr), true);
    const s = spawnSync("psql", args(), { input: `set role ${role}; select count(*) from public.plus_weeks`, encoding: "utf8" });
    check(`${role} may not read it`, /permission denied/.test(s.stderr), true);
  }

  // The second lock: an email about the free week is refused as already sent, and every other email goes.
  const write = (n, kind) => spawnSync("psql", [...args().slice(0, -2), "-v", "VERBOSITY=verbose", "-c", `insert into public.email_sends (user_id, email, kind, dedupe_key, subject) values ('${id(n)}', 'x@x', '${kind}', '${kind}:${n}:${Math.random()}', 's')`], { encoding: "utf8" });
  q("select * from public.start_plus_week('test-lock', now() + interval '7 days')");
  const refused = (n, kind) => /23505/.test(write(n, kind).stderr) ? "refused" : write(n, kind).status === 0 ? "goes" : "ERROR";
  check("the three emails about the week are refused, as already sent", ["plus_ending", "plus_ended", "winback"].map((k) => refused(1, k)).join(" "), "refused refused refused");
  check("that reader's other emails go", ["welcome", "receipt", "payment_failed"].map((k) => refused(1, k)).join(" "), "goes goes goes");
  check("Plus a reader bought is written about as always, and another's free week is not", `${refused(10, "plus_ended")} ${refused(4, "plus_ended")}`, "goes refused");
  q("select public.end_plus_weeks('test-lock')");
  check("once the row is put back, their emails go again", refused(1, "plus_ended"), "goes");

  // A Community of a real size: every start writes the Plus mark on what each reader has posted.
  q(`create index if not exists cp_user on public.community_posts (user_id, created_at desc); create index if not exists cr_user on public.community_post_replies (user_id, created_at desc);
     insert into auth.users (id) select ('00000000-0000-0000-0001-' || lpad(n::text, 12, '0'))::uuid from generate_series(1, 5000) n;
     insert into public.profiles (id) select id from auth.users on conflict do nothing;
     insert into public.community_posts (user_id, body) select ('00000000-0000-0000-0001-' || lpad((1 + n % 1500)::text, 12, '0'))::uuid, repeat('word ', 60) from generate_series(1, 6000) n;
     insert into public.community_post_replies (user_id, body) select ('00000000-0000-0000-0001-' || lpad((1 + n % 1500)::text, 12, '0'))::uuid, repeat('word ', 30) from generate_series(1, 12000) n`);
  const t0 = Date.now();
  q("select * from public.start_plus_week('test-town', now() + interval '7 days')");
  const townStart = Date.now() - t0;
  const marked = q("select count(*) from public.community_posts where author_plus_until > now()");
  const t1 = Date.now();
  q("select public.end_plus_weeks('test-town')");
  console.log(`      5,000 accounts, 6,000 posts, 12,000 replies: start ${townStart} ms, end ${Date.now() - t1} ms`);
  check("a real-sized Community: marked and unmarked, each in under five seconds", `${marked >= 6000} ${q("select count(*) from public.community_posts where author_plus_until > now() and user_id::text like '00000000-0000-0000-0001-%'")} ${townStart < 5000 && Date.now() - t1 < 5000}`, "true 0 true");

  // How long the start takes with twenty thousand accounts.
  q("insert into auth.users (id) select gen_random_uuid() from generate_series(1, 20000)");
  const t = Date.now();
  q("select * from public.start_plus_week('test-three', now() + interval '7 days')");
  const startMs = Date.now() - t;
  const t2 = Date.now();
  q("select public.end_plus_weeks('test-three')");
  console.log(`      20,000 accounts: start ${startMs} ms, end ${Date.now() - t2} ms`);
  check("twenty thousand accounts in under ten seconds each way", startMs < 10000 && Date.now() - t2 < 10000, true);
  // What the owner pastes, on a new server, sent as Supabase's SQL editor sends it: one text, one transaction.
  close();
  open();
  q(`insert into auth.users (id) select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid from generate_series(1, 3) n;
     insert into public.profiles (id) select id from auth.users;
     insert into public.entitlements (user_id, plus_until, plus_source, auto_renew) values ('${id(2)}', now() + interval '9 days', 'google', true)`);
  const paste = PASTE.replace("'2027-01-02 04:59:00+00'", "date_trunc('hour', now()) + interval '7 days 12 hours'");
  const send = () => spawnSync("psql", ["-h", dir, "-p", "54331", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-At", "-c", paste], { encoding: "utf8" });
  const once = send();
  const line = once.stdout.trim().split("\n").pop();
  check("the paste, as one text: its answer", `${once.status} ${line.split("|").slice(0, 3).join("|")} ${line.split("|")[4]}`, "0 2|1|0 yes, timer set");
  check("the paste a second time: the same, and nothing twice", `${send().stdout.trim().split("\n").pop().split("|").slice(0, 3).join("|")} ${q("select count(*) from public.entitlements")}`, "2|1|0 3");
  await timerEnds();
  check("its timer ends the week by itself, and only the member's own row is left", `${q("select string_agg(plus_source, ',') from public.entitlements")} ${q("select count(*) from cron.job")}`, "google 0");

  // Everyone with Plus of their own, on a server of their own. The start leaves the row as it is, or seven days longer
  // where Plus was given with an end (after a Pro that was given, the seven days are Plus). The end does not write it at
  // all: its updated_at is the same to the microsecond.
  close();
  open();
  const OWN = [
    // who, from where, days of Plus left, days of Pro left, does it renew, did a charge fail
    ["pays on Google Play", "google", 20, null, true],
    ["pays on the App Store", "apple", 12, null, true],
    ["pays on the website", "stripe", 300, null, true],
    ["renews three hours after the end", "google", 0.125, null, true],
    ["turned renewal off, and is paid to a later day", "google", 9, null, false],
    ["is on trial", "apple", 2, null, true],
    ["has a failed card, in the store's days of grace", "apple", 6, null, false, true],
    ["pays for Pro", "stripe", 25, 25, true],
    ["pays for Pro on top of a longer Plus", "stripe", 300, 25, true],
    ["was given Plus for good", "comp", 27000, null, null],
    ["has Plus from before the paywall", "legacy", 27000, null, null],
    ["has a gift with days left", "gift", 30, null, null],
    ["was given Plus with days left", "comp", 30, null, null],
    ["was given Pro with days left", "comp", 30, 30, null],
    ["has Plus for life", "life"],
    // Free as the week began, and theirs since.
    ["bought in the week", "week"],
    ["bought Pro in the week", "week-pro"],
  ];
  const day = (d) => (d === null ? "null" : `now() + interval '${d * 24} hours'`);
  q(`insert into auth.users (id) select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid from generate_series(1, ${OWN.length + 4}) n;
     insert into public.profiles (id) select id from auth.users;
     insert into public.entitlements (user_id, plus_until, plus_source, pro_until, auto_renew, billing_issue_at) values
       ${OWN.flatMap(([, from, plus, pro, renews, failed], i) => (plus === undefined ? [] : [`('${id(i + 1)}', ${day(plus)}, '${from}', ${day(pro)}, ${renews}, ${failed ? "now() - interval '1 day'" : "null"})`])).join(", ")};
     select public.grant_plus_lifetime('${id(OWN.findIndex(([, from]) => from === "life") + 1)}', 'cs_own', 'pi_own', 24900, null, null)`);
  const held = (rows, i) => JSON.stringify(rows.find((r) => r.user_id === id(i + 1)) ?? "no row");
  const asTheyWere = snap();
  q(WEEK);
  q(START);
  for (const [i, [, from]] of OWN.entries()) if (from.startsWith("week")) event(i + 1, "now() + interval '30 days'", "google", from === "week-pro");
  const inTheWeek = snap();
  await timerEnds();
  const afterTheEnd = snap();
  for (const [i, [who, from, plus]] of OWN.entries()) {
    const longer = (from === "gift" || from === "comp") && plus < 27000;
    const before = JSON.parse(held(asTheyWere, i)), during = JSON.parse(held(inTheWeek, i));
    const added = (k) => Math.round((Date.parse(during[k]) - Date.parse(before[k])) / 86_400_000);
    const start = from.startsWith("week") ? access(i + 1) === "true google" : longer ? added("plus_until") === 7 && before.pro_until === during.pro_until : held(asTheyWere, i) === held(inTheWeek, i);
    check(`${who}: theirs through the week${longer ? ", seven days longer" : ""}, and the end does not touch the row`, `${start} ${held(inTheWeek, i) === held(afterTheEnd, i)} ${access(i + 1).split(" ")[0]}`, "true true true");
  }
  check("the four who have nothing of their own are as they were: no row", q(`select count(*) from public.entitlements where user_id > '${id(OWN.length)}'`), 0);

  // A purchase in the very moment of the end, written as the webhook writes it (lib/billing/webhookGrant.ts): the row is
  // changed where it stands, and made when there is none. One reader never had a row, and one left Plus long ago.
  const [NEW, LEFT] = [OWN.length + 1, OWN.length + 2];
  const buys = (n) => `do $$ begin
    update public.entitlements set plus_until = now() + interval '30 days', plus_source = 'google', updated_at = now() where user_id = '${id(n)}';
    if not found then insert into public.entitlements (user_id, plus_until, plus_source, updated_at) values ('${id(n)}', now() + interval '30 days', 'google', now()); end if;
  end $$;`;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const [order, first, then] of [
    ["the purchase is being written as the end comes", (n) => `begin; ${buys(n)} select pg_sleep(1); commit;`, () => "select public.end_plus_weeks()"],
    ["the end is being written as the purchase comes", () => "begin; select public.end_plus_weeks(); select pg_sleep(1); commit;", buys],
  ]) for (const [who, n] of [["a reader who never had Plus", NEW], ["one who left long ago", LEFT]]) {
    q(`insert into public.entitlements (user_id, plus_until, plus_source) values ('${id(LEFT)}', now() - interval '80 days', 'google') on conflict (user_id) do update set plus_until = excluded.plus_until, plus_source = excluded.plus_source;
       update public.entitlements set plus_until = now() - interval '80 days', plus_source = 'google' where user_id = '${id(NEW)}'`);
    q(`select * from public.start_plus_week('crossing-${n}-${order.slice(4, 7)}', now() + interval '7 days')`);
    q("select cron.unschedule('plus-week-end')");
    timeComes();
    const t0 = Date.now();
    const one = qAsync(first(n));
    await pause(300);
    q(then(n));
    const waited = Date.now() - t0;
    const said = await one;
    check(`${order}, ${who}: it waits for the other, and what they bought stands`, `${waited > 900} ${/ERROR/.test(said)} ${access(n)} ${days(n)}`, "true false true google 30.00");
  }
} finally {
  close();
}
const bad = results.filter((r) => !r).length;
console.log(`${results.length - bad} of ${results.length} passed`);
process.exit(bad ? 1 : 0);
