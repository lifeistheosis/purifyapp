// What he is told before a gift goes, at both of his doors, and what is true once it has gone: the mends of December 27.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> ../told [--built]
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { call, check, end, mails, person, revenuecatSilent, rows, session, sql, store, wait } from "./check/lib.mjs";
import { EVERY, checkMock, open, shut } from "./check/browser.mjs";

/** Since the second part of the mend of F-53 (../gift-days/) the days are kept, and he is told so while it is on (GIFT_DAYS). */
const KEPT = /"pays-lost"/.test(readFileSync(`${process.env.TREE}/lib/gifts/noLetter.ts`, "utf8")); const OFF = /^(off|0|no|false)$/i.test(process.env.GIFT_DAYS ?? "");
const PAYS = KEPT && !OFF
  ? "They pay for their plan. The gift waits for as long as that plan covers it, and none of its days are lost. No email goes with it."
  : "They pay for their plan. A gift's days are lost at their next renewal, or when they turn it off, so no email goes with it.";
/** The careful line's own name, which the server answers with. */
const PAID = KEPT && OFF ? "pays-lost" : "pays";
const BESIDE = "They pay for Plus. Pro runs beside it for its whole time, and their store goes on charging them for Plus. No email goes with it.";
const owner = await person("Owner Example", { email: "owner@example.com" }); const as = await session(owner);
const look = async (p, tier) => { const r = await call("/api/admin/gifts/letter", { body: { email: p.email, tier, days: 90 }, as }); return r.json?.why ?? (r.json?.html ? "the email" : `${r.status}`); };
const gifts = (p) => rows(`select tier, days from public.gifts where user_id = '${p.id}'`);
const letters = async (p) => (await mails()).filter((m) => [m.body.to].flat().includes(p.email) && /^A gift for you/.test(m.body.subject)).length;
// The admin wears one dark look of its own, whatever the reader's, and a mouse gets its smaller buttons: those two are not asked.
const rules = async (q, scope, at) => { const t = await checkMock(q, scope, { pixels: true, palettes: EVERY }); const bad = [...t.failures.filter((f) => f.check !== "palette" && !(f.check === "target" && / 1440$/.test(at))).map((f) => `${f.check} ${f.palette ?? ""} ${f.what} ${f.detail}`), ...t.unmeasured]; check(!bad.length, `${at}: the design rules, with pixels${bad.length ? `: ${bad.join("; ").slice(0, 900)}` : ""}`); };
const until = async (f, ms = 15_000) => { const t = Date.now() + ms; while (Date.now() < t) { if (await f()) return true; await wait(100); } return false; };

const plus = {}; for (const shop of ["PLAY_STORE", "APP_STORE", "RC_BILLING"]) { const p = (plus[shop] = await person("Payer Example")); await store(p, "INITIAL_PURCHASE", 20, { shop }); }
const pro = await person("Payer Example"); await store(pro, "INITIAL_PURCHASE", 20, { pro: true });
const life = await person("Life Example"); await sql(`select * from public.grant_plus_lifetime('${life.id}', 'cs_${life.id}', 'pi_${life.id}', 100, null, null)`);
const spam = await person("Reader Example"); await sql(`insert into public.email_suppressions (email, complained) values ('${spam.email}', true)`);
const gone = await person("Reader Example"); await sql(`insert into public.email_suppressions (email, hard) values ('${gone.email}', true)`);
const free = await person("Reader Example"); await wait(1000);

for (const [shop, p] of Object.entries(plus)) check((await look(p, "pro")) === "pays-plus" && (await look(p, "plus")) === PAID, `pays for Plus by ${shop}: for Pro "${await look(p, "pro")}", for Plus "${await look(p, "plus")}"`);
// Pro was given to them first: the row then says that Pro runs, and names their store at the next renewal.
await sql(`update public.entitlements set pro_until = now() + interval '80 days' where user_id = '${plus.PLAY_STORE.id}'`); check((await look(plus.PLAY_STORE, "pro")) === "pays-plus", "the same with a given Pro on their row already");
check((await look(pro, "pro")) === PAID && (await look(pro, "plus")) === PAID, "pays for Pro: the careful line for both");
await revenuecatSilent(true); check((await look(plus.APP_STORE, "pro")) === PAID, "RevenueCat gives no answer: the careful line"); await revenuecatSilent(false);
check((await look(life, "pro")) === "the email" && (await look(life, "plus")) === "for-life", "Plus for life: Pro goes with its email, Plus adds nothing");
{ const r = await call("/api/admin/gifts", { body: { email: spam.email, tier: "plus", days: 90, letter: true, giftId: randomUUID() }, as }); check((await look(spam, "plus")) === "turned-away" && r.json?.letter === "none" && (await gifts(spam)).length === 1 && !(await letters(spam)), `called an email spam: "${await look(spam, "plus")}", the gift waits, ${await letters(spam)} emails`); }
{ const r = await call("/api/admin/gifts", { body: { email: gone.email, tier: "plus", days: 90, letter: true, giftId: randomUUID() }, as }); check((await gifts(gone)).length === 1 && !(await letters(gone)), `an address that sends our email back: the gift waits, no email, told "${r.json?.letter}"`); }

for (const width of [1440, 390]) {
  const o = await open({ width, p: owner, gifts: [], at: "/admin" }); const q = o.page; await q.waitForSelector("[data-adm-view]"); await wait(1500);
  await q.evaluate(() => { location.hash = "tab=subscriptions"; });
  const form = q.locator("form").filter({ has: q.getByRole("button", { name: /^(Send gift|Send it anyway)$/ }) }); const why = q.locator("[data-gift-why]");
  await form.waitFor({ timeout: 60_000 }).catch(async (e) => { await o.shot?.(`form-missing-${width}`); throw e; }); await q.waitForTimeout(800);
  const p = plus.RC_BILLING, was = (await gifts(p)).length; const send = form.getByRole("button", { name: /^Send/ });
  await form.locator("input[type=email]").fill(p.email); await send.click(); await why.waitFor();
  const words = await why.innerText(); await why.scrollIntoViewIfNeeded(); await o.shot?.(`form-${width}`);
  check(words === BESIDE && (await gifts(p)).length === was && (await send.innerText()) === "Send it anyway", `the older form at ${width}, Pro for one who pays for Plus: "${words}"; nothing made; the button is "${await send.innerText()}"`);
  await form.evaluate((f) => { f.parentElement.id = "older-form"; }); await rules(q, "#older-form", `the older form at ${width}`);
  await form.getByRole("button", { name: "Plan" }).or(form.getByRole("combobox", { name: "Plan" })).first().click(); await q.getByRole("option", { name: "Plus", exact: true }).click();
  check(!(await why.count()) && (await send.innerText()) === "Send gift", "a changed plan takes the words back, and asks again"); await send.click(); await why.waitFor(); check((await why.innerText()) === PAYS && (await gifts(p)).length === was, `then for Plus: "${await why.innerText()}"`);
  await send.click(); check(await until(async () => (await gifts(p)).length === was + 1) && !(await letters(p)), "sent anyway: one gift, no email");
  await form.locator("input[type=email]").fill(free.email); const n = (await gifts(free)).length; await send.click(); check(await until(async () => (await gifts(free)).length === n + 1) && !(await why.count()), "one with nothing: one tap, one gift, no question");
  check(!o.faults.length && (await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), `nothing threw, nothing slides sideways${o.faults.join("; ")}`); await o.done();
}
for (const width of [1440, 390]) { // The step on a reader's card, with the longest of the words.
  const o = await open({ width, p: owner, gifts: [], at: "/admin" }); const q = o.page; await q.waitForSelector("[data-adm-view]"); await wait(1500); await q.evaluate(() => { location.hash = "tab=users"; });
  const find = q.getByPlaceholder("Find by email, @handle or name").locator("visible=true").first(), p = plus.APP_STORE; await find.waitFor({ timeout: 30_000 }); await find.fill(p.email); await q.getByText(p.email).locator("visible=true").first().click({ timeout: 30_000 });
  await q.getByRole("button", { name: "Send a gift" }).click({ timeout: 30_000 }); await q.getByLabel("Tier", { exact: true }).getByText("Pro", { exact: true }).click(); await q.getByText("90 days", { exact: true }).locator("visible=true").first().click(); await q.getByRole("button", { name: /^Send Pro/ }).click();
  const step = q.locator("[data-gift-letter]"); await step.waitFor(); await until(async () => (await step.innerText()).includes(BESIDE)); await step.scrollIntoViewIfNeeded(); await o.shot(`step-${width}`);
  check((await step.innerText()).includes(BESIDE), `the step at ${width}: the same words`); check(await q.evaluate((w) => document.documentElement.scrollWidth <= w, width), `the step at ${width}: the page is no wider than the screen, with a long address on the card`); await rules(q, "[data-gift-letter]", `the step at ${width}`); await o.done();
}
{ // His reader's card says that a gift waits.
  const r = await call(`/api/admin/readers?id=${free.id}`, { method: "GET", as }); check(r.json?.giftsWaiting?.length === (await gifts(free)).length, `the card's own answer: ${r.json?.giftsWaiting?.length} gifts wait`);
}
{ // The bar on a computer, once the gift is opened on the page.
  const o = await open({ width: 1440, at: "/discover" }); const pill = o.page.locator("header .premium-pill, nav .premium-pill").locator("visible=true"); await o.sealed(); const before = await pill.count();
  await o.one.click(); await o.phase("open"); await wait(600); await o.one.click(); await o.box.waitFor({ state: "detached" }); check(before > 0 && await until(async () => !(await pill.count())), `the "Plus" button in the bar: ${before} before the gift, ${await pill.count()} after it is opened, on the same page`); await o.done();
}
await shut(); end();
