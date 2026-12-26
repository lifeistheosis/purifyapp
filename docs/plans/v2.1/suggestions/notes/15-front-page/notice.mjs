// The site's notice for less motion never stands on the front page, and comes on the next page as it always did.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/notice.mjs <port>
//
// It exits 1 when a line is wrong. Give it a built website: the dev server is slow to open a page the first time.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../../../../", import.meta.url));
const require = createRequire(`${ROOT}package.json`);
const { chromium } = require("playwright");
const [port] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const NOTICE = "[data-foot-bar][role=status]";
let wrong = 0;
const say = (ok, what) => {
  if (!ok) wrong++;
  console.log(`${ok ? "ok   " : "WRONG"} ${what}`);
};
for (const [name, width, height, phone] of [["a phone", 390, 844, true], ["a small phone", 360, 640, true], ["a tablet", 768, 1024, false], ["a computer", 1440, 900, false]]) {
  const open = async (at, reducedMotion = "reduce") => {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, reducedMotion, ...(phone ? { userAgent: IPHONE } : {}) });
    const page = await context.newPage();
    await page.goto(`http://localhost:${port}${at}`, { waitUntil: "load" });
    return { context, page };
  };
  const there = (page) => page.locator(NOTICE).isVisible();
  {
    const { context, page } = await open("/");
    await page.waitForTimeout(6000);
    const first = await there(page);
    await page.evaluate(() => window.scrollTo({ top: innerHeight * 1.3, behavior: "instant" }));
    await page.waitForTimeout(3000);
    say(!first && !(await there(page)), `${name}: never on the front page, at its top or further down`);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    const before = await page.evaluate(() => performance.timeOrigin);
    await page.evaluate(() => document.querySelector(".mist-hero-day a[href]").click());
    // On a phone the site first says, once, that it is better in the app. Its last button goes on to the page.
    const sheet = page.locator("[role=dialog]");
    if (await sheet.first().waitFor({ state: "visible", timeout: 2500 }).then(() => true, () => false)) {
      await page.waitForTimeout(700);
      await sheet.first().locator("button, a").last().evaluate((b) => b.click());
    }
    await page.waitForFunction(() => location.pathname !== "/", null, { timeout: 60000 });
    await page.waitForTimeout(3500);
    const same = before === (await page.evaluate(() => performance.timeOrigin));
    say(same && (await there(page)), `${name}: gone on from there, it comes on the next page`);
    await page.locator(`${NOTICE} button`).first().click();
    say(!(await there(page)), `${name}: "Keep off" closes it`);
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(3500);
    say(!(await there(page)), `${name}: answered, it does not come again`);
    await context.close();
  }
  {
    const { context, page } = await open("/about");
    await page.waitForTimeout(3500);
    say(await there(page), `${name}: on another page it comes as before`);
    await context.close();
  }
  {
    const { context, page } = await open("/about", "no-preference");
    await page.waitForTimeout(3500);
    say(!(await there(page)), `${name}: who asks for nothing never sees it`);
    await context.close();
  }
}
await browser.close();
console.log(wrong ? `${wrong} wrong` : "all well");
process.exit(wrong ? 1 : 0);
