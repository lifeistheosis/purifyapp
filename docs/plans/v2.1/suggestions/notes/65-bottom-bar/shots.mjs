// Photographs the looks of the bar and Discover's ways, on a server on port 4711 with kept/looks.patch and ../66-discover-boxes/ways.patch.
// Every phone is drawn with its own edges, the clock's strip and the home line.
// node shots.mjs <outDir> <look,look> <name=path> ...   MODE, LOCALE and W, H from the environment
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(new URL("../../../../../../package.json", import.meta.url))("playwright");
const [out, looks, ...pages] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 PurifyNative";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
// Each is photographed in its turn: together, one page's picture can come out as another's.
let turn = Promise.resolve();
const one = async (look, spec) => {
  const [name, path] = spec.split(/=(.*)/s);
  const c = await b.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: process.env.LOCALE || "en-US", viewport: { width: +(process.env.W || 390), height: +(process.env.H || 844) }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: PHONE });
  await c.addInitScript(({ look, mode, loc, size, level, background, doors }) => {
    window.androidBridge = { postMessage() {} }; window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
    localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" }));
    if (look !== "now") localStorage.setItem("draw:bar", look); if (size) localStorage.setItem("draw:size", size); if (level) localStorage.setItem("purify:level", level); if (doors) localStorage.setItem("draw:doors", doors); if (background) localStorage.setItem("purify:background", background); if (loc) { localStorage.setItem("CapacitorStorage.purify_locale", loc); localStorage.setItem("purify:language", loc); document.cookie = `purify_locale=${loc};path=/`; }
  }, { look, loc: process.env.LOCALE, size: process.env.SIZE, level: process.env.LEVEL, background: process.env.BACKGROUND, doors: process.env.DOORS });
  if (process.env.LOCALE) await c.addCookies([{ name: "purify_locale", value: process.env.LOCALE, url: "http://localhost:4711" }]);
  const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  // A phone's own edges: the strip of the clock and the room of the home line (iPhone 12 to 15, 390 by 844).
  const TOP = +(process.env.TOP ?? 47), FOOT = +(process.env.FOOT ?? 34);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: TOP, topMax: TOP, bottom: FOOT, bottomMax: FOOT } });
  p.on("pageerror", (e) => console.log(look, name, String(e).slice(0, 140)));
  await p.clock.setFixedTime(new Date("2026-12-26T09:20:00-05:00"));
  await p.goto(`http://localhost:4711${path}`, { waitUntil: "load", timeout: 50000 });
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" }); await p.waitForTimeout(1500);
  if (process.env.MODE) { await p.evaluate((m) => document.documentElement.setAttribute("data-reading-mode", m), process.env.MODE); await p.waitForTimeout(600); }
  if (process.env.Y) { await p.evaluate((y) => { window.scrollTo({ top: y, behavior: "instant" }); }, +process.env.Y); await p.waitForTimeout(700); await p.evaluate(() => window.scrollBy({ top: -60, behavior: "instant" })); await p.waitForTimeout(900); }
  await p.evaluate(() => { const s = [...document.images].filter((i) => i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().top < innerHeight); return Promise.race([Promise.all(s.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]); });
  await p.waitForTimeout(500);
  const m = await p.evaluate(() => { const n = document.querySelector("[data-tab-bar]"); if (!n) return null; const r = n.getBoundingClientRect(); return { top: Math.round(r.top), h: +r.height.toFixed(1), var: getComputedStyle(document.documentElement).getPropertyValue("--tab-bar-h"), words: [...n.querySelectorAll("[data-tab-label]")].map((l) => { const q = l.getBoundingClientRect(); return `${l.textContent} ${q.width.toFixed(0)}${l.scrollWidth > l.clientWidth + 1 ? " CUT" : ""}`; }).join(", "), size: getComputedStyle(n.querySelector("[data-tab-label]")).fontSize, ...(() => { const q = [...n.querySelectorAll("[data-tab-label]")].map((l) => { const g = document.createRange(); g.selectNodeContents(l); const t = g.getBoundingClientRect(), c = l.getBoundingClientRect(); return [Math.max(t.left, c.left), Math.min(t.right, c.right)]; }).sort((a, b) => a[0] - b[0]); const gaps = q.slice(1).map((x, i) => +(x[0] - q[i][1]).toFixed(1)); return { gaps: gaps.join(" "), left: +q[0][0].toFixed(1), right: +(innerWidth - q[q.length - 1][1]).toFixed(1) }; })(), taps: [...n.querySelectorAll("a")].map((a) => { const r = a.getBoundingClientRect(); return `${r.width.toFixed(0)}x${r.height.toFixed(0)}`; }).join(" ") }; });
  // The home line is the phone's, not the app's: drawn so the bar is judged as it stands in the hand.
  if (FOOT) await p.evaluate((light) => { const d = document.createElement("div"); d.style.cssText = `position:fixed;left:50%;bottom:8px;width:139px;height:5px;margin-left:-69.5px;border-radius:3px;z-index:2147483000;background:${light ? "#111" : "#f4f4f6"}`; document.documentElement.append(d); }, process.env.MODE === "parchment");
  await (turn = turn.then(() => p.screenshot({ path: `${out}/${name}-${look}.png`, fullPage: !!process.env.FULL }))); m && (m.pageH = await p.evaluate(() => document.documentElement.scrollHeight)); console.log(look, name, `page ${m?.pageH}`, JSON.stringify(m)); await c.close();
};
const jobs = looks.split(",").flatMap((l) => pages.map((s) => [l, s]));
await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < jobs.length; i += 3) await one(...jobs[i]).catch((e) => console.log(jobs[i].join(" "), String(e).slice(0, 200))); }));
await b.close();
