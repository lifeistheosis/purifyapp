// My own walking tools: one page opened as one reader, and what a stranger would trip over, measured.
import { createRequire } from "node:module";
import fs from "node:fs";
export const TREE = process.env.TREE ?? "/home/user/round-1c";
const require = createRequire(`${TREE}/package.json`);
export const { chromium } = require("playwright");
export const S = decodeURIComponent(new URL("..", import.meta.url).pathname).replace(/\/$/, "");
export const SITES = { live: "https://purifyapp.net", today: `http://localhost:${process.env.TODAY_PORT ?? 3101}`, round: `http://localhost:${process.env.ROUND_PORT ?? 3100}` };
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const IPAD = "Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const DESK = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
export const KINDS = {
  p390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: ANDROID },
  p360: { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, userAgent: ANDROID },
  p320: { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, userAgent: IPHONE },
  p375: { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, userAgent: IPHONE },
  p430: { viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, userAgent: IPHONE },
  land: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, userAgent: ANDROID },
  t744: { viewport: { width: 744, height: 1133 }, isMobile: true, hasTouch: true, userAgent: IPAD },
  t768: { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true, userAgent: IPAD },
  t820: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, userAgent: IPAD },
  t1024: { viewport: { width: 1024, height: 768 }, isMobile: true, hasTouch: true, userAgent: IPAD },
  d1024: { viewport: { width: 1024, height: 768 }, userAgent: DESK },
  d1280: { viewport: { width: 1280, height: 800 }, userAgent: DESK },
  d1366: { viewport: { width: 1366, height: 768 }, userAgent: DESK },
  d1536: { viewport: { width: 1536, height: 864 }, userAgent: DESK },
  d1440: { viewport: { width: 1440, height: 900 }, userAgent: DESK },
  d1920: { viewport: { width: 1920, height: 1080 }, userAgent: DESK },
};
export const READERS = fs.existsSync(`${S}/house/readers.json`) ? JSON.parse(fs.readFileSync(`${S}/house/readers.json`, "utf8")) : {};
const DOOR = "http://127.0.0.1:3199";
export const launch = () => chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
export async function cookiesFor(reader, base) {
  const r = await fetch(`${DOOR}/auth/v1/token?grant_type=password`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: READERS[reader].email, password: "made-up-pass" }) });
  const s = await r.json(); if (!s.access_token) throw new Error(`no session for ${reader}: ${JSON.stringify(s)}`);
  const v = `base64-${Buffer.from(JSON.stringify(s)).toString("base64url")}`; const parts = v.match(/.{1,3000}/g);
  return parts.map((value, i) => ({ name: parts.length > 1 ? `sb-127-auth-token.${i}` : "sb-127-auth-token", value, url: base }));
}
/** Opens one page. `quiet` puts away the welcome, the news and the tour, as a reader who has been here has. */
export async function open(browser, o) {
  const { site = "round", kind = "d1440", path = "/", reader = null, lang = "en", palette = null, reduce = false, quiet = true, scale = 1, store = {}, fresh = false, wait = 1500, day = null, route = null, over = {}, colorScheme = "dark", zoom = null, goto = true } = o;
  const base = SITES[site];
  const ctx = await browser.newContext({ ...KINDS[kind], deviceScaleFactor: scale, colorScheme, locale: lang === "en" ? "en-US" : lang, timezoneId: "America/New_York", reducedMotion: reduce ? "reduce" : "no-preference", ...over });
  const cookies = [{ name: "purify_locale", value: lang, url: base }];
  if (reader) cookies.push(...(await cookiesFor(reader, base)));
  await ctx.addCookies(cookies);
  await ctx.addInitScript(({ quiet, palette, store }) => {
    try {
      if (quiet) { if (!localStorage.getItem("purify:onboarded")) localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); }
      if (palette) localStorage.setItem("purify.reader.theme", palette);
      for (const [k, v] of Object.entries(store)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    } catch {}
    try { if (quiet) sessionStorage.setItem('purify.appNudge.seen', '1'); } catch {}
    window.__cls = []; window.__clsTotal = 0;
    try {
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue; window.__clsTotal += e.value; window.__cls.push({ v: +e.value.toFixed(4), at: Math.round(e.startTime), what: (e.sources ?? []).slice(0, 4).map((s) => { const n = s.node?.nodeType === 1 ? s.node : s.node?.parentElement; return n ? `${n.tagName.toLowerCase()}${n.id ? "#" + n.id : ""}.${String(n.className?.baseVal ?? n.className ?? "").split(" ").slice(0, 3).join(".")} "${(n.innerText ?? "").slice(0, 30).replace(/\n/g, " ")}" ${Math.round(s.previousRect.y)}>${Math.round(s.currentRect.y)}` : "?"; }) }); } }).observe({ type: "layout-shift", buffered: true });
    } catch {}
  }, { quiet: quiet && !fresh, palette, store });
  const page = await ctx.newPage();
  const said = []; const bad = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) said.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  page.on("pageerror", (e) => said.push(`THROWN: ${String(e.stack ?? e).slice(0, 500)}`));
  page.on("response", (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.request().method()} ${r.url().slice(0, 160)}`); });
  page.on("requestfailed", (r) => { const why = r.failure()?.errorText; if (why !== "net::ERR_ABORTED" && !why?.startsWith("net::ERR_BLOCKED_BY_CLIENT")) bad.push(`failed ${why} ${r.url().slice(0, 160)}`); });
  await ctx.route("**/api/track**", (r) => r.fulfill({ status: 204, body: "" }));
  // The house stands alone: its pages reach no outside host, RevenueCat and Stripe among them.
  if (site !== "live") await ctx.route((u) => !["localhost", "127.0.0.1"].includes(u.hostname), (r) => r.abort("blockedbyclient"));
  if (site === "live") await ctx.route("**/*", (r) => (["GET", "HEAD", "OPTIONS"].includes(r.request().method()) ? r.fallback() : r.abort()));
  if (route) await route(ctx, page);
  if (day) await page.clock.install({ time: new Date(day) });
  let status = null;
  if (goto) { const r = await page.goto(base + path, { waitUntil: "load", timeout: 60000 }); status = r?.status() ?? null; await page.waitForTimeout(wait); if (zoom) { await page.evaluate((z) => { document.documentElement.style.zoom = z; }, zoom); await page.waitForTimeout(400); } }
  return { ctx, page, said, bad, status, base };
}
/** What stands wrong on the page as it is now: run over, cut, empty, too small to tap, moved. */
export const measure = (page) => page.evaluate(() => {
  const W = document.documentElement.clientWidth, out = { url: location.pathname + location.search + location.hash, title: document.title, h1: [...document.querySelectorAll("h1")].map((h) => h.innerText.trim().slice(0, 60)), wide: null, over: [], cut: [], empty: [], small: [], cls: +(window.__clsTotal ?? 0).toFixed(4), moved: (window.__cls ?? []).filter((x) => x.v > 0.001) };
  if (document.documentElement.scrollWidth > W + 1) out.wide = `${document.documentElement.scrollWidth} > ${W}`;
  const name = (n) => `${n.tagName.toLowerCase()}${n.id ? "#" + n.id : ""}.${String(n.className?.baseVal ?? n.className ?? "").split(" ").filter(Boolean).slice(0, 4).join(".")}`;
  const shown = (n) => { const s = getComputedStyle(n), r = n.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.01 && r.width > 0 && r.height > 0; };
  for (const n of document.querySelectorAll("body *")) {
    if (!shown(n)) continue; const r = n.getBoundingClientRect(), s = getComputedStyle(n);
    const words = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
    if (words && !n.closest(".sr-only")) {
      if (r.right > W + 1 || r.left < -1) { let p = n.parentElement, inScroll = false; while (p) { const o = getComputedStyle(p).overflowX; if (["auto", "scroll", "hidden", "clip"].includes(o)) { inScroll = true; break; } p = p.parentElement; } if (!inScroll) out.over.push(`${name(n)} "${n.innerText.slice(0, 40)}" ${Math.round(r.left)}..${Math.round(r.right)}`); }
      if ((s.overflowX !== "visible" && n.scrollWidth > n.clientWidth + 1) || (s.overflowY !== "visible" && n.scrollHeight > n.clientHeight + 2 && s.overflowY !== "auto" && s.overflowY !== "scroll")) out.cut.push(`${name(n)} "${n.innerText.slice(0, 60).replace(/\n/g, " ")}" ${n.scrollWidth}x${n.scrollHeight} in ${n.clientWidth}x${n.clientHeight}`);
    }
    if (n.tagName === "IMG" && n.complete && n.naturalWidth === 0) out.empty.push(`${(n.currentSrc || n.src).slice(-90)}`);
    if (n.matches("a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=switch], [role=tab]") && !n.disabled) { if (r.height < 44 || r.width < 44) { const inline = s.display === "inline" && n.parentElement && n.parentElement.innerText.trim().length > n.innerText.trim().length + 5; const hit = n.className.toString().includes("hit-44"); if (!inline && !hit && r.top < 5000) out.small.push(`${name(n)} "${(n.innerText || n.getAttribute("aria-label") || "").slice(0, 30).replace(/\n/g, " ")}" ${Math.round(r.width)}x${Math.round(r.height)}`); } }
  }
  return out;
});
export const settle = async (page, ms = 600) => { await page.evaluate(() => Promise.race([Promise.all([...document.images].filter((i) => i.getBoundingClientRect().width > 0).map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 4000))])); await page.waitForTimeout(ms); };
/** Scrolls the page through, so what loads as it is reached is loaded, and comes back to the top. */
export const through = async (page) => { await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 250)); }); await settle(page); };
export async function pool(list, n, work) { const left = [...list.entries()]; await Promise.all(Array.from({ length: n }, async () => { for (let x = left.shift(); x; x = left.shift()) await work(x[1], x[0]); })); }
