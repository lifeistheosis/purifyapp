// Somebody who steps up from Plus is not leaving (audit F-64), through the website's own webhook and its own emails of the
// day, on a real Postgres with every migration. Every person is made up, and RevenueCat is played by bench.mjs.
//
//   up     eight pairs of stores: Pro on top of a Plus, which is turned off, and the store's word of that comes. Nobody is
//          asked why they leave, nor told two days before Pro renews that it ends
//   off    the same, and then they do turn Pro off: asked once, and told
//   given  the Pro was a gift, and they turn their Plus off: asked once
//   life   Plus for life takes the place of a Plus, which is turned off: nobody is asked
//   alone  a Plus turned off, with nothing above it: asked once, and told, as ever
//   CRON_SECRET=rehearsal node run.mjs <the tree> not-leaving
import { call, check, claim, end, faults, gift, happens, later, note, person, plan, sql, tell, took, wait, wrote } from "./lib.mjs";

if (!process.env.CRON_SECRET) { console.log("put CRON_SECRET=rehearsal before the command: the day's emails are asked for at their own door"); process.exit(2); }
await faults([]);
const GOOGLE = "PLAY_STORE", APPLE = "APP_STORE", WEB = "RC_BILLING"; const NAME = { [GOOGLE]: "Google", [APPLE]: "Apple", [WEB]: "the website" }; const SHOPS = Object.keys(NAME);
const PAIRS = SHOPS.flatMap((plus) => SHOPS.filter((pro) => plus !== APPLE || pro !== APPLE).map((pro) => [plus, pro]));
const WHY = "Would you tell us why?", ENDS = /\bends\b/i;
const word = async (p, type, until, how) => { const r = await tell(await happens(p, type, until, how)); if (r.status !== 200) throw new Error(`${type} was answered ${r.status}: ${r.text.slice(0, 120)}`); };
const buy = (p, shop, until, how = {}) => word(p, "INITIAL_PURCHASE", until, { shop, ...how });
/** Its renewal is turned off, by them or by us, and the store sends word of it. */
const off = (p, shop, until, how = {}) => word(p, "CANCELLATION", until, { shop, more: { cancel_reason: "UNSUBSCRIBE" }, ...how });

const cases = []; const add = (group, what, steps, asked, told, renews) => cases.push({ group, what, steps, asked, told, renews });
for (const [plus, pro] of PAIRS) {
  const up = { 0: (p) => buy(p, plus, 30), 10: async (p, x) => { await buy(p, pro, 30, { pro: true, start: 1 }); await wait(2_000); x.took = await took(p); await off(p, plus, 20); } };
  add("up", `Plus through ${NAME[plus]}, Pro through ${NAME[pro]}`, up, 0, 0, true);
  if (plus !== pro) add("off", `Plus through ${NAME[plus]}, Pro through ${NAME[pro]}, turned off a day later`, { ...up, 11: (p) => off(p, pro, 29, { pro: true, start: 1 }) }, 1, 1, false);
}
for (const shop of SHOPS) {
  add("given", `Plus through ${NAME[shop]}, and a gift of Pro`, { 0: (p) => buy(p, shop, 30), 10: async (p) => { const r = await claim(p, await gift(p, { tier: "pro", days: 90 })); if (r.status !== 200) throw new Error(`the gift was answered ${r.status}`); await off(p, shop, 20); } }, 1, 0, false);
  add("life", `Plus through ${NAME[shop]}, then Plus for life`, { 0: (p) => buy(p, shop, 30), 10: async (p) => { await sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`); await off(p, shop, 20); } }, 0, 0);
  add("alone", `Plus through ${NAME[shop]}, turned off`, { 0: (p) => buy(p, shop, 40), 10: (p) => off(p, shop, 30) }, 1, 1, false);
}
const each = (todo, f) => Promise.all(todo.map(async (x) => { try { await f(x); } catch (e) { x.wrong ??= String(e.message ?? e).slice(0, 200); } }));
await each(cases, async (x) => { x.p = await person("Reader Example"); });
let now = 0; let ran = 0;
for (const day of [0, 10, 11, 12, 38.5]) {
  if (day > now) { await later(day - now); await sql(`update public.plus_events set ${["created_at", "event_at", "purchased_at", "expires_at"].map((c) => `${c} = ${c} - interval '${day - now} days'`).join(", ")}`); } now = day;
  await each(cases.filter((x) => x.steps[day]), (x) => x.steps[day](x.p, x)); await wait(2_000);
  if (day < 10) continue;
  // The day's emails, twice: what is sent once stays once.
  for (const _ of [1, 2]) { const r = await call("/api/cron/lifecycle", { method: "GET", headers: { "x-cron-secret": process.env.CRON_SECRET }, timeout: 180_000 }); if (r.status === 200) ran += 1; else note(`the day's emails were answered ${r.status}: ${r.text.slice(0, 300)}`); }
}
check(ran === 8, `the day's emails went out on four days, twice each (${ran} of 8 runs went well)`);
await each(cases, async (x) => { x.row = await plan(x.p); x.wrote = await wrote(x.p); });
for (const group of [...new Set(cases.map((x) => x.group))]) {
  const mine = cases.filter((x) => x.group === group);
  const bad = mine.filter((x) => { const asked = x.wrote?.filter((s) => s === WHY).length, told = x.wrote?.filter((s) => ENDS.test(s)).length; x.why = x.wrong ?? [asked === x.asked ? "" : `asked why ${asked} times, and ${x.asked} is right`, told === x.told ? "" : `told that it ends ${told} times, and ${x.told} is right`, x.renews === undefined || x.row?.auto_renew === x.renews ? "" : `"renews" is ${x.row?.auto_renew} on their row`].filter(Boolean).join("; "); return x.why; });
  check(!bad.length, `${group}: ${mine.length - bad.length} of ${mine.length} as they should be`); for (const x of bad) console.log(`        ${x.what}: ${x.why}`);
}
note(`every subject that was sent: ${[...new Set(cases.flatMap((x) => x.wrote ?? []))].join(" | ")}`);
note("Nothing left this machine: every call was answered by bench.mjs, every email was caught, every person is made up.");
end();
