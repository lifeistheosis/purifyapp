// The first week's card, every state of it, as the app draws it on Today: seven days that wait, six kept, and the week's end.
//   card.mjs <look,look,...>   looks: dark light rose ar 360 (the app), web1280 web390 (the website on localhost:3100); ONLY=0,7,13 takes some of the fourteen
import { launch, reader, TAG, FX, sleep } from "./lib.mjs"; import { go, serveLikeTheShell } from "/home/user/checks/app.mjs"; import { execFileSync } from "node:child_process"; import fs from "node:fs";
const day = (n) => new Date(Date.now() - n * 864e5 - 5 * 3600e3).toISOString().slice(0, 10); const T = day(0), Y = day(1);
const WHO = { "purify:onboarded": "99", "purify:level": "inquirer", "purify:depth": "inquirer", "purify:background": "catholic", "purify:intent": "quiet", "purify:intents": '["quiet"]', "purify:firststeps.eligible": "1", "purify:onboarded.day": day(2), "purify:fasting-rule": "hidden", "purify:calendar.style": "new", "purify:whatsNewSeen": "99", "purify:keep": "done", "purify:tour": JSON.stringify({ "2.0": "finished", "2.1": "finished" }) };
const who = { ...WHO, ...(process.env.WHO ? JSON.parse(process.env.WHO) : {}) };
const PLAN = { plan: ["jesusPrayer", "fathersPath", "nicaea", "leo", "schism", "firstLiturgy", "parish"] };
const states = [...Array.from({ length: 7 }, (_, i) => [`waits ${i + 1}`, { at: i, day: Y, passed: 0 }]), ...Array.from({ length: 7 }, (_, i) => [i === 6 ? "the end" : `kept ${i + 1}`, { at: i + 1, day: T, passed: 0, ...(i === 6 ? { closed: true } : {}) }])];
const b = await launch(); const dir = `${FX}/card-${TAG}`; fs.mkdirSync(dir, { recursive: true });
const q = process.argv[2].split(",");
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const look = q.shift(); let page;
  if (/^web/.test(look)) { const w = +look.slice(3); const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: w > 1000 ? 1 : 2, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York" }); await ctx.addInitScript((k) => { for (const [a, v] of Object.entries(k)) if (localStorage.getItem(a) === null) localStorage.setItem(a, v); }, who); page = await ctx.newPage(); await page.goto("http://localhost:3100/prayers/today", { timeout: 60000 }); await sleep(1500); }
  else { const a = await reader(b, "/", { reader: null, seen: false, wait: 1500, scale: 2, w: look === "360" ? 360 : 434, h: look === "360" ? 780 : 964, store: who, ...(look === "ar" ? { lang: "ar" } : {}), ...(look === "light" ? { palette: "parchment" } : {}) }); page = a.page; }
  const files = []; const said = [];
  for (const [name, week] of (process.env.ONLY ? states.filter((_, i) => process.env.ONLY.split(",").includes(String(i))) : states)) {
    await page.evaluate((w) => { localStorage.setItem("purify:week", JSON.stringify(w)); }, /^web/.test(look) ? { ...week, ...PLAN } : week); await page.reload(); const c = page.locator("[data-first-step], [data-first-step-kept]").first();
    try { await c.waitFor({ timeout: 6000 }); } catch { said.push(`${name}: no card`); continue; }
    if (look === "rose") await page.evaluate(() => document.documentElement.setAttribute("data-look", "rose")); await page.mouse.move(2, 2); await sleep(name === "waits 1" ? 2200 : 1500); await c.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await sleep(250);
    const r = await c.evaluate((e) => { const card = e.querySelector(".week-card"); if (!card) return null; const w = card.querySelector(".week-card-words"), t = card.querySelector(".week-card-title"), i = card.querySelector("img"); return { h: Math.round(card.getBoundingClientRect().height), words: t.textContent, over: w.scrollWidth > w.clientWidth + 1 || t.scrollWidth > t.clientWidth + 1, pic: `${i.getAttribute("src").split("/").pop()} ${i.naturalWidth ? "" : "NOT DRAWN"}`, aria: card.getAttribute("aria-label") }; });
    said.push(`${name}: ${JSON.stringify(r)}`); const f = `${dir}/${look}-${files.length}.png`; await c.screenshot({ path: f }); files.push(f); }
  console.log(`== ${look}\n${said.join("\n")}`);
  execFileSync("montage", [...files, "-tile", /^web/.test(look) ? (+look.slice(3) > 1000 ? "1x" : "2x") : "2x", "-geometry", "+16+16", "-background", look === "light" ? "#e9e6df" : "#202024", `${dir}/${look}.png`]); } }));
await b.close();
