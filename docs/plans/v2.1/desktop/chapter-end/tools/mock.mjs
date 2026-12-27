// checkMock with pixels on the chapter's end. node mock.mjs <origin> <part> of <parts>
import { createRequire } from "node:module";
const { checkMock, printMockCheck, WORN } = await import(process.env.B + "/copy/scripts/mock-check.mjs");
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const [origin, part = 0, parts = 1] = process.argv.slice(2);
const b = await chromium.launch();
const SEEN = { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()) };
const list = [];
for (const [w, h] of [[390, 844], [800, 1180], [1032, 1376], [1440, 900]]) for (const l of ["en", "ar"]) for (const at of ["john/1", "luke/24"]) list.push({ w, h, l, at });
list.push({ w: 360, h: 740, l: "el", at: "1-thessalonians/5" }, { w: 390, h: 844, l: "en", at: "revelation/22" }, { w: 390, h: 844, l: "en", at: "john/1", dl: "ar-van-dyck" }, { w: 390, h: 844, l: "ar", at: "john/1", dl: "ar-van-dyck" });
let bad = 0;
for (const [i, s] of list.entries()) {
  if (i % +parts !== +part) continue;
  const desk = s.w >= 1024;
  const ctx = await b.newContext({ viewport: { width: s.w, height: s.h }, isMobile: !desk, hasTouch: !desk, colorScheme: "dark" });
  await ctx.addCookies([{ name: "purify_locale", value: s.l, url: origin }]);
  await ctx.addInitScript((x) => { for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v); }, { ...SEEN, ...(s.dl ? { "purify.bible.download": s.dl } : {}) });
  const page = await ctx.newPage();
  await page.goto(`${origin}/bible/${s.at}`, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  await page.evaluate(() => { const e = document.querySelector("#chapter-end"); e.parentElement.scrollIntoView({ block: "center", behavior: "instant" }); });
  await page.waitForTimeout(1900);
  await page.evaluate(() => { document.querySelector("#chapter-end").parentElement.setAttribute("data-t", ""); const p = document.querySelector("[data-way-on]")?.parentElement; p?.setAttribute("data-t2", ""); });
  for (const sel of ["[data-t]", "[data-t2]"]) {
    if (!(await page.$(sel))) continue;
    const ok = printMockCheck(await checkMock(page, sel, { palettes: WORN, pixels: true }), `${s.at} ${s.w} ${s.l} ${s.dl ?? ""} ${sel}`);
    if (!ok) bad++;
  }
  await ctx.close();
}
await b.close();
console.log("FAILED", bad);
