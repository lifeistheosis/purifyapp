// Run from the repository: node docs/plans/shop/product-editor/walk-variants.mjs (a dev server on :3123). An ES module, as the
// other drawings' scripts, so the lint's rule against require() holds here too.
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const run = async (variant) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark', deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.goto('http://localhost:3123/admin/product-editor-preview', { waitUntil: 'load', timeout: 180000 });
    const d = p.getByRole('dialog'); await d.waitFor();
    await d.getByRole('tab', { name: 'Edit' }).or(d.getByRole('button', { name: 'Edit', exact: true })).first().tap();
    await p.waitForTimeout(1500);
    const price = d.getByLabel('Price', { exact: true });
    const target = variant === 'B' ? d.getByLabel('Subtitle') : d.getByLabel('Linked pages');
    if (variant === 'A' || variant === 'B') { await price.tap(); await price.fill('60'); }
    if (variant === 'D') { await price.tap(); await p.keyboard.press('Control+A'); await p.keyboard.type('60'); }
    await p.waitForTimeout(300);
    await target.tap(); await p.waitForTimeout(150);
    await target.pressSequentially('saint');
    const v = await target.inputValue();
    await ctx.close();
    return v;
  };
  for (const v of ['A', 'B', 'C', 'D']) {
    const out = [];
    for (let i = 0; i < 3; i++) out.push(JSON.stringify(await run(v)));
    console.log(v, out.join(' '));
  }
  await b.close();
})();
