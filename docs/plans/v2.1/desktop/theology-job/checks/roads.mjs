// The roads door.mjs of the note does not walk: Search, opened from Theology and turned to everything, on a phone and on a computer.
//   node docs/plans/v2.1/desktop/theology-job/checks/roads.mjs <port>
import { createRequire } from "node:module"; const { chromium } = createRequire(new URL("../../../../../../package.json", import.meta.url))("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
await Promise.all([[390, 844], [1440, 900]].map(async ([w, h]) => {
  const open = async (to) => { const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 768, hasTouch: w < 768 }); await c.addInitScript(() => { for (const [k, v] of [["purify:onboarded", "99"], ["purify:whatsNewSeen", "99"], ["purify:tour", JSON.stringify({ "2.0": "finished" })]]) localStorage.setItem(k, v); }); const p = await c.newPage(); await p.goto(`http://localhost:${process.argv[2]}${to}`, { waitUntil: "load" }); await p.waitForTimeout(1500); return p; };
  const say = async (n, p) => { await p.waitForTimeout(1200); console.log(w, n, "→", new URL(p.url()).pathname, "|", await p.locator("h1:visible").first().textContent()); await p.context().close(); };
  try { let p = await open("/discover"); console.log(w, "Discover's door says:", (await p.locator('main a[href="/walkthroughs"]:visible').first().innerText()).replace(/\n+/g, " / ")); await p.context().close();

    for (const [word, href] of [["Walkthroughs", "/walkthroughs"], ["Walking with Job", "/walkthroughs/job"]]) {
      p = await open("/theology"); await p.locator(w < 768 ? '[data-mobile-topbar] button[aria-label*="earch" i]:visible, [data-mobile-topbar] a[aria-label*="earch" i]:visible' : ".tw-search").first().click(); await p.waitForTimeout(900);
      await p.keyboard.type(word, { delay: 25 }); await p.waitForTimeout(1800); const all = p.getByText(/Back to everything/).first(); if (await all.count()) { await all.click(); await p.waitForTimeout(900); }
      const row = p.locator("[role=dialog]").getByText(word, { exact: true }).last();
      if (!(await row.count())) { console.log(w, "search", word, "no row"); await p.context().close(); continue; }
      await row.click(); await p.waitForURL("**" + href, { timeout: 15000 }); await say(`Search, "${word}"`, p); }
  } catch (e) { console.log(w, "FAILED", String(e).slice(0, 300)); }
}));
await b.close();
