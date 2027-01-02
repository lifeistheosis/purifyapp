// The free week, rehearsed whole: the very text the owner pastes, on its real dates, with the site's own code.
//
//   - Postgres 16 set up as Supabase sets it up: the owner is not a superuser, and every new table and function is open
//     to visitors until it is closed.
//   - PostgREST, the API server Supabase uses, in front of it, reached by the site's own Supabase client.
//   - The RevenueCat webhook's real route, for every purchase, renewal, cancellation and end.
//   - The daily email job's real code (lib/email/lifecycle.ts), run at 11:00 UTC every day from December 26 to February
//     6. Its emails stop at the sender's door and are counted; nothing leaves this machine.
//   - A clock that is moved from day to day, so the timer keeps its own schedule.
//
// Three times over: with no free week (what the emails are on their own), with the week and its timer, and with the week
// and no timer at all, which is the failure to fear. And twice more, with the week and without it, for everyone who has
// Plus of their own, one of each kind (TOLD): from the minute before the end to January 9, what they have is what their
// store says is theirs, or what was given to them, and the only words they are sent are about their own plan.

import { createHmac } from "node:crypto";
import { execFileSync, spawn, spawnSync, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { deriveEntitlements, type EntitlementRow } from "@/lib/entitlements/entitlements";
import { keepPlusAsk } from "@/lib/entitlements/keepPlus";

const ROOT = process.cwd();
const BIN = "/usr/lib/postgresql/16/bin";
const MIGRATION = (name: string) => fs.readFileSync(path.join(ROOT, "supabase/migrations", name), "utf8");
const PASTE = fs.readFileSync(path.join(ROOT, "docs/plans/v2.1/free-week/paste.sql"), "utf8");
/** Four rehearsals can run side by side, each with ports of its own. */
const PORT = Number(process.env.REHEARSAL_PORT ?? 54330);
const [DB, REST, DOOR] = [PORT, PORT + 50, PORT + 51];
const SECRET = "a-secret-for-this-machine-alone-and-nowhere-else";
const realFetch = globalThis.fetch;
const RealDate = Date;

const jwt = (claims: Record<string, unknown>) => {
  const b = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const body = `${b({ alg: "HS256", typ: "JWT" })}.${b({ iss: "rehearsal", exp: 4102444800, ...claims })}`;
  return `${body}.${createHmac("sha256", SECRET).update(body).digest("base64url")}`;
};

/** Who is there on Christmas Day. */
const WHO = ["never", "neverToo", "leftLongAgo", "leftLastMonth", "member", "leaver", "buyer", "gifted", "life", "newcomer"] as const;
/**
 * Everyone with Plus of their own as the week ends, one of each kind, and what their store says of them, and when. Every
 * line goes through the webhook's own route at its own hour. What a line looks like is RevenueCat's word (its documents,
 * "Sample Events"): a failed payment carries the end of the month that was paid, already past, and the store's days of
 * grace in a field of their own; the word that renewal is off comes with it.
 */
type Told = [type: string, at: string, until: string, more?: Record<string, unknown>];
const PLAY = { store: "PLAY_STORE" };
const APPLE = { store: "APP_STORE", product_id: "purify_plus_monthly" };
const CARD = { store: "RC_BILLING", product_id: "plus_monthly" };
const PRO = { ...CARD, product_id: "pro_monthly", entitlement_ids: ["plus", "pro"] };
const LEFT = { cancel_reason: "UNSUBSCRIBE" };
const failed = (at: string, until: string, grace: string, shop: Record<string, unknown>): Told[] => [
  ["BILLING_ISSUE", at, until, { ...shop, price: 0, grace_period_expiration_at_ms: Date.parse(grace) }],
  ["CANCELLATION", at.replace("00Z", "01Z"), until, { ...shop, price: 0, cancel_reason: "BILLING_ERROR" }],
];
const TOLD = {
  // Members from before Christmas. Each renewal falls between the end of the week and January 9.
  play: [["INITIAL_PURCHASE", "2026-12-05T15:00:00Z", "2027-01-05T15:00:00Z", PLAY], ["RENEWAL", "2027-01-05T15:00:20Z", "2027-02-05T15:00:00Z", PLAY]],
  appStore: [["INITIAL_PURCHASE", "2026-12-03T08:00:00Z", "2027-01-03T08:00:00Z", APPLE], ["RENEWAL", "2027-01-02T20:00:00Z", "2027-02-03T08:00:00Z", APPLE]],
  card: [["INITIAL_PURCHASE", "2026-12-06T20:00:00Z", "2027-01-06T20:00:00Z", CARD], ["RENEWAL", "2027-01-06T20:00:40Z", "2027-02-06T20:00:00Z", CARD]],
  yearly: [["INITIAL_PURCHASE", "2026-03-01T10:00:00Z", "2027-03-01T10:00:00Z", APPLE]],
  renewalOff: [["INITIAL_PURCHASE", "2026-12-20T10:00:00Z", "2027-01-20T10:00:00Z", PLAY], ["CANCELLATION", "2026-12-22T10:00:00Z", "2027-01-20T10:00:00Z", { ...PLAY, ...LEFT }]],
  trialTurnedPaid: [["INITIAL_PURCHASE", "2026-12-23T12:00:00Z", "2026-12-30T12:00:00Z", { ...APPLE, price: 0, period_type: "TRIAL" }], ["RENEWAL", "2026-12-30T12:00:30Z", "2027-01-30T12:00:00Z", { ...APPLE, is_trial_conversion: true }]],
  renewedInTheWeek: [["INITIAL_PURCHASE", "2026-11-29T10:00:00Z", "2026-12-29T10:00:00Z", PLAY], ["RENEWAL", "2026-12-29T10:00:20Z", "2027-01-29T10:00:00Z", PLAY]],
  renewsAtTheEnd: [["INITIAL_PURCHASE", "2026-12-02T04:59:20Z", "2027-01-02T04:59:20Z", PLAY], ["RENEWAL", "2027-01-02T04:59:40Z", "2027-02-02T04:59:20Z", PLAY]],
  pro: [["INITIAL_PURCHASE", "2026-12-07T09:00:00Z", "2027-01-07T09:00:00Z", PRO], ["RENEWAL", "2027-01-07T09:00:30Z", "2027-02-07T09:00:00Z", PRO]],
  proOnAYearOfPlus: [["INITIAL_PURCHASE", "2026-08-01T10:00:00Z", "2027-08-01T10:00:00Z", PLAY], ["INITIAL_PURCHASE", "2026-12-20T10:00:00Z", "2027-01-20T10:00:00Z", PRO]],
  // A payment in trouble, before the end and minutes before it. The store gives them days to mend it, and they do.
  troubleInTheWeek: [["INITIAL_PURCHASE", "2026-11-30T09:00:00Z", "2026-12-31T09:00:00Z", APPLE], ...failed("2026-12-31T09:01:00Z", "2026-12-31T09:00:00Z", "2027-01-16T09:00:00Z", APPLE), ["RENEWAL", "2027-01-03T13:00:00Z", "2027-01-31T09:00:00Z", APPLE]],
  troubleAtTheEnd: [["INITIAL_PURCHASE", "2026-12-02T04:40:00Z", "2027-01-02T04:40:00Z", PLAY], ...failed("2027-01-02T04:41:00Z", "2027-01-02T04:40:00Z", "2027-01-09T04:40:00Z", PLAY), ["RENEWAL", "2027-01-06T10:00:00Z", "2027-02-02T04:40:00Z", PLAY]],
  // The same, and on January 9 it is not mended yet: it is theirs to the end of the store's days.
  troubleAllAlong: [["INITIAL_PURCHASE", "2026-11-30T09:00:00Z", "2026-12-30T09:00:00Z", APPLE], ...failed("2026-12-30T09:01:00Z", "2026-12-30T09:00:00Z", "2027-01-15T09:00:00Z", APPLE)],
  // And never mended: the store gives up when its days are over, and its word of that names the month that was paid.
  neverMended: [["INITIAL_PURCHASE", "2026-11-29T09:00:00Z", "2026-12-29T09:00:00Z", PLAY], ...failed("2026-12-29T09:01:00Z", "2026-12-29T09:00:00Z", "2027-01-05T09:00:00Z", PLAY), ["EXPIRATION", "2027-01-05T09:03:00Z", "2026-12-29T09:00:00Z", { ...PLAY, expiration_reason: "BILLING_ERROR" }]],
  proNeverMended: [["INITIAL_PURCHASE", "2026-11-30T10:00:00Z", "2026-12-30T10:00:00Z", PRO], ...failed("2026-12-30T10:01:00Z", "2026-12-30T10:00:00Z", "2027-01-06T10:00:00Z", PRO), ["EXPIRATION", "2027-01-06T10:03:00Z", "2026-12-30T10:00:00Z", { ...PRO, expiration_reason: "BILLING_ERROR" }]],
  // Another plan chosen in those days: for the next charge, or a year paid for at once. The word of the change names the month that was paid, over by then, and lands after the payment.
  changesInGrace: [["INITIAL_PURCHASE", "2026-11-30T12:00:00Z", "2026-12-30T12:00:00Z", APPLE], ...failed("2026-12-30T12:01:00Z", "2026-12-30T12:00:00Z", "2027-01-15T12:00:00Z", APPLE), ["PRODUCT_CHANGE", "2027-01-03T08:00:00Z", "2026-12-30T12:00:00Z", APPLE]],
  yearInGrace: [["INITIAL_PURCHASE", "2026-11-30T13:00:00Z", "2026-12-30T13:00:00Z", PLAY], ...failed("2026-12-30T13:01:00Z", "2026-12-30T13:00:00Z", "2027-01-06T13:00:00Z", PLAY), ["INITIAL_PURCHASE", "2027-01-04T10:00:00Z", "2028-01-04T10:00:00Z", PLAY], ["PRODUCT_CHANGE", "2027-01-04T10:41:00Z", "2026-12-30T13:00:00Z", PLAY]],
  // A renewal that Google Play tells two and a half hours after the day it was due, with the day's emails in between.
  toldLate: [["INITIAL_PURCHASE", "2026-12-05T10:00:00Z", "2027-01-05T10:00:00Z", PLAY], ["RENEWAL", "2027-01-05T12:30:00Z", "2027-02-05T10:00:00Z", PLAY]],
  // They left by themselves and their plan ran out in the week: seven days of their own began then.
  ranOutInTheWeek: [["INITIAL_PURCHASE", "2026-11-30T09:00:00Z", "2026-12-30T09:00:00Z", CARD], ["CANCELLATION", "2026-12-15T09:00:00Z", "2026-12-30T09:00:00Z", { ...CARD, ...LEFT }], ["EXPIRATION", "2026-12-30T09:00:05Z", "2026-12-30T09:00:00Z", { ...CARD, expiration_reason: "UNSUBSCRIBE" }]],
  // Readers of the free week who bought: in it, on trial, in its last minute, and between its end and the timer.
  boughtInTheWeek: [["INITIAL_PURCHASE", "2026-12-28T14:00:00Z", "2027-01-28T14:00:00Z", PLAY]],
  onTrial: [["INITIAL_PURCHASE", "2026-12-29T16:00:00Z", "2027-01-05T16:00:00Z", { ...APPLE, price: 0, period_type: "TRIAL" }], ["RENEWAL", "2027-01-05T16:00:30Z", "2027-02-05T16:00:00Z", { ...APPLE, is_trial_conversion: true }]],
  boughtProInTheWeek: [["INITIAL_PURCHASE", "2026-12-29T18:00:00Z", "2027-01-29T18:00:00Z", PRO]],
  boughtInItsLastMinute: [["INITIAL_PURCHASE", "2027-01-02T04:58:20Z", "2027-02-02T04:58:20Z", CARD]],
  boughtAsItEnded: [["INITIAL_PURCHASE", "2027-01-02T04:59:30Z", "2027-02-02T04:59:30Z", APPLE]],
  // No store speaks for these: written by hand in payers() and lastDays(), and what is theirs is in GIVEN.
  forLife: [], gift: [], given: [], givenPro: [], givenForGood: [], beforeThePaywall: [], giftInTheWeek: [], givenInTheWeek: [],
} satisfies Record<string, Told[]>;
type Payer = keyof typeof TOLD;
const PAYERS = Object.keys(TOLD) as Payer[];
/** What was given, by whom it reads, and to when: with no free week, and with it, where that is longer. */
const GIVEN: Partial<Record<Payer, [plan: string, source: string, until: string, withTheWeek?: string]>> = {
  forLife: ["Plus", "lifetime", "2999-12-31T00:00"],
  gift: ["Plus", "gift", "2027-02-20T12:00", "2027-02-27T12:00"],
  given: ["Plus", "comp", "2027-03-01T12:00", "2027-03-08T12:00"],
  givenPro: ["Pro", "comp", "2027-03-01T12:00", "2027-03-08T12:00"],
  givenForGood: ["Plus", "comp", "2099-12-31T00:00"],
  beforeThePaywall: ["Plus", "legacy", "2099-12-31T00:00"],
  // Its thirty days begin when the week is over.
  giftInTheWeek: ["Plus", "gift", "2027-01-29T15:00", "2027-02-01T04:59"],
  givenInTheWeek: ["Plus", "comp", "2027-02-28T15:00"],
};
const SHOP: Record<string, string> = { PLAY_STORE: "google", APP_STORE: "apple", RC_BILLING: "stripe" };
/** What is theirs at that moment, told from the lines above alone: the plan, where it is from, and its last day. */
function theirs(w: Payer, at: string, week: boolean): string {
  const say = (plan: string, source: string | null, until?: string) => `${plan}, ${source}, to ${until?.slice(0, 16)}`;
  const given = GIVEN[w];
  if (given) return say(given[0], given[1], (week && given[3]) || given[2]);
  // Seven days of the week for whoever's plan ran out in it: they begin where the plan ends.
  if (week && w === "ranOutInTheWeek") return say(at < "2027-01-06T09:00" ? "Plus" : "NO PLUS", "comp", "2027-01-06T09:00");
  const given7 = { neverMended: ["2027-01-05T09:03", "2027-01-12T09:03"], proNeverMended: ["2027-01-06T10:03", "2027-01-13T10:03"] }[w as string];
  if (week && given7 && at > given7[0]) return say("Plus", "comp", given7[1]);
  // A failed charge runs to the end of the store's days of grace, and the cancellation beside it says no day.
  const said = (TOLD[w] as Told[]).filter(([type, when, , more]) => when <= at && !(type === "CANCELLATION" && more?.cancel_reason === "BILLING_ERROR"));
  if (!said.length) return week ? say(at < "2027-01-02T04:59" ? "Plus" : "NO PLUS", "comp", "2027-01-02T04:59") : say("NO PLUS", null);
  const day = { plus: "", pro: "" };
  for (const [type, , until, more] of said) {
    if (type === "EXPIRATION" || type === "PRODUCT_CHANGE") continue; // It is over, or something else comes next: no new day, and none that they have is taken back.
    const last = more?.grace_period_expiration_at_ms ? new Date(Number(more.grace_period_expiration_at_ms)).toISOString() : until;
    day[String(more?.entitlement_ids ?? "").includes("pro") ? "pro" : "plus"] = last;
  }
  const until = day.pro > day.plus ? day.pro : day.plus;
  return say(day.pro > at ? "Pro" : until > at ? "Plus" : "NO PLUS", SHOP[String(said.at(-1)![3]!.store)], until);
}
type Who = (typeof WHO)[number] | Payer;
const id = (w: Who) => {
  const n = PAYERS.indexOf(w as Payer);
  return n < 0 ? `00000000-0000-0000-0000-${String(WHO.indexOf(w as (typeof WHO)[number]) + 1).padStart(12, "0")}` : `00000000-0000-0000-0002-${String(n + 1).padStart(12, "0")}`;
};
const mail = (w: Who) => `${w.toLowerCase()}@rehearsal.test`;
const FREE: Who[] = ["never", "neverToo", "leftLongAgo", "leftLastMonth"];
/** A crowd, for the letter to everyone: enough for every read to take several pages. One in ten is behind Apple's address. */
let CROWD = 0;
const crowdId = (n: number) => `00000000-0000-0000-0001-${String(n).padStart(12, "0")}`;
const crowdMail = (n: number) => (n % 10 === 0 ? `r${n}@privaterelay.appleid.com` : `r${n}@rehearsal.test`);

let dir = "";
let children: ChildProcess[] = [];
let door: http.Server | undefined;
let sent: { to: string; subject: string; at: string }[] = [];
let strangers: string[] = [];

const psql = (sql: string, user = "postgres") => {
  const r = spawnSync("psql", ["-h", dir, "-p", String(DB), "-U", user, "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt", "-c", sql], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${r.stderr}\n${sql.slice(0, 200)}`);
  return r.stdout.trim();
};
/** Move every clock: the database's by its offset, forward or back, and this program's by its Date. */
const clock = (iso: string) => {
  const to = RealDate.parse(iso);
  const by = (to - RealDate.now()) / 1000;
  fs.writeFileSync(`${dir}/clock`, `${by < 0 ? "-" : "+"}${Math.abs(by).toFixed(3)}`);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(to);
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** The API server learns of a new table a moment after it is made. Asked before that, the letters' code rightly finds no week. */
async function weekKnown() {
  for (let i = 0; i < 100; i++) {
    if ((await realFetch(`http://127.0.0.1:${DOOR}/rest/v1/plus_weeks?limit=1`, { headers: { authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` } }).catch(() => null))?.ok) return;
    await wait(100);
  }
  throw new Error("the API server never learned of the week's table");
}

async function open(withTimer: boolean) {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "free-week-"));
  execFileSync("chown", ["postgres:postgres", dir]);
  const asPg = (cmd: string) => execFileSync("su", ["postgres", "-s", "/bin/sh", "-c", cmd], { stdio: "pipe" });
  asPg(`${BIN}/initdb -D ${dir}/data -A trust -U supabase_admin >/dev/null`);
  fs.appendFileSync(`${dir}/data/postgresql.conf`, `\ntimezone = 'UTC'\nmax_worker_processes = 20\n${withTimer ? "shared_preload_libraries = 'pg_cron'\ncron.database_name = 'postgres'\ncron.use_background_workers = on\n" : ""}`);
  // It starts before everything that is told here, and not at the real hour: the timer's own process is begun again by the
  // clock, so once the real week was over (January 2, 05:00 UTC) it waited for an hour that had not come, and never fired.
  fs.writeFileSync(`${dir}/clock`, ((RealDate.parse("2025-12-31T00:00:00Z") - RealDate.now()) / 1000).toFixed(3));
  fs.chmodSync(`${dir}/clock`, 0o666);
  asPg(`LD_PRELOAD=/usr/lib/x86_64-linux-gnu/faketime/libfaketime.so.1 FAKETIME_TIMESTAMP_FILE=${dir}/clock FAKETIME_NO_CACHE=1 FAKETIME_DONT_FAKE_MONOTONIC=1 ${BIN}/pg_ctl -D ${dir}/data -o "-p ${DB} -k ${dir} -c listen_addresses=''" -l ${dir}/log -w start >/dev/null`);
  // As Supabase sets a project up: the owner has the public schema and no more, and what they make is open by default.
  psql(`
    create role postgres login createdb createrole replication bypassrls;
    create role anon; create role authenticated; create role service_role bypassrls;
    create role authenticator login noinherit; grant anon, authenticated, service_role to authenticator, postgres;
    grant all on schema public to postgres; grant usage on schema public to anon, authenticated, service_role;
    alter default privileges for role postgres in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges for role postgres in schema public grant all on functions to anon, authenticated, service_role;
    create role supabase_auth_admin; create schema auth; grant all on schema auth to supabase_auth_admin;
    create table auth.users (id uuid primary key, email text, created_at timestamptz not null default now());
    alter table auth.users owner to supabase_auth_admin;
    grant usage on schema auth to postgres, anon, authenticated, service_role; grant all on auth.users to postgres;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid $$;`, "supabase_admin");
  if (withTimer) {
    psql(`create extension pg_cron with schema pg_catalog;
      grant usage on schema cron to postgres with grant option;
      grant all on all functions in schema cron to postgres with grant option;
      grant all privileges on all tables in schema cron to postgres with grant option;
      revoke all on table cron.job from postgres; grant select on table cron.job to postgres with grant option;`, "supabase_admin");
  }
  psql(`
    create table public.profiles (id uuid primary key references auth.users (id) on delete cascade, joined_at timestamptz, display_name text, patron_saint text);
    create table public.community_posts (id uuid primary key default gen_random_uuid(), user_id uuid, body text, created_at timestamptz default now());
    create table public.community_post_replies (id uuid primary key default gen_random_uuid(), user_id uuid, body text, created_at timestamptz default now());
    create table public.shop_products (id uuid primary key);
    create table public.user_kept (user_id uuid, slice text, updated_at timestamptz default now(), primary key (user_id, slice));
    create table public.annotations (user_id uuid, updated_at timestamptz default now());
    create table public.bookmarks (user_id uuid, added_at timestamptz default now());
    create table public.prayer_completions (user_id uuid, completed_at timestamptz default now());`);
  for (const f of ["20260612000000_entitlements.sql", "20260713000000_entitlements_pro.sql", "20260718000000_gifts.sql", "20260905000100_community_author_mark.sql", "20260914000000_email_consent.sql", "20260914000100_email_sends.sql", "20261110002920_plus_events.sql", "20261130041430_plus_for_life.sql"]) {
    const r = spawnSync("psql", ["-h", dir, "-p", String(DB), "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-q", "-f", "-"], { input: MIGRATION(f), encoding: "utf8" });
    if (r.status !== 0) throw new Error(`${f}: ${r.stderr}`);
  }

  fs.writeFileSync(`${dir}/rest.conf`, `db-uri = "postgres://authenticator@/postgres?host=${dir}&port=${DB}"\ndb-schemas = "public"\ndb-anon-role = "anon"\njwt-secret = "${SECRET}"\nserver-host = "127.0.0.1"\nserver-port = ${REST}\nlog-level = "crit"\n`);
  children.push(spawn(process.env.POSTGREST_BIN!, [`${dir}/rest.conf`], { stdio: "ignore" }));
  // Supabase's own door: /rest/v1 to the API server, and the two questions the code asks of its sign-in service.
  door = http.createServer((req, res) => {
    const url = req.url!;
    const user = (w: Who) => ({ id: id(w), email: mail(w), aud: "authenticated", created_at: "2026-06-01T00:00:00Z", app_metadata: {}, user_metadata: {} });
    if (url.startsWith("/auth/v1/admin/users")) {
      const one = url.match(/users\/([0-9a-f-]{36})/)?.[1];
      const there = new Set(psql("select id from auth.users where id::text not like '00000000-0000-0000-0001-%'").split("\n"));
      const all = [...WHO, ...PAYERS].filter((w) => there.has(id(w))).map(user);
      res.setHeader("content-type", "application/json");
      if (one) return res.end(JSON.stringify(all.find((u) => u.id === one) ?? {}));
      // A page at a time, as Supabase answers, with the crowd after them when a rehearsal has one.
      const q = new URL(url, "http://door").searchParams;
      const [page, per] = [Number(q.get("page") ?? 1), Number(q.get("per_page") ?? 50)];
      const crowd = Array.from({ length: CROWD }, (_, n) => ({ ...user("never"), id: crowdId(n), email: crowdMail(n) }));
      return res.end(JSON.stringify({ users: [...all, ...crowd].slice((page - 1) * per, page * per), aud: "authenticated" }));
    }
    const up = http.request({ host: "127.0.0.1", port: REST, path: url.replace("/rest/v1", ""), method: req.method, headers: { ...req.headers, host: "127.0.0.1" } }, (r) => {
      res.writeHead(r.statusCode!, r.headers);
      r.pipe(res);
    });
    up.on("error", () => { res.statusCode = 502; res.end(); });
    req.pipe(up);
  });
  await new Promise<void>((r) => door!.listen(DOOR, "127.0.0.1", r));
  for (let i = 0; i < 100; i++) {
    if ((await realFetch(`http://127.0.0.1:${DOOR}/rest/v1/entitlements?limit=1`).catch(() => null))?.ok) break;
    await wait(100);
  }
}

function close() {
  for (const c of children) c.kill("SIGKILL");
  children = [];
  door?.close();
  try { execFileSync("su", ["postgres", "-s", "/bin/sh", "-c", `${BIN}/pg_ctl -D ${dir}/data -m immediate stop >/dev/null`], { stdio: "pipe" }); } catch { /* never started */ }
  fs.rmSync(dir, { recursive: true, force: true });
}

beforeAll(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${DOOR}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: jwt({ role: "anon" }), SUPABASE_SERVICE_ROLE_KEY: jwt({ role: "service_role" }),
    REVENUECAT_WEBHOOK_SECRET: "rehearsal", RESEND_API_KEY: "re_rehearsal", EMAIL_FROM: "Purify <hello@rehearsal.test>", EMAIL_POSTAL_ADDRESS: "rehearsal",
  });
  // The sender's door: every email is counted here and goes no further, and nothing else may leave the machine.
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.startsWith("https://api.resend.com/")) {
      const body = JSON.parse(String(init?.body ?? "{}"));
      sent.push({ to: String([body.to].flat()[0]), subject: String(body.subject), at: new Date().toISOString() });
      return new Response(JSON.stringify({ id: `r${sent.length}` }), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (!url.startsWith("http://127.0.0.1:")) { strangers.push(url.slice(0, 80)); throw new Error("nothing leaves the rehearsal"); }
    return realFetch(input, init);
  }) as typeof fetch;
});
afterEach(() => { vi.useRealTimers(); close(); });
afterAll(() => { globalThis.fetch = realFetch; });

const admin = async () => (await import("@/lib/supabase/admin")).createAdminClient();
/** What a store tells the site, by the site's own route. */
async function store(w: Who, type: string, at: string, until: string, more: Record<string, unknown> = {}) {
  const { POST } = await import("@/app/api/billing/revenuecat/route");
  const event = { id: `${type}-${w}-${at}`, type, app_user_id: id(w), store: "PLAY_STORE", environment: "PRODUCTION", product_id: "purify_plus:monthly", entitlement_ids: ["plus"], period_type: "NORMAL", price: 4.99, purchased_at_ms: Date.parse(at), event_timestamp_ms: Date.parse(at), expiration_at_ms: Date.parse(until), ...more };
  const res = await POST(new NextRequest("http://127.0.0.1/api/billing/revenuecat", { method: "POST", headers: { authorization: "rehearsal" }, body: JSON.stringify({ event }) }));
  expect(res.status, `${type} for ${w}`).toBe(200);
  await wait(60); // what the route does after its answer
}
/** What the apps ask for, as that reader, and what the app's own code makes of it. */
async function seenBy(w: Who) {
  const c = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { global: { headers: { Authorization: `Bearer ${jwt({ role: "authenticated", sub: id(w) })}` } }, auth: { persistSession: false } });
  const { data, error } = await c.from("entitlements").select("is_supporter, plus_until, plus_source, pro_until").eq("user_id", id(w)).maybeSingle();
  expect(error).toBeNull();
  return { ...deriveEntitlements(data as EntitlementRow | null, { enforced: true, now: new Date() }), source: (data as { plus_source?: string } | null)?.plus_source ?? null, until: (data as { plus_until?: string } | null)?.plus_until ?? null, client: c };
}
const rowsOf = (list: Who[]) => psql(`select coalesce(json_agg(json_build_array(user_id, is_supporter, plus_until, plus_source, pro_until, auto_renew, billing_issue_at) order by user_id), '[]') from public.entitlements where user_id in (${list.map((w) => `'${id(w)}'`).join(",")})`);

function people() {
  const old = WHO.filter((w) => w !== "newcomer");
  psql(`insert into auth.users (id, email, created_at) values ${old.map((w) => `('${id(w)}', '${mail(w)}', '2026-06-01')`).join(",")};
    insert into public.profiles (id, joined_at) select id, created_at from auth.users;
    insert into public.community_posts (user_id, body) values ('${id("never")}', 'a post');
    insert into public.entitlements (user_id, plus_until, plus_source, auto_renew) values
      ('${id("leftLongAgo")}', '2026-09-20 10:00+00', 'google', false),
      ('${id("leftLastMonth")}', '2026-11-26 10:00+00', 'apple', false),
      ('${id("member")}', '2027-01-10 09:00+00', 'google', true),
      ('${id("leaver")}', '2026-12-30 09:00+00', 'google', true),
      ('${id("gifted")}', '2026-12-30 12:00+00', 'gift', null);
    select public.grant_plus_lifetime('${id("life")}', 'cs_life', 'pi_life', 24900, null, null);
    insert into public.email_preferences (user_id) select id from auth.users on conflict do nothing;
    insert into public.bookmarks values ('${id("neverToo")}', '2026-11-02'), ('${id("leftLongAgo")}', '2026-08-02');`);
  everyList();
}

/** Every reader on every list, so that nothing is quiet only because they had not asked for it. */
function everyList() {
  const cols = psql("select string_agg(column_name, ',') from information_schema.columns where table_schema = 'public' and table_name = 'email_preferences' and data_type = 'boolean'").split(",").filter(Boolean);
  if (cols.length) psql(`update public.email_preferences set ${cols.map((c) => `${c} = true`).join(", ")}`);
}

/** December 25 to February 6, a day at a time. `start` runs the paste, `midnight` is what happens as the week ends. */
async function season(opts: { start: boolean; midnight?: () => Promise<void> }) {
  const { runLifecycle } = await import("@/lib/email/lifecycle");
  const { runKeepPlus } = await import("@/lib/email/keepPlus.server");
  sent = [];
  strangers = [];
  const log: string[] = [];
  const letters: string[] = [];
  let answer = "";
  clock("2026-12-25T18:00:00Z");
  people();
  const before = rowsOf(FREE);
  if (opts.start) {
    answer = psql(PASTE).split("\n").pop()!;
    await weekKnown();
  }
  for (let t = RealDate.parse("2026-12-26T11:00:00Z"); t <= RealDate.parse("2027-02-06T11:00:00Z"); t += 86_400_000) {
    const day = new RealDate(t).toISOString();
    const d = day.slice(0, 10);
    clock(`${d}T04:58:00Z`);
    if (d === "2026-12-26") psql(`insert into auth.users (id, email, created_at) values ('${id("newcomer")}', '${mail("newcomer")}', now()); insert into public.profiles (id, joined_at) values ('${id("newcomer")}', now())`);
    // Who used the week: one kept a place in the Bible, one who had left came back to pray, a member did both, and a buyer.
    if (d === "2026-12-28") psql(`insert into public.user_kept values ('${id("never")}', 'places', now()), ('${id("member")}', 'places', now()), ('${id("buyer")}', 'places', now()); insert into public.prayer_completions values ('${id("member")}', now())`);
    if (d === "2026-12-31") psql(`insert into public.prayer_completions values ('${id("leftLongAgo")}', now())`);
    if (d === "2026-12-27") await store("leaver", "CANCELLATION", "2026-12-27T04:58:00Z", "2026-12-30T09:00:00Z", { cancel_reason: "UNSUBSCRIBE" });
    if (d === "2026-12-28") await store("buyer", "INITIAL_PURCHASE", "2026-12-28T04:58:00Z", "2027-01-28T04:58:00Z");
    if (d === "2027-01-02" && opts.midnight) await opts.midnight();
    if (d === "2027-01-10") { clock("2027-01-10T09:00:30Z"); await store("member", "RENEWAL", "2027-01-10T09:00:00Z", "2027-02-10T09:00:00Z"); }
    if (d === "2027-01-28") await store("buyer", "RENEWAL", "2027-01-28T04:58:00Z", "2027-02-28T04:58:00Z");
    if (d === "2026-12-30") { clock("2026-12-30T09:00:20Z"); await store("leaver", "EXPIRATION", "2026-12-30T09:00:05Z", "2026-12-30T09:00:00Z"); }
    clock(day);
    const n = sent.length;
    const report = await runLifecycle(await admin(), new Date(day));
    // The letter is on since his yes of 2026-12-26 ("yes to keep plus"): the job above sent it, and a second run of the
    // same day sends nobody a second one.
    expect(report.keepPlus.position).toBe("readers");
    const keep = report.keepPlus;
    letters.push(...sent.slice(n).filter((s) => /free week/.test(s.subject)).map((s) => `${d} ${s.to.split("@")[0]}`));
    if (keep.due) expect((await runKeepPlus(await admin(), new Date(day), { position: "readers" })).counts.sent, `${d}, run twice`).toBe(0);
    if (keep.due) log.push(`${d} the free week's letter: ${keep.due} still in it, ${keep.used} used it, ${keep.counts.sent} sent, ${keep.counts.duplicate} had it already${keep.errors.length ? ` ERRORS ${keep.errors}` : ""}`);
    for (const s of sent.slice(n)) log.push(`${d} ${s.to.split("@")[0]}: ${s.subject}`);
    const plusLines = (["plus_ending", "plus_ended", "winback"] as const).map((k) => `${k} ${report.byKind[k].sent}/${report.byKind[k].duplicate}`).join(" ");
    if (d === "2027-01-02") log.push(`${d} the job: ${plusLines} (sent/refused)`);
  }
  return { answer, before, log, letters, mails: (list: Who[]) => sent.filter((s) => list.some((w) => mail(w) === s.to)).map((s) => `${s.to.split("@")[0]}: ${s.subject}`) };
}

/** Their accounts, a year old, and what was put on them by hand before Christmas. */
function payers() {
  const far = (w: Payer, until: string, source: string, pro = "null") => `('${id(w)}', '${until}', '${source}', ${pro})`;
  psql(`insert into auth.users (id, email, created_at) values ${PAYERS.map((w) => `('${id(w)}', '${mail(w)}', now())`).join(",")};
    insert into public.profiles (id, joined_at) select id, created_at from auth.users;
    insert into public.entitlements (user_id, plus_until, plus_source, pro_until) values
      ${far("gift", "2027-02-20 12:00+00", "gift")}, ${far("given", "2027-03-01 12:00+00", "comp")}, ${far("givenPro", "2027-03-01 12:00+00", "comp", "'2027-03-01 12:00+00'")},
      ${far("givenForGood", "2099-12-31 00:00+00", "comp")}, ${far("beforeThePaywall", "2099-12-31 00:00+00", "legacy")};
    select public.grant_plus_lifetime('${id("forLife")}', 'cs_for_life', 'pi_for_life', 24900, null, null);
    insert into public.email_preferences (user_id) select id from auth.users on conflict do nothing;`);
  everyList();
}

/** The looks at them: seconds before the end, seconds after it, once the timer has been, and twice a day to January 9. */
const LOOKS = ["2027-01-02T04:58:50Z", "2027-01-02T04:59:05Z", "2027-01-02T05:00:30Z", ...[2, 3, 4, 5, 6, 7, 8, 9].flatMap((d) => [`2027-01-0${d}T11:01:00Z`, `2027-01-0${d}T23:00:00Z`])];

/** Everything that happens to them, in the order of the clock, with the daily job on every day of it. */
async function lastDays(week: boolean) {
  const { runLifecycle } = await import("@/lib/email/lifecycle");
  const { computeGiftGrant, giftColumns } = await import("@/lib/gifts/grant");
  const { writeGrant } = await import("@/lib/billing/webhookGrant");
  sent = [];
  strangers = [];
  const seen = Object.fromEntries(PAYERS.map((w) => [w, []])) as unknown as Record<Payer, string[]>;
  const windows: string[] = [];
  let ended = "";
  const day: [string, () => unknown][] = [["2026-01-01T00:00:00Z", payers]];
  for (const w of PAYERS) for (const [type, at, until, more] of TOLD[w] as Told[]) day.push([at, () => store(w, type, at, until, more)]);
  // A gift opened in the week, by the gift's own code, and Plus the owner gave in it, as his own page writes it.
  day.push(["2026-12-30T15:00:00Z", async () => {
    const now = new Date();
    await writeGrant(await admin(), id("giftInTheWeek"), (row) => giftColumns(computeGiftGrant(row, "plus", 30, now), row));
    await (await admin()).from("entitlements").upsert({ user_id: id("givenInTheWeek"), plus_until: new Date(now.getTime() + 60 * 86_400_000).toISOString(), plus_source: "comp", pro_until: null }, { onConflict: "user_id" });
  }]);
  if (week) {
    day.push(["2026-12-25T19:15:00Z", async () => { psql(PASTE); await weekKnown(); }]);
    day.push(["2027-01-02T04:59:48Z", async () => {
      for (let i = 0; i < 160 && psql("select count(*) from public.plus_weeks where kind = 'running' and settled_at is null") !== "0"; i++) await wait(250);
      ended = psql("select to_char(min(settled_at), 'YYYY-MM-DD HH24:MI') from public.plus_weeks where kind = 'running'");
    }]);
  }
  for (let t = RealDate.parse("2026-12-26T11:00:00Z"); t <= RealDate.parse("2027-01-09T11:00:00Z"); t += 86_400_000) day.push([new RealDate(t).toISOString(), async () => runLifecycle(await admin(), new Date())]);
  for (const at of LOOKS) day.push([at, async () => {
    for (const w of PAYERS) {
      const s = await seenBy(w);
      seen[w].push(`${s.pro ? "Pro" : s.plus ? "Plus" : "NO PLUS"}, ${s.source}, to ${s.until?.slice(0, 16)}`);
      if (keepPlusAsk({ tier: s.pro ? "pro" : s.plus ? "plus" : "free", source: s.source, plusUntil: s.until })) windows.push(`${at.slice(0, 16)} ${w}`);
    }
  }]);
  for (const [at, what] of day.sort((a, b) => RealDate.parse(a[0]) - RealDate.parse(b[0]))) {
    clock(at);
    await what();
  }
  const who = (to: string) => PAYERS.find((w) => mail(w) === to) ?? to;
  const letters = sent.map((s) => `${s.at.slice(0, 16)} ${who(s.to)}: ${s.subject}`);
  return { ended, seen, windows, letters: letters.filter((l) => l < "2027-01-02"), after: letters.filter((l) => l >= "2027-01-02") };
}

describe("the free week, from December 25 to February 6", () => {
  let alone: string[] = [];

  it("with no free week: what the emails are on their own", async () => {
    await open(true);
    const s = await season({ start: false });
    console.log(`\n── no free week ──\n${s.log.join("\n")}`);
    alone = sent.map((m) => `${m.to.split("@")[0]}: ${m.subject}`).sort();
    // The job works here: a member who left is written to, so silence below means silence.
    expect(alone.some((m) => m.startsWith("leaver:") && /ended/.test(m))).toBe(true);
    expect(alone.some((m) => /free week/.test(m)), "no week, no letter").toBe(false);
    expect(s.letters).toEqual([]);
    expect(strangers).toEqual([]);
  });

  it("with the week and its timer: Plus for everyone, back on time, and nobody written to about it", async () => {
    await open(true);
    let ended = "";
    const s = await season({
      start: true,
      midnight: async () => {
        clock("2027-01-02T04:58:50Z");
        for (const w of FREE) expect((await seenBy(w)).plus, `${w} at 11:58 PM in New York`).toBe(true);
        clock("2027-01-02T04:59:05Z");
        for (const w of FREE) expect((await seenBy(w)).plus, `${w} after 11:59 PM`).toBe(false);
        clock("2027-01-02T04:59:48Z");
        for (let i = 0; i < 160 && psql("select count(*) from public.plus_weeks where kind = 'running' and settled_at is null") !== "0"; i++) await wait(250);
        ended = psql("select to_char(min(settled_at), 'YYYY-MM-DD HH24:MI') from public.plus_weeks where kind = 'running'");
      },
    });
    console.log(`\n── the week, with its timer ──\nthe answer he sees: ${s.answer}\nput back at: ${ended} UTC\n${s.log.join("\n")}`);
    expect(s.answer.split("|").slice(0, 5)).toEqual(["5", "2", "1", "January 1, 11:59 PM", "yes, timer set"]);
    expect(ended).toBe("2027-01-02 05:00");
    expect(rowsOf(FREE), "every free account is exactly as it was").toBe(s.before);
    // The one letter, once, to the two who used the week, and no other word of it to anyone.
    // On December 30, and on 31 to whoever came back in between; on no other day from December 26 to February 6.
    expect(s.letters).toEqual(["2026-12-30 never", "2026-12-31 leftlongago"]);
    expect(s.mails([...WHO]).filter((m) => /free week/.test(m)).sort()).toEqual(["leftlongago: Your free week of Plus ends January 1", "never: Your free week of Plus ends January 1"]);
    expect(s.mails(["never", "neverToo", "leftLongAgo", "leftLastMonth"]).filter((m) => /Plus|Pro\b/.test(m) && !/free week/.test(m))).toEqual([]);
    expect(psql("select count(*) from cron.job"), "the timer took itself away").toBe("0");
    // Those with something of their own.
    expect((await seenBy("buyer")).plus && (await seenBy("buyer")).source).toBe("google");
    expect((await seenBy("member")).source).toBe("google");
    expect((await seenBy("life")).plus).toBe(true);
    expect((await seenBy("newcomer")).plus).toBe(false);
    expect(psql(`select to_char(ends_at, 'YYYY-MM-DD') from public.plus_weeks where user_id = '${id("leaver")}'`), "the leaver's own week ran from the end of their plan").toBe("2027-01-06");
    expect(psql(`select starts_at is null from public.plus_weeks where user_id = '${id("member")}'`), "the member's week still waits").toBe("t");
    expect(strangers).toEqual([]);
  });

  it("with the week and no timer at all: the second lock holds, and it can be put back by hand", async () => {
    await open(false);
    const s = await season({ start: true });
    console.log(`\n── the week, with no timer ──\nthe answer he sees: ${s.answer}\n${s.log.join("\n")}`);
    expect(s.answer.split("|")[4]).toMatch(/^NO, tell the chat/);
    // The one letter, once, to the two who used the week, and no other word of it to anyone.
    // On December 30, and on 31 to whoever came back in between; on no other day from December 26 to February 6.
    expect(s.letters).toEqual(["2026-12-30 never", "2026-12-31 leftlongago"]);
    expect(s.mails([...WHO]).filter((m) => /free week/.test(m)).sort()).toEqual(["leftlongago: Your free week of Plus ends January 1", "never: Your free week of Plus ends January 1"]);
    expect(s.mails(["never", "neverToo", "leftLongAgo", "leftLastMonth"]).filter((m) => /Plus|Pro\b/.test(m) && !/free week/.test(m))).toEqual([]);
    expect(s.log.find((l) => l.includes("the job:")), "the job did plan them, and each was refused").toMatch(/plus_ended 0\/4/);
    // The members' own emails went as they should.
    expect(s.mails(["leaver"]).filter((m) => /ended/.test(m)).length).toBe(1);
    for (const w of FREE) expect((await seenBy(w)).plus, `${w} has no Plus left over`).toBe(false);
    psql("select public.end_plus_weeks()");
    expect(rowsOf(FREE)).toBe(s.before);
    expect(strangers).toEqual([]);
  });

  it.each([
    ["with no free week", false],
    ["with the week and its timer", true],
  ] as const)("everyone with Plus of their own, %s: across the end and to January 9 they have what is theirs, and are written to about that alone", async (which, week) => {
    await open(true);
    const s = await lastDays(week);
    const runs = (l: string[]) => l.reduce<string[]>((out, x, i) => (x === l[i - 1] ? out : [...out, `${LOOKS[i].slice(5, 16)} ${x}`]), []);
    console.log(`\n── everyone with Plus of their own, ${which} ──\n${week ? `put back at ${s.ended} UTC\n` : ""}${PAYERS.map((w) => `${w}: ${runs(s.seen[w]).join(" | ")}`).join("\n")}\nletters from January 2:\n${s.after.join("\n")}\nwindows: ${s.windows.join(", ") || "none"}`);
    // Soft, so that one reader who fails does not hide the next.
    for (const w of PAYERS) expect.soft(Object.fromEntries(LOOKS.map((at, i) => [at, s.seen[w][i]])), w).toEqual(Object.fromEntries(LOOKS.map((at) => [at, theirs(w, at, week)])));
    expect.soft(s.after).toEqual([
      "2027-01-02T04:41 troubleAtTheEnd: Your Plus renewal did not go through",
      "2027-01-02T04:58 boughtInItsLastMinute: Your Purify membership is active",
      "2027-01-02T04:59 boughtAsItEnded: Your Purify membership is active",
      // The thanks for the year they bought, and no word after it about the month that is over.
      "2027-01-04T10:00 yearInGrace: Your Purify membership is active",
      "2027-01-04T11:00 onTrial: Your free trial of Plus ends on January 5, 2027",
      // A card that was never mended: once, the morning after the store gave up. In the week they have seven days of their own first.
      ...(week ? [] : ["2027-01-05T11:00 neverMended: Your Plus has ended", "2027-01-06T11:00 proNeverMended: Your Pro has ended"]),
      // They had turned their plan off themselves, and its last days, the week's seven, were over that morning.
      ...(week ? ["2027-01-06T11:00 ranOutInTheWeek: Your Plus has ended"] : []),
    ]);
    // "Your free Plus ends": for a reader of the week who had not bought yet, and for seven days that nobody paid for.
    expect.soft([...new Set(s.windows.map((l) => l.split(" ")[1]))]).toEqual(week ? ["boughtAsItEnded", "ranOutInTheWeek"] : []);
    if (week) expect(s.ended).toBe("2027-01-02 05:00");
    expect([...new Set(strangers)]).toEqual([]);
  });

  it("the letter that it is on: everyone it was put on, once, and nobody else", async () => {
    await open(true);
    const { forgetFreeWeekOn, runFreeWeekOn } = await import("@/lib/email/freeWeekOn.server");
    const run = async (iso: string) => { clock(iso); return runFreeWeekOn(await admin(), new Date(iso), { position: "readers" }); };
    clock("2026-12-25T18:00:00Z");
    people();
    CROWD = 3000;
    try {
      psql(`insert into auth.users (id, email, created_at) select ('00000000-0000-0000-0001-' || lpad(n::text, 12, '0'))::uuid, 'r' || n || '@rehearsal.test', '2026-06-01' from generate_series(0, ${CROWD - 1}) n;
        insert into public.profiles (id, joined_at) select id, created_at from auth.users on conflict do nothing`);
      sent = [];
      strangers = [];
      expect((await run("2026-12-25T18:30:00Z")).due, "before it began").toBe(0);
      psql(PASTE);
      await weekKnown();
      // Meanwhile one of them has bought Plus, and someone new has come: neither was given it now.
      clock("2026-12-25T21:00:00Z");
      await store("neverToo", "INITIAL_PURCHASE", "2026-12-25T21:00:00Z", "2027-01-25T21:00:00Z");
      psql(`insert into auth.users (id, email, created_at) values ('${id("newcomer")}', '${mail("newcomer")}', now()); insert into public.profiles (id, joined_at) values ('${id("newcomer")}', now())`);
      const began = RealDate.now();
      // Two heartbeats at once, as a restart can make them.
      const [one, two] = await Promise.all([run("2026-12-25T21:10:00Z"), run("2026-12-25T21:10:00Z")]);
      const again = await run("2026-12-25T22:10:00Z"); // finished: asks nothing
      forgetFreeWeekOn(); // the server restarted: looks once more, and finds nobody but those behind Apple's address
      const restarted = await run("2026-12-25T23:10:00Z");
      expect([again.due, restarted.due, restarted.counts.apple, restarted.counts.duplicate]).toEqual([0, one.counts.apple, one.counts.apple, 0]);
      forgetFreeWeekOn();
      console.log(`${sent.length} letters in ${Math.round((RealDate.now() - began) / 1000)}s; held for Apple ${one.counts.apple}; the second heartbeat ${JSON.stringify(two.counts)}; an hour later ${JSON.stringify(again.counts)}`);
      const crowd = Array.from({ length: CROWD }, (_, n) => crowdMail(n)).filter((m) => !m.includes("privaterelay"));
      // The one who bought had a receipt of their own, which is not this letter; the one who will buy on the 28th has the week now.
      const letters = sent.filter((s) => s.subject === "You have Purify Plus until January 1");
      const want = [...FREE.filter((w) => w !== "neverToo"), "buyer" as const].map(mail).concat(crowd).sort();
      expect(letters.map((s) => s.to).sort()).toEqual(want);
      expect(sent.filter((s) => !letters.includes(s)).map((s) => s.to)).toEqual([mail("neverToo")]);
      expect(one.counts.sent + two.counts.sent).toBe(want.length);
      expect(again.counts.sent).toBe(0);
      expect([...one.errors, ...two.errors, ...again.errors]).toEqual([]);
      expect((await run("2026-12-29T12:00:00Z")).due, "four days left: nobody").toBe(0);
      expect(strangers).toEqual([]);
    } finally {
      CROWD = 0;
    }
  });

  it("what a visitor and a signed-in reader can do to it: nothing", async () => {
    await open(true);
    clock("2026-12-25T18:00:00Z");
    people();
    psql(PASTE);
    const me = await seenBy("never");
    expect([me.plus, me.sync, me.source]).toEqual([true, true, "comp"]);
    const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
    for (const [who, c] of [["a visitor", anon], ["a reader", me.client]] as const) {
      const tries = await Promise.all([
        c.rpc("start_plus_week", { p_offer: "mine-please", p_until: "2027-01-20T00:00:00Z" }),
        c.rpc("end_plus_weeks", { p_offer: "christmas-2026" }),
        c.from("plus_weeks").select("*"),
        c.from("plus_weeks").insert({ offer: "mine-please", user_id: id("never"), kind: "kept", days: 31, had_row: false }),
        c.from("entitlements").update({ plus_until: "2099-01-01" }).eq("user_id", id("never")).select(),
        c.from("entitlements").select("*").neq("user_id", id("never")),
      ]);
      const refused = tries.map((r) => (r.error ? "refused" : `rows ${(r.data as unknown[] | null)?.length ?? 0}`));
      console.log(`${who}: start ${refused[0]}, end ${refused[1]}, read ${refused[2]}, add ${refused[3]}, lengthen own ${refused[4]}, see others ${refused[5]}`);
      expect(refused.slice(0, 4)).toEqual(["refused", "refused", "refused", "refused"]);
      expect(["refused", "rows 0"]).toContain(refused[4]);
      expect(["refused", "rows 0"]).toContain(refused[5]);
    }
    expect((await seenBy("never")).until?.slice(0, 10)).toBe("2027-01-02");
  });
});
