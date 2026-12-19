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
const ROUTES = { 2: "/discover" };
const n = Number(process.argv[2]);
const flag = process.argv[3] === "flag";
const { browser, page } = await openPhone({ scale: 2 });
await go(page, ROUTES[n]);
await sleep(3500);
await page.getByRole("button", { name: "Not now" }).first().tap({ timeout: 800 }).catch(() => {});
if (flag) { await page.evaluate((v) => { document.documentElement.dataset.r12 = v; }, String(n)); await sleep(600); }
const ok = printMockCheck(await checkMock(page, "body", { pixels: true }), `round 12, item ${n}, proposed`);
const dir = path.join(HERE, "one-by-one");
await page.screenshot({ path: path.join(dir, `${String(n).padStart(2, "0")}-after.jpg`), type: "jpeg", quality: 85 });
await browser.close();
process.exit(ok ? 0 : 1);
