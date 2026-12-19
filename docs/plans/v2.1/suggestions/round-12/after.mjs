// Round 12: each item's proposed screen, beside today's (his word, 2026-12-19: "make it and then
// show both", then "from this point on make the 2nd version made and then send both for all of
// them"). Drawn on the native export built with the held change (round-12/item-NN.patch applied),
// held to checkMock, then set beside today's picture.
//   node docs/plans/v2.1/suggestions/round-12/after.mjs <item> [flag]
// A flag sets html[data-r12] to the item, for the changes held behind it (one build, many items:
// without the flag the page draws as today, so "now" and "proposed" come from the same build).
import path from "node:path";
import fs from "node:fs";
import { checkMock, openPhone, printMockCheck } from "../../../../../scripts/mock-check.mjs";
import { go } from "../../../../../scripts/lib/shell-server.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// clip: "screen" (the phone's screen), "full" (the whole page, the floating bars left out as in
// annotate.mjs), or [x, y, width, height] on the page. Item 2 was drawn before the switch (its own patch).
const SPECS = {
  2: { route: "/discover", clip: "screen" },
  3: { route: "/bible", clip: [0, 550, 390, 760], hideBars: true },
  4: { route: "/prayers/morning", scrollThrough: true, clip: [0, 0, 390, 750] },
  5: { route: "/prayers", clip: "full", hideBars: true },
  6: { route: "/prayers", clip: [0, 1800, 390, 640], hideBars: true },
  7: { route: "/settings", clip: "screen" },
  8: { route: "/whats-new", clip: "full", hideBars: true },
};
const n = Number(process.argv[2]);
const flag = process.argv[3] === "flag";
const spec = SPECS[n];
const { browser, page } = await openPhone({ scale: 2 });
await go(page, spec.route);
await sleep(3500);
await page.getByRole("button", { name: "Not now" }).first().tap({ timeout: 800 }).catch(() => {});
if (spec.scrollThrough) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await sleep(150); }
  await sleep(800); await page.evaluate(() => window.scrollTo(0, 0)); await sleep(800);
}
if (flag) { await page.evaluate((v) => { document.documentElement.dataset.r12 = v; }, String(n)); await sleep(800); }
// checkMock reads the page as the phone shows it, bars and all.
const ok = printMockCheck(await checkMock(page, "body", { pixels: true }), `round 12, item ${n}, proposed`);
if (spec.hideBars) {
  await page.evaluate(() => {
    for (const e of document.querySelectorAll("body *")) {
      const st = getComputedStyle(e);
      if (st.position === "fixed" && e.getBoundingClientRect().top > window.innerHeight / 2) e.style.visibility = "hidden";
    }
  });
}
const file = path.join(HERE, "one-by-one", `${String(n).padStart(2, "0")}-after.jpg`);
if (spec.clip === "screen") await page.screenshot({ path: file, type: "jpeg", quality: 85 });
else {
  const [x, y, w, h] = spec.clip === "full" ? [0, 0, 390, await page.evaluate(() => document.documentElement.scrollHeight)] : spec.clip;
  await page.screenshot({ path: file, type: "jpeg", quality: 85, clip: { x, y, width: w, height: h }, fullPage: true });
}
await browser.close();
process.exit(ok ? 0 : 1);
