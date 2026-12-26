#!/usr/bin/env node
// The four phone faults seen on the way to proposals 8 to 10 and the three fixes ("Seen, not changed" in
// ../built/README.md and ../fixes/README.md), fixed under his word of 2026-12-19, "finish everything in all the
// chats" (docs/overseer-log.md, 03:02, and the overseer's call at 03:06): Content's saint names whole and their
// links a thumb's target, Services' times at the end, Traffic's days 44px, and More's You card (Refresh, Settings,
// and what sat by left and right). Drawn from the real admin on a dev machine at a phone's width, with the answers
// of ../fixes/data.mts, each held to checkMock on the admin's own palette where the fix stands.
//
//   (npx next dev -p 3123 &) && node docs/plans/v2.1/overseer-ui-10/phone/draw.mjs [http://localhost:3123] [--no-pictures]

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../../..");
const BASE = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "http://localhost:3123";
const PICTURES = !process.argv.includes("--no-pictures");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "admin-phone-")), "answers.json");
execFileSync("npx", ["tsx", path.join(HERE, "../fixes/data.mts"), out], { cwd: ROOT, stdio: "inherit" });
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
const open = async (tab) => {
  const page = await ctx.newPage();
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
  if (PICTURES) {
    await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(HERE, `${name}.jpg`));
    console.log(`  still: ${name}.jpg`);
  }
};
const toward = (page, sel, gap = 120) => page.evaluate(([s, g]) => { const e = document.querySelector(s); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - g); }, [sel, gap]);
const SAINTS = 'section:has(a[href^="/saints/"])';
const SERVICES = "section:has(> ul > li > details)";
const DAYS = '[role="group"][aria-label="Days"]';
try {
  // Content: each saint's whole name, its link a thumb's target, the buttons under it on a phone.
  let page = await open("content");
  await toward(page, SAINTS, 80);
  await shot(page, "1-content-saints", [SAINTS], "Content, the saints");
  await page.close();

  // Services: the times at the end of each line, the notes from the start (they mirror in Arabic).
  page = await open("health");
  await toward(page, SERVICES, 80);
  await shot(page, "2-services", [SERVICES], "Services, each line");
  await page.close();

  // Traffic: the chart's days, 44px under a thumb as the period switch is.
  page = await open("traffic");
  await toward(page, DAYS, 360);
  await shot(page, "3-traffic-days", [DAYS], "Traffic, the chart's days");
  await page.close();

  // More: the You card, Refresh and Settings a thumb's target, everything placed by start and end.
  page = await open("today");
  await page.getByRole("button", { name: /^More/ }).last().tap();
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector("[data-more-you]")?.scrollIntoView({ block: "end" }));
  await shot(page, "4-more-you", ["[data-more-you]"], "More, the You card");
  await page.close();
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
