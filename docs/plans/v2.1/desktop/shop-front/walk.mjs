#!/usr/bin/env node
// The apps' own way back, on the apps' own files: a piece opened from the shop's front page, its picture travelling to
// the piece's page, and travelling back at the bar's Back (README.md, "Checked"). A browser's Back is never pictured
// (lib/ui/routeMotion.ts), so web.mjs cannot see this.
//
//   node scripts/gate/export.mjs --platform android --allow-dirty
//   node docs/plans/v2.1/desktop/shop-front/walk.mjs [export]
//
// The shop's answers and photographs are read from the live website. Nothing is sent to it.
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const OUT = path.resolve(process.argv[2] ?? "out");
const { chromium } = createRequire(path.join(ROOT, "package.json"))("playwright");
const { NATIVE_UA, ORIGIN, serveLikeTheShell, go } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);
const SITE = "https://purifyapp.net";
const headers = { "access-control-allow-origin": ORIGIN, "access-control-allow-credentials": "true", "access-control-allow-headers": "*" };
const kept = new Map();
const live = (url) => kept.get(url) ?? kept.set(url, fetch(url).then(async (r) => ({ status: r.status, contentType: r.headers.get("content-type") ?? "", body: Buffer.from(await r.arrayBuffer()) }))).get(url);

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
let ok = true;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: NATIVE_UA, colorScheme: "dark", timezoneId: "America/New_York" });
  await ctx.addInitScript(() => {
    for (const [k, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify.motion.notice": "1", "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()) })) localStorage.setItem(k, v);
    window.__vt = [];
    const start = Document.prototype.startViewTransition;
    Document.prototype.startViewTransition = function (...a) {
      const t = start.apply(this, a);
      t.ready.then(() => { for (const an of document.getAnimations()) { const p = an.effect?.pseudoElement; if (p) window.__vt.push(p); } }).catch(() => {});
      return t;
    };
  });
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route(/\/api\/shop\/catalog\//, async (r) => r.fulfill({ ...(await live(`${SITE}/api/shop/catalog/${r.request().url().split("/api/shop/catalog/")[1]}`)), headers }));
  await ctx.route(/^https:\/\/([\w-]+\.supabase\.co\/storage\/|(purifyapp\.onrender\.com|purifyapp\.net|localhost)\/shop\/media\/)/, async (r) => r.fulfill({ ...(await live(r.request().url().replace(/^https:\/\/(purifyapp\.onrender\.com|localhost)(?=\/)/, SITE))), headers }));
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 140)));
  await go(page, "/shop/");
  await page.locator("main li h3").first().waitFor({ timeout: 60_000 });
  await page.waitForTimeout(1500);
  const pieces = await page.evaluate(() => [...document.querySelectorAll("main [data-carry^='piece:']")].map((e) => ({ slug: e.dataset.carry.slice(6), part: e.closest("section")?.getAttribute("aria-labelledby"), href: (e.closest("a") ?? e.closest(".group")?.querySelector("a"))?.getAttribute("href") })));
  const names = () => page.evaluate(() => { const n = window.__vt; window.__vt = []; return [...new Set(n)]; });
  const carried = (n) => n.includes("::view-transition-old(carried)") && n.includes("::view-transition-new(carried)");
  for (const { slug, part, href } of pieces) {
    let say = "";
    try {
      const link = page.locator(`section[aria-labelledby="${part}"] a[href="${href}"]`).first();
      await link.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(400);
      const stood = await page.evaluate(() => scrollY);
      await names();
      await link.tap({ position: { x: 60, y: 60 } });
      await page.waitForFunction(() => !/^\/shop\/?$/.test(location.pathname), null, { timeout: 12_000 });
      await page.waitForTimeout(1500);
      const into = carried(await names());
      const back = page.getByRole("button", { name: "Back", exact: true }).first();
      await back.tap();
      await page.waitForFunction(() => /^\/shop\/?$/.test(location.pathname), null, { timeout: 12_000 });
      await page.waitForTimeout(1500);
      const out = carried(await names());
      const stands = await page.evaluate(() => scrollY);
      const right = into && out && Math.abs(stands - stood) < 3;
      ok &&= right;
      say = `${right ? "ok  " : "FAIL"} ${part}: ${slug.slice(0, 30)}: its picture travels in: ${into ? "yes" : "NO"}; back: ${out ? "yes" : "NO"}; the page stands at ${stands}, and stood at ${stood}`;
    } catch (e) { ok = false; say = `FAIL ${part}: ${slug.slice(0, 30)}: ${String(e.message).split("\n")[0]}`; await go(page, "/shop/"); await page.waitForTimeout(1500); }
    console.log(say);
  }
  if (errors.length) { ok = false; console.log(`FAIL an error on the page: ${errors[0]}`); }
} finally { await browser.close(); }
process.exit(ok ? 0 : 1);
