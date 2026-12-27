// Each control of the first screen pressed, by a finger and by a mouse, and the order a screen reader hears.
import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/today-round/package.json")("playwright");
const S = "/tmp/claude-0/s/086583320301/scratchpad";
const reader = await import("/home/user/purifyapp/docs/plans/v2.1/suggestions/notes/reader.mjs");
const port = process.env.PORT ?? 3331, url = `http://localhost:${port}/prayers/today`;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const seed = () => { for (const [a, b] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", "purify:tour": '{"2.0":"finished"}' })) localStorage.setItem(a, b); };
let bad = 0;
const must = (ok, what) => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${what}`); };
async function open(w, at, signed) {
  const phone = w < 768;
  const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, timezoneId: "America/New_York", locale: "en-US", colorScheme: "dark" });
  await ctx.addInitScript(seed);
  if (signed) { await reader.signIn(ctx, port, at.slice(0, 10), "1"); await ctx.addInitScript(() => { if (!sessionStorage.getItem("once")) { localStorage.removeItem("purify.prayers.morning.dates"); sessionStorage.setItem("once", "1"); } }); }
  const page = await ctx.newPage();
  page.errors = []; page.on("pageerror", (e) => page.errors.push(String(e).slice(0, 200)));
  await page.clock.setFixedTime(new Date(at));
  return { ctx, page, phone };
}
const awake = async (page) => { await page.goto(url, { waitUntil: "load" }); await page.waitForFunction(() => { const e = document.querySelector("[data-f=begin]"); return e && Object.keys(e).some((k) => k.startsWith("__reactProps")); }); await page.waitForTimeout(500); };
const days = [["2027-01-27T09:20:00-05:00", 390, false], ["2027-01-27T09:20:00-05:00", 1440, true], ["2026-12-25T09:20:00-05:00", 390, false], ["2027-03-31T18:20:00-04:00", 1440, false]];
for (const [at, w, signed] of days) {
  fs.writeFileSync(`${S}/clock`, at);
  const { ctx, page, phone } = await open(w, at, signed);
  await awake(page);
  const list = await page.evaluate(() => [...document.querySelectorAll("#today-first a, #today-first button")].filter((e) => e.getClientRects().length).map((e) => ({ words: e.innerText.replace(/\s+/g, " ").trim(), to: e.getAttribute("href"), h: Math.round(e.getBoundingClientRect().height) })));
  for (let i = 0; i < list.length; i++) {
    if (i) await awake(page);
    const e = page.locator("#today-first a:visible, #today-first button:visible").nth(i);
    phone ? await e.tap() : await e.click();
    const want = list[i].to.split(/[?#]/)[0].replace(/\/$/, "");
    const went = await page.waitForURL((u) => u.pathname.replace(/\/$/, "") === want, { timeout: 15000 }).then(() => true, () => false);
    must(went, `${w} ${at.slice(0, 10)} "${list[i].words.slice(0, 50)}" opens ${want}${went ? "" : " but stood at " + page.url()}`);
  }
  await awake(page);
  const cdp = await ctx.newCDPSession(page);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  const by = new Map(nodes.map((n) => [n.nodeId, n])); const heard = [];
  const walk = (n) => { if (!n) return; const r = n.role?.value, v = n.name?.value?.trim(); if (!n.ignored && v && ["heading", "link", "button", "StaticText", "image"].includes(r)) heard.push(`${r}: ${v}`); if (["heading", "link", "button"].includes(r) && v) return; (n.childIds ?? []).forEach((c) => walk(by.get(c))); };
  walk(nodes[0]);
  const h = heard.findIndex((x) => x.startsWith("heading") && /Good|Nativity/.test(x)), b = heard.findIndex((x) => x === "link: Begin"), d = heard.findIndex((x) => /^link: (Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day,/.test(x));
  must(d >= 0 && d < h && h < b, `${w} ${at.slice(0, 10)} heard: ${heard.slice(d, d + 14).join(" / ")}`);
  must(!page.errors.length, `${w} ${at.slice(0, 10)} no page error ${page.errors.join(" | ")}`);
  await ctx.close();
}
console.log(bad ? `${bad} failed` : "all pressed"); await browser.close();
