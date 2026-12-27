// A given Pro beside a paid Plus.
//
// The fault, found on 2026-12-27 and live then. A gift or a comp of Pro writes pro_until. The next renewal of their OWN
// Plus writes the store's name beside it. At the renewal after that, "nobody pays twice" (lib/premium/lifetimeBilling.ts,
// paysForProAhead) reads the given Pro as one they pay for: RevenueCat is asked to refund and end their Plus, and they are
// written to. And from the first renewal on, "your payment failed" is no longer sent to them.
//
// The first part must hold once it is mended, whichever way: a door that refuses such a gift passes, if it says why and
// changes nothing, but what was given before the mend must be safe too. The second part holds today and must go on.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> pro-beside-plus
import { randomUUID } from "node:crypto";
import { asked, call, check, claim, end, faults, gift, later, mails, note, person, plan, revenuecatSilent, rows, session, sql, store, wait } from "./lib.mjs";

const SHOPS = { Google: "PLAY_STORE", Apple: "APP_STORE", "the website": "RC_BILLING" }; const WORD = { PLAY_STORE: "google", APP_STORE: "apple", RC_BILLING: "stripe" };
const at = (days) => `now() + interval '${days} days'`; const days = (iso) => (iso ? Math.round((Date.parse(iso) - Date.now()) / 864e5) : 0);
const owner = await session(await person("Owner Example", { email: "owner@example.com" }));
await faults([]);

// What the code before the mend left behind, written as it wrote it.
const left = (p, source, plus, pro) => sql(`update public.entitlements set plus_source = '${source}', plus_until = ${at(plus)}, pro_until = ${at(pro)} where user_id = '${p.id}'`);
const opened = async (p) => { const g = await gift(p, { tier: "pro" }); await sql(`update public.gifts set claimed_at = now() where id = '${g}'`); };
const WAYS = {
  "a gift opened before the mend": async (p) => { await opened(p); await left(p, "gift", 110, 90); },
  "the same, and renewed once since": async (p, shop) => { await opened(p); await left(p, WORD[shop], 20, 90); },
  "a comp from before the mend": (p) => left(p, "comp", 90, 90),
  "the same comp, renewed once since": (p, shop) => left(p, WORD[shop], 20, 90),
  "a gift made and opened now": async (p) => {
    const was = await plan(p); const r = await call("/api/admin/gifts", { body: { email: p.email, tier: "pro", days: 90, giftId: randomUUID() }, as: owner });
    const [g] = await rows(`select id from public.gifts where user_id = '${p.id}'`); if (g) { const c = await claim(p, g.id); if (c.status !== 200) return `the claim answered ${c.status}: ${c.text.slice(0, 120)}`; return null; }
    p.refused = r.json?.error ?? null; return p.refused && JSON.stringify(await plan(p)) === JSON.stringify(was) ? null : `no gift was made, and it said ${r.status} ${r.text.slice(0, 120)}`;
  },
  "a comp made now": async (p) => {
    const was = await plan(p); const r = await call("/api/admin/subscriptions/comp", { body: { email: p.email, tier: "pro", days: 90 }, as: owner });
    if (r.status === 200) return null; p.refused = r.json?.error ?? null; return p.refused && JSON.stringify(await plan(p)) === JSON.stringify(was) ? null : `refused, with ${r.status} ${r.text.slice(0, 120)}`;
  },
};
const all = []; const add = (what, shop, start, more = {}) => all.push({ what, shop, start, ...more });
for (const [name, shop] of Object.entries(SHOPS)) {
  for (const [way, give] of Object.entries(WAYS)) add(`pays for Plus through ${name}; ${way}`, shop, async (p) => { await store(p, "INITIAL_PURCHASE", 20, { shop }); return give(p, shop); }, { safe: true });
  add(`has no plan; a gift of Pro, opened; then buys Plus through ${name}`, shop, async (p) => { const g = await gift(p, { tier: "pro" }); await claim(p, g); await store(p, "INITIAL_PURCHASE", 20, { shop }); }, { safe: true });
  add(`pays for Plus through ${name}, and was given nothing`, shop, async (p) => { await store(p, "INITIAL_PURCHASE", 20, { shop }); }, { alone: true });
  // What must stay: they do pay for both.
  add(`pays for Pro and for Plus through ${name}`, shop, async (p) => { await store(p, "INITIAL_PURCHASE", 20, { shop }); await store(p, "INITIAL_PURCHASE", 365, { shop, pro: true }); }, { twice: true });
}
add("pays for Pro through Apple and for Plus through Google", "PLAY_STORE", async (p) => { await store(p, "INITIAL_PURCHASE", 20); await store(p, "INITIAL_PURCHASE", 365, { shop: "APP_STORE", pro: true }); }, { twice: true });
add("was given Pro, and then bought Pro through Google beside their Plus", "PLAY_STORE", async (p) => { await store(p, "INITIAL_PURCHASE", 20); await opened(p); await left(p, "gift", 110, 90); await store(p, "INITIAL_PURCHASE", 365, { pro: true }); }, { twice: true });
add("has Plus for life, and a Plus through Google", "PLAY_STORE", async (p) => { await store(p, "INITIAL_PURCHASE", 20); await sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`); }, { twice: true });

// Everybody lives the same eighty days: the plan, what was given, then three renewals of their Plus, then a card that fails.
const each = async (f, list = all) => { const q = [...list]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const x = q.shift(); try { await f(x); } catch (e) { x.wrong ??= String(e).split("\n")[0].slice(0, 200); } } })); };
const wrote = async (p) => (await mails()).filter((m) => [m.body.to].flat().includes(p.email)).map((m) => m.body.subject); const took = async (p) => (await asked()).filter((c) => c.method === "POST" && c.path.includes(p.id.slice(0, 8))).map((c) => c.path.replace("/actions", "").split("/").slice(-2).join("/").replace(/^(GPA\.|sub_)(\d)[^/]*/, "$1$2"));
await each(async (x) => { x.p = await person("Reader Example"); x.wrong = (await x.start(x.p)) ?? undefined; });
await wait(2500); for (const x of all) x.before = [(await wrote(x.p)).length, (await took(x.p)).length];
const renew = (x) => store(x.p, "RENEWAL", 30, { shop: x.shop });
await later(20); await each(renew); await wait(1500);
await later(30); await each(renew); await wait(1500);
await later(30); await each(renew); await wait(2500);
for (const x of all) { x.wrote = (await wrote(x.p)).slice(x.before[0]); x.took = (await took(x.p)).slice(x.before[1]); x.has = await plan(x.p); }
await each((x) => store(x.p, "BILLING_ISSUE", 30, { shop: x.shop })); await wait(2500);
for (const x of all) x.failed = (await wrote(x.p)).slice(x.before[0] + x.wrote.length);

const CHARGE = /charge/i; const PAYMENT = /renewal did not go through/i; const list = (a) => a.join(", ") || "nothing";
console.log("\nWhat must hold once it is mended\n");
for (const x of all.filter((y) => y.safe)) {
  const faulty = []; if (x.wrong) faulty.push(x.wrong);
  if (x.took.length) faulty.push(`RevenueCat was asked for ${list(x.took)}, their own Plus`); if (x.wrote.some((s) => CHARGE.test(s))) faulty.push(`they were written "${x.wrote.find((s) => CHARGE.test(s))}"`);
  if (days(x.has?.plus_until) < 30) faulty.push(`their Plus has ${days(x.has?.plus_until)} days, and they paid for 30`); if (!x.refused && days(x.has?.pro_until) !== 10) faulty.push(`the Pro given has ${days(x.has?.pro_until)} days left of 10`);
  if (!x.failed.some((s) => PAYMENT.test(s))) faulty.push("their card failed, and no email told them");
  check(!faulty.length, `${x.what}${x.refused ? ` (refused: "${x.refused}")` : ""}: ${faulty.join("; ") || "three renewals later nothing is taken, and a failed card is told"}`);
}
console.log("\nWhat holds today and must go on\n");
for (const x of all.filter((y) => y.alone)) { // the measure's own check: were this wrong, the lines above would say nothing
  const faulty = x.wrong ? [x.wrong] : []; if (x.took.length) faulty.push(`RevenueCat was asked for ${list(x.took)}`); if (x.wrote.some((s) => CHARGE.test(s))) faulty.push("they were written of a second charge"); if (days(x.has?.plus_until) !== 30) faulty.push(`their Plus has ${days(x.has?.plus_until)} days of 30`);
  if (x.failed.filter((s) => PAYMENT.test(s)).length !== 1) faulty.push(`their card failed, and they were written ${list(x.failed)}`); check(!faulty.length, `${x.what}: ${faulty.join("; ") || `three renewals, nothing taken; a failed card is told once ("${x.failed[0]}")`}`);
}
for (const x of all.filter((y) => y.twice)) {
  const faulty = x.wrong ? [x.wrong] : []; const google = x.shop === "PLAY_STORE", apple = x.shop === "APP_STORE";
  const right = apple ? x.took.length === 0 : x.took.length > 0 && x.took.every((t) => (google ? t === "purify_plus/revoke" : t === "sub_0/refund")); if (!right) faulty.push(`RevenueCat was asked for ${list(x.took)}`);
  if (!x.wrote.some((s) => CHARGE.test(s))) faulty.push(`no email told them of the charge (${list(x.wrote)})`); if (x.failed.length) faulty.push(`their second card failed, and they were asked to pay again: ${list(x.failed)}`);
  check(!faulty.length, `${x.what}: ${faulty.join("; ") || `the second charge is ${apple ? "told, with Apple's own way to ask for it back" : `refunded (${[...new Set(x.took)].join(", ")}), and told`}; no email asks them to pay again`}`);
}
{ // RevenueCat silent at the very moment: a given Pro must not be taken for a paid one then either.
  const p = await person("Reader Example"); await store(p, "INITIAL_PURCHASE", 20); await left(p, "google", 20, 90); await wait(2000); await revenuecatSilent(true); const n = (await wrote(p)).length; await store(p, "RENEWAL", 50); await wait(2500); await revenuecatSilent(false);
  const w = (await wrote(p)).slice(n); check(!w.some((s) => CHARGE.test(s)), `RevenueCat does not answer when a member with a given Pro is renewed: ${w.length ? `they were written "${w.join('", "')}"` : "nobody is told of a second charge"}`);
}
{ // The day's margin: a store's step down from Pro to Plus is no second charge.
  const p = await person("Reader Example"); await store(p, "INITIAL_PURCHASE", 0.5, { pro: true }); await wait(2000); await store(p, "RENEWAL", 30); await wait(2000); const t = await took(p); check(!t.length, `${t.length ? `RevenueCat was asked for ${list(t)}: ` : ""}a member who steps down from Pro to Plus on Pro's last day keeps the Plus they paid for`);
}
note("Nothing left this machine: every call was answered by bench.mjs, every email was caught, every person is made up.");
end();
