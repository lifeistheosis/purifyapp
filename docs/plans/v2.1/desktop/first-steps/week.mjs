#!/usr/bin/env node
// The first week on the website's Today, one reader through it, day by day, and whoever must not meet it.
//
//   node docs/plans/v2.1/desktop/first-steps/week.mjs <port> [computer|phone] [--shots <dir>] [--check]
//
// With --check, checkMock with the pixels on each card, on the seven palettes, and in Arabic.
import { printMockCheck, checkMock } from "../../../../../scripts/mock-check.mjs";
import { at, launch, openPurify, still, visitor } from "./open.mjs";

const args = process.argv.slice(2);
const shots = args.includes("--shots") ? args[args.indexOf("--shots") + 1] : null;
const [port, only] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--shots");
const DEVICES = { computer: { w: 1440, h: 900 }, phone: { w: 390, h: 844, phone: true } };
const DAY0 = new Date(Date.now() - 5 * 36e5 - 86_400_000);
const day = (n) => new Date(DAY0.getTime() + n * 86_400_000).toISOString().slice(0, 10);
const b = await launch();
let bad = 0;
const is = (ok, what) => { if (!ok) bad++; console.log(ok ? "ok  " : "BAD ", what); };

for (const [kind, size] of Object.entries(DEVICES)) {
  if (only && only !== kind) continue;
  const on = (n, more = {}) => visitor(b, { port, ...size, day: day(n), ...more });
  const ask = (v) => v.page.evaluate(() => ({ which: document.querySelector("[data-week-on-today]")?.getAttribute("data-week-on-today") ?? null, says: document.querySelector("[data-week-on-today]")?.innerText.replace(/\s+/g, " ") ?? "", cards: document.querySelectorAll("[data-first-step],[data-first-step-kept],[data-road-card]").length }));
  const today = async (v, name) => { await v.page.goto(`${v.site}/prayers/today`, { waitUntil: "load" }); await still(v.page, 1500); if (shots && name) await v.page.screenshot({ path: `${shots}/${kind}-${name}.png` }); return ask(v); };
  const shift = (v) => v.page.evaluate(() => new Promise((r) => { let s = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) s += e.value; }).observe({ type: "layout-shift", buffered: true }); setTimeout(() => r(s), 600); }));
  const say = (t) => `${kind}: ${t}`;

  // Day one: the first steps, then the day's own page left before its end.
  let v = await on(0);
  if (kind === "computer") { await openPurify(v); const S = v.page.locator("[data-first-steps]"); await S.getByRole("button", { name: "Not now" }).click(); }
  else await v.page.goto(`${v.site}/signup`, { waitUntil: "load" });
  await at(v.page, "account");
  const S = v.page.locator("[data-first-steps]"), tap = (name) => S.getByRole("button", { name }).first().click();
  await tap("Continue without an account"); await at(v.page, "background"); await tap("Catholic"); await tap(/^Continue$/); await at(v.page, "church");
  await v.page.locator('[data-church-answer="not-yet"]').click(); await tap(/^Continue$/); await at(v.page, "intent"); await tap("The Gospels"); await tap(/^Continue with/); await at(v.page, "week"); await still(v.page);
  const named = await v.page.evaluate(() => [...document.querySelectorAll('[data-first-screen="week"] li')].map((li) => li.lastElementChild.textContent.trim()));
  await tap("Begin"); await v.page.waitForURL(/bible\/john\/1/); await v.page.waitForTimeout(1200);
  // Begin takes the first day (FirstRunGate.tsx), and the offer waits a minute after the questions.
  let a = await today(v, "day-1");
  is(a.which === "kept" && a.cards === 1 && a.says.includes(named[0]), say(`back on Today at once: ${a.says}`));
  console.log("     ", say(`the page's own shift as it loads: ${(await shift(v)).toFixed(3)}`));
  await v.page.clock.fastForward(61_000);
  a = await today(v, "account");
  is(a.which === "account" && a.cards === 1, say(`the day kept, no account: ${a.says}`));
  is((await v.page.locator("[data-week-on-today] a").getAttribute("href")) === "/signin?next=/prayers/today", say("signing in leads back to Today"));
  await v.page.locator("[data-week-on-today] button").click(); await v.page.waitForTimeout(1200);
  a = await ask(v); is(a.which === "kept" && a.cards === 1 && a.says.includes(named[0]), say(`closed: ${a.says}`));
  await still(v.page, 600); if (shots) await v.page.screenshot({ path: `${shots}/${kind}-kept.png` });
  let state = await v.ctx.storageState(); is(!v.errors.length, say(`no error ${v.errors.join("|").slice(0, 160)}`)); await v.ctx.close();

  // Day two: its Begin goes to the day, with nothing over it. Then the day is passed over.
  v = await on(1, { state }); a = await today(v, "day-2");
  is(a.which === "day" && a.says.includes(named[0]) && a.cards === 1, say(`day two: ${a.says}`));
  await v.page.locator("[data-week-on-today] a").click(); await v.page.waitForURL((u) => !u.pathname.includes("/prayers/today")); await v.page.waitForTimeout(1500);
  is(!(await v.page.locator('[role="dialog"]').filter({ visible: true }).count()), say(`Begin goes to the day, and nothing comes over it: ${new URL(v.page.url()).pathname}`));
  a = await today(v); is(a.which === "day" || a.which === "kept", say(`back from it: ${a.which}`));
  await v.page.locator("[data-week-on-today] button").click(); await v.page.waitForTimeout(900);
  a = await ask(v); is(a.which === null, say(`closed, nothing in its place ${a.says}`));
  state = await v.ctx.storageState(); await v.ctx.close();

  // Three days later the third; a week and a day later nothing.
  v = await on(4, { state }); a = await today(v); is(a.which === "day" && /3 of 7/.test(a.says), say(`three days on: ${a.says}`)); await v.ctx.close();
  v = await on(9, { state }); a = await today(v); is(a.which === null, say(`eight days away: nothing ${a.says}`)); await v.ctx.close();

  // Someone with an account made in the steps: the reminders, once the day is kept.
  const signed = async (n, extra) => {
    const u = await on(n, { state });
    await u.ctx.addInitScript(({ extra }) => { for (const [k, x] of Object.entries(extra)) x === null ? localStorage.removeItem(k) : localStorage.setItem(k, x); }, { extra });
    return u;
  };
  const user = { id: "00000000-0000-4000-8000-000000000031", email: "reader@example.com", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
  const session = JSON.stringify({ access_token: "drawing", refresh_token: "drawing", token_type: "bearer", expires_in: 3600, expires_at: 1_900_000_000, user });
  const plan = ["gospelJohn", "nicaea", "leo", "jesusPrayer", "carthage", "firstLiturgy", "parish"];
  const week = (n, d) => JSON.stringify({ at: n, day: d, passed: 0, plan });
  const AUTH = "sb-127-auth-token";
  v = await signed(1, { [AUTH]: session, "purify:keep": "in", "purify:week": week(1, day(1)) }); a = await today(v, "reminders");
  is(a.which === "reminders" && a.cards === 1, say(`with an account: ${a.which} ${a.says}`)); await v.ctx.close();
  // Back from the card's own sign-in: the reminders, as the card said. The answer is given once, not on every page.
  v = await signed(1, { [AUTH]: session, "purify:week": week(1, day(1)) });
  await v.ctx.addInitScript(() => { if (!sessionStorage.getItem("walked")) { sessionStorage.setItem("walked", "1"); localStorage.setItem("purify:keep", "asked"); } });
  a = await today(v); is(a.which === "reminders" && a.cards === 1, say(`back from the card's sign-in: ${a.which}`)); await v.ctx.close();
  v = await signed(1, { [AUTH]: session, "purify:keep": "in", "purify:week": week(1, day(1)) });
  await v.ctx.addInitScript(() => { delete window.PushManager; }); a = await today(v); is(a.which !== "reminders" && a.which !== "account", say(`a browser that cannot hold reminders is not offered them: ${a.which}`)); await v.ctx.close();

  // A window put away a moment ago: what asks waits its minute, and a day that is kept is said meanwhile.
  for (const [name, w] of [["day", week(1, day(0))], ["account", week(1, day(1))]]) {
    v = await signed(1, { "purify:keep": null, "purify:week": w });
    await v.ctx.addInitScript(() => { if (!sessionStorage.getItem("walked")) { sessionStorage.setItem("walked", "1"); sessionStorage.setItem("purify:window.away", String(Date.now())); } });
    a = await today(v); is(a.which === (name === "day" ? null : "kept"), say(`a window was put away a moment ago, and the ${name} is due: ${a.which}`));
    await v.page.clock.fastForward(61_000); a = await today(v); is(a.which === name, say(`a minute later: ${a.which}`)); await v.ctx.close();
  }

  // Its seventh day, and the day after. Then whoever answered long ago, and a visitor who never did.
  v = await signed(7, { "purify:keep": "done", "purify:week": week(7, day(7)), "purify:onboarded.day": day(0) }); a = await today(v); is(a.which === "kept", say(`the seventh kept: ${a.says}`)); await v.ctx.close();
  v = await signed(8, { "purify:keep": "done", "purify:week": week(7, day(7)), "purify:onboarded.day": day(0) }); a = await today(v); is(a.which === null, say("the day after: nothing")); await v.ctx.close();
  v = await signed(1, { "purify:week": null, "purify:keep": null, "purify:onboarded.day": "2026-09-01" }); a = await today(v); is(a.which === null, say("answered in September: nothing")); await v.ctx.close();
  // Answered ten weeks ago, and today or yesterday read what happens to be a day of it. Then one who was never promised a week.
  for (const n of [0, 1]) { v = await signed(1, { "purify:week": week(2, day(n)), "purify:keep": null, "purify:onboarded.day": day(-70) }); a = await today(v); is(a.which === null, say(`answered ten weeks ago, a day of it read ${n ? "today" : "yesterday"}: nothing ${a.says}`)); await v.ctx.close(); }
  v = await signed(1, { "purify:week": JSON.stringify({ at: 1, day: day(0), passed: 0 }), "purify:keep": null, "purify:onboarded.day": day(0) }); a = await today(v); is(a.which === null, say(`answered in the old welcome yesterday: nothing ${a.says}`)); await v.ctx.close();
  // The day closed unopened, with no account and nothing offered yet.
  v = await signed(1, { "purify:week": null, "purify:keep": null }); await v.ctx.addInitScript((w) => { if (!sessionStorage.getItem("walked")) { sessionStorage.setItem("walked", "1"); localStorage.setItem("purify:week", w); } }, week(1, day(0)));
  a = await today(v); is(a.which === "day", say(`before it is closed: ${a.which}`)); await v.page.locator("[data-week-on-today] button").click(); await v.page.waitForTimeout(1300); a = await ask(v); is(a.which === null, say(`closed unopened: no other card in its place ${a.says}`));
  a = await today(v); is(a.which === null, say(`and none when the page is opened again ${a.says}`)); await v.ctx.close();
  // The reminders on a second opening of Today by a tap: there with the page, not after it.
  if (kind === "computer") {
    v = await signed(1, { [AUTH]: session, "purify:keep": "in", "purify:week": week(1, day(1)) }); await today(v);
    await v.page.evaluate(() => { new MutationObserver(() => { const m = document.querySelector("main h1, [data-today-masthead], h1"), c = document.querySelector("[data-week-on-today]"); if (location.pathname === "/prayers/today" && m && !window.__first) window.__first = c ? "with the page" : "after it"; }).observe(document.body, { childList: true, subtree: true }); });
    await v.page.locator('a[href="/prayers"]').filter({ visible: true }).first().click(); await v.page.waitForURL(/\/prayers$/); await v.page.waitForTimeout(1500); await v.page.evaluate(() => { window.__first = null; });
    await v.page.locator('a[href="/prayers/today"]').filter({ visible: true }).first().click(); await v.page.waitForURL(/prayers\/today/); await v.page.waitForTimeout(1500);
    is((await v.page.evaluate(() => window.__first)) === "with the page", say(`the reminders come ${await v.page.evaluate(() => window.__first)}`)); await v.ctx.close();
  }
  v = await on(0); a = await today(v); is(a.which === null, say(`a visitor: nothing, and the page's own shift is ${(await shift(v)).toFixed(3)}`)); await v.ctx.close();

  if (args.includes("--check")) for (const l of ["en", "ar"]) for (const [name, extra] of [["day", { "purify:keep": "done", "purify:week": week(1, day(0)) }], ["account", { "purify:keep": null, "purify:week": week(1, day(1)) }], ["reminders", { [AUTH]: session, "purify:keep": "in", "purify:week": week(1, day(1)) }], ["kept", { "purify:keep": "done", "purify:week": week(1, day(1)) }]]) {
    v = await on(1, { state, l });
    await v.ctx.addInitScript(({ extra, l }) => { for (const [k, x] of Object.entries({ ...extra, "purify:language": l })) x === null ? localStorage.removeItem(k) : localStorage.setItem(k, x); }, { extra, l });
    a = await today(v, `${name}-${l}`);
    if (a.which !== name) { is(false, say(`${l} ${name} did not come: ${a.which}`)); await v.ctx.close(); continue; }
    const said = [], log = console.log; console.log = (...x) => said.push(x.join(" "));
    const ok = printMockCheck(await checkMock(v.page, "[data-week-on-today]", { pixels: true }), name); console.log = log;
    is(ok, say(`${l} ${name}, by the house's check`)); if (!ok) console.log(said.filter((s) => /NO|FAIL/.test(s)).slice(0, 8).join("\n"));
    await v.ctx.close();
  }
}
await b.close();
console.log(bad ? `${bad} not right` : "all as it should be");
process.exitCode = bad ? 1 : 0;
