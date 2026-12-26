#!/usr/bin/env node
// The fifty, 39 (his yes of 2026-12-14, drawn first): the computer's month. Each day's name stood in its cell at 13px,
// two lines at most, and was cut short on 18 of December's 31 days at a laptop's width ("Conceptio n of the..."),
// while the day's panel beside the month lists the chosen day's saints whole, with their icons. Drawn from the app's
// own month on the native export, with only the change new: the names leave the cells; the day's number, its fast's
// mark and a great feast's cross stay; the panel is as it is.
//
//   node docs/plans/v2.1/fifty-39/mock.mjs [export]
//
// writes img/before-1032.jpg, img/after-1032.jpg and img/after-1440.jpg, each held to checkMock first.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const IMG = path.join(HERE, "img");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}`);

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let failed = 0;
for (const [w, h, shots] of [[1032, 800, ["before", "after"]], [1440, 900, ["after"]]]) {
  for (const shot of shots) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: "dark" });
    await ctx.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); });
    await serveLikeTheShell(ctx, OUT, {});
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date("2026-12-14T10:30:00"));
    await go(page, "/calendar/");
    await page.waitForTimeout(3500);
    const told = await page.evaluate((after) => {
      const names = [...document.querySelectorAll("a span.md\\:line-clamp-2")].filter((s) => s.getClientRects().length);
      const cut = names.filter((s) => s.scrollHeight > s.clientHeight + 1).length;
      if (after) for (const s of names) s.remove();
      return { names: names.length, cut };
    }, shot === "after");
    console.log(`${w} ${shot}: ${told.names} names in the cells, ${told.cut} cut short${shot === "after" ? "; taken out" : ""}`);
    if (shot === "after") {
      const r = await checkMock(page, "main");
      printMockCheck(r, `39 at ${w}`);
      if (r.failures.length) failed++;
    }
    await page.screenshot({ path: path.join(IMG, `${shot}-${w}.jpg`), type: "jpeg", quality: 80 });
    await ctx.close();
  }
}
await browser.close();
if (failed) throw new Error(`${failed} drawing(s) failed checkMock`);
console.log("the stills stand");
