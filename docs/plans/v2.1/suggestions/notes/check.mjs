// checkMock on a drawing, on the seven palettes a reader can wear.
//
//   node docs/plans/v2.1/suggestions/notes/check.mjs <port> <selector> <name>=<kind>:<path>@<day> ...
//
// Several at once in several commands: each takes about twenty seconds, longer over many pictures.
import { createRequire } from "node:module";

import { checkMock, printMockCheck } from "../../../../../scripts/mock-check.mjs";

import { open, parse } from "./shoot.mjs";

const require = createRequire(new URL("../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const [port, selector, ...specs] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let failed = 0;
for (const spec of specs) {
  const one = parse(spec);
  const { ctx, page } = await open(browser, port, one, { deviceScaleFactor: 1 });
  const ok = printMockCheck(await checkMock(page, selector, { pixels: true }), one.name);
  console.log(`== ${one.name}: ${ok ? "PASS" : "FAIL"}`);
  if (!ok) failed++;
  await ctx.close();
}
await browser.close();
process.exitCode = failed ? 1 : 0;
