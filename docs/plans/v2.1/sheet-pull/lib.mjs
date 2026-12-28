// The bell's sheet in a built app, under a real finger (CDP touch). Ven's phone, by his pictures: 434 by 964 at 2.8125, a foot of 24; W and H are the first guess, so pass w and h.
import { existsSync } from "node:fs"; import { createRequire } from "node:module"; const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const { go, NATIVE_UA, serveLikeTheShell } = await import(new URL("../../../../scripts/lib/shell-server.mjs", import.meta.url));
export const W = 407, H = 904;
const OWN = "/opt/pw-browsers/chromium";
export const launch = () => chromium.launch({ ...(existsSync(OWN) ? { executablePath: OWN } : {}), args: ["--enable-gpu-rasterization"] });
export async function phone(b, web, { scale = 1, top = 40, foot = 20, page: path = "/today/", keys = {}, w = W, h = H, before } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: true, hasTouch: true, userAgent: NATIVE_UA, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York" });
  await serveLikeTheShell(c, web); if (before) await before(c);
  await c.addInitScript((kv) => { try { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); } catch {} window.androidBridge = { postMessage() {} }; window.Capacitor = { ...(window.Capacitor ?? {}), getPlatform: () => "android", isNativePlatform: () => true }; }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", ...keys });
  const page = await c.newPage(); const said = []; page.on("pageerror", (e) => said.push("THROWN " + String(e).slice(0, 200)));
  const cdp = await c.newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  await go(page, path); await page.waitForTimeout(1800);
  return { c, page, cdp, said };
}
export async function openBell(page) {
  await page.locator('[data-tour="bell"]:visible, button[aria-label*="otification"]:visible').first().tap(); await page.waitForTimeout(900);
}
// A film of numbers: every frame, where the sheet's top edge is drawn, its body's scroll, the scrim's foot and strength.
export const watch = (page) => page.evaluate(() => { const d = [...document.querySelectorAll('[role="dialog"]')].at(-1); const scrim = d.querySelector("button"); const body = d.querySelector(".overflow-y-auto, [class*='overflow-y-auto']"); const panel = body.parentElement; window.__f = []; window.__on = true; const t0 = performance.now(); const go = () => { if (!window.__on) return; const p = panel.getBoundingClientRect(), s = scrim.getBoundingClientRect(); window.__f.push([+(performance.now() - t0).toFixed(1), +p.top.toFixed(1), +p.bottom.toFixed(1), +body.scrollTop.toFixed(1), +s.bottom.toFixed(1), +(+getComputedStyle(scrim).opacity).toFixed(3), window.__y ?? null]); requestAnimationFrame(go); }; requestAnimationFrame(go);
  for (const n of ["touchstart", "touchmove", "touchend", "touchcancel"]) window.addEventListener(n, (e) => { window.__y = n === "touchend" || n === "touchcancel" ? null : +e.touches[0].clientY.toFixed(1); }, { capture: true, passive: true }); });
export const stop = (page) => page.evaluate(() => { window.__on = false; return window.__f; });
export const rest = (page) => page.evaluate(() => { const d = [...document.querySelectorAll('[role="dialog"]')].at(-1); if (!d) return null; const body = d.querySelector("[class*='overflow-y-auto']"); const p = body.parentElement.getBoundingClientRect(); return { top: +p.top.toFixed(1), bottom: +p.bottom.toFixed(1), h: +p.height.toFixed(1), scroll: body.scrollTop, room: body.scrollHeight - body.clientHeight, overflow: getComputedStyle(body).overflowY, title: d.getAttribute("aria-label") }; });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export class Finger { constructor(cdp) { this.cdp = cdp; this.x = 200; this.y = 0; }
  async down(x, y) { this.x = x; this.y = y; await this.cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] }); }
  async to(y, ms = 200, ease = (t) => t) { const from = this.y, n = Math.max(1, Math.round(ms / 16)), t0 = Date.now(); for (let i = 1; i <= n; i++) { this.y = from + (y - from) * ease(i / n); await this.cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: this.x, y: this.y, id: 1 }] }); const wait = t0 + (i * ms) / n - Date.now(); if (wait > 0) await sleep(wait); } }
  async up() { await this.cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); } }
export { sleep };
