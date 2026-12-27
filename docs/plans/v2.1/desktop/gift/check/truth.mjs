// What he is told before a gift goes, held against what then happens. Each kind of reader is given Plus, and another like
// them Pro, through the admin's own door; they open it, and then their store says what it would say next.
//   an email, or "They pay for Plus. Pro runs beside it": the gift keeps its whole time. The first: nothing is charged.
//   The second also says that their store goes on charging them, so it must.
//   "They pay for their plan. A gift's days are lost": they are.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> truth [--built]
import { randomUUID } from "node:crypto";
import { call, check, claim, daysFrom, end, faults, gift, note, person, plan, say, session, sql, store } from "./lib.mjs";

await faults([]);
const owner = await person("Owner Example", { email: "owner@example.com" }); const as = await session(owner);
const A = { shop: "APP_STORE" }, W = { shop: "RC_BILLING" }, PRO = { ...A, pro: true };
const life = (p) => sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`);
const buys = (how, days = 12) => (p) => store(p, "INITIAL_PURCHASE", days, how); const renews = (how, days = 42) => (p) => store(p, "RENEWAL", days, how); const over = (how) => (p) => store(p, "EXPIRATION", -0.01, how);
const all = (...steps) => async (p) => { for (const s of steps) await s(p); };
/** make: how they came to it; next: the store's next word; charged: whether a store will charge them again for Plus or Pro. */
const KINDS = {
  "pays for Plus by Google": { make: buys({}), next: renews({}), charged: true },
  "pays for Plus by Apple": { make: buys(A), next: renews(A), charged: true },
  "pays for Plus by the website": { make: buys(W), next: renews(W), charged: true },
  "paid for Plus and has turned the renewal off": { make: all(buys(A), (p) => store(p, "CANCELLATION", 12, A)), next: over(A), charged: false },
  "is in a free trial of Plus": { make: buys({ ...A, period: "TRIAL", known: { status: "trialing" } }, 5), next: renews({ ...A, known: { status: "active" } }, 35), charged: true },
  "is in a free trial of Plus, turned off at once": { make: all(buys({ ...A, period: "TRIAL", known: { status: "trialing" } }, 5), (p) => store(p, "CANCELLATION", 5, { ...A, period: "TRIAL", known: { status: "trialing" } })), next: over(A), charged: false },
  "pays for Plus, the card failed and the store waits": { make: all(buys(A), (p) => store(p, "BILLING_ISSUE", 3, { ...A, known: { status: "in_grace_period" } })), next: renews({ ...A, known: { status: "active" } }, 33), charged: true },
  "pays for Pro": { make: buys(PRO), next: renews(PRO), charged: true },
  "paid for Pro and has turned the renewal off": { make: all(buys(PRO), (p) => store(p, "CANCELLATION", 12, PRO)), next: over(PRO), charged: false },
  "pays for Plus, and is in a free trial of Pro": { make: all(buys(A), buys({ ...PRO, period: "TRIAL", known: { status: "trialing" } }, 7)), next: renews({ ...PRO, known: { status: "active" } }, 37), charged: true },
  "pays for Plus, and their Pro is in its last day": { make: all(buys({}), buys(PRO, 0.4)), next: renews(PRO, 30), charged: true },
  "pays for Plus, and was given Pro before": { make: all(buys(A), async (p) => claim(p, await gift(p, { tier: "pro", days: 20 }))), next: renews(A), charged: true },
  "was given Plus by him": { make: (p) => sql(`select public.upsert_entitlement('${p.id}', false, now() + interval '47 days', 'comp', null)`), next: async () => {}, charged: false },
  "had a gift before": { make: async (p) => claim(p, await gift(p, { days: 20 })), next: async () => {}, charged: false },
  "had Plus, which ended": { make: all(buys(A), over(A)), next: async () => {}, charged: false },
  "has nothing": { make: async () => {}, next: async () => {}, charged: false },
  "has Plus for life": { make: life, next: async () => {}, charged: false },
  "has Plus for life, and an old Plus still renews": { make: all(buys(A), life), next: renews(A), charged: true },
  "has Plus for life, and pays for Pro": { make: all(life, buys(PRO)), next: renews(PRO), charged: true },
};
const only = process.argv[2]; const queue = Object.entries(KINDS).filter(([k]) => !only || k.includes(only)).flatMap(([kind, k]) => ["plus", "pro"].map((tier) => ({ kind, tier, ...k }))); const out = queue.map(() => null); let i = 0;
await Promise.all([0, 1, 2, 3, 4].map(async () => {
  while (i < queue.length) {
    const n = i++; const { kind, tier, make, next, charged } = queue[n];
    try {
      const p = await person("Reader Example"); await make(p); const body = { email: p.email, tier, days: 90, letter: true };
      const r = await call("/api/admin/gifts/letter", { body: { email: p.email, tier, days: 90 }, as }); const told = r.json?.why ?? (r.json?.html ? "email" : `${r.status}`);
      const id = randomUUID(); const g = await call("/api/admin/gifts", { body: { ...body, giftId: id }, as }); await claim(p, id); const was = await plan(p); await next(p); const is = await plan(p); const col = tier === "pro" ? "pro_until" : "plus_until";
      const stands = (daysFrom(is?.[col]) ?? -99) >= (daysFrom(was?.[col]) ?? 0) - 0.05; const sent = g.json?.letter;
      const wrong = told === "email" ? [!stands && "its days are lost", charged && "their store will charge them", sent !== "sent" && `the email: ${sent}`] : told === "pays-plus" ? [!stands && "its days are lost", !charged && "no store will charge them again", sent !== "none" && `the email: ${sent}`] : told === "pays" ? [stands && "its days are not lost", sent !== "none" && `the email: ${sent}`] : told === "for-life" ? [tier === "pro" && "Pro is added", sent !== "none" && `the email: ${sent}`] : [`told "${told}"`];
      out[n] = [!wrong.some(Boolean), `${kind}, given ${tier === "pro" ? "Pro" : "Plus"}: told "${told}"${wrong.some(Boolean) ? `, but ${wrong.filter(Boolean).join(", ")}` : ""} (opened: ${say(was)}; after the store's next word: ${say(is)})`];
    } catch (e) { out[n] = [false, `${kind}, ${tier}: threw ${e.message}`]; }
  }
}));
for (const x of out) check(...x);
note("a false word here is one he would read before he sends");
end();
