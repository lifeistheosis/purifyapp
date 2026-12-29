import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { launch, phone } from "/home/user/purifyapp/docs/plans/v2.1/sheet-pull/lib.mjs";
const { place, DAYS, WEB, keys } = await import("./card.mjs");
const day = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(Date.now() - n * 864e5));
// The third day of a practicing reader's week: the Psalter.
const third = { ...keys, "purify:intents": "[]", "purify:intent": "", "purify:onboarded.day": day(2), "purify:week": JSON.stringify({ at: 2, day: day(1), passed: 0 }) };
const b = await launch();
await Promise.all([
  (async () => { const { c, page } = await phone(b, WEB, { scale: 2, page: "/today/", keys: third }); await page.waitForTimeout(1200); console.log("122:", await page.evaluate(() => document.querySelector("[data-first-step]")?.innerText.replace(/\n+/g, " | "))); await page.screenshot({ path: "try/s-before.png" }); await c.close(); })(),
  (async () => { const { c, page } = await phone(b, WEB, { scale: 2, page: "/today/", keys: third }); await place(page, DAYS.psalter); await page.screenshot({ path: "try/s-after.png" });
    await page.evaluate(() => { const y = document.querySelector("#wslot").getBoundingClientRect().top; document.scrollingElement.scrollTo(0, y - 420); }); await page.waitForTimeout(700); await page.screenshot({ path: "try/s-after-down.png" }); await c.close(); })(),
]);
const shot = async (n) => { const { c, page } = await phone(b, WEB, { scale: 3, page: "/today/", keys }); await place(page, DAYS[n]); await page.evaluate(() => { document.querySelector("#wslot").scrollIntoView({ block: "center" }); }); await page.waitForTimeout(500); await page.locator("#wslot > .wkc").screenshot({ path: `try/s-${n}.png`, omitBackground: true }); await c.close(); };
await Promise.all(["psalter", "rule", "kept", "close"].map(shot));
const img = (f) => `data:image/png;base64,${readFileSync(f).toString("base64")}`;
const font = readFileSync("/home/user/purifyapp/public/invest/fonts/dm-sans-latin.woff2").toString("base64");
const head = `<style>@font-face{font-family:D;src:url(data:font/woff2;base64,${font});font-weight:100 1000}*{box-sizing:border-box;margin:0}body{background:#26262b;font-family:D;color:#fff;padding:36px;width:max-content}h2{font-size:30px;font-weight:600;letter-spacing:-.02em}p{font-size:22px;color:#c4c4cb;margin-top:4px;line-height:1.35}.r{display:grid;gap:36px}img{display:block;width:100%;border-radius:34px}</style>`;
const c = await b.newContext({ viewport: { width: 1000, height: 1200 }, deviceScaleFactor: 2 }); const page = await c.newPage();
await page.setContent(`${head}<div class="r" style="grid-template-columns:1fr 1fr;width:928px"><div><h2>Now, in 122</h2><p>The card pushes the picture down</p><img style="margin-top:20px" src="${img("try/s-before.png")}"></div><div><h2>New</h2><p>The picture first, every card under it</p><img style="margin-top:20px" src="${img("try/s-after.png")}"></div></div>`);
await page.waitForTimeout(400); await page.locator("body").screenshot({ path: "today-before-after.png" });
const C = (n, t) => `<div><p style="margin:0 0 12px">${t}</p><div style="overflow:hidden;border-radius:40px"><img style="border-radius:0;margin-bottom:-6px" src="${img(`try/s-${n}.png`)}"></div></div>`;
await page.setViewportSize({ width: 860, height: 1200 });
await page.setContent(`${head}<div class="r" style="gap:34px;width:788px">${C("rule", "The first day")}${C("psalter", "The third day")}${C("kept", "When the day is done")}${C("close", "When all seven are done")}</div>`);
await page.waitForTimeout(400); await page.locator("body").screenshot({ path: "new-card.png" });
await b.close();
