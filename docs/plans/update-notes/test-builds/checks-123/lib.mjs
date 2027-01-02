// The checker's own hand for Android 123: an export opened as Ven's phone, a real thumb, and nothing that can reach the live site.
// purifyapp.net is answered by the live website's own code (74e1dd3ae) served on this machine (WEB_PORT 3101), the accounts by the made-up house (3199).
process.env.APP_TREE ??= "/home/user/w/c2";
process.env.APP_OUT ??= "/home/user/w/out/c2";
process.env.WEB_PORT ??= "3101";
process.env.PICS ??= "/home/user/chk/pics";
import fs from "node:fs";
import path from "node:path";
const L = await import("/home/user/122/lib.mjs");
const A = await import("/home/user/checks/app.mjs");
export const { launch: launch0, go, sessionOf, life, OUT, TREE, HIS, sleep, Thumb, film, cut, SHEET, sheetNow, follow, steps, points, sharp } = L;
export const { tap, sheet } = A;
export { fs, path };
export const PICS = process.env.PICS;
const require = (await import("node:module")).createRequire(`${TREE}/package.json`);
export const { chromium } = require("playwright");
export const launch = (args = []) => chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--hide-scrollbars", "--disable-checker-imaging", "--autoplay-policy=no-user-gesture-required", ...args] });
/** A day he could open it on: the morning of January 2, 2027, in New York. */
export const DAY = "2027-01-02T08:10:00-05:00";
/** The phone's own App plugin, as the shell gives it: Back, and the app put away and brought back (gate-122's ps.mjs). */
export const PHONE = () => { const subs = []; const add = (o) => { if (!o || o.__app) return o; o.__app = 1; o.PluginHeaders = [...(o.PluginHeaders ?? []), { name: "App", methods: [{ name: "addListener" }, { name: "removeListener", rtype: "promise" }, { name: "getInfo", rtype: "promise" }, { name: "getState", rtype: "promise" }, { name: "getLaunchUrl", rtype: "promise" }, { name: "exitApp", rtype: "promise" }] }]; const nc = o.nativeCallback, np = o.nativePromise;
  o.nativeCallback = function (p, m, x, cb) { if (p !== "App") return nc?.apply(this, arguments); const id = `cb${subs.length}`; subs.push({ id, ev: x?.eventName, cb, live: true }); return id; }; o.nativePromise = async function (p, m, x) { if (p !== "App") { if (np) return np.apply(this, arguments); throw new Error("plugin is not implemented"); } if (m === "removeListener") { const s = subs.find((q) => q.id === x?.callbackId); if (s) s.live = false; return; } if (m === "getInfo") return { version: "2.1", build: "123" }; if (m === "getState") return { isActive: true }; return m === "getLaunchUrl" ? undefined : {}; }; return o; };
  window.Capacitor = add(window.Capacitor ?? {}); window.__say = (ev, x) => { const l = subs.filter((s) => s.live && s.ev === ev); l.forEach((s) => s.cb(x)); return l.length; }; /* as AppPlugin.java: told to who listens, with whether the web view has a page behind this one; nobody listens, it steps back itself */ window.__back = () => { const can = navigation.canGoBack; const n = window.__say("backButton", { canGoBack: can }); if (!n && can) history.back(); return { can, n }; }; };
/** PHONE, and the device's own verdict on its speed, so the sampling of a headless browser never stills the app in the middle of a walk. */
export const PIN = new Function(`try { if (!localStorage.getItem("purify.motion.device")) { localStorage.setItem("purify.motion.device", "ok"); } localStorage.setItem("purify.motion.device.at", String(Date.now())); } catch {}\n(${PHONE.toString()})();`);
const SILENCE = fs.existsSync("/home/user/chk/silence.mp3") ? fs.readFileSync("/home/user/chk/silence.mp3") : Buffer.alloc(0);

/** One page of the app on his phone. o: reader, look, lang, w, h, top, foot, scale, letters, contrast, reduce (the app's own motion off), offline, day, seen, store, plus hold, answers as app.mjs's. */
export async function open(b, to = "/", o = {}) {
  const { w = 434, h = 964, top = 46, foot = 24, scale = 2.8125, look = null, reduce = false, contrast = null, day = DAY, wait = 2600, letters = 1, store = {}, slow = 1, audio = true, fixed = false, goTo = true, ...rest } = o;
  // A look asked for on a signed-in phone stands: the account's own kept look (made-up, in the house) is not handed over the one this page is to wear.
  if (look && rest.reader && !o.ownKept) rest.answers = { "/rest/v1/user_kept": () => [], ...(rest.answers ?? {}) };
  const a = await A.openApp(b, { w, h, scale, reduce, palette: look, letters, store: { ...(reduce ? { "purify.motion": "off" } : {}), ...store }, day: fixed ? null : day, init: PIN, ...rest });
  a.asked404 = [];
  a.page.on("response", (r) => { const u = r.url(); if (r.status() >= 400) a.asked404.push(`${r.status()} ${r.request().method()} ${u}`.slice(0, 260)); });
  a.failed = []; a.page.on("requestfailed", (r) => { const why = r.failure()?.errorText; if (why !== "net::ERR_ABORTED") a.failed.push(`${why} ${r.url()}`.slice(0, 220)); });
  if (audio) await a.ctx.route(/^https:\/\/audio\.purifyapp\.net\//, (route) => answerAudio(route));
  await a.cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  if (contrast) await a.page.emulateMedia({ contrast });
  if (slow > 1) await a.cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
  a.slow = (n) => a.cdp.send("Emulation.setCPUThrottlingRate", { rate: n });
  a.t = new Thumb(a.cdp); a.w = w; a.h = h;
  a.shot = async (name, opt = {}) => { const f = `${PICS}/${name}.png`; fs.mkdirSync(path.dirname(f), { recursive: true }); await a.page.screenshot({ path: f, ...opt }); return f; };
  /** A finger on the first shown control whose name or words match; brought into reach first by a real drag, if it is off the screen. */
  a.find = (re, sel) => find(a.page, re, sel);
  a.tap = (re, opt) => tapOn(a, re, opt);
  a.back = async (wait = 900) => { const r = await phoneBack(a.page); await sleep(wait); return r; };
  if (goTo) { await go(a.page, to); await sleep(wait); await still(a.page); }
  return a;
}
function answerAudio(route) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(route.request().headers()["range"] ?? ""); const size = SILENCE.length; const head = { "access-control-allow-origin": "*", "accept-ranges": "bytes" };
  if (range) { const s = Number(range[1] || 0), e = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1; return route.fulfill({ status: 206, headers: { ...head, "content-range": `bytes ${s}-${e}/${size}` }, contentType: "audio/mpeg", body: SILENCE.subarray(s, e + 1) }); }
  return route.fulfill({ status: 200, headers: head, contentType: "audio/mpeg", body: SILENCE });
}
/** The pictures on the screen are in. */
export async function still(page) {
  await page.evaluate(() => { const seen = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight && r.bottom > 0 && (i.complete || i.loading !== "lazy"); }); return Promise.race([Promise.all(seen.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 2500))]); }).catch(() => {});
  await page.waitForTimeout(300);
}
/** Android's back button, as the shell sends it: Capacitor's App plugin calls the listeners of "backButton"; the app answers it itself. Without a shell the walk steps the history back, as the app's own listener ends in. */
export async function phoneBack(page) { return page.evaluate(() => window.__back()); }
export const find = (page, re, sel = "button, a[href], [role=button], [role=link], [role=tab], [role=radio], [role=checkbox], [role=switch], [role=menuitem], [role=option], summary, input, label") => page.evaluate(({ re, sel }) => {
  const R = new RegExp(re, "i");
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && +s.opacity > 0.05 && e.checkVisibility?.() !== false && !e.closest("[inert], [aria-hidden=true]"); };
  const all = [...document.querySelectorAll(sel)].filter(shown).filter((e) => R.test((e.getAttribute("aria-label") ?? "").trim()) || R.test((e.innerText || e.textContent || "").replace(/\s+/g, " ").trim()) || R.test(e.getAttribute("href") ?? "\u0000"));
  // What stands on top of everything first (a dialog), then the shortest words.
  const top = all.filter((e) => e.closest("[role=dialog], dialog")); const list = (top.length ? top : all).sort((x, y) => (x.innerText || x.textContent).length - (y.innerText || y.textContent).length);
  return list.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top, bottom: r.bottom, words: (e.getAttribute("aria-label") || e.innerText || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80), href: e.getAttribute("href") }; });
}, { re, sel });
async function tapOn(a, re, { nth = 0, wait = 900, sel, hold = 70, roll = 0 } = {}) {
  let list = await find(a.page, re, sel); if (!list[nth]) throw new Error(`nothing says ${re}`);
  let m = list[nth]; const same = (l) => l.find((k) => k.words === m.words && k.href === m.href) ?? l[nth];
  // Brought into reach by a real drag inside the thing that scrolls it, slow at its end so nothing flies on.
  for (let i = 0; i < 16; i++) {
    const room = await a.page.evaluate(({ re, sel, words, href, h, w }) => { const R = new RegExp(re, "i"); const name = (e) => (e.getAttribute("aria-label") || e.innerText || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
      const e = [...document.querySelectorAll(sel ?? "button, a[href], [role=button], [role=link], [role=tab], [role=radio], [role=checkbox], [role=switch], [role=menuitem], [role=option], summary, input, label")].find((x) => name(x) === words && x.getAttribute("href") === href && x.getBoundingClientRect().width > 4); if (!e) return null;
      const bars = [...document.querySelectorAll('[data-screen-edge]')].filter((x) => x.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })).map((x) => [x.getAttribute("data-screen-edge"), x.getBoundingClientRect()]);
      let t = Math.max(60, ...bars.filter(([k]) => k === "top").map(([, r]) => r.bottom)), b = Math.min(h - 40, ...bars.filter(([k, r]) => k === "bottom" && r.top > h / 2).map(([, r]) => r.top)); let fix = false;
      for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 4) { const r = p.getBoundingClientRect(); t = Math.max(t, r.top); b = Math.min(b, r.bottom); return { t, b, x: Math.min(w - 12, Math.max(12, r.left + r.width / 2)) }; } if (s.position === "fixed") fix = true; }
      return { t, b, x: w / 2, fix }; }, { re, sel, words: m.words, href: m.href, h: a.h, w: a.w });
    if (!room) break; if (room.fix || (m.y > room.t + 8 && m.y < room.b - 8)) break;
    const mid = (room.t + room.b) / 2, want = m.y - mid, d = Math.max(-(room.b - room.t) * 0.7, Math.min((room.b - room.t) * 0.7, want)); const y0 = d > 0 ? room.b - 24 : room.t + 24;
    await a.t.down(room.x, y0, true); await a.t.to(room.x, y0 - d - Math.sign(d) * 14, 260, (t) => 1 - (1 - t) ** 2, true); await sleep(90); await a.t.up(0); await sleep(420);
    list = await find(a.page, re, sel); const n = same(list); if (!n) break; if (Math.abs(n.y - m.y) < 2) { m = n; break; } m = n;
  }
  await a.t.down(m.x, m.y); await sleep(hold); await a.t.up(roll); await sleep(wait); return m;
}
/** Several pictures on one sheet. */
export async function sheetOf(files, to, { cols = 3, w = 434 } = {}) {
  const tiles = []; for (const f of files) { const [n, file] = Array.isArray(f) ? f : [path.basename(f, ".png"), f]; const img = await sharp(file).resize({ width: w }).png().toBuffer({ resolveWithObject: true }); tiles.push({ n, buf: img.data, h: img.info.height }); }
  const rows = []; for (let i = 0; i < tiles.length; i += cols) rows.push(tiles.slice(i, i + cols)); const gap = 12, lab = 22; let y = gap; const comp = [];
  for (const r of rows) { const rh = Math.max(...r.map((t) => t.h)); r.forEach((t, i) => { const x = gap + i * (w + gap); comp.push({ input: Buffer.from(`<svg width="${w}" height="${lab}"><rect width="100%" height="100%" fill="#fff"/><text x="4" y="16" font-size="14" font-family="sans-serif" fill="#000">${t.n.replace(/[<&]/g, "")}</text></svg>`), left: x, top: y }); comp.push({ input: t.buf, left: x, top: y + lab }); }); y += rh + lab + gap; }
  await sharp({ create: { width: gap + cols * (w + gap), height: y, channels: 3, background: "#7a5a7a" } }).composite(comp).png().toFile(to); return to;
}
