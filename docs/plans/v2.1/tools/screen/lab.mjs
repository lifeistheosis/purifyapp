import { existsSync } from "node:fs"; import { createRequire } from "node:module"; const require = createRequire("/home/user/purifyapp/package.json"); const { chromium } = require("playwright");
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 PurifyNative";
const OWN = "/opt/pw-browsers/chromium";
export const BASE = "http://localhost:3177";
export const launch = () => chromium.launch({ ...(existsSync(OWN) ? { executablePath: OWN } : {}), args: ["--enable-gpu-rasterization"] });
export async function phone(b, path, { scale = 2, w = 434, h = 964, top = 46, foot = 24, theme, keys = {} } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: true, hasTouch: true, userAgent: UA, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York" });
  await c.route(/example\.invalid|revenuecat|sentry|posthog/, (r) => r.abort());
  await c.addInitScript((kv) => { try { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); } catch {} window.androidBridge = { postMessage() {} }; window.Capacitor = { ...(window.Capacitor ?? {}), getPlatform: () => "android", isNativePlatform: () => true }; const st = document.createElement("style"); st.textContent = "nextjs-portal{display:none!important}"; document.addEventListener("DOMContentLoaded", () => document.head.append(st)); }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:chant.ask": "off", ...(theme ? { "purify.reader.theme": theme } : {}), ...keys });
  const page = await c.newPage(); const said = []; page.on("pageerror", (e) => said.push("THROWN " + String(e).slice(0, 200)));
  const cdp = await c.newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  await page.goto(BASE + path, { waitUntil: "load", timeout: 90000 });
  await page.waitForTimeout(2500);
  return { c, page, cdp, said };
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
