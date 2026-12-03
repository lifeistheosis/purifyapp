// Your books (2.0) on the native export, with a finger, as a reader: every book of the Fathers begun,
// each where it was left, then the books read to their end. A reader's review, relayed by the owner on
// 2026-12-03: "There must be a 'library' section where I can read from where I left off." Drawn for his
// yes (docs/plans/v2.0/your-books/), built at his word on it ("looks all good").
//
// A reader reads three books a little with a finger, so the app keeps their places itself, and has two
// more read to their end. Then the walk goes in by both ways (You's row, Reading's See all), checks the
// lists, their order, their lines and bars, taps a book and lands where it was left, comes Back to the
// page, and holds the page to checkMock. A new reader sees the empty page and its way to Reading; a
// reader in Arabic sees the page in Arabic, mirrored. Writes two stills of the built page beside the
// drawing's (docs/plans/v2.0/your-books/img/built-*.jpg).
//
//   npm run build:android, then:
//   node scripts/walk-your-books.mjs
import fs from "node:fs";
import path from "node:path";

import { checkMock, openPhone, printMockCheck } from "./mock-check.mjs";
import { go } from "./lib/shell-server.mjs";

/**
 * The covers the apps ask of the website (lib/media/streamed.ts), answered with the website's own files
 * (public/covers/), so the books wear the covers a reader online sees, not the plate the app shows with
 * no connection (as the drawing did, docs/plans/v2.0/your-books/mock-books.mjs). Registered after the
 * shell's route, so it is asked first.
 */
async function coversFromSite(ctx) {
  // A local export without NEXT_PUBLIC_SITE_URL asks the Render address (lib/site.ts); the store builds ask purifyapp.net.
  await ctx.route(/^https:\/\/purifyapp\.(net|onrender\.com)\/covers\//, (route) => {
    const file = path.join(path.resolve("public"), decodeURIComponent(new URL(route.request().url()).pathname));
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, contentType: "text/plain", body: "not found" });
    const type = { ".jpg": "image/jpeg", ".avif": "image/avif", ".webp": "image/webp", ".png": "image/png" }[path.extname(file)] ?? "application/octet-stream";
    return route.fulfill({ path: file, contentType: type, headers: { "Access-Control-Allow-Origin": "*" } });
  });
}

/** For a whole-page photo, the tab bar stood at the foot of the page, where a phone shows it at the foot of the screen; put back after. */
const barToFoot = (page) =>
  page.evaluate(() => {
    const bar = document.querySelector("nav[data-tab-bar]");
    if (!bar || getComputedStyle(bar).display === "none") return false;
    bar.dataset.walkStyle = bar.getAttribute("style") ?? "";
    const height = bar.getBoundingClientRect().height;
    const foot = document.documentElement.scrollHeight;
    bar.style.position = "absolute";
    bar.style.bottom = "auto";
    bar.style.top = "0px";
    const zero = bar.getBoundingClientRect().top + window.scrollY;
    bar.style.top = `${foot - height - zero}px`;
    return true;
  });
const barBack = (page) =>
  page.evaluate(() => {
    const bar = document.querySelector("nav[data-tab-bar]");
    if (!bar || bar.dataset.walkStyle === undefined) return;
    bar.setAttribute("style", bar.dataset.walkStyle);
    delete bar.dataset.walkStyle;
  });

const IMG = path.resolve("docs/plans/v2.0/your-books/img");
const PAGE = "/reading/books/";
/** Read a little, oldest first, so the last is the newest: opened at a chapter (or its start) and read with a finger. */
const BEGUN = [
  { key: "ignatius-of-antioch/epistle-to-the-romans", open: 4, strokes: 2 },
  { key: "basil-the-great/on-the-holy-spirit", open: 9, strokes: 3 },
  { key: "athanasius-the-great/on-the-incarnation", open: null, strokes: 5 },
];
/** Read to their end, the newest last, as purify:read-to-end keeps them. */
const FINISHED = ["ignatius-of-antioch/epistle-to-polycarp", "basil-the-great/hexaemeron"];

let faults = 0;
const check = (ok, yes, no) => {
  console.log(`    ${ok ? "ok" : "NO"}   ${ok ? yes : no}`);
  if (!ok) faults += 1;
};
const bare = (href) => href.replace(/^\/saints\//, "").replace(/[#?].*$/, "").replace(/\/$/, "");

/** A finger drawn up the screen by `by` pixels, which takes the page down: the reader's own scroll, which is what keeps a place. */
async function fingerOf(ctx, page) {
  const cdp = await ctx.newCDPSession(page);
  return async (by) => {
    const x = 195;
    const from = 640;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: from }] });
    for (let step = 1; step <= 12; step++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: from - (by * step) / 12 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(700);
  };
}

/** The reader reads: each book begun a little, with a finger; the two finished kept as read to the end. */
async function read(ctx, page) {
  for (const b of BEGUN) {
    await go(page, `/saints/${b.key}/${b.open ? `#s${b.open}` : ""}`, { timeout: 60000 });
    await page.waitForTimeout(3000);
    const finger = await fingerOf(ctx, page);
    for (let i = 0; i < b.strokes; i++) await finger(420);
    await page.waitForTimeout(1600);
  }
  await page.evaluate((works) => localStorage.setItem("purify:read-to-end", JSON.stringify({ councils: [], works })), FINISHED);
  return page.evaluate(() => JSON.parse(localStorage.getItem("purify:reading-progress") || "{}"));
}

/** The page as drawn: its title, each list's rows (address, line, bar), or its empty line. */
const pageSays = (page) =>
  page.evaluate(() => {
    const rows = (id) =>
      [...document.querySelectorAll(`section[aria-labelledby="${id}"] li > a`)].map((a) => {
        const bar = a.querySelector("span.rounded-full > span.rounded-full");
        const words = a.querySelector(":scope > span.flex-col");
        const lines = words ? [...words.children].map((s) => s.textContent.trim()) : [];
        return { href: a.getAttribute("href") ?? "", lines, bar: bar ? bar.style.width : null };
      });
    const list = document.querySelector("[data-your-books]");
    return {
      title: document.querySelector("#books-title")?.textContent?.trim() ?? "",
      state: list?.getAttribute("data-your-books") ?? null,
      begun: rows("books-reading"),
      finished: rows("books-finished"),
      empty: list?.getAttribute("data-your-books") === "empty" ? list.textContent.trim() : null,
      lit: document.querySelector('nav[data-tab-bar] a[aria-current="page"]')?.textContent?.trim() ?? null,
      dir: document.documentElement.dir,
    };
  });

/** Waits for the page's list (or its empty line) to be drawn. */
async function waitForList(page) {
  await page.locator("[data-your-books]").first().waitFor({ state: "attached", timeout: 30000 });
  await page.waitForTimeout(1200);
}

async function still(page, name, label, { fullPage = false } = {}) {
  // Every cover in the page loaded or given up, so the photo shows what a reader sees once it is drawn.
  await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => i.complete), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
  const result = await checkMock(page, "body", { pixels: true });
  const passed = printMockCheck(result, label);
  check(passed, `${label}: every checkMock rule passes`, `${label}: checkMock fails`);
  const moved = fullPage && (await barToFoot(page));
  await page.screenshot({ path: path.join(IMG, `${name}.jpg`), type: "jpeg", quality: 88, fullPage });
  if (moved) await barBack(page);
  console.log(`    kept img/${name}.jpg`);
}

// A reader in English: three books begun, two finished.
{
  console.log("\n  A reader with books begun and finished (390 by 844, a finger, en)");
  const { browser, ctx, page } = await openPhone({ scale: 2 });
  await coversFromSite(ctx);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await go(page, "/", { timeout: 60000 });
    await page.waitForTimeout(2500);
    const kept = await read(ctx, page);
    for (const b of BEGUN) check(Boolean(kept[b.key]), `${b.key}: the app kept its place as it was read`, `${b.key}: no place kept (${JSON.stringify(kept)})`);

    // From You: its row, first among the reader's own, tapped.
    await go(page, "/account/", { timeout: 60000 });
    await page.locator("[data-you-rows]").first().waitFor({ state: "visible", timeout: 30000 });
    await page.waitForTimeout(1500);
    const order = await page.evaluate(() => [...document.querySelectorAll("[data-you-rows] a")].map((a) => a.getAttribute("href")));
    const at = order.findIndex((h) => h === "/reading/books" || h === "/reading/books/");
    const journal = order.findIndex((h) => h === "/journal" || h === "/journal/");
    check(at >= 0 && at < journal, "You has the row, before Your journal", `You's rows are ${JSON.stringify(order)}`);
    const row = page.locator('[data-you-rows] a[href^="/reading/books"]').first();
    await row.scrollIntoViewIfNeeded();
    await row.tap();
    await page.waitForURL((u) => u.pathname === PAGE, { timeout: 15000 });
    await waitForList(page);
    let said = await pageSays(page);
    check(said.title === "Your books", 'it opens "Your books"', `it opened ${JSON.stringify(said.title)} at ${page.url()}`);
    check(said.lit === "You", "and the tab bar lights You, where the reader came from", `the tab bar lights ${said.lit}`);

    // The lists: the newest first, each where it was left, no book twice.
    const want = [...BEGUN].reverse().map((b) => b.key);
    check(
      JSON.stringify(said.begun.map((r) => bare(r.href))) === JSON.stringify(want),
      `Continue reading holds the three begun, the one read last first`,
      `Continue reading holds ${JSON.stringify(said.begun.map((r) => r.href))}`,
    );
    for (const r of said.begun) {
      const p = kept[bare(r.href)];
      const opens = p ? r.href.endsWith(`#s${p.n}`) : false;
      check(opens && r.bar !== null && parseFloat(r.bar) > 0 && r.lines.length >= 3, `${bare(r.href)}: opens at its chapter (#s${p?.n}), says "${r.lines[2]}", bar ${r.bar}`, `${bare(r.href)}: ${JSON.stringify(r)} for ${JSON.stringify(p)}`);
    }
    check(
      JSON.stringify(said.finished.map((r) => bare(r.href))) === JSON.stringify([...FINISHED].reverse()) && said.finished.every((r) => !r.href.includes("#")),
      "Finished holds the two, the one finished last first, each opening at its start",
      `Finished holds ${JSON.stringify(said.finished.map((r) => r.href))}`,
    );
    check(said.finished.every((r) => r.bar === null && r.lines.length === 2), "a finished book wears no bar and no line", `the finished rows draw ${JSON.stringify(said.finished)}`);
    const both = said.begun.filter((r) => said.finished.some((f) => bare(f.href) === bare(r.href)));
    check(both.length === 0, "no book stands in both lists", `${JSON.stringify(both)} stand twice`);
    await still(page, "built-books", "Your books, built", { fullPage: true });

    // A book tapped: it opens where it was left, and Back comes back to the page.
    const second = said.begun[1];
    const key = bare(second.href);
    const place = await page.evaluate((k) => JSON.parse(localStorage.getItem(`purify.reader.position.${k}`) || "null"), key);
    await page.locator(`section[aria-labelledby="books-reading"] li > a[href="${second.href}"]`).first().tap();
    await page.waitForURL((u) => u.pathname.startsWith(`/saints/${key}`), { timeout: 15000 });
    await page.waitForTimeout(3500);
    const landed = await page.evaluate((p) => {
      if (!p) return null;
      const el = document.getElementById(p.paragraph > 0 ? `p-${p.sectionN}-${p.paragraph}` : `s${p.sectionN}`);
      if (!el) return { missing: true };
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: window.innerHeight };
    }, place);
    check(
      Boolean(landed && !landed.missing && landed.bottom > 0 && landed.top < landed.height),
      `${key} opens where it was left (its kept paragraph is on the screen, at ${landed?.top}px)`,
      `${key} opened with its kept place ${JSON.stringify(place)} at ${JSON.stringify(landed)}`,
    );
    await page.getByRole("button", { name: "Back" }).first().tap().catch(async () => page.getByRole("link", { name: "Back" }).first().tap());
    await page.waitForURL((u) => u.pathname === PAGE, { timeout: 15000 }).catch(() => {});
    await waitForList(page).catch(() => {});
    said = await pageSays(page);
    check(new URL(page.url()).pathname === PAGE && said.begun.length === 3, "Back returns to Your books, its lists in place", `Back went to ${page.url()} (${JSON.stringify(said.begun.length)} rows)`);

    // From Reading: Continue reading's See all.
    await go(page, "/reading/", { timeout: 60000 });
    const continueRow = page.locator('[data-reading-row="continue"]').first();
    await continueRow.waitFor({ state: "visible", timeout: 30000 });
    await page.waitForTimeout(1500);
    const seeAll = continueRow.locator('a[href^="/reading/books"]').first();
    await seeAll.scrollIntoViewIfNeeded();
    await seeAll.tap();
    await page.waitForURL((u) => u.pathname === PAGE, { timeout: 15000 });
    await waitForList(page);
    said = await pageSays(page);
    check(said.begun.length === 3 && said.lit === "Discover", "Reading's See all opens it, and the tab bar lights Discover", `from Reading: ${said.begun.length} rows, ${said.lit} lit`);
    check(errors.length === 0, "no error on any page", `errors: ${errors.join(" | ")}`);
  } finally {
    await browser.close();
  }
}

// A new reader: nothing begun yet.
{
  console.log("\n  A new reader (390 by 844, en)");
  const { browser, page } = await openPhone({ scale: 2 });
  try {
    await go(page, PAGE, { timeout: 60000 });
    await waitForList(page);
    const said = await pageSays(page);
    check(said.state === "empty" && said.empty?.startsWith("A book you begin waits here, where you left it."), "the page says a book begun waits here", `the page says ${JSON.stringify(said)}`);
    await still(page, "built-books-empty", "Your books, empty");
    await page.locator('[data-your-books="empty"] a[href^="/reading"]').first().tap();
    await page.waitForURL((u) => u.pathname === "/reading/" || u.pathname === "/reading", { timeout: 15000 });
    check(true, "and its way on opens Reading", "");
  } catch (e) {
    check(false, "", `the empty page: ${e.message}`);
  } finally {
    await browser.close();
  }
}

// A reader in Arabic: the page in Arabic, mirrored.
{
  console.log("\n  A reader in Arabic (390 by 844, ar)");
  const { browser, ctx, page } = await openPhone({ set: { "CapacitorStorage.purify_locale": "ar" } });
  await coversFromSite(ctx);
  try {
    await ctx.addCookies([{ name: "purify_locale", value: "ar", url: "https://localhost" }]);
    await go(page, "/saints/basil-the-great/on-the-holy-spirit/#s9", { timeout: 60000 });
    await page.waitForTimeout(3000);
    const finger = await fingerOf(ctx, page);
    for (let i = 0; i < 3; i++) await finger(420);
    await go(page, PAGE, { timeout: 60000 });
    await waitForList(page);
    const said = await pageSays(page);
    check(said.title === "كتبك" && said.dir === "rtl" && said.begun.length === 1, "the page is in Arabic, right to left, with its book", `in Arabic: ${JSON.stringify(said)}`);
    const result = await checkMock(page, "body", { pixels: true });
    check(printMockCheck(result, "Your books, Arabic"), "every checkMock rule passes, mirroring too", "checkMock fails in Arabic");
  } finally {
    await browser.close();
  }
}

console.log(faults ? `\n  ${faults} check(s) failed\n` : "\n  every check passes\n");
process.exit(faults ? 1 : 0);
