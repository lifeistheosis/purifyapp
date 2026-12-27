#!/usr/bin/env node
// The week in the apps' own build, walked by a browser that says it is the app: Back to Today, the way back from signing in,
// and the website's Today, which the app has under Prayers and where no card of the week belongs.
//
//   node docs/plans/v2.1/desktop/first-steps/in-app.mjs <port of out/, served with its front page for every address> [<folder for pictures>]
import { launch, still, visitor } from "./open.mjs";

const [port, out] = process.argv.slice(2);
const day = (n) => new Date(Date.now() - 5 * 36e5 + n * 86_400_000).toISOString().slice(0, 10);
const plan = ["gospelJohn", "nicaea", "leo", "jesusPrayer", "carthage", "firstLiturgy", "parish"];
const b = await launch();
let bad = 0;
const is = (ok, ...what) => { if (!ok) bad++; console.log(ok ? "ok  " : "BAD ", ...what); };
const reader = async (week, more = {}) => {
  const v = await visitor(b, { port, w: 390, h: 844, app: true });
  await v.ctx.addInitScript(({ week, more, answered }) => {
    if (localStorage.getItem("purify:week")) return;
    const s = { "purify:onboarded": "9", "purify:firststeps.eligible": "1", "purify:onboarded.day": answered, "purify:background": "catholic", "purify:level": "learning", "purify:intents": '["gospels"]', "purify:intent": "gospels", "purify:week": JSON.stringify(week), ...more };
    for (const [k, x] of Object.entries(s)) localStorage.setItem(k, x);
  }, { week, more, answered: day(-1) });
  return v;
};
/** The app opens every address through its front page, and goes on by its own router. */
const go = async (v, to) => {
  await v.page.goto(`${v.site}/`, { waitUntil: "load" }); await v.page.waitForTimeout(1500);
  if (to !== "/") { await v.page.evaluate((to) => window.next.router.push(to), to); await v.page.waitForURL((u) => u.pathname.replace(/\/$/, "") === to, { timeout: 15_000 }); }
  await still(v.page, 2000);
};
const cards = (v) => v.page.evaluate(() => [...document.querySelectorAll("[data-week-slot],[data-week-on-today],[data-week-place],[data-first-step],[data-first-step-kept],[data-road-card]")].map((e) => [...e.attributes].find((a) => a.name.startsWith("data-")).name));

// Today's step kept, no account yet.
let v = await reader({ at: 1, day: day(0), passed: 0, plan });
await go(v, "/prayers/today");
is(await v.page.evaluate(() => /Jesus Prayer|Prayers/.test(document.body.innerText) && location.pathname.includes("/prayers/today")), "the page under Prayers is open");
is((await cards(v)).length === 0, "the page under Prayers has no card of the week, nor its place:", (await cards(v)).join(" ") || "none");
is((await v.page.evaluate(() => localStorage.getItem("purify:week.hold"))) === null, "and keeps no words for one");
is(!v.errors.length, "no error", v.errors.join(" | ").slice(0, 200));
await go(v, "/");
if (out) await v.page.screenshot({ path: `${out}/app-today.png` });
const links = await v.page.evaluate(() => [...document.querySelectorAll('a[href*="/signin"]')].map((a) => a.getAttribute("href")));
is(links.some((l) => /next=(\/|%2F)$/.test(l)) && !links.some((l) => /prayers/.test(l)), "signing in from the app's Today leads back to it:", links.join(" "));
is(!v.errors.length, "no error", v.errors.join(" | ").slice(0, 200));
await v.ctx.close();

// The day's own page, kept there.
v = await reader({ at: 0, day: null, passed: 0, plan: ["nicaea", "gospelJohn", ...plan.slice(2)] }, { "purify:keep": "done" });
await go(v, "/councils/first-nicaea");
const done = v.page.locator("[data-day-done]").first();
is(await done.count(), "the day's page has its Done");
if (await done.count()) {
  await done.click(); await v.page.waitForSelector("[data-day-kept] a"); 
  const to = await v.page.locator("[data-day-kept] a").getAttribute("href");
  is(to === "/", "Back to Today leads to the app's own:", to);
  await v.page.locator("[data-day-kept] a").click(); await v.page.waitForTimeout(2000);
  is(new URL(v.page.url()).pathname === "/", "and goes there:", new URL(v.page.url()).pathname);
}
is(!v.errors.length, "no error", v.errors.join(" | ").slice(0, 200));
await v.ctx.close();
await b.close();
console.log(bad ? `${bad} not right` : "all as it should be");
process.exitCode = bad ? 1 : 0;
