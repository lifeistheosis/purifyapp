// Follow the release email's tagged links on the live site as a phone's browser, and read what the page sends to
// /api/track. The request is answered here and never reaches the site, so no visit is recorded. Run from the
// repository's root: node docs/plans/v2.1/release-email-tag/follow.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.join(process.cwd(), "package.json"));
const { chromium, devices } = require("playwright");
const LINKS = ["https://purifyapp.net/whats-new?via=email-release-2.0", "https://purifyapp.net/?via=email-release-2.0"];
const PROFILES = [["iPhone 15", devices["iPhone 15"]], ["Pixel 7", devices["Pixel 7"]]];
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
for (const [name, device] of PROFILES) {
  for (const link of LINKS) {
    const ctx = await browser.newContext({ ...device, locale: "en-US" });
    // A person's browser does not say it is automated; the tracker never counts one that does.
    await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
    const sent = [];
    await ctx.route("**/api/track**", async (route) => {
      sent.push(route.request().postData());
      await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
    });
    const page = await ctx.newPage();
    await page.goto(link, { waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(4000);
    const before = sent.length;
    await page.touchscreen.tap(195, 420);
    await page.waitForTimeout(2500);
    const views = sent.filter((b) => b && b.includes('"path"')).map((b) => JSON.parse(b));
    console.log(`${name} ${link.replace("https://purifyapp.net", "")}`);
    console.log(`  address now: ${page.url().replace("https://purifyapp.net", "")} · sent before a touch: ${before} · page views sent: ${views.length}`);
    for (const v of views) console.log(`  page view: path=${v.path} tag=${v.tag ?? "(none)"} referrer=${v.referrer ?? "(none)"}`);
    await ctx.close();
  }
}
await browser.close();
