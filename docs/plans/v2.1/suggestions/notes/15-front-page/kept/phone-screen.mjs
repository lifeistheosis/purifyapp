// The app's own Today, on the drawing's day, for the drawn phones. Never drawn by hand.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/kept/phone-screen.mjs <port> <the copy>
//
// A reader past the welcome, signed out. app-today.webp is 797 tall, so that with the status bar the large
// phone of design C is as tall as a real one (390 by 844); app-today-tall.webp fits the site's own PhoneFrame.
// Two things are changed. The light behind the verse is off, by his word of 2026-12-26 ("No spotlight, no
// glow"; the app still has it). And what comes after the verse, which the tab bar would cut in half, is left out.
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

import { open } from "../../shoot.mjs";

const require = createRequire(new URL("../../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");
const [port, copy] = process.argv.slice(2);
mkdirSync(`${copy}/public/front-draft`, { recursive: true });
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
for (const [name, height] of [["app-today", 797], ["app-today-tall", 844]]) {
  const { ctx, page } = await open(browser, port, { kind: "app", path: "/", day: "2027-01-25", time: "09:20" }, { viewport: { width: 390, height }, deviceScaleFactor: 3 });
  await page.addStyleTag({ content: ".verse-light{background:none!important}.verse-cross-lit{filter:none!important}" });
  const dismiss = page.locator('button[aria-label="Dismiss"]').first();
  for (let i = 0; i < 4 && (await dismiss.isVisible().catch(() => false)); i++) {
    await dismiss.click().catch(() => {});
    await page.waitForTimeout(600);
  }
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    const share = [...document.querySelectorAll("[data-route-content] button")].filter((b) => /share/i.test(b.getAttribute("aria-label") ?? "")).at(0);
    const foot = share.getBoundingClientRect().bottom + 4;
    for (const el of document.querySelectorAll("[data-route-content] *")) {
      if (el.getBoundingClientRect().top >= foot) el.style.setProperty("visibility", "hidden", "important");
    }
  });
  await page.waitForTimeout(900);
  const shot = await page.screenshot();
  await ctx.close();
  const made = await sharp(shot).webp({ quality: 90 }).toFile(`${copy}/public/front-draft/${name}.webp`);
  console.log(`${name}.webp ${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
}
await browser.close();
