// When RevenueCat cannot say who pays for a Pro (the mend of F-58): silent, in error, too slow, or an answer that says nothing.
//
// A member who pays for Plus and was given Pro is renewed, the event comes twice, and then their card fails. Whatever
// RevenueCat answers, nothing of theirs may be given back or ended, the owner must hear once, and of the card they are told.
// One who truly pays for both: nothing is given back unasked either, and the owner hears once, so that somebody looks.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> cannot-say
import { check, end, happens, logged, mood, note, person, phone, plan, rung, stands, store, tell, took, wait, wrote } from "./lib.mjs";

const owner = await person("Owner Example", { email: "owner@example.com" }); await phone(owner);
const SHOPS = { Google: ["PLAY_STORE", "google"], Apple: ["APP_STORE", "apple"], "the website": ["RC_BILLING", "stripe"] };
const MOODS = ["503", "500", "wrong key", "too many questions", "slow", "hangs up", "words, not JSON", "no list", "an empty list", "never seen them", "no names", "names by number"];
const days = (iso) => (iso ? Math.round((Date.parse(iso) - Date.now()) / 864e5) : 0); const list = (a) => a.join(", ") || "nothing";
const LOOK = "Purify: a member's billing needs a look"; const CARD = "Your Plus renewal did not go through"; const NOT_CHECKED = "plus.charge_not_checked";

const all = [];
for (const how of MOODS) for (const [name, [shop, word]] of Object.entries(SHOPS)) all.push({ what: `RevenueCat: ${how}. Plus through ${name}, Pro was given`, how, shop, word, given: true });
for (const how of MOODS) all.push({ what: `RevenueCat: ${how}. Plus through Google, and they pay for Pro on the website`, how, shop: "PLAY_STORE", word: "google", given: false });
for (const how of ["503", "an empty list", "no names"]) all.push({ what: `RevenueCat's newer door: ${how}; the older one answers. Plus and Pro both paid through Google`, how, v1: null, shop: "PLAY_STORE", word: "google", given: false, pro: "PLAY_STORE", refunds: true });
for (const [name, [shop, word]] of Object.entries(SHOPS)) all.push({ what: `RevenueCat answers well. Plus through ${name}, Pro was given`, how: null, shop, word, given: true, well: true });

const q = [...all];
await Promise.all(Array.from({ length: 12 }, async () => { while (q.length) { const x = q.shift(); try {
  const p = (x.p = await person("Reader Example")); await stands(p, { source: x.word, plus: 0.1, pro: 90 });
  await happens(p, "RENEWAL", 0.1, { shop: x.shop }); if (!x.given) await happens(p, "INITIAL_PURCHASE", 200, { shop: x.pro ?? "RC_BILLING", pro: true });
  if (x.how) await mood(p, x.how, x.v1 === undefined ? x.how : x.v1); const patience = x.how === "slow" ? 18_000 : 2_500;
  const e = await happens(p, "RENEWAL", 30, { shop: x.shop }); const at = Date.now(); const one = await tell(e); x.answered = Date.now() - at; await wait(patience); const two = await tell(e); await wait(patience);
  x.status = [one.status, two.status]; x.took = await took(p); x.wrote = await wrote(p);
  await store(p, "BILLING_ISSUE", 30, { shop: x.shop }); await wait(patience); x.failed = (await wrote(p)).slice(x.wrote.length); x.has = await plan(p); x.log = await logged(p, NOT_CHECKED);
} catch (e) { x.wrong = String(e).split("\n")[0].slice(0, 200); } } }));

for (const x of all) {
  const f = x.wrong ? [x.wrong] : []; if (!x.wrong) {
    if (x.status.some((s) => s !== 200)) f.push(`the website answered ${x.status.join(" and ")}`); if (x.answered > 3000) f.push(`RevenueCat was kept waiting ${x.answered} ms for its answer`);
    if (x.refunds) { if (x.took.filter((t) => t === "revoke purify_plus").length !== 1 || x.took.some((t) => /pro/.test(t))) f.push(`asked for: ${list(x.took)}`); if (x.wrote.length !== 1 || !/refunded a charge/i.test(x.wrote[0])) f.push(`written: ${list(x.wrote)}`); if (x.failed.length) f.push(`asked to pay again: ${list(x.failed)}`); if (x.log.length) f.push("the owner was told it could not be checked"); }
    else {
      if (x.took.length) f.push(`RevenueCat was asked for ${list(x.took)}`); if (x.wrote.length) f.push(`they were written ${list(x.wrote)}`); if (x.failed.length !== 1 || x.failed[0] !== CARD) f.push(`their card failed, and they were written ${list(x.failed)}`);
      if (days(x.has?.plus_until) !== 30 || days(x.has?.pro_until) !== 90 || x.has?.plus_source !== x.word) f.push(`their row says plus ${days(x.has?.plus_until)}, pro ${days(x.has?.pro_until)}, ${x.has?.plus_source}`);
      if (x.log.length !== (x.well ? 0 : 1)) f.push(`written down for the owner ${x.log.length} times`);
    } }
  check(!f.length, `${x.what}: ${f.join("; ") || (x.refunds ? "their Plus is given back once, and they are told" : x.well ? "nothing is touched, nobody is rung, and a failed card is told" : "nothing is given back or ended; written down for him once; a failed card is told")}`);
}
const rings = await rung(); const looks = rings.filter((r) => r.title === LOOK); const want = all.filter((x) => !x.refunds && !x.well).length;
check(looks.length === want, `his phone rang ${looks.length} times for ${want} charges that could not be checked, each of which came twice`);
check(!rings.some((r) => /example\.com|reader-|[0-9a-f]{8}-[0-9a-f]{4}/i.test(`${r.title} ${r.body}`)), "no name, address or account on his lock screen");
for (const b of new Set(looks.map((r) => r.body))) note(`his phone: "${b}"`);
end();
