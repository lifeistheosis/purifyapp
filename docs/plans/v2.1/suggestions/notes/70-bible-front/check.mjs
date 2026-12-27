// The house's design check with pixels (scripts/mock-check.mjs) on the Bible's front page, on the seven palettes a reader can wear,
// and with axe the app's own check for readers who cannot see well (WCAG 2.1 AA, tests/smoke/_axe.ts).
//
//   node docs/plans/v2.1/suggestions/notes/70-bible-front/check.mjs <port> <screen> ...      a screen is written as in look.mjs
//   AXE=1 node docs/plans/v2.1/suggestions/notes/70-bible-front/check.mjs <port> <screen> ...
import { createRequire } from "node:module";

import { launch, openAt, root, some } from "./look.mjs";

const { checkMock, printMockCheck } = await import(new URL("scripts/mock-check.mjs", root));
const { AxeBuilder } = createRequire(new URL("package.json", root))("@axe-core/playwright");
const [port, ...specs] = process.argv.slice(2);
const browser = await launch();
let failed = 0;
await some(specs, +(process.env.TOGETHER ?? 2), async (spec) => {
  const t = Date.now();
  const { ctx, page } = await openAt(browser, port, spec);
  let ok;
  if (process.env.AXE) {
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    for (const v of violations) console.log("  ", spec, v.id, v.impact, v.nodes.length, v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | "));
    ok = !violations.length;
  } else ok = printMockCheck(await checkMock(page, ".bf", { pixels: true }), spec);
  console.log(`== ${process.env.AXE ? "axe" : "checkMock"} ${spec}: ${ok ? "PASS" : "FAIL"} (${Math.round((Date.now() - t) / 1000)} s)`);
  if (!ok) failed++;
  await ctx.close();
});
await browser.close();
process.exitCode = failed ? 1 : 0;
