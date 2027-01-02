// Nothing on Today jumps: node docs/plans/update-notes/system/checks/jumps.mjs <an export's folder>
//
// The app is opened as the gate's motion walk opens it (motion on, no connection, a reader without an account), and five
// things are done on Today: coming back to it from Discover, from Prayers and from About, Save on the verse of the day and
// Save again, and Listen beside the readings. A part that moves 24px or more in one frame is a jump (scripts/gate/frames.mjs).
// Written for the three jumps of Android 124 (run 53229448159, January 2, 2027), which it finds: 26, 302 and 29px.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const from = (file) => import(pathToFileURL(path.join(root, file)).href);
const { chromium } = await import("playwright");
const { motionOptions, pinMotion } = await from("scripts/lib/motion.mjs");
const { NATIVE_UA, go, serveLikeTheShell } = await from("scripts/lib/shell-server.mjs");
const { firstTouch, fresh, tapAt } = await from("scripts/lib/tap.mjs");

const out = path.resolve(process.argv[2] ?? "out");
const JUMP = 24;
const OWN = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(OWN) ? { executablePath: OWN } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, ...motionOptions("on") });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
  } catch {}
});
await pinMotion(ctx, "on");
await serveLikeTheShell(ctx, out, {});
const page = await ctx.newPage();
const thrown = [];
page.on("pageerror", (e) => thrown.push(String(e).slice(0, 200)));
const cdp = await ctx.newCDPSession(page);
await go(page, "/", { timeout: 60000 });
await page.waitForTimeout(1500);
const kept = await page.evaluate(() => Object.entries({ ...localStorage }));

const watch = () =>
  page.evaluate(() => {
    window.__jumps?.disconnect();
    window.__moved = [];
    window.__jumps = new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        for (const s of e.sources) {
          const a = s.previousRect;
          const b = s.currentRect;
          const el = s.node?.nodeType === 1 ? s.node : s.node?.parentElement;
          if (a.width >= 8 && a.height >= 8 && b.width >= 8 && b.height >= 8) window.__moved.push({ far: Math.round(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))), what: el ? `${el.tagName.toLowerCase()}.${(el.getAttribute("class") ?? "").split(" ").slice(0, 2).join(".")}` : "a part that is gone" });
        }
    });
    window.__jumps.observe({ type: "layout-shift" });
  });

let bad = 0;
async function step(name, find, settle = 1600) {
  const el = await find();
  const box = await el.boundingBox();
  await watch();
  await tapAt(cdp, box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(settle);
  const worst = await page.evaluate(() => window.__moved.sort((a, b) => b.far - a.far)[0] ?? null);
  const no = worst && worst.far >= JUMP;
  bad += no ? 1 : 0;
  console.log(`${no ? "NO" : "ok"}  ${name}: ${worst ? `at most ${worst.far}px in one frame (${worst.what})` : "nothing is thrown out of its place"}`);
}

for (const at of ["/discover/", "/prayers/", "/about/"]) {
  await fresh(page, at, kept);
  await firstTouch(page, cdp);
  await step(`from ${at} back to Today`, () => page.$('[data-tab-bar] a[href="/"], nav a[href="/"]'));
}
await fresh(page, "/", kept);
await firstTouch(page, cdp);
const save = page.locator(".vod-acts .vod-act").first();
await save.scrollIntoViewIfNeeded();
await page.waitForTimeout(700);
await step("Save on the verse of the day", () => save);
await step("and Save again, which lets it go", () => save);
await fresh(page, "/", kept);
await firstTouch(page, cdp);
await step("Listen beside the readings, with no connection", () => page.locator(".tf-listen:visible").first());
if (thrown.length) {
  bad += 1;
  console.log(`NO  thrown: ${thrown.join(" | ")}`);
}
await browser.close();
console.log(bad ? `${bad} jump${bad === 1 ? "" : "s"}` : "nothing on Today jumps");
process.exit(bad ? 1 : 0);
