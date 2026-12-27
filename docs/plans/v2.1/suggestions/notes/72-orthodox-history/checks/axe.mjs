// axe.mjs <port> <path> ...   for readers who cannot see well: the rules of tests/smoke/_axe.ts (WCAG 2.1 AA), on a phone and on a computer
import { each, need, start, visit } from "./page.mjs";

const Axe = need("@axe-core/playwright").default;
const [port, ...paths] = process.argv.slice(2);
const b = await start();
let bad = 0;
await each(paths.flatMap((p) => [390, 1440].map((w) => [p, w])), async ([p, w]) => {
  const { ctx, page } = await visit(b, port, p, { w });
  await page.evaluate(() => Promise.race([Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]));
  const { violations } = await new Axe({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  if (violations.length) bad++;
  console.log(violations.length ? "BAD " : "pass", p, w, violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].target}`).join(" | "));
  await ctx.close();
}, 3);
await b.close(); process.exitCode = bad ? 1 : 0;
