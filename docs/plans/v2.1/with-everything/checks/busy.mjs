// busy.mjs [times] [busy ms]: the bell's sheet pulled up past its top, held, let go with a roll of 4 px while the app is busy; then a quick flick down. Wants the site's dev server on 3177 and S, a folder for the picture (S/dock).
import { createRequire } from "node:module"; const { chromium } = createRequire("/home/user/purifyapp/")("playwright");
const N = Number(process.argv[2] ?? 20), BUSY = Number(process.argv[3] ?? 80), B = "http://localhost:3177"; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await c.addInitScript(() => { localStorage.setItem("purify:force-native", "1"); localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); }); const p = await c.newPage(); const cdp = await c.newCDPSession(p);
await p.goto(B + "/", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(9000);
const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
const top = () => p.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog]")].filter((e) => e.getClientRects().length).at(-1); if (d && d.matches(".lm-hero")) return -1; const s = d && (d.querySelector(".will-change-transform") ?? d); return s ? Math.round(s.getBoundingClientRect().top) : null; });
const open = async () => { if ((await top()) === null) { await p.evaluate(() => [...document.querySelectorAll("button,a")].find((e) => /Notifications/.test(e.getAttribute("aria-label") ?? "") && e.getClientRects().length).click()); await p.waitForTimeout(1400); } return top(); };
let shut = 0, off = 0; const rest = await open(); console.log("rests at", rest); await p.screenshot({ path: process.env.S + "/dock/busy-bell.png" });
for (let i = 0; i < N; i++) { const t0 = await open(); const x = 195; let y = t0 + 14; await touch("touchStart", x, y); for (let k = 0; k < 15; k++) { y -= 4; await touch("touchMove", x, y); await sleep(12); } await sleep(350);
  // the roll, while the app is busy
  await p.evaluate((ms) => { setTimeout(() => { const e = performance.now() + ms; while (performance.now() < e); }, 0); }, BUSY); await sleep(12);
  const sent = []; for (let k = 0; k < 4; k++) { y += 1; sent.push(touch("touchMove", x, y)); await sleep(12); } sent.push(touch("touchEnd", x, y)); await Promise.all(sent); await p.waitForTimeout(700);
  const at = await top(); if (at === null) shut++; else if (Math.abs(at - t0) > 1) off++; }
console.log(`pulled up, held, a roll of 4 while busy ${BUSY} ms: closed ${shut} of ${N}, off its place ${off}`);
let flicks = 0; for (let i = 0; i < 6; i++) { const t0 = await open(); let y = t0 + 14; await touch("touchStart", 195, y); if (i % 2) { await p.evaluate((ms) => { setTimeout(() => { const e = performance.now() + ms; while (performance.now() < e); }, 0); }, BUSY); } const sent = []; for (let k = 0; k < 6; k++) { y += 24; sent.push(touch("touchMove", 195, y)); await sleep(14); } sent.push(touch("touchEnd", 195, y)); await Promise.all(sent); await p.waitForTimeout(900); if ((await top()) === null) flicks++; }
console.log(`a quick flick down closes it ${flicks} of 6`); await b.close();
