// The two bars at a phone's larger letters: node measure.mjs <tree> <letters> <widths> <langs|all> [out.json]
// The app's own export, opened as the Android shell opens it, by a reader with a streak and without Plus.
// Larger letters as Android's view makes them: every size of letters once more, also one a script or the page itself sets.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const [tree, ks, widths, ls, to] = process.argv.slice(2); const OUT = process.env.APP_OUT ?? path.join(tree, "out");
const { chromium } = createRequire(`${tree}/package.json`)("playwright"); const { go, NATIVE_UA, ORIGIN, serveLikeTheShell } = await import(`${tree}/scripts/lib/shell-server.mjs`);
export const LANGS = fs.readdirSync(`${tree}/lib/i18n/messages`).filter((f) => /^[a-z-]+\.json$/i.test(f)).map((f) => f.slice(0, -5));
const langs = ls === "all" ? LANGS : ls.split(",");
const sized = (v, k) => { const imp = /!important\s*$/.test(v), x = v.replace(/!important\s*$/, "").trim(); return /^(inherit|initial|unset|revert|larger|smaller|0(px)?|[\d.]+(em|%))$/.test(x) ? v : `calc((${x}) * ${k})${imp ? "!important" : ""}`; };
const lined = (v, k) => (/(\dpx|\drem|--spacing)/.test(v) && !/^[\d.]+$/.test(v.trim()) ? sized(v, k) : v);
const css = (t, k) => t.replace(/(?<![\w-])font-size:([^;}]+)/g, (_, v) => `font-size:${sized(v, k)}`).replace(/(?<![\w-])line-height:([^;}]+)/g, (_, v) => `line-height:${lined(v, k)}`) + "\nhtml{font-size:17px!important}";
export async function larger(ctx, k) {
  await ctx.route((u) => u.origin === ORIGIN && u.pathname.endsWith(".css"), (r) => r.fulfill({ status: 200, contentType: "text/css", body: css(fs.readFileSync(OUT + new URL(r.request().url()).pathname, "utf8"), k) }));
  await ctx.route((u) => u.origin === ORIGIN && !/\.[a-z0-9]+$/i.test(u.pathname), (r) => r.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: fs.readFileSync(`${OUT}/index.html`, "utf8").replace(/ style="([^"]*)"/g, (_, s) => ` style="${s.replace(/(?<![\w-])font-size:([^;"]+)/g, (_, v) => `font-size:${sized(v, k)}`)}"`) }));
  await ctx.addInitScript((k) => {
    const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "style"), seen = new WeakMap(); const px = (p, v) => { const x = String(v).trim(); if (!x || /^(inherit|initial|unset|[\d.]+(em|%))$/.test(x) || x.startsWith("calc((")) return v; if (p === "lineHeight" && !/px|rem/.test(x)) return v; return `calc((${x}) * ${k})`; };
    Object.defineProperty(HTMLElement.prototype, "style", { ...own, get() { const real = own.get.call(this); if (!seen.has(real)) seen.set(real, new Proxy(real, { get: (t, p) => { if (p === "setProperty") return (n, v, i) => t.setProperty(n, n === "font-size" ? px("fontSize", v) : n === "line-height" ? px("lineHeight", v) : v, i); const v = Reflect.get(t, p, t); return typeof v === "function" ? v.bind(t) : v; }, set: (t, p, v) => { t[p] = p === "fontSize" || p === "lineHeight" ? px(p, v) : v; return true; } })); return seen.get(real); } });
  }, k);
}
const day = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(Date.now() - d * 864e5);
export async function app(b, { k = 1, lang = "en", width = 360, scale = 1, streak = 6 }) {
  const ctx = await b.newContext({ viewport: { width, height: 740 }, isMobile: true, hasTouch: true, userAgent: NATIVE_UA, deviceScaleFactor: scale, colorScheme: "dark", locale: lang === "en" ? "en-US" : lang, timezoneId: "America/New_York", reducedMotion: "reduce", serviceWorkers: "block" });
  await serveLikeTheShell(ctx, OUT); if (k !== 1) await larger(ctx, k);
  await ctx.route((u) => u.origin !== ORIGIN && u.protocol.startsWith("http"), (r) => r.abort());
  const store = { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": JSON.stringify({ "2.0": "finished", "2.1": "finished" }), "CapacitorStorage.purify_locale": lang, purify_locale: lang, "purify:locale": lang, ...(streak ? { "purify.prayers.morning.dates": JSON.stringify(Array.from({ length: streak }, (_, i) => day(streak - 1 - i))) } : {}) };
  await ctx.addInitScript(({ store, lang }) => { try { for (const [n, v] of Object.entries(store)) if (localStorage.getItem(n) === null) localStorage.setItem(n, v); } catch {} document.cookie = `purify_locale=${lang}; path=/`; window.androidBridge = { postMessage() {} }; window.Capacitor = { ...(window.Capacitor ?? {}), getPlatform: () => "android", isNativePlatform: () => true }; }, { store, lang });
  return { ctx, page: await ctx.newPage() };
}
export { go };
/** What stands in the two bars, to a fraction of a pixel. */
export const look = () => {
  const g = document.createRange(), span = (e) => { g.selectNodeContents(e); return g.getBoundingClientRect(); };
  const h = [...document.querySelectorAll("[data-tab-topbar] h1")].filter((e) => e.getBoundingClientRect().width > 0).pop(); const r2 = (n) => Math.round(n * 100) / 100;
  const title = h ? { word: h.textContent.trim(), size: r2(parseFloat(getComputedStyle(h).fontSize)), room: r2(h.getBoundingClientRect().width), wide: r2(span(h).width), cut: h.scrollWidth > h.clientWidth || span(h).width > h.getBoundingClientRect().width + 0.05, flame: !!document.querySelector("[data-tab-topbar] [data-bar-streak]"), over: document.documentElement.scrollWidth > innerWidth } : null;
  const l = [...document.querySelectorAll("[data-tab-label]")].map((e) => ({ word: e.textContent.trim(), w: span(e), box: e.getBoundingClientRect(), size: parseFloat(getComputedStyle(e).fontSize) })).sort((a, c) => a.w.left - c.w.left);
  const nav = document.querySelector("[data-tab-bar] > div")?.getBoundingClientRect(); const bad = []; let near = 99;
  l.forEach((x, i) => { if (x.w.width > x.box.width + 0.05) bad.push(`${x.word} cut by ${r2(x.w.width - x.box.width)}`); if (i) { const gap = Math.min(x.w.right, x.box.right) && Math.max(x.w.left, x.box.left) - Math.min(l[i - 1].w.right, l[i - 1].box.right); near = Math.min(near, gap); } });
  return { title, tabs: { n: l.length, size: r2(l[0]?.size ?? 0), near: r2(near), bad }, lang: document.documentElement.lang };
};
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }); const jobs = langs.flatMap((lang) => ks.split(",").map((k) => ({ lang, k: +k }))); const rows = [];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) { const { ctx, page } = await app(b, { ...j });
    for (const width of widths.split(",").map(Number)) { await page.setViewportSize({ width, height: 740 }); for (const at of ["/", "/bible/", "/discover/", "/prayers/", "/account/"]) { try { await go(page, at); await page.waitForFunction(() => document.querySelector("[data-tab-topbar] h1") && document.querySelectorAll("[data-tab-label]").length > 4, null, { timeout: 15000 }); await page.waitForTimeout(500); rows.push({ ...j, want: j.lang, width, at, ...(await page.evaluate(look)) }); } catch (e) { rows.push({ ...j, width, at, failed: String(e).slice(0, 120) }); } } }
    await ctx.close(); } }));
  await b.close(); if (to) fs.writeFileSync(to, JSON.stringify(rows));
  const bad = rows.filter((r) => r.failed); if (bad.length) console.log("NOT READ", bad.length, bad[0]);
  for (const k of ks.split(",").map(Number)) for (const width of widths.split(",").map(Number)) { const of = rows.filter((r) => !r.failed && r.k === k && r.width === width); const t = of.filter((r) => r.title?.cut), n = new Map(of.filter((r) => r.tabs.bad.length || r.tabs.near < 1).map((r) => [r.lang, `${r.lang}: ${r.tabs.bad.join(", ") || `${r.tabs.near} apart`} at ${r.tabs.size}`]));
    console.log(`letters ${k}, ${width} wide: titles cut ${t.length} of ${of.length}, tab bars wrong in ${n.size} of ${new Set(of.map((r) => r.lang)).size} languages`); if (n.size) console.log("   bars  " + [...n.values()].join(" | ")); const wrong = new Set(of.filter((r) => r.lang !== r.want).map((r) => r.want)); if (wrong.size) console.log("   NOT IN ITS LANGUAGE", ...wrong); const by = {}; for (const r of t) (by[r.at] ??= []).push(`${r.lang} ${r.title.word} (${r.title.wide} in ${r.title.room}, ${r.title.size})`); for (const [a, x] of Object.entries(by)) console.log(`   ${a} ${x.length}: ${x.join(" | ")}`); }
}
