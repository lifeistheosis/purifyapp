// Today on a computer, from its first frame (the overseer's note of 2026-12-18: "Make sure an emptied part never
// shows, not even for a moment on load"). At 10:00 (the band holds the Morning Rule) and at 19:00 (the Evening Rule):
//
//   1. asleep: the server's page as a reader sees it until the app's scripts wake it (scripts held back, styles
//      kept). The day's prayers keep their room unseen, the band is its dark ground (no picture, no minutes, no
//      Begin), and the Church's day stands in the row's shape;
//   2. woken: every block stands where it stood asleep, so nothing moved when the day landed;
//   3. every frame from the first paint: no part of the day shown empty, no prayer shown both in the band and in
//      its column, and no picture in the band but the hour's own.
//
// node docs/plans/v2.1/suggestions/designs-2/first-frame.mjs [base]   (a dev server or `npm run start`; exits 1 on a fault)
import { createRequire } from "node:module";
import { join } from "node:path";

const { chromium } = createRequire(join(process.cwd(), "package.json"))("playwright");
const BASE = process.argv[2] ?? "http://localhost:3123";

const shown = (el) => {
  if (!el) return false;
  const cs = getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden") return false;
  for (let p = el.parentElement; p; p = p.parentElement) if (getComputedStyle(p).display === "none") return false;
  return true;
};

/** Runs in the page, on every animation frame from the first. */
function sampler(shownSrc) {
  const shown = new Function(`return (${shownSrc})`)();
  const frames = [];
  window.__frames = frames;
  const tick = () => {
    const band = document.querySelector("[data-today-band-head]");
    if (band) {
      const img = band.querySelector("img");
      const begin = band.querySelector("a[href]");
      const parts = [...document.querySelectorAll('section[aria-labelledby^="day-part-"]')].filter(shown);
      const rows = (s) => [...s.querySelectorAll("li")].filter(shown);
      const beginHref = shown(begin) ? begin.getAttribute("href") : null;
      frames.push({
        emptied: parts.filter((s) => rows(s).length === 0).map((s) => s.getAttribute("aria-labelledby")),
        twice: beginHref ? parts.flatMap(rows).filter((li) => li.querySelector("a")?.getAttribute("href") === beginHref).length : 0,
        img: shown(img) ? img.getAttribute("src") : null,
      });
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** The page's blocks on a computer, top and height, in the order they stand. */
const blocks = () => {
  const grid = document.querySelector("[data-today-band-head]")?.closest(".lg\\:grid");
  const out = [];
  const walk = (el) => {
    for (const c of el.children) {
      const cs = getComputedStyle(c);
      if (cs.display === "contents") walk(c);
      else if (cs.display !== "none") {
        const r = c.getBoundingClientRect();
        out.push({ top: Math.round(r.top + scrollY), h: Math.round(r.height) });
      }
    }
  };
  if (grid) walk(grid);
  return out.sort((a, b) => a.top - b.top);
};

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const faults = [];
for (const [hour, iso, held] of [
  ["10:00", "2026-12-18T10:00:00Z", "/prayers/morning"],
  ["19:00", "2026-12-18T19:00:00Z", "/prayers/evening"],
]) {
  const open = async (wake) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "UTC" });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date(iso));
    if (wake) await page.addInitScript(sampler, shown.toString());
    else await page.route("**/*", (r) => (r.request().resourceType() === "script" ? r.abort() : r.continue()));
    await page.goto(`${BASE}/prayers/today`, { waitUntil: "load", timeout: 240000 });
    if (wake) await page.waitForFunction(() => (document.querySelector("[data-today-band-head] h2")?.textContent ?? "").trim().length > 1, null, { timeout: 120000 });
    await page.waitForTimeout(wake ? 2500 : 800);
    return { ctx, page };
  };

  const asleep = await open(false);
  const a = await asleep.page.evaluate((shownSrc) => {
    const shown = new Function(`return (${shownSrc})`)();
    const band = document.querySelector("[data-today-band-head]");
    const grid = document.querySelector('section[aria-labelledby^="day-part-"]')?.parentElement;
    return {
      picture: band?.querySelector("img") !== null,
      begin: shown(band?.querySelector("a[href]")),
      partsShown: [...document.querySelectorAll('section[aria-labelledby^="day-part-"]')].filter(shown).length,
      gridH: grid ? Math.round(grid.getBoundingClientRect().height) : 0,
      bonesInRow: getComputedStyle(document.querySelector("[data-church-bones]") ?? document.body).display === "grid",
    };
  }, shown.toString());
  const blocksAsleep = await asleep.page.evaluate(blocks);
  await asleep.ctx.close();

  const woken = await open(true);
  const frames = await woken.page.evaluate(() => window.__frames);
  const blocksWoken = await woken.page.evaluate(blocks);
  await woken.ctx.close();

  const last = frames[frames.length - 1];
  const bad = frames.filter((f) => f.emptied.length || f.twice || (f.img && f.img !== last.img));
  const moved = blocksAsleep.slice(0, -1).filter((b, i) => !blocksWoken[i] || Math.abs(blocksWoken[i].top - b.top) > 1);
  console.log(
    `${hour} asleep: picture ${a.picture ? "DRAWN" : "none"}, Begin ${a.begin ? "SHOWN" : "unseen"}, parts shown ${a.partsShown}, ` +
      `room kept ${a.gridH}px, Church's day in the row's shape ${a.bonesInRow ? "yes" : "NO"}`,
  );
  console.log(`${hour} woken: ${frames.length} frames from the first paint, ${bad.length} with a fault; blocks moved ${moved.length}; holds ${held}`);
  if (a.picture || a.begin || a.partsShown || !a.gridH || !a.bonesInRow) faults.push(`${hour}: the first frame shows what the clock decides`);
  if (bad.length) faults.push(`${hour}: ${bad.length} frames with an emptied part, a prayer twice or a guessed picture`);
  if (moved.length) faults.push(`${hour}: ${moved.length} blocks moved when the app woke`);
}
await browser.close();
console.log(faults.length ? `FAULTS:\n  ${faults.join("\n  ")}` : "no fault on any frame");
process.exit(faults.length ? 1 : 0);
