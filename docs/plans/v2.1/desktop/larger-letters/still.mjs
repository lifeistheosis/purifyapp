// The still of the title at 360: node still.mjs <tree> <export before> <export after> <folder>, with measure.mjs beside it.
import path from "node:path"; import { createRequire } from "node:module";
const [tree, before, after, to] = process.argv.slice(2); const require = createRequire(`${tree}/package.json`); const { chromium } = require("playwright"); const sharp = require("sharp");
const which = process.env.APP_OUT; if (!which) { const { execFileSync } = await import("node:child_process"); for (const [n, o] of [["before", before], ["after", after]]) console.log(execFileSync(process.execPath, [process.argv[1], tree, n, o, to], { env: { ...process.env, APP_OUT: o }, encoding: "utf8" })); process.exit(0); }
const { app, go, look } = await import("./measure.mjs"); const { checkMock, printMockCheck } = await import(`${tree}/scripts/mock-check.mjs`);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }); const shots = []; let ok = true;
for (const lang of ["en", "el"]) { const { ctx, page } = await app(b, { lang, width: 360, scale: 2 }); await go(page, "/prayers/"); await page.locator("[data-bar-streak]").first().waitFor({ state: "attached", timeout: 30000 }); await page.waitForTimeout(2500); await page.evaluate(() => document.fonts.ready);
  const t = (await page.evaluate(look)).title; console.log(before, lang, JSON.stringify(t)); shots.push(await page.screenshot({ clip: { x: 0, y: 0, width: 360, height: 400 } }));
  if (before === "after") ok = printMockCheck(await checkMock(page, "[data-tab-topbar]", { pixels: true }), `360, Prayers' bar, ${lang}`) && ok; await ctx.close(); }
await b.close(); await sharp({ create: { width: 1488, height: 800, channels: 3, background: "#ffffff" } }).composite([{ input: shots[0], left: 0, top: 0 }, { input: shots[1], left: 768, top: 0 }]).jpeg({ quality: 90 }).toFile(path.join(to, `${before}.jpg`)); console.log(before === "after" ? (ok ? "checkMock passed" : "checkMock FAILED") : "");
