// Prayers on a phone, each thing once: drawn for his yes (2.0). His pick of 2026-11-29 for the
// computer's Prayers, "Each thing once" (his rule of 2026-11-22: a thing that stands twice keeps
// its fuller place and leaves the other), carried to the phone, as docs/plans/v2.0/
// prayers-computer.md said it would be, put to him first. His word for this drawing, 2026-12-05:
// "yes draw the prayers fix after 103".
//
// Drawn from the app's own export, nothing by hand. The phone's page is the export's /prayers/ at
// 390 by 844, opened as the apps open it (scripts/lib/shell-server.mjs). The export draws the
// computer's page beside the phone's, hidden, and that page is already built with the cut
// (components/prayers/PrayersDesktop.tsx), so the phone's "after" takes from it the app's own
// render of each part with the cut's own props:
//
//   Pray now                  <PrayNow variant="mobile" leaveOut={["jesus-prayer"]} />
//   the names under the rule  the Link holding <NamesYouCarry />, as the computer draws it
//   the prayer book           <PrayerBookContents hourNow={hourNow} leaveOut={ABOVE_THE_BOOK} />
//
// and the rest is the phone's own: the All prayers row leaves, Your rule's tile leaves, and the
// Hours' tile stands two rows tall beside the other two (row-span-2, a class the export carries).
// checkMock is run on the "after" (contrast on every palette with the pixels under words on
// pictures, 44px targets, stripes, sparkle, rays, em dashes, mirroring, cut words).
//
//   node docs/plans/v2.0/prayers-phone/draw.mjs <folder> [export=out]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { BY_EYE, checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { NATIVE_UA, ORIGIN, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "prayers-phone-stills");
const EXPORT = path.resolve(process.argv[3] ?? "out");
fs.mkdirSync(OUT, { recursive: true });

// 13:00 on 5 December 2026, in the Sixth Hour: the Hours lit with the Crucifixion, Pray now at midday.
const AT = new Date("2026-12-05T13:00:00Z");

// The app's own sans, from the export's stylesheets, for the drawing's two lines of words.
const css = fs
  .readdirSync(path.join(EXPORT, "_next/static/chunks"))
  .filter((f) => f.endsWith(".css"))
  .map((f) => fs.readFileSync(path.join(EXPORT, "_next/static/chunks", f), "utf8"))
  .join("\n");
const faces = (css.match(/@font-face\{font-family:DM Sans;[^}]*\}/g) ?? []).map((f) => f.replaceAll("url(../media/", "url(/_next/static/media/")).join("\n");
if (!faces) throw new Error("the export's stylesheets hold no DM Sans");

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = false;
try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    userAgent: NATIVE_UA,
    reducedMotion: "reduce",
    timezoneId: "UTC",
  });
  await ctx.clock.setFixedTime(AT);
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
    } catch {}
  });
  await serveLikeTheShell(ctx, EXPORT, {});
  // Registered after the shell's, so it answers first: the drawing's own page and its two stills.
  await ctx.route(`${ORIGIN}/__drawing/**`, (route) => {
    const name = path.basename(new URL(route.request().url()).pathname);
    if (name === "page.html") return route.fulfill({ contentType: "text/html", body: drawingPage() });
    return route.fulfill({ path: path.join(OUT, name), contentType: "image/png" });
  });

  const page = await ctx.newPage();
  await go(page, "/prayers/");
  await settle(page);

  // Before: the page as it is, with what leaves faded.
  const faded = await page.evaluate(() => {
    const phone = (sel) => [...document.querySelectorAll(sel)].filter((el) => !el.closest("[data-prayers-desktop]"));
    const prayNow = phone("section").find((s) => s.querySelector("h2")?.textContent.trim() === "Pray now");
    const leaves = [
      ...phone('section[aria-labelledby="prayers-all"]'),
      ...(prayNow ? [...prayNow.querySelectorAll("li")].filter((li) => li.querySelector('a[href^="/prayers/learning/jesus-prayer"]')) : []),
      ...phone('[data-practices] a[href^="/prayers/personal"]'),
      ...phone('section[aria-labelledby="prayers-book"] a[href^="/prayers/hours"]'),
      ...phone('section[aria-labelledby="prayers-book"] a[href^="/prayers/akathists"]'),
    ].filter((el) => el.getBoundingClientRect().height > 0);
    for (const el of leaves) el.style.opacity = "0.22";
    return leaves.map((el) => el.getAttribute("aria-labelledby") ?? el.getAttribute("href") ?? el.textContent.trim().slice(0, 30));
  });
  console.log("faded:", faded.join(" | "));
  await page.screenshot({ path: path.join(OUT, "now.png"), fullPage: true });

  // After: each thing once.
  const cut = await page.evaluate(() => {
    const phone = (sel) => [...document.querySelectorAll(sel)].filter((el) => !el.closest("[data-prayers-desktop]"));
    const desk = (sel) => document.querySelector(`[data-prayers-desktop] ${sel}`);
    const done = [];
    for (const el of document.querySelectorAll("[style]")) if (el.style.opacity === "0.22") el.style.opacity = "";
    // All prayers: its five stand in the book and on the tiles.
    for (const s of phone('section[aria-labelledby="prayers-all"]')) {
      s.remove();
      done.push("all prayers row");
    }
    // Pray now, without the Jesus Prayer: the computer's own render of it. It is the first section
    // under the head now, so it sits as All prayers sat, with no margin of its own above it.
    const prayNow = phone("section").find((s) => s.querySelector("h2")?.textContent.trim() === "Pray now");
    const deskNow = desk('section[aria-labelledby="prayers-now"] .mt-3');
    if (prayNow && deskNow) {
      prayNow.querySelector(".mt-3").replaceChildren(...[...deskNow.children].map((c) => c.cloneNode(true)));
      prayNow.classList.remove("mt-10");
      done.push("pray now");
    }
    // The names a reader carries, under the rule, as on the computer.
    const rule = phone('section[aria-labelledby="rule-today"]')[0];
    const names = [...document.querySelectorAll('[data-prayers-desktop] a[href^="/prayers/personal"]')].find((a) => a.classList.contains("mx-5"));
    if (rule && names) {
      rule.after(names.cloneNode(true));
      done.push("names under the rule");
    }
    // Practices: Your rule's tile leaves; the Hours stand two rows tall. The export's stylesheet has no
    // row-span-2 yet (no page uses it), so the drawing sets what the class would: grid-row: span 2.
    phone('[data-practices] a[href^="/prayers/personal"]').forEach((a) => a.remove());
    const hours = phone('[data-practices] a[href^="/prayers/hours"]')[0];
    if (hours) {
      hours.style.gridRow = "span 2 / span 2";
      done.push("three tiles");
    }
    // The prayer book without the Hours, the Akathists and the Jesus Prayer: the computer's own render of it.
    const book = phone('section[aria-labelledby="prayers-book"]')[0];
    const deskBook = desk('section[aria-labelledby="prayers-book-wide"] .min-w-0');
    if (book && deskBook) {
      book.querySelector(".mt-3").replaceChildren(...[...deskBook.children].map((c) => c.cloneNode(true)));
      done.push("book");
    }
    return done;
  });
  console.log("cut:", cut.join(" | "));
  await settle(page);
  await page.screenshot({ path: path.join(OUT, "after.png"), fullPage: true });
  const result = await checkMock(page, "body", { pixels: true });
  ok = printMockCheck(result, "390: Prayers, each thing once");
  console.log("\nBy eye:");
  for (const line of BY_EYE) console.log(`  - ${line}`);

  // The drawing: the two stills side by side, in the app's sans on a plain dark ground.
  const sheet = await ctx.newPage();
  await sheet.setViewportSize({ width: 852, height: 900 });
  await sheet.goto(`${ORIGIN}/__drawing/page.html`, { waitUntil: "load" });
  await sheet.evaluate(() => document.fonts.ready);
  await sheet.screenshot({ path: path.join(OUT, "drawing.jpg"), fullPage: true, type: "jpeg", quality: 84 });
} finally {
  await browser.close();
}
console.log(JSON.stringify({ ok, out: OUT }));

/**
 * Every picture on the phone's page asked for and arrived, below the fold too, and the words in their
 * face. Then what is fixed to the screen's foot (the tab bar) is set at the page's foot, where a whole
 * page's still shows it, and not over the middle of the page where the first screen ended.
 */
async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const step = Math.round(innerHeight * 0.6);
    for (let y = 0; y < document.scrollingElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 160));
    }
    scrollTo(0, 0);
  });
  await page
    .waitForFunction(
      () =>
        [...document.images]
          .filter((i) => !i.closest("[data-prayers-desktop]") && i.getBoundingClientRect().width > 0)
          .every((i) => i.complete && i.naturalWidth > 0),
      null,
      { timeout: 30000 },
    )
    .catch(async () => {
      const late = await page.evaluate(() =>
        [...document.images]
          .filter((i) => !i.closest("[data-prayers-desktop]") && i.getBoundingClientRect().width > 0 && !(i.complete && i.naturalWidth > 0))
          .map((i) => i.currentSrc || i.src),
      );
      console.log(`note: not arrived in 30 s: ${late.join(", ")}`);
    });
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    // Back to the screen's foot first, if an earlier pass moved it, so the page's height is its own.
    for (const el of document.querySelectorAll("[data-draw-foot]")) {
      el.style.position = el.style.top = el.style.bottom = "";
      el.removeAttribute("data-draw-foot");
    }
    scrollTo(0, 0);
    const H = document.scrollingElement.scrollHeight;
    const feet = [...document.querySelectorAll("body *")].filter((el) => {
      if (getComputedStyle(el).position !== "fixed" || el.closest("[data-prayers-desktop]")) return false;
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top >= innerHeight / 2;
    });
    for (const el of feet) {
      const want = H - (innerHeight - el.getBoundingClientRect().top);
      el.setAttribute("data-draw-foot", "");
      el.style.position = "absolute";
      el.style.bottom = "auto";
      el.style.top = `${want}px`;
      // Its box may not be the page's: set it again by what it missed by.
      const off = el.getBoundingClientRect().top + scrollY - want;
      if (off) el.style.top = `${want - off}px`;
    }
  });
}

function drawingPage() {
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Prayers, each thing once</title>
<style>
${faces}
:root { color-scheme: dark; }
body { margin: 0; background: #101113; color: #ecebe8; font-family: "DM Sans", system-ui, sans-serif; }
.wrap { padding: 26px 24px 30px; width: max-content; }
h1 { margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -0.01em; }
p { margin: 6px 0 20px; font-size: 14px; color: #b9b7b2; }
.cols { display: flex; gap: 24px; align-items: flex-start; }
h2 { margin: 0 0 10px; font-size: 15px; font-weight: 600; }
h2 span { font-weight: 400; color: #b9b7b2; }
img { display: block; width: 390px; border-radius: 26px; box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12); }
</style>
<div class="wrap">
  <h1>Prayers on a phone: each thing once</h1>
  <p>The app's own page, 390 wide, at the Sixth Hour. Your pick for the computer, on the phone.</p>
  <div class="cols">
    <div><h2>Now <span>(faded: leaves)</span></h2><img src="now.png" alt=""></div>
    <div><h2>Each thing once</h2><img src="after.png" alt=""></div>
  </div>
</div>`;
}
