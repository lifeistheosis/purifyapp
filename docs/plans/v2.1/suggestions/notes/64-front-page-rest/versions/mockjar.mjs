// mockjar.mjs <port> <width>[,<width>...] <palette>[,<palette>...] [css file]   checkMock on the whole page (main), with pixels
//   Run from a checkout that has the page, or give it as ROOT. PART=".path" measures the page's own part alone. JAR="look=2;door=night" sets the drawing's cookies.
//   palettes: dark, parchment, black, candlelight, monastery, ... as the reader's switch names them (dark: none set)
import { createRequire } from "node:module";
import fs from "node:fs";
const ROOT = process.env.ROOT ?? process.cwd();
const { checkMock, printMockCheck } = await import(`${ROOT}/scripts/mock-check.mjs`);
const { open } = await import(`${ROOT}/docs/plans/v2.1/suggestions/notes/shoot.mjs`);
const { chromium } = createRequire(`${ROOT}/package.json`)("playwright");
const [port, widths, modes = "dark", css] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let failed = 0;
for (const w of widths.split(",").map(Number)) for (const mode of modes.split(",")) {
  const kind = w < 1024 ? "phone" : "desk";
  process.env.MODE = mode === "dark" ? "" : mode;
  const { ctx, page } = await open(b, port, { kind, path: "/", day: "2027-01-18", time: "09:20" }, { deviceScaleFactor: 1, viewport: { width: w, height: w < 640 ? 844 : w < 1024 ? 1180 : 900 } });
  if (process.env.JAR) { await ctx.addCookies(process.env.JAR.split(";").map((c) => ({ name: c.slice(0, c.indexOf("=")), value: c.slice(c.indexOf("=") + 1), url: `http://localhost:${port}` }))); await page.reload({ waitUntil: "load" }); await page.addStyleTag({ content: "nextjs-portal{display:none!important}" }); await page.waitForTimeout(600); }
  if (css) await page.addStyleTag({ content: fs.readFileSync(css, "utf8") });
  await page.evaluate(() => localStorage.setItem("purify.motion.notice", "1"));
  // every piece near once, so that the rope and the player are there, and all its pictures in
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += 600) { await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(150); }
  // what comes with a reveal has come: the page is measured at rest, as it is read
  const late = await page.waitForFunction(() => !document.querySelector(".path [data-wait], .path [data-coming]"), null, { timeout: 8000 }).then(() => 0, () => page.evaluate(() => document.querySelectorAll(".path [data-wait], .path [data-coming]").length));
  if (late) console.log(`${late} parts have not come at ${w}`);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await page.waitForTimeout(500);
  const t = Date.now();
  const ok = printMockCheck(await checkMock(page, process.env.PART ?? "main", { pixels: true }), `${w} ${mode}`);
  console.log(`== ${w} ${mode}: ${ok ? "PASS" : "FAIL"} (${Math.round((Date.now() - t) / 1000)} s)`);
  if (!ok) failed++;
  await ctx.close();
}
await b.close();
process.exitCode = failed ? 1 : 0;
