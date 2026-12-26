// The front page as a page of its own, for his eyes alone: the site's own build, scrolled and tapped as it will be.
//
//   ROOT=<a copy of the site, built> node make-page.mjs <port it is served on> <outDir>
//
// A phone and a computer open the served page, scroll it and use every piece, and every file they ask for is kept. The
// scripts and styles are the site's own, byte for byte. What changes is where the page looks for its files, since here it
// does not stand at the root of a site: the addresses in the HTML, the fonts' in the styles, and a small script before the
// site's own (`boot`, below) for whatever the site's code asks for later.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const root = process.env.ROOT ?? process.cwd();
const { chromium } = createRequire(import.meta.url)("playwright");
const [port, out] = process.argv.slice(2);
const HERE = `http://localhost:${port}`;
const SOUND = "https://audio.purifyapp.net";
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const VIEWS = [
  { name: "phone", w: 390, h: 844, dpr: 3, mobile: true },
  { name: "android", w: 412, h: 915, dpr: 2.625, mobile: true },
  { name: "small", w: 360, h: 640, dpr: 2, mobile: true },
  { name: "tablet", w: 820, h: 1180, dpr: 2, mobile: true },
  { name: "computer", w: 1440, h: 900, dpr: 1 },
  { name: "mac", w: 1440, h: 900, dpr: 2 },
  { name: "wide", w: 1920, h: 1080, dpr: 1 },
];

const kept = new Map(); // address, as the page asks for it -> { body, type }
const missed = new Set();
const b = await chromium.launch({ args: ["--hide-scrollbars", "--autoplay-policy=no-user-gesture-required"] });
async function visit(v) {
  const c = await b.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.dpr, isMobile: !!v.mobile, hasTouch: !!v.mobile, colorScheme: "dark", ...(v.mobile ? { userAgent: PHONE } : {}) });
  await c.addInitScript(() => { localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage();
  const waiting = [];
  p.on("response", (r) => {
    const u = new URL(r.url());
    if (u.origin !== HERE && u.origin !== SOUND) return;
    if (u.searchParams.has("_rsc") || r.request().method() !== "GET") return;
    const key = u.origin === SOUND ? r.url() : u.pathname + u.search;
    if (kept.has(key) || key === "/") return;
    waiting.push((async () => {
      if (r.status() === 206 || u.origin === SOUND) return void kept.set(key, null); // sound comes in parts: taken whole below
      if (!r.ok()) return void missed.add(`${r.status()} ${key}`);
      kept.set(key, { body: await r.body(), type: r.headers()["content-type"] ?? "" });
    })().catch((e) => missed.add(`${key} ${e.message}`)));
  });
  await p.goto(HERE, { waitUntil: "load", timeout: 90000 });
  await p.waitForTimeout(1500);
  const down = async () => { for (let y = 0; y < (await p.evaluate(() => document.documentElement.scrollHeight)); y += v.h * 0.45) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(170); } };
  await down();
  if (v.name === "phone" || v.name === "computer") {
    // A piece is brought into the window first: on a computer its words answer only while it is the one in hand.
    const bring = (q) => p.evaluate((q) => { const s = document.querySelector(q)?.closest(".path-piece"); if (!s) return; const t = (innerWidth >= 1024 && s.querySelector("[data-path-thing]")) || s; window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 73, behavior: "instant" }); }, q);
    const tap = async (sel, n = 1, wait = 500) => { await bring(sel); await p.waitForTimeout(700); const e = p.locator(sel).filter({ visible: true }).first(); if (!(await e.count())) return void missed.add(`${v.name}: no ${sel}`); await e.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {}); for (let i = 0; i < n; i++) { await e.click({ timeout: 4000 }).catch((x) => missed.add(`${v.name} ${sel}: ${x.message.split("\n")[0]}`)); await p.waitForTimeout(wait); } };
    await tap(".path-rope button", 3, 700);
    await tap(".path-learn .path-foot button", 3, 600);
    await tap(".path-play button", 1, 2500);
    await tap(".path-play button", 1, 500);
    for (const n of [1, 2, 3, 4, 5]) await tap(`.path-verse:nth-child(${n})`, 1, 500);
    await tap(".path-reviews button:not([disabled])", 2, 500);
    if (v.mobile) await p.evaluate(async () => { const w = document.querySelector(".path-wall"); for (let s = 0; s < w.scrollWidth; s += 90) { w.scrollLeft = s; await new Promise((ok) => setTimeout(ok, 60)); } });
    else for (const n of [2, 6, 10, 14, 18]) { await p.locator("[data-saint]").nth(n).hover({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(250); }
  }
  await Promise.all(waiting);
  await c.close();
}
// Two at a time: one machine serves and looks.
const todo = [...VIEWS];
await Promise.all([0, 1, 2].map(async () => { for (let v = todo.shift(); v; v = todo.shift()) await visit(v); }));
const html = await (await fetch(HERE)).text();
await b.close();

/* ------------------------------------------------- every file the page names, whether or not it was asked for ---- */
const named = new Set([...html.matchAll(/\/_next\/static\/[A-Za-z0-9_\-./~]+\.(?:js|css|woff2)|(?<=["\s])\/(?:front|marketing|covers)\/[A-Za-z0-9_\-./@]+\.(?:avif|webp|jpg)/g)].map((m) => m[0]));
for (const n of [...named]) if (/^\/front\/church[^/]*\.(avif|webp)$/.test(n)) named.add(n.replace(/\.v1\./, "-still.v1.")).add(n.replace(/church[^/]*\.v1/, "mist.v1"));
// A picture that comes by a tap (Learn) is asked for in one size and one kind: its others go with it, for another screen.
for (const n of [...kept.keys()]) { const m = /^\/front\/([a-z]+)(?:-2x)?\.v1\.(?:avif|webp)$/.exec(n); if (m) for (const x of ["", "-2x"]) for (const kind of ["avif", "webp"]) named.add(`/front/${m[1]}${x}.v1.${kind}`); }
// Letters: the page is in English here, so the faces of DM Sans, and whatever else a browser asked for above.
for (const css of [...named].filter((n) => n.endsWith(".css"))) for (const m of (await (await fetch(HERE + css)).text()).matchAll(/url\(["']?([^"')]+\.woff2)/g)) if (/dmsans/.test(m[1])) named.add(new URL(m[1], HERE + css).pathname);
await Promise.all([...named].filter((n) => !kept.get(n)).map(async (n) => { const r = await fetch(HERE + n); if (r.ok) kept.set(n, { body: Buffer.from(await r.arrayBuffer()), type: r.headers.get("content-type") ?? "" }); else missed.add(`${r.status} ${n}`); }));
for (const [k, v] of kept) if (v === null) { const r = await fetch(k.startsWith("http") ? k : HERE + k); kept.set(k, { body: Buffer.from(await r.arrayBuffer()), type: r.headers.get("content-type") ?? "" }); }

/* ------------------------------------------------- where each one lies here -------------------------------------- */
fs.rmSync(out, { recursive: true, force: true });
const files = {}; // address -> file
const pictures = {}; // picture's own address -> widths kept
const EXT = { "image/webp": "webp", "image/avif": "avif", "image/jpeg": "jpg", "image/png": "png", "image/svg+xml": "svg" };
for (const [k, { body, type }] of kept) {
  let file;
  if (k.startsWith("/_next/image?")) {
    const q = new URLSearchParams(k.split("?")[1]);
    const of = q.get("url"), w = +q.get("w");
    file = `pic/${of.replace(/^\//, "").replace(/\.[a-z]+$/, "").replace(/[^A-Za-z0-9]+/g, "-")}-${w}.${EXT[type.split(";")[0]] ?? "webp"}`;
    (pictures[of] ??= {})[w] = file;
  } else {
    // A name of a private page may not begin with an underscore.
    file = k.startsWith("http") ? `sound${new URL(k).pathname}` : k.split("?")[0].slice(1).replace(/^_next\//, "site/");
    if (!path.extname(file)) file += type.includes("json") ? ".json" : ".txt";
    files[k] = file;
  }
  const to = path.join(out, file);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, body);
}

/* ------------------------------------------------- the small script before the site's own ------------------------ */
function boot(FILES, PICS, SOUND) {
  const B = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
  document.write(`<base href="${B}">`);
  self.TURBOPACK_CHUNK_BASE_PATH = "site/";
  // The site believes it stands where it will: at "/".
  history.replaceState(history.state, "", "/" + location.hash);

  /** Where a file of the site lies here, or null. */
  const find = (v) => {
    let u;
    try { u = new URL(v, "http://site.local"); } catch { return null; }
    if (u.href.startsWith(SOUND)) return FILES[u.href] ?? null;
    if (u.origin !== "http://site.local" && u.origin !== self.origin) return null;
    if (u.pathname === "/_next/image") {
      const kept = PICS[u.searchParams.get("url")];
      if (!kept) return null;
      const w = +u.searchParams.get("w");
      const all = Object.keys(kept).map(Number).sort((a, b) => a - b);
      return kept[all.find((x) => x >= w) ?? all[all.length - 1]];
    }
    return FILES[u.pathname + u.search] ?? FILES[u.pathname] ?? null;
  };
  self.__find = find;
  const one = (v) => (typeof v === "string" && (v[0] === "/" || v.startsWith(SOUND)) ? find(v) ?? v : v);
  /** A list of pictures at several widths: only the ones that lie here, each at its own. */
  const many = (v) => {
    if (typeof v !== "string" || !v.includes("/")) return v;
    const parts = v.split(/,\s+/).map((s) => s.trim().split(/\s+/));
    const own = parts.filter(([a]) => a[0] === "/_next/image" || !a.startsWith("/_next/image") || PICS[new URLSearchParams(a.split("?")[1]).get("url")]?.[new URLSearchParams(a.split("?")[1]).get("w")]);
    return (own.length ? own : parts.slice(-1)).map(([a, d]) => [one(a), d].filter(Boolean).join(" ")).join(", ");
  };
  const MAP = { src: one, poster: one, srcset: many, imagesrcset: many };
  const set = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    const n = String(name).toLowerCase();
    const f = MAP[n] ?? (n === "href" && this.nodeName === "LINK" ? one : null);
    return set.call(this, name, f ? f(String(value)) : value);
  };
  const property = (proto, name, f) => {
    const d = Object.getOwnPropertyDescriptor(proto, name);
    Object.defineProperty(proto, name, { ...d, set(v) { d.set.call(this, f(typeof v === "string" ? v : String(v))); } });
  };
  property(HTMLImageElement.prototype, "src", one);
  property(HTMLImageElement.prototype, "srcset", many);
  property(HTMLSourceElement.prototype, "srcset", many);
  // Sound: some phones play only a file that can be asked for in parts, so it is held whole before it is played.
  const held = {};
  const hold = (file) => (held[file] ??= { url: null, got: ask(B + file).then((r) => r.blob()).then((x) => (held[file].url = URL.createObjectURL(new Blob([x], { type: "audio/mpeg" })))) });
  // Asked where its sound is, it answers with the site's own address, as the site's player expects.
  const own = new WeakMap();
  const src = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  const now = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "currentSrc");
  Object.defineProperty(HTMLMediaElement.prototype, "src", {
    ...src,
    get() { return own.get(this) ?? src.get.call(this); },
    set(v) { const file = String(v).startsWith(SOUND) ? find(v) : null; if (file) own.set(this, String(v)); else own.delete(this); src.set.call(this, file ? hold(file).url ?? B + file : v); },
  });
  Object.defineProperty(HTMLMediaElement.prototype, "currentSrc", { ...now, get() { return (now.get.call(this) && own.get(this)) ?? now.get.call(this); } });

  // The picture a phone shows on its lock while the chant plays.
  const Card = self.MediaMetadata;
  if (Card) self.MediaMetadata = function (o = {}) { return new Card({ ...o, artwork: (o.artwork ?? []).map((a) => ({ ...a, src: new URL(find(a.src) ?? a.src, B).href })) }); };
  // Nothing of the site stays behind on his device.
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {});

  // What the site's code fetches: the page's own files, and nothing else. A page it would fetch ahead is not here.
  const ask = self.fetch.bind(self);
  self.fetch = (input, init) => {
    const url = typeof input === "string" ? input : input.url ?? String(input);
    const file = find(url);
    if (file) return ask(B + file, { signal: init?.signal });
    if (/[?&]_rsc=/.test(url) || new Headers(init?.headers ?? input.headers).has("rsc")) return new Promise(() => {});
    return Promise.resolve(new Response("", { status: 404 }));
  };
  navigator.sendBeacon = () => true;

  // Seen inside another page, "near" is measured from this page's own window, as it is on the site.
  const Near = self.IntersectionObserver;
  self.IntersectionObserver = class extends Near { constructor(f, o = {}) { super(f, { ...o, root: o.root ?? document }); } };

  // It moves here whatever the device asks for, so that he can judge how it moves. No notice stands over it.
  const media = self.matchMedia.bind(self);
  self.matchMedia = (q) => (/prefers-reduced-motion/.test(q) ? media("not all and (min-width: 0px)") : media(q));
  try { localStorage.setItem("purify.motion.notice", "1"); } catch {}

  // A link opens the site as it is today, beside this page. So do the search and the languages: the rest of the site, whose
  // files are not here.
  addEventListener("click", (e) => {
    if (e.composedPath().some((n) => n.matches?.('header button[aria-label="Search"], header [data-tour="search"], footer button'))) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const go = Object.assign(document.createElement("a"), { href: "https://purifyapp.net/", target: "_blank", rel: "noopener" });
      document.body.append(go);
      go.click();
      go.remove();
      return;
    }
    const a = e.composedPath().find((n) => n.nodeName === "A");
    const to = a?.getAttribute("href");
    if (!to) return;
    // A finger's first tap on a face only says who it is, as on the site.
    if (e.detail && a.matches("[data-saint]:not([data-on])") && media("(hover: none)").matches) return;
    if (to[0] === "#") { e.preventDefault(); document.getElementById(to.slice(1))?.scrollIntoView(); return; }
    if (to[0] === "/" ) { set.call(a, "href", "https://purifyapp.net" + to); }
    if (/^(\/|https?:)/.test(to)) { a.target = "_blank"; a.rel = "noopener"; }
  }, true);
  self.__hold = () => Object.values(FILES).filter((f) => f.endsWith(".mp3")).forEach(hold);
  addEventListener("scroll", function near() { if (scrollY > innerHeight) { removeEventListener("scroll", near); self.__hold(); } }, { passive: true });
}

/* ------------------------------------------------- the page itself ---------------------------------------------- */
const local = (v) => {
  if (v.startsWith("/_next/image?")) {
    const q = new URLSearchParams(v.replaceAll("&amp;", "&").split("?")[1]);
    const kept = pictures[q.get("url")];
    if (!kept) return null;
    const w = +q.get("w"), all = Object.keys(kept).map(Number).sort((a, b) => a - b);
    return kept[all.find((x) => x >= w) ?? all.at(-1)];
  }
  return files[v] ?? files[v.split("?")[0]] ?? null;
};
const exact = (v) => { const q = new URLSearchParams(v.replaceAll("&amp;", "&").split("?")[1]); return !v.startsWith("/_next/image?") || !!pictures[q.get("url")]?.[+q.get("w")]; };
const list = (v) => { const parts = v.split(/,\s+/).map((s) => s.trim().split(/\s+/)); const own = parts.filter(([a]) => exact(a)); return (own.length ? own : parts.slice(-1)).map(([a, d]) => [local(a) ?? a, d].filter(Boolean).join(" ")).join(", "); };
// The two parts of the page's file: what is drawn, and what the site's code reads. In the second only the scripts' and
// styles' addresses change, and no counted text holds one (checked below).
let page = html.replace(/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>|<[a-zA-Z][^>]*>/g, (tag) => {
  if (tag.startsWith("<script") && !/^<script[^>]*\bsrc=/.test(tag)) {
    if (!tag.includes("/_next/static/")) return tag;
    for (const m of tag.matchAll(/[0-9a-f]+:T([0-9a-f]+),/g)) if (tag.slice(m.index, m.index + parseInt(m[1], 16)).includes("/_next/static/")) throw new Error("a counted text holds an address");
    return tag.replaceAll("/_next/static/", "site/static/");
  }
  return tag
    .replace(/\b(srcSet|srcset|imageSrcSet|imagesrcset)="([^"]*)"/g, (_, n, v) => `${n}="${list(v)}"`)
    .replace(/\b(src|poster)="(\/[^"]*)"/g, (_, n, v) => `${n}="${local(v) ?? v}"`)
    .replace(/^(<link\b[^>]*?\bhref=")(\/[^"]*)"/, (_, a, v) => `${a}${local(v) ?? v}"`)
    .replace(/url\((?:&quot;|&#x27;|["'])?(\/[^)"'&]*)(?:&quot;|&#x27;|["'])?\)/g, (m, v) => (local(v) ? `url(${local(v)})` : m));
});
page = page.replace(/<link\b[^>]*rel="(?:manifest|canonical|alternate|apple-touch-icon|icon|shortcut icon)"[^>]*>/g, "").replace(/<meta name="robots"[^>]*>/g, "");
const say = "The front page of Purify as it is drawn for note 64, to be scrolled and tapped before it is built. It is a private page for Ven, made from the real build. Links open the site as it is today.";
page = page.replace(/<title>[^<]*<\/title>/, "").replace(/<head>/, `<head><title>The front page, drawn again</title><meta name="claude:search" content="${say}"><script>(${boot})(${JSON.stringify(files)},${JSON.stringify(pictures)},${JSON.stringify(SOUND)})</script>`);
fs.writeFileSync(path.join(out, "index.html"), page);
// The fonts, named from where each style lies.
const spare = new Set();
for (const f of fs.readdirSync(path.join(out, "site/static/chunks")).filter((f) => f.endsWith(".css"))) {
  const at = path.join(out, "site/static/chunks", f);
  for (const m of fs.readFileSync(at, "utf8").matchAll(/[^/"'(]+\.woff2/g)) if (!fs.existsSync(path.join(out, "site/static/media", m[0]))) spare.add(m[0]);
  fs.writeFileSync(at, fs.readFileSync(at, "utf8").replace(/url\((["']?)(\/[^"')]+)\1\)/g, (m, q, v) => (files[v] ? `url(${q}../../../${files[v]}${q})` : (missed.add(`style ${v}`), m))));
}
const all = fs.readdirSync(out, { recursive: true }).filter((f) => fs.statSync(path.join(out, f)).isFile());
const size = all.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.log(all.length, "files", (size / 1048576).toFixed(1), "MB");
console.log("pictures", Object.fromEntries(Object.entries(pictures).map(([k, v]) => [k.split("/").pop(), Object.keys(v).join(" ")])));
console.log("others", Object.keys(files).filter((k) => !k.startsWith("/_next/static")));
console.log("letters of other scripts left out", spare.size);
console.log("missed", [...missed]);
