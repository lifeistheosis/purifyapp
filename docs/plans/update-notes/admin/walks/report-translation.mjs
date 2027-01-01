// "Report a translation" (N81), used in a browser on the built website, signed out. The route is stood in for where the
// walk needs it to keep something; the last part asks the real one, which here has no database it may write to.
// How to run it: README.md, beside this file.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const REPO = path.resolve(import.meta.dirname, "../../../../..");
const TREE = process.env.TREE ?? REPO;
const require = createRequire(`${REPO}/package.json`);
const { chromium } = require("playwright");
const { checkMock, printMockCheck } = await import(`${REPO}/scripts/mock-check.mjs`);

const BASE = process.env.BASE ?? "http://localhost:3100";
const STILLS = process.env.OUT ?? path.join(os.tmpdir(), "walk-report-translation");
fs.mkdirSync(STILLS, { recursive: true });
const only = process.argv[2] ?? "all";
const catalog = (l) => JSON.parse(fs.readFileSync(path.join(TREE, "lib/i18n/messages", `${l}.json`), "utf8"));
const LOCALES = fs.readdirSync(path.join(TREE, "lib/i18n/messages")).filter((f) => /^[a-z]{2,3}\.json$/.test(f)).map((f) => f.slice(0, -5));
const UA_PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const UA_DESK = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

let bad = 0;
const say = (ok, what) => {
  if (!ok) bad += 1;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium" });

/** One visitor, in one language, at one width. `answer` is what the stood-in route says; null asks the real one. */
async function visitor({ locale, width, height = width < 700 ? 964 : 900, touch = width < 700, answer = 204, scale = 1 }) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, userAgent: touch ? UA_PHONE : UA_DESK, deviceScaleFactor: scale, reducedMotion: "no-preference", serviceWorkers: "block" });
  await ctx.addCookies([{ name: "purify_locale", value: locale, url: BASE }]);
  await ctx.addInitScript(() => { try { localStorage.setItem("purify:onboarded", "99"); } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  const asked = [];
  if (answer !== null) {
    await page.route("**/api/translation-report", async (route) => {
      const r = route.request();
      asked.push({ body: JSON.parse(r.postData() ?? "{}"), headers: await r.allHeaders() });
      const a = typeof answer === "function" ? answer(asked.length) : answer;
      if (a === "offline") return route.abort("internetdisconnected");
      return route.fulfill({ status: a, body: a === 204 ? undefined : '{"ok":false}', headers: { "cache-control": "no-store" } });
    });
  }
  return { ctx, page, errors, asked };
}
const link = (page, t) => page.getByRole("button", { name: t["reportTranslation.title"], exact: true });
const ready = async (page) => { await page.locator("footer").last().waitFor({ state: "attached", timeout: 20000 }); await page.waitForLoadState("load"); await page.evaluate(() => document.fonts.ready); };

// 1. Where it stands, in every language.
if (only === "all" || only === "foot") {
  for (const width of [320, 360, 390, 434, 768, 1024, 1280, 1440]) {
    const row = [];
    for (const locale of LOCALES) {
      const t = catalog(locale);
      const { ctx, page, errors } = await visitor({ locale, width, touch: false });
      await page.goto(`${BASE}/fasting`, { waitUntil: "domcontentloaded" });
      await ready(page);
      const b = link(page, t);
      await page.waitForTimeout(250);
      const n = await b.count();
      if (locale === "en") {
        if (n !== 0) row.push("en: the link is there");
        await ctx.close();
        continue;
      }
      if (n !== 1) { row.push(`${locale}: ${n} links`); await ctx.close(); continue; }
      const m = await b.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const foot = el.closest("footer");
        const range = document.createRange(); range.selectNodeContents(el);
        const w = range.getBoundingClientRect();
        const lines = new Set([...range.getClientRects()].map((x) => Math.round(x.top))).size;
        const hits = [...foot.querySelectorAll("a, button, summary")].filter((o) => o !== el && !o.contains(el) && o.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })).filter((o) => { const q = o.getBoundingClientRect(); return q.width && q.height && q.left < r.right - 0.5 && q.right > r.left + 0.5 && q.top < r.bottom - 0.5 && q.bottom > r.top + 0.5; }).map((o) => (o.innerText || o.getAttribute("aria-label") || "").trim().slice(0, 30));
        const lang = foot.querySelector("button[aria-haspopup]");
        const l = lang.getBoundingClientRect();
        return { h: r.height, left: w.left, right: w.right, lines, hits, sideways: document.documentElement.scrollWidth - window.innerWidth, beside: Math.abs(l.top + l.height / 2 - (r.top + r.height / 2)) < 4, under: r.top >= l.bottom - 1, size: getComputedStyle(el).fontSize };
      });
      const faults = [];
      if (m.h < 44) faults.push(`${m.h} high`);
      if (m.left < 0 || m.right > width) faults.push("outside the screen");
      if (m.lines > 1) faults.push(`${m.lines} lines`);
      if (m.hits.length) faults.push(`over ${m.hits.join(", ")}`);
      if (m.sideways > 0) faults.push(`scrolls sideways ${m.sideways}`);
      if (width >= 1280 ? !m.beside : !m.under) faults.push(width >= 1280 ? "not beside the language" : "not under the language");
      if (errors.length) faults.push(errors[0]);
      if (faults.length) row.push(`${locale}: ${faults.join("; ")}`);
      await ctx.close();
    }
    say(row.length === 0, `the foot at ${width}: in ${LOCALES.length - 1} languages on one line, 44 high, ${width >= 1280 ? "beside" : "under"} the language; none in English${row.length ? ` -> ${row.join(" | ")}` : ""}`);
  }
}

// 2. Used, as a reader uses it.
const mark = (page, sel) => page.evaluate((s) => {
  const el = [...document.querySelectorAll(s)].find((e) => e.textContent.trim().length > 20 && !e.closest("footer") && e.getClientRects().length);
  const r = document.createRange(); r.selectNodeContents(el);
  const g = window.getSelection(); g.removeAllRanges(); g.addRange(r);
  return el.innerText.replace(/\s+/g, " ").trim();
}, sel);
if (only === "all" || only === "use") {
  for (const [locale, width] of [["es", 434], ["es", 1280], ["ar", 390], ["ka", 360], ["ro", 360], ["uk", 360], ["ur", 434], ["ar", 1280]]) {
    const t = catalog(locale);
    const at = `${locale}, ${width}`;
    const { ctx, page, errors, asked } = await visitor({ locale, width, scale: 2, answer: (n) => [429, 503, "offline", 204, 204][n - 1] ?? 204 });
    await page.goto(`${BASE}/fasting`, { waitUntil: "domcontentloaded" });
    await ready(page);
    const words = (await mark(page, "main p")).slice(0, 300);
    const b = link(page, t);
    await b.scrollIntoViewIfNeeded();
    if (width >= 700) await b.click(); else await b.tap();
    const sheet = page.getByRole("dialog");
    await sheet.waitFor({ timeout: 8000 });
    await page.waitForTimeout(700);
    const wrong = page.locator("#report-translation-words");
    const should = page.locator("#report-translation-should");
    const send = sheet.getByRole("button", { name: t["shop.send"], exact: true });
    say((await wrong.inputValue()) === words.trim(), `${at}: the words marked on the page stand in it`);
    await page.screenshot({ path: path.join(STILLS, `${locale}-${width}-1-open.png`) });
    const r = await checkMock(page, '[role="dialog"]', { pixels: true });
    say(printMockCheck(r, `${locale}-${width}`) !== false, `${at}: the house's rules on the sheet`);
    const box = await sheet.evaluate((el) => { const q = el.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom, wide: el.scrollWidth - el.clientWidth }; });
    say(box.l >= 0 && box.r <= width && box.t >= 0 && box.wide <= 0, `${at}: the sheet is whole on the screen (${Math.round(box.l)} to ${Math.round(box.r)}, from ${Math.round(box.t)})`);
    await should.fill("aaa bbb");
    // Too many, then the server's fault, then no connection: each says so, and nothing written is lost.
    for (const [what, line] of [["too many", t["orderGift.errTooMany"]], ["not kept", t["profile.greetFailed"]], ["no connection", t["profile.greetFailed"]]]) {
      await send.click();
      await sheet.getByRole("alert").waitFor({ timeout: 5000 });
      await page.waitForTimeout(150);
      say((await sheet.getByRole("alert").innerText()).trim() === line && (await wrong.inputValue()) === words.trim() && (await should.inputValue()) === "aaa bbb" && (await send.isEnabled()), `${at}: ${what}: it says so, and the words stay`);
    }
    await page.screenshot({ path: path.join(STILLS, `${locale}-${width}-2-failed.png`) });
    // Closed by mistake and opened again.
    await page.keyboard.press("Escape");
    await sheet.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
    await page.evaluate(() => window.getSelection()?.removeAllRanges());
    if (width >= 700) await b.click(); else await b.tap();
    await sheet.waitFor({ timeout: 5000 });
    await page.waitForTimeout(600);
    say((await wrong.inputValue()) === words.trim() && (await should.inputValue()) === "aaa bbb", `${at}: closed and opened again, what was written is there`);
    await send.click();
    await sheet.getByText(t["reportTranslation.sent"], { exact: true }).waitFor({ timeout: 5000 });
    await page.waitForTimeout(300);
    const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
    say(focused === t["reportTranslation.sent"] && (await wrong.count()) === 0, `${at}: kept: "${t["reportTranslation.sent"]}", and the reader is brought to it`);
    say((await sheet.getByRole("link", { name: t["reportTranslation.native"], exact: true }).getAttribute("href")) === "/support/contact", `${at}: one who knows the language is led to the contact page`);
    await page.screenshot({ path: path.join(STILLS, `${locale}-${width}-3-sent.png`) });
    const last = asked[asked.length - 1];
    say(JSON.stringify(Object.keys(last.body).sort()) === '["locale","page","should","words"]' && last.body.locale === locale && last.body.page === "/fasting" && last.body.words === words.trim(), `${at}: what goes out is the words, what they should say, the page and the language: ${JSON.stringify({ ...last.body, words: `${last.body.words.slice(0, 20)}…` })}`);
    say(!last.headers.cookie && !last.headers.authorization, `${at}: no cookie and no sign-in goes with it`);
    // And again after "Reported": the sheet is clean.
    await page.keyboard.press("Escape");
    await sheet.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
    if (width >= 700) await b.click(); else await b.tap();
    await page.waitForTimeout(700);
    say((await wrong.inputValue()) === "" && (await should.inputValue()) === "" && !(await send.isEnabled()), `${at}: opened once more, it is clean, and nothing can be sent empty`);
    say(errors.length === 0, `${at}: no error on the page${errors.length ? ` -> ${errors[0]}` : ""}`);
    await ctx.close();
  }
}

// 3. By the keyboard alone, on a computer.
if (only === "all" || only === "keys") {
  const t = catalog("de");
  const { ctx, page, asked } = await visitor({ locale: "de", width: 1280 });
  await page.goto(`${BASE}/fasting`, { waitUntil: "domcontentloaded" });
  await ready(page);
  const b = link(page, t);
  await b.focus();
  const words = (await mark(page, "main p")).slice(0, 300).trim();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog");
  await sheet.waitFor({ timeout: 5000 });
  await page.waitForTimeout(600);
  say((await page.locator("#report-translation-words").inputValue()) === words, "keys: Enter on the link opens it with the marked words in it");
  const path_ = [];
  for (let i = 0; i < 8; i++) {
    path_.push(await page.evaluate(() => document.activeElement?.id || document.activeElement?.getAttribute("name") || document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.trim().slice(0, 30)));
    await page.keyboard.press("Tab");
  }
  say(path_[0] === "report-translation-words", `keys: opened, the focus stands in the first field (${String(path_[0]).slice(0, 40)})`);
  say(!path_.includes("subject") && path_.includes("report-translation-words") && path_.includes("report-translation-should"), `keys: Tab goes through the two fields and Send, and never to the robots' field: ${path_.join(" > ")}`);
  const seen = await page.locator('input[name="subject"]').evaluate((el) => { const r = el.parentElement.getBoundingClientRect(); return { w: r.width, h: r.height, hidden: el.parentElement.getAttribute("aria-hidden") }; });
  say(seen.w <= 1 && seen.h <= 1 && seen.hidden === "true", "keys: no reader sees the robots' field, and no screen reader says it");
  await page.locator("#report-translation-should").focus();
  await page.keyboard.type("so steht es richtig");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await sheet.getByText(t["reportTranslation.sent"], { exact: true }).waitFor({ timeout: 5000 });
  say(asked.length === 1 && asked[0].body.should === "so steht es richtig", "keys: sent by the keyboard, once");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  const back = await page.evaluate(() => document.activeElement?.textContent?.trim());
  say(back === t["reportTranslation.title"], `keys: closed, the focus is back on the link (${String(back).slice(0, 60)})`);
  await ctx.close();
}

// 4. The real route, here with no database it may write to.
// A website that can keep a report would keep this one, so only this machine's own is asked.
const here = /^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(BASE);
if (!here && (only === "all" || only === "real")) console.log(`     the real route was not asked: ${BASE} is not this machine`);
if (here && (only === "all" || only === "real")) {
  const t = catalog("fr");
  const { ctx, page } = await visitor({ locale: "fr", width: 434, answer: null });
  await page.goto(`${BASE}/fasting`, { waitUntil: "domcontentloaded" });
  await ready(page);
  await link(page, t).tap();
  const sheet = page.getByRole("dialog");
  await sheet.waitFor({ timeout: 5000 });
  await page.locator("#report-translation-words").fill("un mot");
  const [res] = await Promise.all([page.waitForResponse("**/api/translation-report"), sheet.getByRole("button", { name: t["shop.send"], exact: true }).click()]);
  await page.waitForTimeout(400);
  say(res.status() === 503 && (await sheet.getByRole("alert").count()) === 1 && (await sheet.getByText(t["reportTranslation.sent"], { exact: true }).count()) === 0, `the real route, with no table to write to: ${res.status()}, and "Reported" is not said`);
  await ctx.close();
  const ask = async (headers, body) => (await fetch(`${BASE}/api/translation-report`, { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) })).status;
  const good = { words: "un mot", page: "/fasting", locale: "fr" };
  const json = { "content-type": "application/json", "user-agent": UA_DESK };
  const shown = {
    "another website": await ask({ ...json, "sec-fetch-site": "cross-site" }, good),
    "a plain form": await ask({ "user-agent": UA_DESK, "content-type": "text/plain" }, good),
    "a robot by its name": await ask({ ...json, "user-agent": "Googlebot/2.1" }, good),
    "a robot by the field": await ask(json, { ...good, subject: "x" }),
    "no words": await ask(json, { ...good, words: "  " }),
    "a field nobody knows": await ask(json, { ...good, email: "x" }),
    "English": await ask(json, { ...good, locale: "en" }),
    "not JSON": await ask(json, "{"),
  };
  say(JSON.stringify(Object.values(shown)) === "[403,415,204,204,400,400,400,400]", `the real route: ${Object.entries(shown).map(([k, v]) => `${k} ${v}`).join(", ")}`);
}

await browser.close();
console.log(bad ? `\n${bad} failed` : "\nall passed");
process.exit(bad ? 1 : 0);
