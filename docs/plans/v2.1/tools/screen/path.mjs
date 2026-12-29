import { launch, sleep, BASE } from "./lab.mjs";
// Today, one tap, the prayer, its end, Done, Today again: by a finger, at his phone's size, as the Android app.
const out = process.argv[2]; const scale = Number(process.argv[3] ?? 2);
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 PurifyNative";
const b = await launch(); const c = await b.newContext({ viewport: { width: 434, height: 964 }, deviceScaleFactor: scale, isMobile: true, hasTouch: true, userAgent: UA, colorScheme: "dark", locale: "en-US", timezoneId: "Europe/Helsinki" });
await c.route(/example\.invalid|revenuecat|sentry|posthog/, (r) => r.abort());
const KV = { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:chant.ask": "off", ...(process.env.KEYS ? JSON.parse(process.env.KEYS) : {}) };
await c.addInitScript((kv) => { try { for (const [k, v] of Object.entries(kv)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); } catch {} window.androidBridge = { postMessage() {} }; window.Capacitor = { ...(window.Capacitor ?? {}), getPlatform: () => "android", isNativePlatform: () => true }; const st = document.createElement("style"); st.textContent = "nextjs-portal{display:none!important}"; document.addEventListener("DOMContentLoaded", () => document.head.append(st)); }, KV);
const page = await c.newPage(); const said = []; page.on("pageerror", (e) => said.push(String(e).slice(0, 160)));
const cdp = await c.newCDPSession(page);
await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 46, topMax: 46, bottom: 24, bottomMax: 24, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
const tap = async (x, y) => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] }); await sleep(50); await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + 3 }] }); await sleep(8); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); };
const mid = async (l) => { const r = await l.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
await page.goto(BASE + (process.env.AT ?? "/"), { waitUntil: "load", timeout: 90000 });
await page.waitForSelector("[data-prayer-screen]", { state: "attached", timeout: 25000 }); await sleep(1800);
await page.screenshot({ path: `${out}/p1.png` });
const where = () => page.evaluate(() => ({ path: location.pathname + location.hash, y: Math.round(scrollY), open: document.querySelector("[data-prayer-screen]")?.hasAttribute("data-open") ?? null, foot: getComputedStyle([...document.querySelectorAll("nav")].pop()).opacity }));
console.log("before", JSON.stringify(await where()));
// Held on its way.
await page.evaluate(() => { document.addEventListener("click", () => { const hold = () => { const all = document.getAnimations().filter((a) => a.effect?.target?.closest?.(".prayer-screen, nav, main, body")); const mine = all.filter((a) => a.effect?.target?.closest?.(".prayer-screen")); if (!mine.length) return requestAnimationFrame(hold); window.__all = all; for (const a of all) a.pause(); }; requestAnimationFrame(hold); }, { once: true, capture: true }); });
await tap(...await mid(page.locator("[data-f=begin]").first())); await sleep(400);
const n = await page.evaluate(() => window.__all?.length ?? 0); console.log("moving things held", n);
for (const [i, t] of [["2a", 90], ["2b", 170], ["2c", 260]]) { await page.evaluate((t) => { for (const a of window.__all) a.currentTime = t; }, t); await sleep(120); await page.screenshot({ path: `${out}/p${i}.png` }); }
await page.evaluate(() => { for (const a of window.__all) a.play(); }); await sleep(1300);
await page.screenshot({ path: `${out}/p3.png` }); console.log("praying", JSON.stringify(await where()));
await page.evaluate(async () => { const el = document.querySelector("[data-prayer-screen-body]"); for (;;) { const was = el.scrollTop; el.scrollTop += 420; await new Promise((r) => setTimeout(r, 60)); if (el.scrollTop === was) break; } }); await sleep(2600);
await page.screenshot({ path: `${out}/p4.png` });
const done = page.locator("[data-prayer-screen] button, [data-prayer-screen] a").filter({ hasText: /^Done$/ }).first(); console.log("Done", await done.count());
await tap(...await mid(done)); await sleep(1500);
await page.screenshot({ path: `${out}/p5.png` }); console.log("after Done", JSON.stringify(await where()));
console.log("kept", await page.evaluate(() => Object.keys(localStorage).filter((k) => /rhythm|streak|kept|mark/i.test(k)).join(" ")));
console.log(said.length ? "thrown: " + [...new Set(said)].join(" | ") : "nothing thrown"); await b.close();
