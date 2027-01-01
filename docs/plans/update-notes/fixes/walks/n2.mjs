// N2: John 3 being read aloud, as the reader reads on: the middle of its name at the top and of the buttons beside it, and a picture
import { launch, reader, TAG, FX, sleep } from "./lib.mjs"; import { OPEN, tapOn } from "/home/user/122/open.mjs"; import { go } from "/home/user/checks/app.mjs"; const b = await launch();
await Promise.all(["en", "ar"].map(async (lang) => {
 const a = await reader(b, "/bible/john/3/", { wait: 2400, scale: 2, ...(lang === "en" ? {} : { lang }) }); const { page, t } = a;
 await tapOn(a, "[data-reader-pill] button:has(svg):not([aria-haspopup])", { wait: 1600 });
 for (const k of [0, 1]) { await t.down(217, 700, true); await t.to(217, 380, 300); await t.up(0); await sleep(500); } await sleep(900);
 console.log(TAG, lang, JSON.stringify(await page.evaluate(() => { const row = document.querySelector("[data-dock-title] button"); if (!row) return ["no dock", document.querySelectorAll("[data-reader-pill]").length, document.body.dataset]; const mid = (e) => { const r = e.getBoundingClientRect(); return +(r.top + r.height / 2).toFixed(1); }; return { away: "readerAway" in document.body.dataset, name: row.textContent.trim(), name_mid: mid(row), buttons: [...document.querySelectorAll("[data-plates-row] :is(button, a)")].map(mid) }; })));
 await page.screenshot({ path: `${FX}/${TAG}-n2-${lang}.png`, clip: { x: 0, y: 0, width: 434, height: 150 } }); }));
await b.close();
