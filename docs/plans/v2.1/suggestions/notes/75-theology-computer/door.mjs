// Every road to the walkthroughs, walked as a reader walks it, with motion on: where each lands, and what the page names itself.
//
//   node docs/plans/v2.1/suggestions/notes/75-theology-computer/door.mjs <port>
//
// As it should be: each lands on Walking with Job, and Back with nothing behind it goes to Discover.
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const port = process.argv[2];
const at = (p) => `http://localhost:${port}${p}`;
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const open = async (w, h) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 768, hasTouch: w < 768, reducedMotion: "no-preference" });
  await ctx.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); });
  const p = await ctx.newPage(); const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  return { p, errors, ctx };
};
const say = async (road, { p, errors, ctx }) => {
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ path: location.pathname, h1: [...document.querySelectorAll("main h1, section h1")].filter((e) => e.getClientRects().length).map((e) => e.textContent).join(" | "), tab: document.title, go: document.querySelector("[data-walk-resume]")?.textContent ?? null, lit: [...document.querySelectorAll("[aria-current]")].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()).join(","), motion: document.documentElement.dataset.motion }));
  console.log(road, "→", JSON.stringify(r), errors.length ? errors : "");
  await ctx.close();
};
const roads = {
  "Discover's tile, phone": async () => { const o = await open(390, 844); await o.p.goto(at("/discover"), { waitUntil: "load" }); await o.p.waitForTimeout(1500); const a = o.p.locator('main a[href="/walkthroughs"]:visible').first(); await a.scrollIntoViewIfNeeded(); await o.p.waitForTimeout(300); await a.click(); await o.p.waitForURL("**/walkthroughs", { timeout: 20000 }); return o; },
  "Discover's tile, computer": async () => { const o = await open(1440, 900); await o.p.goto(at("/discover"), { waitUntil: "load" }); await o.p.waitForTimeout(1500); const a = o.p.locator('main a[href="/walkthroughs"]:visible').first(); await a.scrollIntoViewIfNeeded(); await o.p.waitForTimeout(300); await a.click(); await o.p.waitForURL("**/walkthroughs", { timeout: 20000 }); return o; },
  "The top bar's Discover menu": async () => { const o = await open(1440, 900); await o.p.goto(at("/topics"), { waitUntil: "load" }); await o.p.waitForTimeout(1500); await o.p.hover('header a:has-text("Discover"), header button:has-text("Discover")'); await o.p.waitForTimeout(600); await o.p.locator('header a[href="/walkthroughs"], nav a[href="/walkthroughs"]').first().click(); await o.p.waitForURL("**/walkthroughs", { timeout: 20000 }); return o; },
  "The foot of every page": async () => { const o = await open(1440, 900); await o.p.goto(at("/topics"), { waitUntil: "load" }); await o.p.waitForTimeout(1500); await o.p.locator('footer a[href="/walkthroughs"]:visible').first().click(); await o.p.waitForURL("**/walkthroughs", { timeout: 20000 }); return o; },
  "The address itself": async () => { const o = await open(1440, 900); await o.p.goto(at("/walkthroughs"), { waitUntil: "load" }); return o; },
  "Back from Job, nothing behind": async () => { const o = await open(390, 844); await o.p.goto(at("/walkthroughs/job"), { waitUntil: "load" }); await o.p.waitForTimeout(1500); await o.p.locator("[data-mobile-topbar] button, [data-mobile-topbar] a").first().click(); await o.p.waitForURL("**/discover", { timeout: 20000 }); return o; },
};
for (const [name, go] of Object.entries(roads)) { try { await say(name, await go()); } catch (e) { console.log(name, "FAILED", String(e).slice(0, 220)); } }
await b.close();
