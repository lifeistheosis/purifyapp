// A reader keeps six days signed out, then signs in: what the flame says second by second. s5-streak.mjs <reader> <seconds>
import { launch, openApp, go, life } from "./app.mjs"; const [reader = "philip", secs = "75"] = process.argv.slice(2);
const b = await launch(); const { page, asked } = await openApp(b, { reader, store: life() }); const t0 = Date.now(); let last = null; const say = (m) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(5), m);
page.on("response", async (r) => { if (/api\/streak|prayer_completions/.test(r.url())) { let body = ""; try { body = (await r.text()).slice(0, 150); } catch {} say(`   ${r.request().method()} ${new URL(r.url()).pathname} ${r.status()} ${body}`); } });
await go(page, "/"); const read = () => page.evaluate(() => { const a = [...document.querySelectorAll("header a, header button")].find((e) => /\d/.test(e.textContent) && !/unread|notif/i.test(e.getAttribute("aria-label") || "")); return a ? `${a.textContent.trim()} (${a.getAttribute("aria-label") ?? ""})` : "no number"; });
const steps = [[12, "/bible/"], [20, "/prayers/"], [28, "/"], [66, "/discover/"]]; let s = 0;
while ((Date.now() - t0) / 1000 < +secs) { const v = await read(); if (v !== last) { say(v); last = v; } if (steps[s] && (Date.now() - t0) / 1000 > steps[s][0]) { say(`to ${steps[s][1]}`); await go(page, steps[s][1]); s++; } await page.waitForTimeout(200); }
await b.close();
