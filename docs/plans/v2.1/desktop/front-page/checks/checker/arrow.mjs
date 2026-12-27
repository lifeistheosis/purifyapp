// The round arrow under the opening, by the mouse and by Enter: node arrow.mjs <base>
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright'); const base = process.argv[2];
const b = await chromium.launch();
for (const [width, height] of [[1440, 900], [820, 1180], [844, 390]]) {
  const p = await b.newPage({ viewport: { width, height } }); await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  const arrow = p.locator('button[aria-label="Continue"]').first(); const at = () => p.evaluate(() => Math.round(scrollY)); const said = [];
  if (!(await arrow.isVisible().catch(() => false))) { console.log(`${width}x${height}: no arrow to press`); await p.close(); continue; }
  await arrow.click(); await p.waitForTimeout(1800); said.push(`mouse 0 -> ${await at()}`);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500); await arrow.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(1500); said.push(`Enter 0 -> ${await at()}`);
  console.log(`${width}x${height}: ${said.join(', ')}`); await p.close();
}
await b.close();
