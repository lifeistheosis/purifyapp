// A page that shows a message key where its words belong (the overseer's ask, 2026-12-19, after today's saint on
// purifyapp.net/saints read "saints.readHisLife": "a check that fails when a page shows a raw message key").
//
// `t(key)` answers the key itself when the catalog has no entry, so a missing word never throws: the reader sees
// "saints.readHisLife" printed where "Read his life" belongs. lib/i18n/__tests__/keysExist.test.ts holds the code to
// the catalog; this reads what a page actually shows. It opens each page in a phone-sized browser, waits for it to
// settle, and fails on any word of its text that is a key of lib/i18n/messages/en.json (or a plural key's stem).
//
//   node scripts/raw-keys.mjs [base] [/path ...]
//     base   https://purifyapp.net (the default) or a local server, http://localhost:3100
//     paths  the pages to read; the default is the reader's main pages
//
// Exit 0 when no page shows a key, 1 when one does (each named with its page), 2 when a page could not be read.

import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EN = JSON.parse(readFileSync(path.join(ROOT, "lib/i18n/messages/en.json"), "utf8"));
const KEYS = new Set(Object.keys(EN));
// A plural key is asked for by its stem ("saints.saintCount") and kept as its forms ("saints.saintCount.one").
for (const k of Object.keys(EN)) {
  const stem = k.replace(/\.(zero|one|two|few|many|other)$/, "");
  if (stem !== k) KEYS.add(stem);
}

const args = process.argv.slice(2);
const BASE = (args[0]?.startsWith("http") ? args.shift() : "https://purifyapp.net").replace(/\/$/, "");
const PAGES = args.length
  ? args
  : ["/", "/prayers/today", "/prayers", "/bible", "/saints", "/saints/paisios-the-athonite", "/chants", "/discover", "/shop", "/community", "/pricing", "/calendar"];

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

// The machine's own Chromium where it has one (a cloud chat's), as the walks launch theirs.
const OWN = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(OWN) ? { executablePath: OWN } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const shown = [];
let unread = 0;
for (const at of PAGES) {
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}${at}`, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(3000);
    const text = await page.evaluate(() => document.body.innerText);
    const found = [...new Set(text.match(/\b[a-z][A-Za-z0-9]*\.[A-Za-z][A-Za-z0-9_.]*[A-Za-z0-9]\b/g) ?? [])].filter((w) => KEYS.has(w));
    for (const key of found) shown.push(`${at}: "${key}"`);
    console.log(`${found.length ? "  FAIL" : "  ok  "} ${at}${found.length ? `: ${found.join(", ")}` : ""}`);
  } catch (e) {
    unread += 1;
    console.log(`  ??   ${at}: not read (${String(e).split("\n")[0]})`);
  } finally {
    await page.close();
  }
}
await browser.close();
console.log(shown.length ? `${shown.length} raw key(s) shown on ${BASE}` : `no page of ${PAGES.length} shows a raw key on ${BASE}`);
process.exit(shown.length ? 1 : unread ? 2 : 0);
