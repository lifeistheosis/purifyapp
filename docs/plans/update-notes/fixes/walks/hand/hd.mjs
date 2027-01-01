import { createRequire } from "node:module"; const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const t0 = Date.now(); const b = await chromium.launch({ headless: false, args: ["--no-sandbox", "--disable-gpu", "--enable-touch-drag-drop", "--touch-events=enabled"] }); console.log(b.version(), Date.now() - t0);
const c = await b.newContext({ viewport: { width: 434, height: 964 }, hasTouch: true, isMobile: true }); const p = await c.newPage(); const s = await c.newCDPSession(p);
await p.setContent(`<style>a{display:block;width:300px;height:200px;background:#355;color:#fff;border-radius:22px}a:active{transform:scale(.97);background:#a33}</style><a href="/reading/">Reading<br><img width=40 height=40></a>`);
await p.evaluate(() => { window.__l = []; for (const n of ["pointerdown", "pointercancel", "touchstart", "touchcancel", "touchend", "contextmenu", "dragstart", "dragend", "click"]) addEventListener(n, (e) => window.__l.push([n, Math.round(performance.now())]), true); });
const act = () => p.evaluate(() => [[...document.querySelectorAll(":active")].map((e) => e.tagName).slice(-3)]);
const way = process.argv[2];
if (way === "emit") { await s.send("Emulation.setEmitTouchEventsForMouse", { enabled: true, configuration: "mobile" }); await s.send("Input.dispatchMouseEvent", { type: "mousePressed", x: 100, y: 100, button: "left", clickCount: 1 }); }
else if (way === "gesture") s.send("Input.synthesizeTapGesture", { x: 100, y: 100, duration: 1200, gestureSourceType: "touch" }).catch((e) => console.log(String(e)));
else await s.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 100, y: 100 }] });
for (const t of [60, 100, 200, 500, 500]) { await new Promise((r) => setTimeout(r, t)); console.log(t, JSON.stringify(await act())); }
console.log(JSON.stringify(await p.evaluate(() => window.__l))); await b.close();
