// hyd.mjs <address> [languages]: does React find other words in the browser than the server sent, in each language, on a computer and a phone
import { createRequire } from "node:module";
import fs from "node:fs";
const root = process.env.ROOT ?? process.cwd();
const { chromium } = createRequire(`${root}/package.json`)("playwright");
const [address, only] = process.argv.slice(2);
const all = only ? only.split(",") : fs.readdirSync(`${root}/lib/i18n/messages`).filter((f) => /^[a-z-]+\.json$/i.test(f)).map((f) => f.slice(0, -5));
const live = address.startsWith("https:");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", ...(live && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}) });
let bad = 0;
for (const l of all) for (const phone of [false, true]) {
  const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: phone, hasTouch: phone, locale: process.env.BROWSER_LOCALE ?? "en-US", timezoneId: process.env.TZ_ID ?? "America/New_York" });
  await c.addCookies([{ name: "purify_locale", value: l, url: address }]);
  const p = await c.newPage(), said = [];
  p.on("pageerror", (e) => said.push(String(e).slice(0, 260))); p.on("console", (m) => m.type() === "error" && /418|419|42[0-5]|ydrat/.test(m.text()) && said.push(m.text().slice(0, 900)));
  await p.goto(address, { waitUntil: "load", timeout: 90000 }); await p.waitForTimeout(1200);
  const lang = await p.evaluate(() => document.documentElement.lang);
  if (said.length) bad++;
  console.log(said.length ? "BAD " : "ok  ", l, lang, phone ? "phone" : "computer", said.join(" | ")); await c.close();
}
await b.close(); console.log(bad ? `${bad} with an error` : "none"); process.exit(bad ? 1 : 0);
