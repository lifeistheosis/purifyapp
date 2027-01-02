// The first hour after the mend is live (F-53, part 1), on a made-up copy of that day, on a true Postgres with every
// migration. The rows stand as the code before left them, with the words and the gifts behind them. Then the look comes
// by, in front of the day's emails, as it will: who is written, and who is left alone to the letter? It comes by once
// more. And then each store speaks again.
//
//   CRON_SECRET=rehearsal node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> ../../gift-days/trial/first-look [--built]
//   WITHOUT GIFT_DAYS: the gifts count from the very moment that the code names (COUNTS_FROM), as on the website.
//   The days below are counted from that moment: -7 is a week before it. It can be run from December 31, 2026 on.
import { readFileSync } from "node:fs";

const { call, check, end, happens, logged, note, person, plan, rows, say, sql, tell, wrote } = await import(new URL("lib.mjs", new URL(process.env.LIB ?? "../../gift/check/", import.meta.url)));

if (process.env.GIFT_DAYS) { console.log("Leave GIFT_DAYS out: this trial is of the moment that the code itself names"); process.exit(2); }
const DAY = 864e5;
const [year, month, day, hour] = readFileSync(`${process.env.TREE}/lib/gifts/days.server.ts`, "utf8").match(/COUNTS_FROM = Date\.UTC\((\d+), (\d+), (\d+), (\d+)\)/).slice(1).map(Number);
const FROM = Date.UTC(year, month, day, hour), at = (d) => new Date(FROM + d * DAY).toISOString(), now = (Date.now() - FROM) / DAY;
if (now < 4.1) { console.log("Some of what these lives tell has not happened yet: run it from December 31, 2026 on"); process.exit(2); }

const q = (v) => (v === null || v === undefined ? "null" : typeof v === "string" ? `'${v}'` : String(v));
const put = (table, row) => sql(`begin; set local session_replication_role = replica; insert into public.${table} (${Object.keys(row).join(", ")}) values (${Object.values(row).map(q).join(", ")}); commit;`);
const look = async () => { const r = await call("/api/cron/lifecycle", { method: "GET", headers: { "x-cron-secret": process.env.CRON_SECRET ?? "" }, timeout: 240_000 }); if (r.status !== 200) throw new Error(`the look was answered ${r.status}: CRON_SECRET=rehearsal before the command`); };
const name = (pro) => (pro ? "purify_pro" : "purify_plus");

/** A word of Google's as it was kept: of a plan that is paid from day `from` to day `to`. */
const kept = (type, on, { pro = false, from, to, reason = null }) => ({ type, store: "PLAY_STORE", environment: "PRODUCTION", period_type: "NORMAL", product_id: name(pro), reason, event_at: at(on), purchased_at: at(from), expires_at: at(to), created_at: at(on + 0.001) });
/** And one that comes now, through the website's own door. */
const speaks = async (p, type, { pro = false, from, to, reason }) => {
  const r = await tell(await happens(p, type, at(to), { pro, start: FROM + from * DAY, more: reason ? { cancel_reason: reason } : {} }));
  if (r.status !== 200) throw new Error(`${type} was answered ${r.status} ${r.text.slice(0, 160)}`);
};
const OFF = "UNSUBSCRIBE", GOOD = "2999-12-30T00:00:00.000Z";

/**
 * Each of them: their gifts, what Google has said, their row, what the look makes of it (`is`; without it the row stays
 * to the letter), and what Google says next, with what their row says then.
 */
const PEOPLE = [
  { who: "pays on, and the renewal of day 4 took their 90 days", gifts: [[90, -7]], words: [["RENEWAL", 4, { from: 4, to: 370 }]], row: { to: 370, name: "google", renews: true },
    next: [["CANCELLATION", { from: 4, to: 370, reason: OFF }, { to: 460, name: "gift", renews: false }]] },
  { who: "turned the renewal off on day 3, and that took their 90 days", gifts: [[90, -7]], words: [["CANCELLATION", 3, { from: -300, to: 66, reason: OFF }]], row: { to: 66, name: "google", renews: false }, is: { to: 156, name: "gift", renews: false },
    next: [["UNCANCELLATION", { from: -300, to: 66 }, { to: 66, name: "google", renews: true }], ["CANCELLATION", { from: -300, to: 66, reason: OFF }, { to: 156, name: "gift", renews: false }]] },
  { who: "turned it off two days before the gifts count", gifts: [[90, -7]], words: [["CANCELLATION", -2, { from: -300, to: 66, reason: OFF }]], row: { to: 66, name: "google", renews: false },
    next: [["UNCANCELLATION", { from: -300, to: 66 }, { to: 66, name: "google", renews: true }], ["CANCELLATION", { from: -300, to: 66, reason: OFF }, { to: 66, name: "google", renews: false }]] },
  { who: "their plan ended on day 1", gifts: [[90, -7]], words: [["EXPIRATION", 1, { from: -365, to: 1, reason: OFF }]], row: { to: 1, name: "google", renews: false }, is: { to: 91, name: "gift", renews: false },
    next: [["INITIAL_PURCHASE", { from: now, to: now + 30 }, { to: now + 30, name: "google", renews: true }], ["CANCELLATION", { from: now, to: now + 30, reason: OFF }, { to: 91 + 30, name: "gift", renews: false }]] },
  { who: "opened the gift on day 2, and bought on day 3", gifts: [[90, 2]], words: [["INITIAL_PURCHASE", 3, { from: 3, to: 369 }]], row: { to: 369, name: "google", renews: true },
    next: [["CANCELLATION", { from: 3, to: 369, reason: OFF }, { to: 369 + 89, name: "gift", renews: false }]] },
  { who: "pays for Plus, and has a Pro that was given", gifts: [[90, -7, "pro"]], words: [["RENEWAL", 4, { from: 4, to: 370 }]], row: { to: 370, name: "google", renews: true, pro: 83 },
    next: [["CANCELLATION", { from: 4, to: 370, reason: OFF }, { to: 370, name: "google", renews: false, pro: 83 }]] },
  { who: "pays for Pro, and the renewal took the Pro that was given", gifts: [[30, -7, "pro"]], words: [["RENEWAL", 4, { pro: true, from: 4, to: 370 }]], row: { to: 370, name: "google", renews: true, pro: 370 },
    next: [["CANCELLATION", { pro: true, from: 4, to: 370, reason: OFF }, { to: 400, name: "gift", renews: false, pro: 400 }]] },
  { who: "has a Plus that he gave by hand", gifts: [[30, 1]], words: [], row: { to: 200, name: "comp", renews: null } },
  { who: "has Plus for good, from before the paywall", gifts: [[30, 1]], words: [], row: { to: GOOD, name: "legacy", renews: null } },
  { who: "opened a gift, and it was never written (F-54)", gifts: [[30, 2]], words: [], row: null, is: { to: 32, name: "gift", renews: false } },
  { who: "opened one before the words were kept, and a store is named", gifts: [[90, -60]], words: [], row: { to: 200, name: "google", renews: true } },
  { who: "used theirs up", gifts: [[7, -20]], words: [], row: { to: -13, name: "gift", renews: null } },
  { who: "uses it now", gifts: [[400, -7]], words: [], row: { to: 393, name: "gift", renews: null } },
  { who: "uses it now, with the free week on the end of it", gifts: [[400, -7]], week: [7, -2], words: [], row: { to: 400, name: "gift", renews: null } },
  { who: "their card fails since day 4, kept before the mend with the day paid to", gifts: [[400, -7]], words: [["BILLING_ISSUE", 4, { from: -362, to: 4 }]], row: { to: 20, name: "google", renews: true, card: 4 }, is: { to: 404, name: "gift", renews: false, card: 4 },
    next: [["RENEWAL", { from: 4, to: 370 }, { to: 370, name: "google", renews: true, card: null }], ["CANCELLATION", { from: 4, to: 370, reason: OFF }, { to: 770, name: "gift", renews: false, card: null }]] },
  { who: "a renewal was due on day 3, and no word of it came", gifts: [[90, -7]], words: [["INITIAL_PURCHASE", -28, { from: -28, to: 3 }]], row: { to: 3, name: "google", renews: true }, is: { to: 93, name: "gift", renews: false },
    next: [["RENEWAL", { from: 3, to: 369 }, { to: 369, name: "google", renews: true }], ["CANCELLATION", { from: 3, to: 369, reason: OFF }, { to: 459, name: "gift", renews: false }]] },
  { who: "pays, and has no gift", gifts: [], words: [["RENEWAL", 4, { from: 4, to: 370 }]], row: { to: 370, name: "google", renews: true },
    next: [["CANCELLATION", { from: 4, to: 370, reason: OFF }, { to: 370, name: "google", renews: false }]] },
  { who: "has no gift, and their card fails", gifts: [], words: [["BILLING_ISSUE", 4, { from: -362, to: 4 }]], row: { to: now + 10, name: "google", renews: true, card: 4 },
    next: [["RENEWAL", { from: 4, to: 370 }, { to: 370, name: "google", renews: true, card: null }]] },
];

const moment = (d) => (typeof d === "string" ? d : at(d));
const near = (iso, d) => (d === null ? iso === null : !!iso && Math.abs(Date.parse(iso) - Date.parse(moment(d))) < 0.02 * DAY);
const has = (row, { to, name: of, pro = null, renews, card }) => !!row && near(row.plus_until, to) && row.plus_source === of && near(row.pro_until, pro) && row.auto_renew === renews && (card === undefined || near(row.billing_issue_at, card));
/** All that stands on a row, to the letter. */
const whole = async (p) => (await rows(`select * from public.entitlements where user_id = '${p.id}'`))[0] ?? null;

for (const x of PEOPLE) {
  x.p = await person("Reader Example");
  for (const [days, on, tier = "plus"] of x.gifts) await put("gifts", { user_id: x.p.id, tier, days, created_at: at(on - 1), claimed_at: at(on), created_by_email: "owner@example.com" });
  for (const [i, w] of x.words.entries()) await put("plus_events", { event_id: `${x.p.id}-${i}`, user_id: x.p.id, ...kept(...w) });
  if (x.week) await put("plus_weeks", { offer: "a-made-up-week", user_id: x.p.id, kind: "added", days: x.week[0], starts_at: at(x.week[1]), ends_at: moment(x.row.to), had_row: true, settled_at: at(x.week[1]) });
  const r = x.row;
  if (r) await put("entitlements", { user_id: x.p.id, plus_until: moment(r.to), plus_source: r.name, pro_until: r.pro === undefined ? null : at(r.pro), auto_renew: r.renews, billing_issue_at: r.card === undefined ? null : at(r.card), updated_at: at(Math.min(now - 1, Math.max(-1, ...x.words.map((w) => w[1]), ...x.gifts.map((g) => g[1])))) });
  x.before = await whole(x.p);
}

console.log(`\nThe first look, ${now.toFixed(1)} days after the gifts begin to count\n`);
await look();
for (const x of PEOPLE) {
  x.after = await whole(x.p);
  const log = await logged(x.p, "gift.days"), letters = (await wrote(x.p)).filter((s) => /has ended|ends (on|in)|come back/i.test(s));
  if (x.is) check(has(x.after, x.is) && log.length === 1 && !letters.length, `${x.who}: written, once, and told of no end: ${say(x.after)}${letters.length ? ` (${letters.join("; ")})` : ""}`);
  else check(JSON.stringify(x.after) === JSON.stringify(x.before) && !log.length, `${x.who}: left alone, to the letter: ${say(x.after)}`);
}

console.log("\nThe look comes by again, and then each store speaks\n");
await look();
let again = 0;
for (const x of PEOPLE) if (JSON.stringify(await whole(x.p)) !== JSON.stringify(x.after)) again += 1;
check(!again, `the second look writes nobody: ${again} of ${PEOPLE.length}`);
for (const x of PEOPLE)
  for (const [type, is, then] of x.next ?? []) {
    await speaks(x.p, type, is);
    const row = await plan(x.p);
    check(has(row, then), `${x.who}; then ${type}${is.reason ? " (turned off)" : ""}: ${say(row)}${has(row, then) ? "" : `, where it should say ${JSON.stringify(then)}`}`);
  }
note("days are said from today");
end();
