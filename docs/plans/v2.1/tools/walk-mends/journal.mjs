// journal.mjs <base>: the journal's page of the day on January 2, 2027, on a computer and in a phone's browser.
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/purifyapp/")("playwright");
const base = process.argv[2] ?? "http://localhost:3188";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
await Promise.all([[1440, 900, false], [390, 844, true]].map(async ([w, h, touch]) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, timezoneId: "America/New_York", reducedMotion: "reduce" });
  await ctx.clock.install({ time: new Date("2027-01-02T15:00:00Z") });
  await ctx.addInitScript(() => localStorage.setItem("purify.reader.theme", "default"));
  const page = await ctx.newPage(); const said = [];
  page.on("console", (m) => m.type() === "error" && said.push(m.text().slice(0, 140)));
  await page.goto(base + "/journal", { waitUntil: "load" }); await ctx.clock.runFor(2500); await page.waitForTimeout(1200);
  const lines = await page.evaluate(() => [...document.querySelectorAll("li, p, h1, h2, button")].map((e) => (e.innerText ?? "").trim().replace(/\s+/g, " ")).filter((t) => /Epistle|Gospel|999|January/.test(t) && t.length < 160));
  console.log(w, JSON.stringify([...new Set(lines)].slice(0, 8)), "errors:", said.length, said.slice(0, 2));
  await page.screenshot({ path: `/tmp/claude-0/s/087708310585/scratchpad/walk-mends/journal-${w}.png` });
  await ctx.close();
}));
await b.close();
