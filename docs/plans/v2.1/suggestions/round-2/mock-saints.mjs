// Suggestions round 2 (1A and 2A), drawn on the native export with the held change, for his yes.
import path from "node:path";
import { checkMock, openPhone, printMockCheck } from "/home/user/purifyapp/scripts/mock-check.mjs";
import { go } from "/home/user/purifyapp/scripts/lib/shell-server.mjs";
const SHOTS = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { browser, page } = await openPhone({ scale: 2 });
await page.clock.setFixedTime(new Date("2026-12-19T12:00:00"));
await go(page, "/saints/");
await sleep(4000);
await page.evaluate(async () => { for (let y = 0; y < 2500; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 150)); } scrollTo(0, 0); });
await sleep(1500);
const info = await page.evaluate(() => {
  const today = document.querySelector("[data-saints-today]");
  const shelf = document.querySelector("[data-kind-shelf]");
  const r = (el) => el && Math.round(el.getBoundingClientRect().top + scrollY);
  return { today: today?.textContent?.slice(0, 80), todayTop: r(today), shelfTop: r(shelf), kinds: [...(shelf?.querySelectorAll("button") ?? [])].map((b) => b.textContent.trim()), firstBelow: [...document.querySelectorAll("h3")].slice(0, 4).map((h) => h.textContent.trim()) };
});
console.log(JSON.stringify(info, null, 1));
const top = Math.max(0, info.todayTop - 24);
const hide = await page.addStyleTag({ content: "nav, [data-tab-bar], .fixed.bottom-0, .fixed.inset-x-0.bottom-0 { visibility: hidden !important; }" });
await page.screenshot({ path: path.join(SHOTS, "after-saints-top.jpg"), type: "jpeg", quality: 75, fullPage: true, clip: { x: 0, y: top, width: 390, height: info.shelfTop - top + 330 } });
await hide.evaluate((el) => el.remove());
// A kind chosen.
await page.locator("[data-kind-shelf] button").nth(3).click();
await sleep(1200);
await page.evaluate((y) => scrollTo(0, y - 80), info.shelfTop);
await sleep(600);
await page.screenshot({ path: path.join(SHOTS, "after-saints-kind-chosen.jpg"), type: "jpeg", quality: 75 });
await page.evaluate(() => scrollTo(0, 0));
await page.locator("[data-kind-shelf] button").nth(3).click();
await sleep(800);
const res = await checkMock(page, "body", { pixels: true });
const ok = printMockCheck(res, "Saints, today's saint and the kinds shelf");
await browser.close();
process.exit(ok ? 0 : 1);
