// Two designs for his yes (2026-12-18): Today on a computer, and a prayer's own page. Drawn on the
// native export with the held change (designs-1/held.patch), checked by checkMock.
import path from "node:path";
import { chromium } from "playwright";
import { checkMock, openPhone, printMockCheck } from "/home/user/purifyapp/scripts/mock-check.mjs";
import { go, serveLikeTheShell } from "/home/user/purifyapp/scripts/lib/shell-server.mjs";
const SHOTS = process.argv[2];
const WHICH = process.argv[3] ?? "both";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = new Date("2026-12-19T08:30:00");
let ok = true;
if (WHICH !== "today") {
  const { browser, page } = await openPhone({ scale: 2, set: { "purify:chantOffer": "seen" } });
  await page.clock.setFixedTime(AT);
  await go(page, "/prayers/evening/");
  await sleep(9000);
  await page.getByRole("button", { name: "Not now" }).first().tap().catch(() => {});
  await sleep(2500);
  await page.screenshot({ path: path.join(SHOTS, "after-prayer-top.jpg"), type: "jpeg", quality: 75 });
  await page.evaluate(() => scrollTo(0, 1100));
  await sleep(1200);
  await page.screenshot({ path: path.join(SHOTS, "after-prayer-reading.jpg"), type: "jpeg", quality: 75 });
  await page.evaluate(() => scrollTo(0, 0));
  await sleep(600);
  const res = await checkMock(page, "body", { pixels: true });
  ok = printMockCheck(res, "A prayer's page, phone") && ok;
  await browser.close();
}
if (WHICH !== "prayer") {
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "dark" });
  await ctx.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); });
  await serveLikeTheShell(ctx, path.resolve("/home/user/purifyapp/out"), {});
  const page = await ctx.newPage();
  await page.clock.setFixedTime(AT);
  await go(page, "/prayers/today/");
  await sleep(5000);
  const H = await page.evaluate(() => document.body.scrollHeight);
  console.log("today height", H);
  await page.screenshot({ path: path.join(SHOTS, "after-today-computer.jpg"), type: "jpeg", quality: 70, fullPage: true, clip: { x: 0, y: 0, width: 1440, height: Math.min(H, 2600) } });
  const res = await checkMock(page, "body", { pixels: true });
  ok = printMockCheck(res, "Today on a computer") && ok;
  await browser.close();
}
process.exit(ok ? 0 : 1);
