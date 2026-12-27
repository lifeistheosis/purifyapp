// What a chapter's end does under a finger, a wheel and a key. node pull.mjs <origin> [w] [h]
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const [origin, W = 390, H = 844, AT = "john/1", TO = "/bible/john/2"] = process.argv.slice(2);
const w = +W, h = +H, desk = w >= 1024 && !process.env.TOUCH;
const b = await chromium.launch();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(at = AT, set = {}, session = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: !desk, hasTouch: !desk, colorScheme: "dark" });
  await ctx.addInitScript(([s, ss]) => {
    for (const [k, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()), ...s })) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    for (const [k, v] of Object.entries(ss)) if (sessionStorage.getItem(k) === null) sessionStorage.setItem(k, v);
    window.__log = [];
    const push = history.pushState;
    history.pushState = function (...a) { window.__log.push(["push", performance.now(), String(a[2])]); return push.apply(this, a); };
    for (const t of ["touchstart", "touchmove", "touchend", "wheel", "keydown"]) addEventListener(t, () => window.__log.push([t, performance.now()]), { passive: true, capture: true });
    new MutationObserver((ms) => { for (const m of ms) { const t = (m.target.textContent ?? "").slice(0, 60); if (/Opening the next chapter/.test(t)) window.__log.push(["going", performance.now()]); if (m.attributeName === "data-held") window.__log.push([m.target.hasAttribute("data-held") ? "held" : "let go", performance.now()]); if (m.attributeName === "data-going") window.__log.push(["going", performance.now()]); } }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-held", "data-going"] });
  }, [set, session]);
  await ctx.route("**/api/community/posts**", (r) => r.fulfill({ json: { posts: [] } }));
  const page = await ctx.newPage();
  await page.goto(`${origin}/bible/${at}`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  if (process.env.CSS_IN) await page.addStyleTag({ content: process.env.CSS_IN });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === null ? [] : [{ x: w / 2, y: Math.round(y) }] });
  const drag = async (from, by, { steps = 10, step = 16, rest = 0 } = {}) => { await touch("touchStart", from); for (let i = 1; i <= steps; i++) { await touch("touchMove", from + (by * i) / steps); await sleep(step); } await sleep(rest); await touch("touchEnd", null); };
  const end = async (less = 0) => { await page.evaluate((l) => scrollTo({ top: document.documentElement.scrollHeight - innerHeight - l, behavior: "instant" }), less); await sleep(500); await page.evaluate(() => { window.__log = []; }); };
  const said = async (wait = 2500) => { await sleep(wait); const r = await page.evaluate(() => ({ log: window.__log, at: location.pathname, y: Math.round(scrollY) })); const t0 = r.log.find((x) => /touchstart|wheel|keydown/.test(x[0]))?.[1]; const first = r.log.find((x) => /touchmove|wheel|keydown/.test(x[0]))?.[1]; const up = r.log.find((x) => x[0] === "touchend")?.[1]; const at2 = (k) => { const x = r.log.find((y) => y[0] === k && y[1] >= t0); return x ? Math.round(x[1] - (first ?? t0)) : null; }; return { opened: r.at.startsWith(TO), held: at2("held"), letgo: at2("let go"), goingAfterFirstMove: at2("going"), pushed: at2("push"), fingerUp: up ? Math.round(up - first) : null, y: r.y }; };
  return { ctx, page, cdp, drag, touch, end, said };
}
const row = (n, o) => console.log(n.padEnd(52), JSON.stringify(o));
const tests = [];
tests.push(async () => { const r = await open(); const g = await r.page.evaluate(() => { const v = [...document.querySelectorAll("[data-verse]")].at(-1).getBoundingClientRect(); return { page: document.documentElement.scrollHeight, underLastVerse: Math.round(document.documentElement.scrollHeight - (v.bottom + scrollY)), screens: +((document.documentElement.scrollHeight - (v.bottom + scrollY)) / innerHeight).toFixed(2) }; }); row("the page", g); await r.ctx.close(); });
const T = (n, f) => (process.env.ONLY && !new RegExp(process.env.ONLY).test(n)) || tests.push(async () => { const r = await open(); try { row(n, await f(r)); } catch (e) { row(n, String(e).slice(0, 200)); } await r.ctx.close(); });
if (!desk) {
  T("a swipe that runs out at the end", async (r) => { await r.end(150); await r.drag(h * 0.8, -400); return r.said(); });
  T("a pull at the end, 200px, held 1s", async (r) => { await r.end(); await r.drag(h * 0.8, -200, { rest: 1000 }); return r.said(); });
  T("a pull at the end, 200px, let go at once", async (r) => { await r.end(); await r.drag(h * 0.8, -200); return r.said(); });
  T("a short pull, 20px in 50ms, let go", async (r) => { await r.end(); await r.drag(h * 0.8, -20, { steps: 3 }); return r.said(); });
  T("a tap on empty ground at the end", async (r) => { await r.end(); const y = await r.page.evaluate(() => { for (let y = innerHeight * 0.75; y > 80; y -= 6) { const e = document.elementFromPoint(6, y); if (e && !e.closest("a,button,summary,select,[role=button]")) return y; } }); const tp = [{ x: 6, y }]; await r.cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: tp }); await r.cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); return r.said(); });
  T("a pull, then back up at 200ms", async (r) => { await r.end(); await r.touch("touchStart", h * 0.7); for (let i = 1; i <= 6; i++) { await r.touch("touchMove", h * 0.7 - i * 15); await sleep(16); } await sleep(80); for (let i = 1; i <= 8; i++) { await r.touch("touchMove", h * 0.7 - 90 + i * 40); await sleep(16); } await r.touch("touchEnd", null); return r.said(); });
  T("a drag the other way at the end", async (r) => { await r.end(); await r.drag(h * 0.3, 300); return r.said(); });
  T("keep scrolling off, a pull held", async (r) => { await r.page.evaluate(() => localStorage.setItem("purify.reader.keepScrolling", "0")); await r.page.reload(); await sleep(1500); await r.end(); await r.drag(h * 0.8, -200, { rest: 1000 }); return r.said(); });
} else {
  const wheel = async (r, n, dy, gap) => { await r.page.mouse.move(w / 2, h / 2); for (let i = 0; i < n; i++) { await r.page.mouse.wheel(0, dy); await sleep(gap); } };
  T("a glide that runs out at the end", async (r) => { await r.end(300); await wheel(r, 30, 40, 30); return r.said(); });
  T("one notch at the end", async (r) => { await r.end(); await wheel(r, 1, 100, 0); return r.said(); });
  T("a notch up at the end", async (r) => { await r.end(); await wheel(r, 1, -100, 0); return r.said(); });
  T("PageDown at the end", async (r) => { await r.end(); await r.page.keyboard.press("PageDown"); return r.said(); });
  T("Space at the end", async (r) => { await r.end(); await r.page.keyboard.press("Space"); return r.said(); });
  T("End, from 300px above", async (r) => { await r.end(300); await r.page.keyboard.press("End"); return r.said(); });
  T("ArrowUp at the end", async (r) => { await r.end(); await r.page.keyboard.press("ArrowUp"); return r.said(); });
}
for (let i = 0; i < tests.length; i += +(process.env.AT_ONCE ?? 3)) await Promise.all(tests.slice(i, i + +(process.env.AT_ONCE ?? 3)).map((t) => t()));
await b.close();
