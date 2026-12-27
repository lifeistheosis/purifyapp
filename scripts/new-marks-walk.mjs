// On the day an update opens, every new thing is marked where it stands on a computer: the red outline round it, on each
// page of the website that has a door to it. The app's own walk of the day is scripts/herald-walk.mjs; the prayer rope
// was marked on a phone and not on a computer (December 26, 2026), and nothing looked.
//
//   node scripts/gate/website.mjs build
//   node scripts/gate/website.mjs start --port 3100 --day 2027-01-01T06:00:00Z
//   node scripts/new-marks-walk.mjs http://localhost:3100 [--width 1280]
//
// What is new is read from data/library/new.json. It exits 1 if a door stands without the outline, or a new thing has no
// marked door on any of these pages.

import { chromium } from "playwright";

import manifest from "../data/library/new.json" with { type: "json" };

const argv = process.argv.slice(2);
const at = argv.indexOf("--width");
const WIDTH = at < 0 ? 1280 : Number(argv.splice(at, 2)[1]);
const BASE = (argv[0] ?? "http://localhost:3100").replace(/\/$/, "");
/** The pages that hold a door to what the library, the prayers and the settings gain. */
const PAGES = ["/", "/today", "/discover", "/prayers", "/saints", "/reading", "/bible", "/history", "/councils", "/theology", "/theology/doctrine", "/heresies", "/apologetics", "/chants", "/calendar", "/parishes", "/settings"];

const fresh = [...new Set(Object.values(manifest.sections).flat())];
const marked = new Set();
let failed = 0;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 }, colorScheme: "dark" });
await ctx.addInitScript(() => localStorage.setItem("purify:onboarded", "99"));
const page = await ctx.newPage();
// Ten hours into the day, by the page's own clock.
await page.clock.install({ time: new Date(Date.parse(manifest.opens) + 10 * 3600_000) });
for (const to of PAGES) {
  const answer = await page.goto(BASE + to, { waitUntil: "load" });
  if (answer.status() !== 200) {
    failed++;
    console.log(`  FAIL  ${to} answers ${answer.status()}`);
    continue;
  }
  await page.clock.runFor(1500);
  await page.waitForTimeout(800);
  // Down the page, so that what is drawn as it is reached is drawn.
  const tall = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight / innerHeight));
  for (let y = 0; y < Math.min(tall, 30); y++) {
    await page.evaluate((n) => scrollTo(0, n * innerHeight), y);
    await page.waitForTimeout(40);
  }
  const doors = await page.evaluate((hrefs) => {
    const wanted = new Set(hrefs);
    return [...document.querySelectorAll("a[href]")]
      .map((a) => ({ a, to: new URL(a.href).pathname.replace(/\/$/, "") }))
      .filter(({ a, to }) => wanted.has(to) && a.getClientRects().length > 0)
      .map(({ a, to }) => ({ to, says: a.innerText.replace(/\s+/g, " ").trim().slice(0, 60), edge: Boolean(a.querySelector("[data-new-edge]") ?? a.parentElement.querySelector(":scope > [data-new-edge]") ?? a.closest("li, article")?.querySelector("[data-new-edge]")) }));
  }, fresh);
  const bare = doors.filter((d) => !d.edge);
  for (const d of doors) if (d.edge) marked.add(d.to);
  failed += bare.length;
  console.log(`${bare.length ? "  FAIL" : "  ok  "}  ${to}: ${doors.length} doors to something new${bare.length ? `, and no outline on ${bare.map((d) => `${d.to} ("${d.says}")`).join(", ")}` : ""}`);
}
await browser.close();
const lost = fresh.filter((href) => !marked.has(href));
failed += lost.length;
console.log(lost.length ? `  FAIL  no marked door anywhere for ${lost.join(", ")}` : `  ok    each of the ${fresh.length} new things has a marked door`);
console.log(failed ? `\n${failed} check(s) failed.` : "\nEvery check passed.");
process.exit(failed ? 1 : 0);
