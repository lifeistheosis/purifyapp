// F-66: a gift is opened as word of a store lands on the same member's row, or as another gift of theirs is opened.
// However the two cross, the row must end as one of the two orders leaves it when nothing crosses, and never as a third
// thing. So nothing they just paid for is written off, nothing that was refunded comes back, and the gift's days are
// there once, or were written over by a store that spoke after them (F-53).
//   store   every pair of a member, a word and a gift: the word at seven distances from the tap, and in the middle of
//           each step of the opening, three of them with the answer slow or lost
//   gifts   two gifts of theirs, opened in the same moment
//   node run.mjs <the tree> gift-door[:part]
import { check, claim, claimedAt, DAYS, daysFrom, end, fault, faults, GIFT, gift, happens, MARK, note, person, plan, say, sql, store, tell, wait } from "./lib.mjs";

const part = process.argv[2]; const on = (p) => !part || part === p;
const [GOOGLE, APPLE, WEB] = ["PLAY_STORE", "APP_STORE", "RC_BILLING"];
const buys = (shop, days, pro = false) => ({ make: (p) => store(p, "INITIAL_PURCHASE", days, { shop, pro }), has: { shop, pro } });
/** What they have before. `has`: a plan of a store that can be renewed or refunded. */
const MEMBER = {
  "who never had a plan": { make: async () => {} },
  "with 12 days of Plus through Google": buys(GOOGLE, 12),
  "with 300 days of Plus through the App Store": buys(APPLE, 300),
  "with 12 days of Pro through the website": buys(WEB, 12, true),
  "with 300 days of Pro through Google": buys(GOOGLE, 300, true),
  "with 20 days of an earlier gift": { make: async (p) => claim(p, await gift(p, { days: 20 })) },
  "with Plus for life": { make: (p) => sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`) },
  "with Plus given for good": { make: (p) => sql(`insert into public.entitlements (user_id, plus_until, plus_source) values ('${p.id}', '2099-12-31', 'legacy')`) },
};
const WORD = {
  "a year of Pro is bought": { of: () => true, says: (p, { has }) => happens(p, "INITIAL_PURCHASE", 365, { shop: has?.shop === GOOGLE ? WEB : GOOGLE, pro: true }) },
  "a month of Pro is bought": { of: (m) => !m.has?.pro, says: (p, { has }) => happens(p, "INITIAL_PURCHASE", 30, { shop: has?.shop ?? WEB, pro: true }) },
  "a year of Plus is bought": { of: (m) => !m.has, says: (p) => happens(p, "INITIAL_PURCHASE", 365, { shop: GOOGLE }) },
  "their plan is renewed": { of: (m) => m.has, says: (p, { has }) => happens(p, "RENEWAL", 42, has) },
  "their plan is refunded": { of: (m) => m.has, says: (p, { has }) => happens(p, "EXPIRATION", -0.0001, { ...has, known: { refunded: true }, more: { expiration_reason: "CUSTOMER_SUPPORT" } }) },
};
const READ = { method: "GET", path: "^/rest/v1/entitlements$" }; const T = 600;
const STEP = {
  "the plan is read slowly": { ...READ, ms: T }, "the plan's answer is slow": { ...READ, late: T }, "the gift is read slowly": { ...GIFT, ms: T },
  "it is marked slowly": { ...MARK, ms: T }, "it is marked, the answer slow": { ...MARK, late: T }, "it is marked, the answer slow and lost": { ...MARK, late: T, when: "after", how: "drop" },
  "its days are written slowly": { ...DAYS, ms: T }, "its days are written, the answer slow": { ...DAYS, late: T }, "its days are written, the answer slow and lost": { ...DAYS, late: T, when: "after", how: "drop" },
};
const WAYS = [...[-60, 0, 15, 35, 60, 100, 180].map((gap) => ({ gap, how: `${gap} ms after the tap` })), ...Object.entries(STEP).map(([how, f]) => ({ gap: 300, how, f }))];
const each = async (list, one, wide = 6) => { const queue = [...list]; await Promise.all(Array.from({ length: wide }, async () => { while (queue.length) await one(queue.shift()); })); };
const near = (a, b) => (a === null || b === null ? a === b : Math.abs(daysFrom(a) - daysFrom(b)) < 0.005);
const same = (a, b) => (!a || !b ? a === b : near(a.plus_until, b.plus_until) && near(a.pro_until, b.pro_until) && ["plus_source", "auto_renew", "is_supporter"].every((k) => a[k] === b[k]));
const calm = () => wait(1100); // what the webhook does once it has answered

/** One pair: both orders with nothing crossing, then every way to cross. `second(p)`: what else happens, ready to go. */
async function pair(member, tier, second, wide) {
  const fresh = async () => { const p = await person("Reader Example"); await MEMBER[member].make(p); await calm(); const g = await gift(p, { tier, days: 90 }); return { p, g, go: await second(p) }; };
  const right = await Promise.all([0, 1].map(async (first) => { const { p, g, go } = await fresh(); if (first) { await go(); await calm(); await claim(p, g); } else { await claim(p, g); await go(); } await calm(); return plan(p); }));
  if (right.includes(null)) throw new Error(`with nothing crossing, ${member} has no row`);
  const bad = []; let again = 0;
  await each(WAYS, async (way) => {
    const { p, g, go } = await fresh(); if (way.f) await fault({ ...way.f, times: 1, about: p.id });
    const [a, b] = await Promise.all([wait(Math.max(0, -way.gap)).then(() => claim(p, g)), wait(Math.max(0, way.gap)).then(go)]); if (way.f) await fault({ ...way.f, times: 0, about: p.id });
    if (!(await claimedAt(g))) { again += 1; await claim(p, g); } // It says so and waits: they tap once more.
    if (b.status >= 500) { again += 1; await go(); } // Refused, a store's word comes again, and a gift is tapped again.
    await calm(); const is = await plan(p); if (!right.some((r) => same(r, is))) bad.push({ how: way.how, is, said: `${a.status} and ${b.status}` });
  }, wide);
  return { right, bad, again };
}
const tells = (rs) => rs.map(say).filter((x, i, all) => all.indexOf(x) === i).join(", or ");
await faults([]);
// The site has read its own code. A site that answers nobody leaves every row alike, so every line below would pass: it must have opened this gift and taken this word.
{ const p = await person("Reader Example"); const g = await gift(p, { days: 90 }); const a = await claim(p, g); const b = await tell(await happens(p, "INITIAL_PURCHASE", 30, { pro: true })); await calm(); const is = await plan(p); if (a.status !== 200 || b.status !== 200 || !is?.pro_until || !(await claimedAt(g))) { console.log(`The site does not work: the gift ${a.status}, the word ${b.status}, the row ${say(is)}`); process.exit(2); } }

const sum = { of: 0, bad: 0, again: 0 };
const line = (what, { right, bad, again }) => { sum.of += WAYS.length; sum.bad += bad.length; sum.again += again; check(!bad.length, `${what}: ${WAYS.length - bad.length} of ${WAYS.length} end as one of the two orders would (${tells(right)})${bad.length ? `. Not: ${bad.slice(0, 3).map((b) => `${b.how}: ${say(b.is)} (${b.said})`).join("; ")}` : ""}`); };
if (on("store")) for (const [who, m] of Object.entries(MEMBER)) for (const [what, w] of Object.entries(WORD)) if (w.of(m)) for (const tier of ["plus", "pro"])
  line(`a member ${who}, ${what} as a gift of ${tier === "pro" ? "Pro" : "Plus"} is opened`, await pair(who, tier, async (p) => { const e = await w.says(p, m); return () => tell(e); }, 6));
if (on("gifts")) for (const who of ["who never had a plan", "with 12 days of Plus through Google", "with 300 days of Pro through Google", "with 20 days of an earlier gift"]) for (const [a, b] of [["plus", "plus"], ["pro", "pro"], ["plus", "pro"], ["pro", "plus"]])
  line(`a member ${who}, a gift of ${b === "pro" ? "Pro" : "Plus"} opened as one of ${a === "pro" ? "Pro" : "Plus"} is`, await pair(who, a, async (p) => { const g = await gift(p, { tier: b, days: 30 }); return () => claim(p, g); }, 6));
note(`${sum.of - sum.bad} of ${sum.of} crossings left what one of the two orders leaves; ${sum.again} times one of the two was told "not now", and did it again`);
end();
