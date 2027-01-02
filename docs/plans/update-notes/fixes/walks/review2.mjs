// The other two moments of the store's window (N73): the day that makes a week whole, and a plan's last day, each done by its own button in the app.
import { launch, openApp, go } from "/home/user/checks/app.mjs"; import { reader } from "./lib.mjs";
const b = await launch(); const day = (n) => new Date(Date.now() - n * 864e5 - 5 * 36e5).toISOString().slice(0, 10); const memory = JSON.stringify({ first: day(30), last: day(1), days: 9 });
const plugin = `(() => { window.__asked = []; const cap = window.Capacitor = window.Capacitor ?? {}; cap.PluginHeaders = [...(cap.PluginHeaders ?? []), { name: "StoreReview", methods: [{ name: "ask", rtype: "promise" }] }]; const np = cap.nativePromise; cap.nativePromise = function (p, m, o) { if (p === "StoreReview") { window.__asked.push(location.pathname); return Promise.resolve({}); } return np ? np.call(this, p, m, o) : Promise.resolve({}); }; })()`;
const days = (n) => JSON.stringify(Array.from({ length: n }, (_, i) => day(i + 1)));
const cases = [
  ["the seventh day", { "purify.prayers.reading.dates": days(6) }, "/saints/nicholas-the-wonderworker/", null, "/discover/"],
  ["the sixth day", { "purify.prayers.reading.dates": days(5) }, "/saints/nicholas-the-wonderworker/", null, "/discover/"],
  ["a plan's last day", { "purify:plans": JSON.stringify({ john: { startedOn: day(25), done: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i, day(25 - i)])), at: Date.now() - 864e5 } }) }, "/plans/john/", /^mark (day 21 )?(as )?read|mark day 21 as read/i, "/account/"],
];
for (const [name, store, at, button, to] of cases.filter((c, i) => !process.argv[2] || process.argv[2].includes(String(i)))) { const set = { w: 434, h: 964, init: plugin, store: { "purify:review": memory, ...store } }; let page, ctx; if (button) { ({ page, ctx } = await reader(b, at, { ...set, wait: 2500 })); ctx ??= page.context(); } else { ({ page, ctx } = await openApp(b, set)); await go(page, at); }
  // A saint's life keeps the day by itself, after twenty seconds on it; a plan's day by its own button.
  const tapped = button ? await page.evaluate((re) => { const e = [...document.querySelectorAll("main button")].find((x) => new RegExp(re, "i").test(x.getAttribute("aria-label") || x.innerText.trim())); e?.click(); return e?.getAttribute("aria-label") ?? null; }, button.source) : (await page.waitForTimeout(23000), "twenty seconds of a saint's life");
  await page.waitForTimeout(6000); const there = await page.evaluate(() => window.__asked.length); await page.evaluate((t) => window.next.router.push(t), to); await page.waitForTimeout(12000);
  console.log(name, "|", JSON.stringify(tapped), "| there", there, "| asked on", JSON.stringify(await page.evaluate(() => window.__asked)), await page.evaluate(() => location.pathname)); await ctx.close(); }
await b.close();
