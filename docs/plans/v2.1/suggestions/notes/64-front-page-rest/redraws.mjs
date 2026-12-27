// redraws.mjs <port> : in every language, on a phone and a computer: does the browser write a word otherwise than the server did (React draws the page again), or say any error?
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const port = process.argv[2];
const langs = readdirSync(`${process.env.ROOT ?? process.cwd()}/lib/i18n/messages`).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const b = await chromium.launch();
let bad = 0;
for (const l of langs)
  for (const phone of [true, false]) {
    const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1, serviceWorkers: "block" });
    await c.addCookies([{ name: "purify_locale", value: l, url: `http://localhost:${port}` }]);
    const p = await c.newPage();
    const said = [];
    p.on("console", (m) => m.type() === "error" && !/127\.0\.0\.1:54321|ERR_CONNECTION_REFUSED|Failed to load resource/.test(m.text()) && said.push(m.text().slice(0, 300)));
    p.on("pageerror", (e) => said.push("thrown: " + String(e).slice(0, 300)));
    await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
    const tall = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < tall; y += 600) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(60); }
    await p.waitForTimeout(300);
    const lang = await p.evaluate(() => document.documentElement.lang + " " + document.documentElement.dir);
    if (said.length) { bad++; console.log(l, phone ? "phone" : "desk", lang, said); }
    await c.close();
  }
console.log(bad ? `${bad} with a word to say` : `${langs.length} languages, a phone and a computer: none`);
await b.close();
