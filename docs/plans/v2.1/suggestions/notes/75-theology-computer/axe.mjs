// The app's own check for readers who cannot see well (WCAG 2.1 AA, tests/smoke/_axe.ts) on these pages.
//   node docs/plans/v2.1/suggestions/notes/75-theology-computer/axe.mjs <port> <path> <width[xheight]> ...
import { createRequire } from "node:module";

import { openAt } from "./look.mjs";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const [port, path, ...sizes] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let failed = 0;
for (const size of sizes) {
  const [w, h] = size.split("x").map(Number);
  const { ctx, page } = await openAt(browser, port, path, w, h);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  console.log(`== ${path} ${size}: ${violations.length ? "FAIL" : "PASS"}`);
  for (const v of violations) console.log("  ", v.id, v.impact, v.nodes.length, v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | "));
  if (violations.length) failed++;
  await ctx.close();
}
await browser.close();
process.exitCode = failed ? 1 : 0;
