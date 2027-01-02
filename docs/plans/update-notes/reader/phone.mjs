// His phone, for the walks of the reader (N60 to N69) and the pictures of them: the app's own export at 434 by 964 and
// 2.8125, answered as the shell answers it, with what the app asks of the website and of the recordings' bucket.
//
//   import { phone, tap, hold, drag, shot } from "./phone.mjs";
//   const p = await phone("/bible/john/1/");
//
// Needs the app's export in out/ (node scripts/gate/export.mjs --platform android --allow-dirty). The recordings are
// fetched once from their public address and kept in the folder named by READER_CACHE. Nothing is sent: an address not
// listed here is refused, as with no connection.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "../../../..");
export const OUT = path.resolve(process.env.READER_OUT ?? path.join(ROOT, "out"));
const CACHE = process.env.READER_CACHE ?? path.join(os.tmpdir(), "purify-reader-cache");
fs.mkdirSync(CACHE, { recursive: true });
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
export const sharp = require("sharp");
export const { NATIVE_UA, serveLikeTheShell, go, ORIGIN } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);

const kept = "/opt/pw-browsers/chromium";
export const browser = await chromium.launch({ ...(fs.existsSync(kept) ? { executablePath: kept } : {}), args: ["--autoplay-policy=no-user-gesture-required"] });

const TYPE = { ".avif": "image/avif", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".json": "application/json", ".mp3": "audio/mpeg", ".txt": "text/plain" };
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-expose-headers": "*" };

/** A public file, fetched once and kept. */
function fetched(url) {
  const at = path.join(CACHE, encodeURIComponent(url).slice(0, 180));
  if (!fs.existsSync(at)) execFileSync("curl", ["-sSf", "-m", "90", "-o", at, url]);
  return at;
}

/** A file answered in parts, as a player asks for it. */
function answer(route, file) {
  const size = fs.statSync(file).size, type = TYPE[path.extname(file)] ?? "application/octet-stream";
  const range = /^bytes=(\d*)-(\d*)$/.exec(route.request().headers()["range"] ?? "");
  if (!range || !(range[1] || range[2])) return route.fulfill({ status: 200, headers: { ...CORS, "content-type": type, "accept-ranges": "bytes" }, body: fs.readFileSync(file) });
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2])), end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  return route.fulfill({ status: 206, headers: { ...CORS, "content-type": type, "accept-ranges": "bytes", "content-range": `bytes ${start}-${end}/${size}` }, body: fs.readFileSync(file).subarray(start, end + 1) });
}

/**
 * A reader's phone at an address of the app. `l`: the app's language. `set`: what the phone already keeps. `online`:
 * whether the website and the recordings answer. `scale` 1 for a look of one's own, his 2.8125 for a picture. `from`:
 * another export than out/, such as one made with a patch. `init`: a script of one's own, before the app's. `pub`: another
 * folder than public/ for what the website answers, such as one with a Bible mended. `answers`: what the website says at
 * an address of its own, by its path.
 */
export async function phone(address, { w = 434, h = 964, scale = 2.8125, l = "en", set = {}, online = true, ready, calm = false, ua = NATIVE_UA, from = OUT, init, pub = path.join(ROOT, "public"), answers = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: "dark", locale: l, isMobile: true, hasTouch: true, userAgent: ua, reducedMotion: calm ? "reduce" : "no-preference" });
  await ctx.addInitScript((v) => { for (const [k, x] of Object.entries(v)) if (localStorage.getItem(k) === null) localStorage.setItem(k, x); }, {
    "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:language": l, "CapacitorStorage.purify_locale": l, "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()), ...set,
  });
  // The app's one player is made in code, never in the page: kept here as window.__player the first time it plays.
  await ctx.addInitScript(() => { const own = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__player = this; return own.call(this); }; });
  const asked = await serveLikeTheShell(ctx, from, {});
  const out = [];
  if (online) {
    await ctx.route("https://purifyapp.net/**", (r) => {
      const url = new URL(r.request().url());
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: CORS });
      if (url.pathname in answers) return r.fulfill({ status: 200, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(answers[url.pathname]) });
      if (url.pathname === "/api/community/posts") return r.fulfill({ status: 200, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify({ posts: [] }) });
      // The word study: public, and the texts are public domain. Asked of the live website once, and kept.
      if (url.pathname === "/api/bible/word") return answer(r, fetched(url.href));
      const f = path.join(pub, decodeURIComponent(url.pathname));
      if (/^\/(covers|history|audio|shop|saints|bibles|art)\//.test(url.pathname) && fs.existsSync(f) && fs.statSync(f).isFile()) return answer(r, f);
      out.push(`${r.request().method()} ${url.pathname}`);
      return r.fulfill({ status: 404, headers: CORS, body: "" });
    });
    await ctx.route("https://audio.purifyapp.net/**", (r) => {
      try { return answer(r, fetched(r.request().url())); } catch { out.push(`lost ${r.request().url()}`); return r.fulfill({ status: 404, headers: CORS, body: "" }); }
    });
  }
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  await go(page, address.replace(/^([^?#]*[^/?#])(?=$|[?#])/, "$1/"));
  if (ready) await page.waitForSelector(ready, { state: "attached", timeout: 40000 });
  await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page);
  return { ctx, page, cdp, w, h, l, errors, asked, out };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const touch = (p, type, points) => p.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y]) => ({ x, y })) });
/** The middle of what a selector or a locator finds, in the screen. */
export async function middle(p, what, { dx = 0.5, dy = 0.5 } = {}) {
  const l = typeof what === "string" ? p.page.locator(what).first() : what;
  const b = await l.boundingBox();
  if (!b) throw new Error(`not on the screen: ${what}`);
  return [Math.round(b.x + b.width * dx), Math.round(b.y + b.height * dy)];
}
const spot = async (p, what, o) => (Array.isArray(what) ? what : middle(p, what, o));
/** A finger's tap. */
export async function tap(p, what, { after = 700, ...o } = {}) { const at = await spot(p, what, o); await touch(p, "touchStart", [at]); await wait(45); await touch(p, "touchEnd", []); await p.page.waitForTimeout(after); return at; }
/** Two taps on one place. */
export async function twice(p, what, o) { const at = await spot(p, what, o); for (let i = 0; i < 2; i++) { await touch(p, "touchStart", [at]); await wait(40); await touch(p, "touchEnd", []); await wait(110); } await p.page.waitForTimeout(700); return at; }
/** A hold. */
export async function hold(p, what, { ms = 620, after = 900, ...o } = {}) { const at = await spot(p, what, o); await touch(p, "touchStart", [at]); await wait(ms); await touch(p, "touchEnd", []); await p.page.waitForTimeout(after); return at; }
/** A drag of the finger by so many pixels down the screen (up when negative). */
export async function drag(p, by, { x = Math.round(p.w / 2), from = by < 0 ? Math.round(p.h * 0.75) : Math.round(p.h * 0.3), steps = 24, after = 900 } = {}) {
  await touch(p, "touchStart", [[x, from]]);
  for (let i = 1; i <= steps; i++) { await touch(p, "touchMove", [[x, from + (by * i) / steps]]); await wait(14); }
  await wait(140);
  await touch(p, "touchEnd", []);
  await p.page.waitForTimeout(after);
}
/** The page moved so that a thing stands at `y` on the screen, by script. */
export async function bring(p, selector, y = 300) { await p.page.locator(selector).first().evaluate((e, to) => scrollBy({ top: e.getBoundingClientRect().top - to, behavior: "instant" }), y); await p.page.waitForTimeout(450); }
export const shot = (p, to, o = {}) => p.page.screenshot({ path: path.isAbsolute(to) ? to : path.join(HERE, "img", `${to}.jpg`), type: "jpeg", quality: 86, ...o });
/** A stand-in for the phone's own files, so a Bible can be downloaded (`init: files`): as docs/plans/v2.1/gate-122/checks/downbible.mjs. */
export const files = () => {
  const kept = new Map(), m = ["mkdir", "writeFile", "readFile", "deleteFile", "rmdir", "stat", "readdir", "getUri", "rename", "checkPermissions", "requestPermissions"];
  const put = () => Object.assign(window.Capacitor, {
    PluginHeaders: [{ name: "Filesystem", methods: m.map((name) => ({ name, rtype: "promise" })) }],
    nativePromise: async (_, method, o = {}) => {
      const p = o.path;
      if (method === "writeFile") { kept.set(p, o.data); return { uri: `file:///${p}` }; }
      if (method === "readFile" || method === "stat") { if (!kept.has(p)) throw new Error("File does not exist"); return method === "stat" ? { type: "file", size: kept.get(p).length, uri: p, ctime: 0, mtime: 0 } : { data: kept.get(p) }; }
      if (/Permissions/.test(method)) return { publicStorage: "granted" };
      return { uri: `file:///${p}`, files: [] };
    },
  });
  if (window.Capacitor) put(); else document.addEventListener("DOMContentLoaded", () => window.Capacitor && put(), { once: true });
};
/** A stand-in for the phone's own App plugin (`init: shell`), so that its Back can be pressed: as test-builds/checks-123/lib.mjs, by the checker of Android 123. */
export const shell = () => {
  const subs = [];
  const add = (o) => {
    if (!o || o.__app) return o;
    o.__app = 1;
    o.PluginHeaders = [...(o.PluginHeaders ?? []), { name: "App", methods: [{ name: "addListener" }, { name: "removeListener", rtype: "promise" }, { name: "getInfo", rtype: "promise" }, { name: "getState", rtype: "promise" }, { name: "getLaunchUrl", rtype: "promise" }, { name: "exitApp", rtype: "promise" }] }];
    const callback = o.nativeCallback, promise = o.nativePromise;
    o.nativeCallback = function (plugin, method, x, cb) {
      if (plugin !== "App") return callback?.apply(this, arguments);
      const id = `cb${subs.length}`;
      subs.push({ id, ev: x?.eventName, cb, live: true });
      return id;
    };
    o.nativePromise = async function (plugin, method, x) {
      if (plugin !== "App") { if (promise) return promise.apply(this, arguments); throw new Error("plugin is not implemented"); }
      if (method === "removeListener") { const s = subs.find((q) => q.id === x?.callbackId); if (s) s.live = false; return; }
      if (method === "getInfo") return { version: "2.1", build: "0" };
      return method === "getState" ? { isActive: true } : method === "getLaunchUrl" ? undefined : {};
    };
    return o;
  };
  window.Capacitor = add(window.Capacitor ?? {});
  // Told to whoever listens, with whether there is a page behind this one; where nobody listens the shell steps back itself.
  window.__back = () => {
    const can = navigation.canGoBack, l = subs.filter((s) => s.live && s.ev === "backButton");
    l.forEach((s) => s.cb({ canGoBack: can }));
    if (!l.length && can) history.back();
    return { can, heard: l.length };
  };
};
/** The phone's Back, pressed (needs `init: shell`). */
export async function pressBack(p, { after = 900 } = {}) { const r = await p.page.evaluate(() => window.__back()); await p.page.waitForTimeout(after); return r; }
/** Opens one of the Bibles a reader downloads, as they do: the list, its row, and the chapter in it. Needs `init: files`. */
export async function inBible(p, name) {
  await tap(p, 'button[aria-haspopup="dialog"]:has-text("KJV")', { after: 1200 });
  const row = p.page.locator("[role=dialog] button").filter({ hasText: name }).first();
  await row.scrollIntoViewIfNeeded(); await p.page.waitForTimeout(400); await tap(p, row, { after: 600 });
  await p.page.waitForFunction(() => localStorage.getItem("purify:bibles.saved"), null, { timeout: 30000 }); await p.page.waitForTimeout(1500);
  if (await p.page.locator("[role=dialog]").count()) { await p.page.keyboard.press("Escape"); await p.page.waitForTimeout(900); }
}
/** What can be tapped and read on the screen, in order: for a look without a picture. */
export const says = (p, selector = "body") => p.page.evaluate((s) => {
  const root = [...document.querySelectorAll(s)].pop();
  if (!root) return "(nothing)";
  const seen = (e) => { const b = e.getBoundingClientRect(); const c = getComputedStyle(e); return b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < innerHeight && c.visibility !== "hidden" && Number(c.opacity) > 0.05; };
  const lines = [];
  const walk = (e) => { for (const n of e.childNodes) { if (n.nodeType === 3) { const t = n.textContent.replace(/\s+/g, " ").trim(); if (t && n.parentElement && seen(n.parentElement)) lines.push(t); } else if (n.nodeType === 1) { if (/^(button|a|input)$/i.test(n.tagName) && seen(n)) { const b = n.getBoundingClientRect(); lines.push(`[${n.tagName.toLowerCase()} ${Math.round(b.width)}x${Math.round(b.height)} @${Math.round(b.left)},${Math.round(b.top)} "${(n.getAttribute("aria-label") ?? n.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 70)}"]`); } walk(n); } } };
  walk(root);
  return lines.join("\n");
}, selector);
