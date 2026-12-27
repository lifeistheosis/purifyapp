// What the walks in a real browser share: a made-up reader signed in, with a made-up gift in the bench's own database.
// Nothing is answered in the browser: what is asked goes to the site, and the site asks the bench. Pictures go to SHOTS.
import { createRequire } from "node:module";
import fs from "node:fs";
import { SITE, gift, person, session } from "./lib.mjs";
export const TREE = process.env.TREE;
export const { chromium } = createRequire(`${TREE}/package.json`)("playwright");
export const { checkMock, printMockCheck, WORN, EVERY } = await import(`${TREE}/scripts/mock-check.mjs`);
export const OUT = process.env.SHOTS ?? `${process.env.TMPDIR ?? "/tmp"}/gift-check-shots`; fs.mkdirSync(OUT, { recursive: true });
let starting, browser; export const launch = async () => (browser = await (starting ??= chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }))); export const shut = () => browser?.close();
export const HEIGHT = { 360: 640, 390: 844, 412: 915, 800: 1180, 1032: 1376, 1440: 900 };
export const LINES = { en: "Thank you for your help. God bless you.", ar: "شكرًا لك على مساعدتك. بارك الله فيك.", fil: "Salamat sa iyong tulong. Pagpalain ka ng Diyos." };
/** A page with a reader signed in; `gifts`: what waits for them. */
export async function open({ width = 390, height = HEIGHT[width] ?? 844, lang = "en", gifts = [{}], p, motion, seen = "99", store = {}, scale = 1, at = "/discover", signedIn = true, routes, phone = width < 1000, scheme = "dark", go = true, offset, setup, clean = false } = {}) {
  await launch(); p ??= await person("Anna Example"); if (setup) await setup(p);
  const ids = []; for (const g of gifts) ids.push(await gift(p, { days: 90, message: LINES[lang], ...g }));
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, colorScheme: scheme, locale: "en-US", timezoneId: "America/New_York", ...(motion ? { reducedMotion: motion } : {}) });
  await ctx.route((u) => !["localhost", "127.0.0.1"].includes(u.hostname), (r) => r.abort());
  const s = await session(p, offset ? { exp: Math.floor(Date.now() / 1000) + offset } : {});
  await ctx.addCookies([...(signedIn ? [{ name: "sb-127-auth-token", value: encodeURIComponent(JSON.stringify(s)), url: SITE }] : []), { name: "purify_locale", value: lang, url: SITE }]);
  if (!clean) await ctx.addInitScript((v) => { for (const [k, x] of Object.entries(v)) if (localStorage.getItem(k) === null) localStorage.setItem(k, x); }, { "purify:onboarded": "99", "purify:whatsNewSeen": seen, ...store });
  const page = await ctx.newPage(); const faults = []; page.on("pageerror", (e) => faults.push(String(e).slice(0, 200)));
  const claims = []; page.on("request", (r) => { if (r.url().endsWith("/api/gifts/claim")) claims.push(Date.now()); });
  if (routes) await routes(page, ctx);
  if (go) await page.goto(`${SITE}${at}`, { waitUntil: "load" });
  const o = { ctx, page, faults, claims, p, ids, box: page.locator(".giftbox"), one: page.locator(".giftbox-foot button"),
    phase: (x, t = 20_000) => page.locator(`.giftbox[data-phase="${x}"]`).waitFor({ timeout: t }),
    sealed: async () => { await page.locator('.giftbox[data-phase="sealed"]').waitFor({ timeout: 25_000 }); await page.waitForTimeout(700); },
    tap: async (l) => (phone ? l.tap() : l.click()), shot: (n) => page.screenshot({ path: `${OUT}/${n}.png` }),
    words: async () => (await page.locator(".giftbox").innerText()).replace(/\s+/g, " ").trim(), done: () => ctx.close() };
  return o;
}
/** What a reader could not see or read: anything past the window, cut, under another thing, or too small to tap. */
export const measure = (page) => page.evaluate(() => {
  const out = []; const W = innerWidth, H = innerHeight; const root = document.querySelector(".giftbox"); if (!root) return ["no box"];
  if (root.scrollWidth > W + 1 || document.documentElement.scrollWidth > W + 1) out.push(`it scrolls sideways (${root.scrollWidth} of ${W})`);
  const seen = (e) => { const s = getComputedStyle(e); for (let n = e; n && n !== root.parentElement; n = n.parentElement) { const c = getComputedStyle(n); if (c.visibility === "hidden" || c.display === "none" || Number(c.opacity) < 0.05) return false; } return s.visibility !== "hidden" && e.getClientRects().length > 0; };
  const open = root.dataset.phase === "open"; const sorry = root.dataset.again !== undefined;
  const parts = open ? [...root.querySelectorAll(".giftbox-card p, .giftbox-foot button")] : [...root.querySelectorAll(".giftbox-name h2, .giftbox-foot button, .giftbox-x"), ...(sorry ? root.querySelectorAll(".giftbox-sorry") : [])];
  for (const e of parts) {
    const b = e.getBoundingClientRect(); const name = (e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 40); if (!name) continue;
    if (!seen(e)) { out.push(`"${name}" is not seen`); continue; }
    if (b.left < -0.5 || b.right > W + 0.5) out.push(`"${name}" stands past the side (${b.left.toFixed(0)} to ${b.right.toFixed(0)} of ${W})`);
    if ((b.top < -0.5 || b.bottom > H + 0.5) && root.scrollHeight <= root.clientHeight + 1 && !root.querySelector(".giftbox-in")?.matches(":scope")) out.push(`"${name}" stands past the foot or top (${b.top.toFixed(0)} to ${b.bottom.toFixed(0)} of ${H})`);
    if (e.scrollWidth > e.clientWidth + 1) out.push(`"${name}" is wider than its room (${e.scrollWidth} of ${e.clientWidth})`);
    if (e.tagName === "BUTTON" && (b.width < 44 || b.height < 44)) out.push(`"${name}" is ${b.width.toFixed(0)} by ${b.height.toFixed(0)}`);
  }
  const btn = root.querySelector(".giftbox-foot button"), b = btn.getBoundingClientRect(); const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); if (hit !== btn && !btn.contains(hit)) out.push(`something lies over the button: ${hit?.className?.toString().slice(0, 60)}`);
  // Two pieces of words standing on each other.
  const w = parts.filter(seen).map((e) => [e, e.getBoundingClientRect()]);
  for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) { const [x, a] = w[i], [y, c] = w[j]; if (x.contains(y) || y.contains(x)) continue; if (root.scrollHeight > root.clientHeight + 1 && (x.closest(".giftbox-foot") || y.closest(".giftbox-foot"))) continue; /* a long card scrolls behind the foot, which has a ground of its own */ const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (ox > 2 && oy > 2) out.push(`"${x.innerText.trim().slice(0, 24)}" and "${y.innerText.trim().slice(0, 24)}" stand on each other by ${oy.toFixed(0)}`); }
  return out;
});
