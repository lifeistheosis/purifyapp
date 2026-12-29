// Does Today's picture show, with the card under it?
import { launch, phone } from "../screen/lab.mjs";
const nyc = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(Date.now() - d * 864e5));
const third = { "purify:firststeps.eligible": "1", "purify:background": "orthodox", "purify:level": "practicing", "purify:returning": "1", "purify:intents": "[]", "purify:intent": "", "purify:onboarded.day": nyc(2), "purify:week": JSON.stringify({ at: 2, day: nyc(1), passed: 0 }) };
const b = await launch();
const { c, page, said } = await phone(b, "/", { scale: 1, keys: third });
const failed = []; page.on("requestfailed", (r) => failed.push(r.url().slice(0, 140) + " " + r.failure()?.errorText)); page.on("response", (r) => { if (/today|_next\/image/.test(r.url())) failed.push(r.status() + " " + r.url().slice(0, 160)); });
for (let i = 0; i < 8; i++) { await page.waitForTimeout(1500); const s = await page.evaluate(() => [...document.querySelectorAll(".tf-pic img, .tf-pic picture, .tf-pic")].map((e) => { const r = e.getBoundingClientRect(), g = getComputedStyle(e); return { t: e.tagName, src: (e.currentSrc || e.src || "").slice(-60), nat: e.naturalWidth, done: e.complete, box: [Math.round(r.top), Math.round(r.height)], op: g.opacity }; })); if (i === 0 || i === 7) console.log(i, JSON.stringify(s)); }
await page.screenshot({ path: "try/part1-again.png" }); console.log(said, failed.slice(0, 8)); await c.close(); await b.close();
