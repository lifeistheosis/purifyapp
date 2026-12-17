#!/usr/bin/env node
// The three admin faults of the overseer's UI review, fixed (his word, 2026-12-17: "yes fix the 3 admin bugs",
// docs/overseer-log.md), drawn from the real admin on a dev machine at a phone's width with the answers the live
// admin gives where they come from the site's own files (data.mts here) and the live probes' names in their two
// reads. Held to checkMock on the admin's own palette where each fix stands.
//
//   (npx next dev -p 3123 &) && node docs/plans/v2.1/overseer-ui-10/fixes/draw.mjs [http://localhost:3123]

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../../..");
const BASE = process.argv[2] ?? "http://localhost:3123";
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "admin-fixes-")), "answers.json");
execFileSync("npx", ["tsx", path.join(HERE, "data.mts"), out], { cwd: ROOT, stdio: "inherit" });
const answers = JSON.parse(fs.readFileSync(out, "utf8"));
const PROBES = [
  { service: "Supabase Postgres", status: "ok", detail: "", latencyMs: 82 },
  { service: "Rate limiter (rate_limit_hit)", status: "ok", detail: "", latencyMs: 41 },
  { service: "Heartbeat (Render cron)", status: "ok", detail: "Last beat 4 minutes ago", latencyMs: null },
  { service: "API.Bible (licensed Scripture)", status: "ok", detail: "", latencyMs: 210 },
  { service: "ipwho.is (geo enrichment)", status: "ok", detail: "", latencyMs: 95 },
  { service: "Render (deploys)", status: "skipped", detail: "Off until RENDER_API_KEY and RENDER_SERVICE_ID are set.", latencyMs: null },
];
const INTERNAL = /Supabase|Rate limiter|Heartbeat/;

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark", locale: "en-US", reducedMotion: "reduce" });
await ctx.route("**/api/admin/**", (route) => {
  const url = new URL(route.request().url());
  const send = (b) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(b) });
  if (url.pathname === "/api/admin/content") return send(answers.content);
  if (url.pathname === "/api/admin/ratings") return send(answers.ratings);
  if (url.pathname === "/api/admin/review") return send(answers.review);
  if (url.pathname === "/api/admin/health") {
    const scope = url.searchParams.get("scope");
    const probes = PROBES.filter((p) => (scope === "internal" ? INTERNAL.test(p.service) : scope === "outbound" ? !INTERNAL.test(p.service) : true));
    return send({ probes, generatedAt: new Date().toISOString() });
  }
  return route.fulfill({ status: 403, contentType: "application/json", body: '{"error":"Forbidden"}' });
});
let ok = true;
const repeats = [];
const open = async (tab) => {
  const page = await ctx.newPage();
  page.on("console", (m) => /same key/i.test(m.text()) && repeats.push(tab));
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 180000 });
  await page.waitForTimeout(3000);
  await page.evaluate((t) => { location.hash = `tab=${t}`; }, tab);
  await page.waitForTimeout(6000);
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  return page;
};
const shot = async (page, name, selectors, what) => {
  await page.waitForTimeout(700);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  if (wide > 390) { ok = false; console.log(`  ${what}: the page is ${wide}px wide on a 390 phone`); }
  for (const selector of selectors) ok = printMockCheck(await checkMock(page, selector, { palettes: [PALETTES[0]] }), `${what} (${selector})`) && ok;
  await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(HERE, `${name}.jpg`));
  console.log(`  still: ${name}.jpg (the page ${wide}px wide, ${await page.evaluate(() => document.documentElement.scrollHeight)}px tall)`);
};
const toward = (page, sel, gap = 120) => page.evaluate(([s, g]) => { const e = document.querySelector(s); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - g); }, [sel, gap]);
try {
  // Content: the fix is the page's width, held by shot() itself. The desk's own rows are as they were (their names
  // cut and their links 21px tall: named in the README, not changed here).
  let page = await open("content");
  await shot(page, "1-content", [], "Content fits a phone");
  await page.close();

  // Services: the fix is a name and a key; each service once, the heartbeat by its own name.
  page = await open("health");
  await toward(page, "[data-adm-view] li");
  const names = await page.$$eval("[data-adm-view] ul > li", (lis) => lis.map((li) => li.innerText.trim().split("\n")[0].trim()));
  const once = ["Heartbeat", "Render"].every((n) => names.filter((x) => x.startsWith(n)).length === 1);
  if (!once) { ok = false; console.log(`  Services rows: ${names.join(", ")}`); } else console.log(`  Services rows: ${names.join(", ")}`);
  await shot(page, "2-services", [], "Services, the heartbeat its own row");
  await page.close();

  page = await open("review");
  await toward(page, "[data-review-areas]");
  await shot(page, "3-review", ["[data-review-areas]"], "Clergy review, one line an area");
  await page.locator("[data-review-area]").first().tap();
  await page.waitForTimeout(600);
  await toward(page, "[data-review-open] > button", 560);
  await shot(page, "4-review-open", ["[data-review-open]"], "Clergy review, an area open, 25 at a time");
  await page.close();
} finally {
  await browser.close();
}
if (repeats.length) { ok = false; console.log(`  React saw a repeated key on: ${[...new Set(repeats)].join(", ")}`); }
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
