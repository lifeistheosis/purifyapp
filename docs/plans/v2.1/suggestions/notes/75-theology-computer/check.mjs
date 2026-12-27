// checkMock with pixels on a page of these two notes, on the seven palettes a reader can wear.
//
//   node docs/plans/v2.1/suggestions/notes/75-theology-computer/check.mjs <port> <selector> <path> <width[xheight]> ...
//
// The reader's state, the language and the app are set as in look.mjs: STEPS, WALK, LOCALE, APP.
import { createRequire } from "node:module";

import { checkMock, printMockCheck } from "../../../../../../scripts/mock-check.mjs";

import { openAt } from "./look.mjs";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const [port, selector, path, ...sizes] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let failed = 0;
for (const size of sizes) {
  const [w, h] = size.split("x").map(Number);
  const { ctx, page } = await openAt(browser, port, path, w, h);
  const ok = printMockCheck(await checkMock(page, selector, { pixels: true }), `${path} ${size}`);
  console.log(`== ${path} ${size}: ${ok ? "PASS" : "FAIL"}`);
  if (!ok) failed++;
  await ctx.close();
}
await browser.close();
process.exitCode = failed ? 1 : 0;
