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
// The flick: 80 px down in 80 ms, a roll of 4 back, by the head or by what the sheet holds; busy as the thumb lands, in the middle, as it lifts, or never.
const busy = () => p.evaluate((ms) => { setTimeout(() => { const e = performance.now() + ms; while (performance.now() < e); }, 0); }, BUSY);
await p.evaluate(() => { window.__ev = []; for (const k of ["touchstart", "touchmove"]) addEventListener(k, (e) => { if (k === "touchstart") window.__ev.length = 0; window.__ev.push([Math.round(e.timeStamp), Math.round(e.touches[0].clientY), Math.round(performance.now())]); }, { capture: true, passive: true }); });
for (const where of ["head", "list"]) for (const when of (process.env.WHEN ?? "never,landing,middle,lift").split(",")) { let gone = 0, one = null; const M = Number(process.env.M ?? 10); for (let i = 0; i < M; i++) { const t0 = await open(); let y = t0 + (where === "head" ? 14 : 200); const sent = [touch("touchStart", 195, y)]; if (when === "landing") busy(); await sleep(+(process.env.FIRST ?? 4)); for (let k = 0; k < 10; k++) { if (when === "middle" && k === 3) busy(); if (when === "lift" && k === 8) busy(); y += 8; sent.push(touch("touchMove", 195, y)); await sleep(7); } for (let k = 0; k < 4; k++) { y -= 1; sent.push(touch("touchMove", 195, y)); await sleep(+(process.env.ROLL ?? 12)); } sent.push(touch("touchEnd", 195, y)); await Promise.all(sent); await p.waitForTimeout(900); const stays = (await top()) !== null; if (!stays) gone++; const ev = await p.evaluate(() => window.__ev.splice(0)); if (!one || stays) one = ev; }
  if (process.env.TELL) console.log(JSON.stringify(one));
  console.log(`a quick flick of 80 on the ${where}, busy ${when}: closes ${gone} of ${M}`); }
await b.close();
