/* Two versions opened the same way, on the same day, for one picture of the same screen from each. WORK names the folder run.mjs worked in.
   Nothing is written to the live site, and no server that could write is asked: pictures and the public catalogue are read from it, once each. */
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const ROOT = path.resolve(import.meta.dirname, "../../../../.."), S = path.resolve(process.env.WORK || ".") + "/"; const require = createRequire(path.join(ROOT, "package.json")); const { chromium } = require("playwright");
const shell = await import(path.join(ROOT, "scripts/lib/shell-server.mjs")); const { NATIVE_UA, serveLikeTheShell } = shell;
/* A phone opens the app's own files; a computer opens the website's own code, running on this machine (run.mjs pc). */
export const WEB = { v20: "http://localhost:4020", v21: "http://localhost:4021" };
export const go = (page, route) => (page.phone ? shell.go(page, route) : page.goto(WEB[page.v] + route, { waitUntil: "domcontentloaded", timeout: 60000 }));
export const OUT = { v20: S + "v20/out", v21: S + "v21/out" }, DAY = "2027-01-01T09:30:00-05:00", wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const SIZES = { phone: { w: 412, h: 846 }, pc: { w: 1440, h: 900 } };
const WEB_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";
/* What is read from the live site is kept in WORK/site for every later run. */
import { execFile } from "node:child_process"; import { createHash } from "node:crypto"; const under = new Map(); fs.mkdirSync(S + "site", { recursive: true });
export function fromSite(asked) { const url = asked.replace("https://purifyapp.onrender.com/", "https://purifyapp.net/"), at = S + "site/" + createHash("sha1").update(url).digest("hex").slice(0, 16); if (under.has(at)) return under.get(at);
  const job = new Promise((done) => { if (fs.existsSync(at + ".type")) return done({ body: fs.readFileSync(at), type: fs.readFileSync(at + ".type", "utf8") }); execFile("curl", ["-sfL", "--max-time", "25", "-o", at, "-w", "%{content_type}", url], (e, type) => { if (e) return done(null); fs.writeFileSync(at + ".type", type || "application/octet-stream"); done({ body: fs.readFileSync(at), type }); }); }); under.set(at, job); return job; }
const all20 = Object.values(JSON.parse(fs.readFileSync(S + "v20/data/library/new.json", "utf8")).sections).flat();
export const SEEN = { v20: { "purify:libraryNew": JSON.stringify({ release: "2.0", seen: all20 }) }, v21: { "purify:seen": JSON.stringify({ knew: true, met: false, seen: { s: { 2.1: "*" }, n: "2.1" } }) } };
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
export const launch = () => chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
/* A page of one version at one size. */
export async function open(browser, v, size, { scale = 1, state = {}, answers = null, reduce = true, day = DAY, w, h } = {}) {
  const phone = size === "phone", V = { width: w || SIZES[size].w, height: h || SIZES[size].h };
  const ctx = await browser.newContext({ viewport: V, deviceScaleFactor: scale, colorScheme: "dark", isMobile: phone, hasTouch: phone, userAgent: phone ? NATIVE_UA : WEB_UA, locale: "en-US", timezoneId: "America/New_York", reducedMotion: reduce ? "reduce" : "no-preference" }); ctx.setDefaultTimeout(9000);
  const kept = { "purify.motion.notice": "1", "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": JSON.stringify({ "2.0": "finished", "2.1": "finished" }), ...SEEN[v], ...state };
  await ctx.addInitScript((k) => { try { for (const [a, b] of Object.entries(k)) if (localStorage.getItem(a) == null) localStorage.setItem(a, b); } catch {} }, kept);
  if (phone) await ctx.addInitScript(() => { window.androidBridge = { postMessage() {} }; window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true }; });
  if (phone) await serveLikeTheShell(ctx, OUT[v], {}); else await ctx.addInitScript(() => addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "nextjs-portal{display:none!important}html{scrollbar-gutter:auto!important}"; document.head.append(s); })); const asked = [];
  const site = async (route, as) => { const q = route.request(), u = new URL(typeof as === "string" ? as : q.url()), json = (b) => route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify(b) });
    if (q.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors }); const own = answers?.(u, q); if (own !== undefined && own !== null) return json(own);
    if (q.method() === "GET" && (/\.(avif|gif|jpe?g|png|webp|svg|woff2)$/.test(u.pathname) || u.pathname.startsWith("/api/shop/catalog") || u.pathname === "/audio/chants/live.json")) { asked.push(u.pathname); const r = await fromSite(u.href); return r ? route.fulfill({ status: 200, headers: cors, contentType: r.type, body: r.body }) : route.abort(); }
    asked.push("(answered empty) " + q.method() + " " + u.pathname); return json(q.method() === "GET" ? [] : {}); };
  await ctx.route("https://purifyapp.net/**", site); await ctx.route("https://purifyapp.onrender.com/**", site);
  /* On a computer the page asks its own address for data: the same answers, so nothing reaches a server that could write. */
  if (!phone) await ctx.route(WEB[v] + "/api/**", (route) => { const u = new URL(route.request().url()); return site(route, "https://purifyapp.net" + u.pathname + u.search); });
  if (!phone) await ctx.route(WEB[v] + "/audio/chants/live.json", (route) => site(route, "https://purifyapp.net/audio/chants/live.json"));
  for (const at of ["https://*.supabase.co/**"]) await ctx.route(at, (r) => (r.request().method() === "OPTIONS" ? r.fulfill({ status: 204, headers: cors }) : r.request().method() === "GET" && /\/storage\/v1\/object\/public\//.test(r.request().url()) ? fromSite(r.request().url()).then((x) => (x ? r.fulfill({ status: 200, headers: cors, contentType: x.type, body: x.body }) : r.abort())) : r.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "[]" })));
  const page = await ctx.newPage(); page.asked = asked; page.phone = phone; page.v = v; page.on("pageerror", (e) => console.log(`  ${v} ${size} pageerror ${e.message.slice(0, 140)}`)); await page.clock.install({ time: new Date(day) }); return { ctx, page };
}
export const press = (page, loc) => (page.phone ? loc.first().tap() : loc.first().click());
export async function settle(page, ms = 900) { await page.waitForFunction(() => { const f = document.querySelector("[data-launch-frame]"); if (!f) return true; const c = getComputedStyle(f); return c.visibility === "hidden" || c.display === "none" || c.opacity === "0"; }, null, { timeout: 12000 }).catch(() => console.log("  the opening is still up")); await page.evaluate(() => document.fonts.ready); await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {}); await page.evaluate(() => Promise.all([...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).map((i) => i.decode().catch(() => {})))); await wait(ms); }
