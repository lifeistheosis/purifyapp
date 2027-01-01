// Midnight in New York to January 2: the server's clock runs from 11:58:45 PM. Today and the calendar are asked before and after it, and one Today is left open across it.
process.env.TREE ??= "/home/user/checker/tonight"; process.env.ROUND_PORT = "3102";
const { launch, open, settle } = await import("/home/user/checker/house/walk/lib.mjs");
const B = "http://localhost:3102", OUT = "/home/user/checker/shots"; const T0 = Date.parse("2027-01-02T04:59:15Z"); import fs from "node:fs"; const started = +fs.readFileSync("/home/user/checker/tests/mid.start", "utf8"); let bad = 0;
const say = (ok, w, m = "") => { if (!ok) bad++; console.log(`${ok ? "ok  " : "NO  "} ${w}${m ? "  ·  " + m : ""}`); };
for (let i = 0; i < 60; i++) { const r = await fetch(B + "/robots.txt").catch(() => null); if (r) break; await new Promise((r) => setTimeout(r, 300)); }
// The server's clock: what it was given as it started, and the time since. Its Date header keeps the real one.
const serverNow = async () => T0 + (Date.now() - started);
const raw = async (p) => { const h = await (await fetch(B + p, { headers: { "cache-control": "no-cache" } })).text(); return h; };
const b = await launch(); const look = async (name, kind, path, day, over = {}) => { const o = await open(b, { site: "round", kind, path, day, over, wait: 1500 }); await settle(o.page); await o.page.screenshot({ path: `${OUT}/mid-${name}.png` }); const text = await o.page.evaluate(() => document.querySelector("main")?.innerText ?? document.body.innerText); return { ...o, text }; };
const PH = { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2 };
const before = new Date(await serverNow()).toISOString(); console.log("before:", before);
const [c0, a] = await Promise.all([raw("/calendar"), look("before-today", "p430", "/prayers/today", before, PH)]);
say(/data-calendar-drawn|January 1, 2027|Friday/.test(c0) && /Circumcision/.test(c0), "before: the calendar's page carries January 1", (c0.match(/(Friday|Saturday)[^<]{0,30}2027/) ?? [""])[0]);
say(/Basil|Circumcision/.test(a.text) && !/Seraphim/.test(a.text.split("\n").slice(0, 40).join(" ")), "before: Today says January 1", a.text.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 14).join(" / "));
// One Today left open over midnight: its own clock is the browser's.
const wait = Date.parse("2027-01-02T05:00:00Z") + 4000 - (await serverNow()); await new Promise((r) => setTimeout(r, Math.max(0, wait)));
const after = new Date(await serverNow()).toISOString(); console.log("after:", after);
await a.page.waitForTimeout(1500); const open1 = await a.page.evaluate(() => `${new Date().toString()} :: ${(document.querySelector("main")?.innerText ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 14).join(" / ")}`); await a.page.screenshot({ path: `${OUT}/mid-left-open.png` }); console.log("     left open over midnight:", open1);
const [c1, p1, d1, cal1, cal2] = await Promise.all([raw("/calendar"), look("after-today-434", "p430", "/prayers/today", after, PH), look("after-today-1440", "d1440", "/prayers/today", after), look("after-cal-390", "p390", "/calendar", after), look("after-cal-1440", "d1440", "/calendar", after)]);
say(/Seraphim of Sarov/.test(c1) && /January 2, 2027/.test(c1), "after: the calendar's page carries January 2 as the server draws it", (c1.match(/(Friday|Saturday)[^<]{0,30}2027/) ?? [""])[0]);
for (const [n, x] of [["Today at 434", p1], ["Today at 1440", d1]]) { const pic = await x.page.evaluate(() => [...document.images].filter((i) => /seraphim/.test(i.currentSrc || i.src)).map((i) => `${decodeURIComponent(i.currentSrc || i.src).split("/").slice(-1)[0]} ${i.naturalWidth}x${i.naturalHeight} at ${Math.round(i.getBoundingClientRect().y)}`)); say(/Seraphim of Sarov/.test(x.text) && pic.length > 0, `after: ${n} has St. Seraphim`, `${x.text.split("\n").map((q) => q.trim()).filter(Boolean).slice(0, 14).join(" / ")} · ${pic.join(", ")}`); }
for (const [n, x] of [["the calendar at 390", cal1], ["the calendar at 1440", cal2]]) say(/Saturday · January 2, 2027/.test(x.text) && /Seraphim of Sarov/.test(x.text), `after: ${n} stands on January 2`, (x.text.match(/Commemorations[\s\S]{0,80}/) ?? [""])[0].replace(/\n+/g, " / "));
const link = p1.page.locator("a[href*='/saints/seraphim-of-sarov']").first(); if (await link.count()) { await link.scrollIntoViewIfNeeded(); await p1.page.waitForTimeout(400); const q = await link.boundingBox(); await p1.page.touchscreen.tap(q.x + q.width / 2, q.y + Math.min(q.height / 2, 60)); await p1.page.waitForURL(/seraphim/, { timeout: 8000 }).catch(() => {}); await p1.page.waitForTimeout(800); say(/Seraphim/.test(await p1.page.locator("h1").first().innerText()), "after: a tap on him opens his page", p1.page.url()); } else say(false, "after: no door to his page on Today");
await b.close(); console.log(bad ? `${bad} NO` : "all yes");
