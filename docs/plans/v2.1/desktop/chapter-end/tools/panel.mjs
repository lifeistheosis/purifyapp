// A gesture in a sheet at the page's end is no pull. node panel.mjs <origin> [path]   (NATIVE=<out> walks an export instead)
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const [origin, at = "/bible/john/1"] = process.argv.slice(2);
const b = await chromium.launch();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const open = async (w, h) => {
  const desk = w >= 1024;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: !desk, hasTouch: !desk, colorScheme: "dark" });
  await ctx.addInitScript(() => { for (const [k, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()) })) localStorage.setItem(k, v); });
  await ctx.route("**/api/community/posts**", (r) => r.fulfill({ json: { posts: [] } }));
  const p = await ctx.newPage(); await p.goto(origin + at); await sleep(1500);
  await p.evaluate(() => scrollTo({ top: 1e6, behavior: "instant" })); await sleep(2200);
  const cdp = await ctx.newCDPSession(p);
  const t = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x, y }] });
  const drag = async (x, y, by, rest = 0) => { await t("touchStart", x, y); for (let i = 1; i <= 10; i++) { await t("touchMove", x, y + (by * i) / 10); await sleep(16); } await sleep(rest); await t("touchEnd"); };
  return { p, ctx, drag, w, h };
};
const seen = (p, s) => p.locator(s).filter({ visible: true }).first();
const dialog = (p) => p.evaluate(() => [...document.querySelectorAll('[role="dialog"],[role="menu"]')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.getAttribute("aria-label") ?? e.getAttribute("aria-labelledby") ?? "?").join("+"));
const T = [];
const say = (name, want, w, h, f) => T.push(async () => {
  const r = await open(w, h); let note = "";
  try { note = (await f(r)) ?? ""; } catch (e) { note = "ERR " + String(e).slice(0, 160); }
  await sleep(1600);
  const y = await r.p.evaluate(() => location.pathname + location.hash);
  const turned = y.replace(/\/$/, "") !== at.replace(/\/$/, "");
  console.log(turned === want ? "  ok  " : "  FAIL", name.padEnd(56), turned ? "turned" : "stayed", note); await r.ctx.close();
});
const sheets = { "the books": /John|Select|chapter/i, "the three dots": /more/i, "the menu": /menu/i };
const pill = async (p, re) => { const all = p.getByRole("button", { name: re }).filter({ visible: true }); await all.last().click(); await sleep(700); };
const P = [390, 844], D = [1440, 900];
const inside = async (r, rest = 700) => { const d = await dialog(r.p); await r.drag(r.w / 2, r.h * 0.75, -200, rest); return d; };
const LIST = process.env.WORK ? {} : {
  "the books": async (p) => { await seen(p, '[data-chapter-pill] button[aria-haspopup="dialog"], button[aria-label*="hapter"][aria-haspopup="dialog"]').click(); },
};
for (const [n, re] of Object.entries(sheets)) {
  const go = async (p) => { if (n === "the books") await p.evaluate(() => { const e = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().height && x.getBoundingClientRect().top > innerHeight * 0.7 && (/\d/.test(x.innerText) || /^Pick a chapter/.test(x.getAttribute("aria-label") ?? ""))); e[0]?.click(); }); else await pill(p, re); await sleep(900); };
  say(`${n}: a swipe in it, held`, false, ...P, async (r) => { await go(r.p); return inside(r); });
  say(`${n}: Escape shuts it`, false, ...P, async (r) => { await go(r.p); const d = await dialog(r.p); await r.p.keyboard.press("Escape"); return d; });
  say(`${n}: opened while the end is held`, false, ...P, async (r) => { r.drag(r.w / 2, r.h * 0.45, -100); await sleep(230); await go(r.p); return dialog(r.p); });
  say(`${n}: shut again, a pull turns the page`, true, ...P, async (r) => { await go(r.p); await r.p.keyboard.press("Escape"); await sleep(1200); await r.drag(r.w / 2, r.h * 0.45, -200, 500); });
}
say("a pull, held", true, ...P, (r) => r.drag(r.w / 2, r.h * 0.45, -200, 700));
say("a pull, let go", true, ...P, (r) => r.drag(r.w / 2, r.h * 0.45, -200));
for (const k of ["Tab", "Escape", "a", "Shift", "Control+c", "ArrowUp"]) say(`the key ${k}`, false, ...D, (r) => r.p.keyboard.press(k));
for (const k of ["ArrowDown", "PageDown", "Space", "End"]) say(`the key ${k}`, true, ...D, (r) => r.p.keyboard.press(k));
say("a notch on the page", true, ...D, async (r) => { await r.p.mouse.move(700, 450); await r.p.mouse.wheel(0, 120); });
say("a notch in the search", false, ...D, async (r) => { await r.p.keyboard.press("Control+k"); await sleep(900); await r.p.mouse.move(720, 300); await r.p.mouse.wheel(0, 120); return dialog(r.p); });
say("a word typed in the search", false, ...D, async (r) => { await r.p.keyboard.press("Control+k"); await sleep(900); await r.p.keyboard.type("mary", { delay: 60 }); return dialog(r.p); });
let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < T.length) await T[i++](); }));
await b.close();
