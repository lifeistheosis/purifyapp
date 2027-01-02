// The store's own rating window (N73), with a stand-in for the shell's plugin: to whom, where and how often it is asked for.
import { launch, openApp, go } from "/home/user/checks/app.mjs";
const b = await launch();
const plugin = (has) => `(() => { window.__asked = []; const cap = window.Capacitor = window.Capacitor ?? {}; const names = ${has ? '[{ name: "StoreReview", methods: [{ name: "ask", rtype: "promise" }] }]' : "[]"}; cap.PluginHeaders = [...(cap.PluginHeaders ?? []), ...names]; const np = cap.nativePromise; cap.nativePromise = function (p, m, o) { if (p === "StoreReview") { window.__asked.push({ m, path: location.pathname, at: Math.round(performance.now()) }); return Promise.resolve({}); } return np ? np.call(this, p, m, o) : Promise.resolve({}); }; })()`;
const back = (n) => { const d = new Date(Date.now() - n * 864e5 - 5 * 36e5); return d.toISOString().slice(0, 10); };
const old = { first: back(30), last: back(1), days: 9 };
async function run(name, { memory = old, has = true, end = "/prayers", iphone = 0, knots = 33, touchOn = false, store = {} } = {}) {
  const { ctx, page, said } = await openApp(b, { w: 434, h: 964, iphone, init: plugin(has), store: { ...(memory ? { "purify:review": JSON.stringify(memory) } : {}), ...store } });
  await go(page, "/prayers/prayer-rope/");
  await page.waitForTimeout(2500);
  const was = await page.evaluate(() => localStorage.getItem("purify:review"));
  const n = await page.evaluate(async (k) => { let c = 0; for (let i = 0; i < k; i++) { document.querySelector(".rope-page > button").click(); c++; await new Promise((r) => setTimeout(r, 40)); } return [c, document.querySelector("[data-rope-count]")?.innerText]; }, knots);
  await page.waitForTimeout(5500);
  const inRope = await page.evaluate(() => window.__asked.length);
  // by the app's own tab, so nothing is loaded anew
  const href = await page.evaluate((to) => { const a = [...document.querySelectorAll("a")].find((x) => x.getAttribute("href")?.replace(/\/$/, "") === to.replace(/\/$/, "")); if (a) a.click(); else window.next.router.push(to); return a ? "its tab" : "by the app"; }, end);
  await page.waitForTimeout(1500); const early = await page.evaluate(() => window.__asked.length);
  if (touchOn) for (let i = 0; i < 6; i++) { await page.touchscreen.tap(430, 500); await page.waitForTimeout(1000); }
  const touched = await page.evaluate(() => window.__asked.length);
  await page.waitForTimeout(8000);
  const out = await page.evaluate(() => ({ asked: window.__asked, path: location.pathname, memory: localStorage.getItem("purify:review") }));
  console.log(name, JSON.stringify({ count: n, was, inRope, href, early, touched, asked: out.asked.map((x) => x.path), path: out.path, memory: out.memory, said: said.filter((x) => /THROWN/.test(x)).slice(0, 2) }));
  await ctx.close();
}
const which = process.argv[2];
const all = {
  asked: () => run("1 a reader of thirty days", {}),
  iphone: () => run("2 the same on an iPhone", { iphone: 17 }),
  first: () => run("3 a first visit", { memory: null }),
  early: () => run("4 in the first week", { memory: { first: back(3), last: back(1), days: 4 } }),
  twice: () => run("5 asked in this version", { memory: { ...old, version: "2.1", asked: back(200) } }),
  none: () => run("6 a shell with no plugin", { has: false }),
  bible: () => run("7 on to the Bible", { end: "/bible/john/3/" }),
  touch: () => run("8 a finger on the page", { touchOn: true }),
  part: () => run("9 a part of a rope", { knots: 20 }),
};
for (const k of which ? which.split(",") : Object.keys(all)) await all[k]();
await b.close();
