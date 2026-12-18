// Run from the repository: node docs/plans/shop/product-editor/walk.mjs (a dev server on :3123). An ES module, as the
// other drawings' scripts, so the lint's rule against require() holds here too.
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const results = [];
const check = (name, ok, detail = '') => { results.push([ok, name, detail]); };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [label, opts] of [
    ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
    ['computer', { viewport: { width: 1280, height: 860 } }],
  ]) {
    const touch = label === 'phone';
    const ctx = await b.newContext({ ...opts, colorScheme: 'dark', deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    const tap = async (loc) => (touch ? loc.tap() : loc.click());
    await p.goto('http://localhost:3123/admin/product-editor-preview', { waitUntil: 'load', timeout: 180000 });
    await p.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    const d = p.getByRole('dialog'); await d.waitFor();
    await tap(d.getByRole('tab', { name: 'Edit' }).or(d.getByRole('button', { name: 'Edit', exact: true })).first());
    await p.waitForTimeout(2500);
    const bar = d.locator('[data-save-bar]');
    await p.evaluate(() => { window.__log = []; const name = (t) => (t.getAttribute && (t.getAttribute('aria-label') || (t.labels && t.labels[0] && t.labels[0].innerText.split('\n')[0]))) || t.tagName; document.addEventListener('focusin', (e) => window.__log.push('focus ' + name(e.target)), true); document.addEventListener('input', (e) => window.__log.push('input ' + name(e.target) + '=' + JSON.stringify(e.target.value).slice(0, 30)), true); window.addEventListener('keydown', (e) => { if (e.key.length === 1 && window.__log.filter(x => x.startsWith('key')).length < 4) window.__log.push('key ' + e.key + ' on ' + name(e.target) + (e.defaultPrevented ? ' PREVENTED' : '') + ' ro=' + e.target.readOnly + ' dis=' + e.target.disabled); }); window.addEventListener('beforeinput', (e) => { if (window.__log.filter(x => x.startsWith('before')).length < 3) window.__log.push('beforeinput ' + e.inputType + ' on ' + name(e.target) + (e.defaultPrevented ? ' PREVENTED' : '')); }); });
    try {
      check(`${label}: no Save before a change`, (await bar.count()) === 0);
      const title = d.getByLabel('Title', { exact: true });
      const was = await title.inputValue();
      await tap(title); await title.fill(was + ', wood'); await p.waitForTimeout(300);
      check(`${label}: Save comes up on a change`, (await bar.count()) === 1 && (await bar.innerText()).includes('Not saved yet'));
      await tap(bar.getByRole('button', { name: 'Discard' })); await p.waitForTimeout(400);
      check(`${label}: Discard undoes it, in place`, (await bar.count()) === 0 && (await d.getByLabel('Title', { exact: true }).inputValue()) === was);
      // price and its note
      const price = d.getByLabel('Price', { exact: true });
      // Typed key by key, as a person does (the harness's instant fill on a number field drops the next text box's
      // keys in Chromium's touch emulation; typed, it does not: walk-variants.mjs).
      await tap(price); await p.keyboard.press('Control+A'); await p.keyboard.type('60'); await p.waitForTimeout(300);
      const note = await d.locator('[data-section="price"] p').innerText();
      check(`${label}: the price's note follows it`, /Keeps \d+%/.test(note), note);
      // linked pages: a new line stays while it is written
      const linked = d.getByLabel('Linked pages');
      await tap(linked); await p.waitForTimeout(150); // a finger's tap, then the keys: a person cannot type in the same instant
      await linked.type('saint | st-nicholas');
      await p.keyboard.press('Enter'); await linked.type('feast | pascha');
      const typed = await linked.inputValue();
      await d.getByLabel('Title', { exact: true }).focus(); await p.waitForTimeout(200);
      const kept = await linked.inputValue();
      check(`${label}: linked pages keep a new line`, typed === 'saint | st-nicholas\nfeast | pascha' && kept === typed, JSON.stringify(kept));
      if (!(typed === 'saint | st-nicholas\nfeast | pascha' && kept === typed)) console.log('  log:', JSON.stringify((await p.evaluate(() => window.__log)).slice(-14)));
      // cost in dollars and the profit line
      const cost = d.locator('[data-section="sourcing"]').getByLabel('Cost');
      await tap(cost); await cost.fill('20'); await p.waitForTimeout(200);
      const econ = await d.locator('[data-economics]').innerText();
      check(`${label}: cost in dollars drives the profit line`, econ.includes('Profit $40.00'), econ);
      // ships in
      const lo = d.getByLabel('Ships in, at least (days)'), hi = d.getByLabel('Ships in, at most (days)');
      await tap(lo); await lo.fill('10'); await tap(hi); await hi.fill('20');
      check(`${label}: ships in takes both days`, (await lo.inputValue()) === '10' && (await hi.inputValue()) === '20');
      // status select
      await tap(d.getByRole('combobox', { name: 'Listing status' })); await p.waitForTimeout(300);
      const opt = p.getByRole('option', { name: /Draft/ }).first();
      const opened = await opt.isVisible();
      if (opened) await tap(opt); await p.waitForTimeout(300);
      check(`${label}: status opens and changes`, opened && (await d.getByRole('combobox', { name: 'Listing status' }).innerText()).includes('Draft'));
      // photo tools on the picked photo
      await tap(d.getByRole('button', { name: /^Photo 2/ }).first()); await p.waitForTimeout(300);
      const later = d.locator('[data-photo-actions]').getByRole('button', { name: 'Later' });
      await tap(later); await p.waitForTimeout(400);
      check(`${label}: a picked photo moves with Later`, (await d.getByRole('button', { name: /^Photo 3/ }).count()) >= 1 && (await d.locator('[data-photo-actions]').getByRole('button', { name: 'Later' }).isDisabled()));
      // a type's On sale toggles
      const onSale = d.locator('[data-type-cards] li').first().getByRole('button', { name: 'On sale' });
      await tap(onSale); const off = await onSale.getAttribute('aria-pressed'); await tap(onSale); const on = await onSale.getAttribute('aria-pressed');
      check(`${label}: a type's On sale turns off and on`, off === 'false' && on === 'true');
      // representative
      const rep = d.getByRole('checkbox', { name: /Representative photos/ });
      await tap(rep); check(`${label}: representative photos ticks`, await rep.isChecked());
      // size chart in place, and back with the chart among the photos
      await tap(d.getByRole('button', { name: 'Make a size chart' })); await p.waitForTimeout(500);
      const maker = d.locator('[data-size-chart]');
      check(`${label}: the size chart opens in the editor's place`, (await maker.isVisible()) && (await d.locator('[data-product-editor]').count()) === 0 && (await bar.count()) === 0);
      await maker.getByLabel('Width').fill('9.4'); await maker.getByLabel('Height').fill('12.4'); await p.waitForTimeout(2500);
      await tap(maker.getByRole('button', { name: 'Replace photo 3' }));
      await tap(maker.getByRole('button', { name: 'Save the size chart' })); await p.waitForTimeout(1500);
      const back = (await d.locator('[data-product-editor]').count()) === 1;
      const third = back ? await d.locator('[data-photos] ul img').nth(2).getAttribute('src') : '';
      check(`${label}: saved, it returns to the listing with the chart in that photo's place`, back && String(third).startsWith('blob:') && (await bar.count()) === 1, String(third).slice(0, 30));
      // back without saving
      await tap(d.getByRole('button', { name: 'Make a size chart' })); await p.waitForTimeout(300);
      await tap(d.getByRole('button', { name: 'Back to the listing' })); await p.waitForTimeout(300);
      check(`${label}: Back to the listing returns`, (await d.locator('[data-product-editor]').count()) === 1);
      // video
      // The video is a square among the photos: picked, its tools stand where a photo's would.
      await tap(d.getByRole('button', { name: "The listing's video" })); await p.waitForTimeout(300);
      check(`${label}: the picked video shows Watch and Remove`, (await d.locator('[data-video-actions]').getByRole('link', { name: 'Watch' }).count()) === 1);
      await tap(d.locator('[data-video-actions]').getByRole('button', { name: 'Remove the video' })); await p.waitForTimeout(300);
      check(`${label}: the video comes off`, (await d.getByRole('button', { name: "The listing's video" }).count()) === 0);
      // Dimensions as fields: a preset fills them, and the line is written in the house form.
      const dims = d.locator('[data-dims]');
      const chip = dims.getByRole('button', { name: /×/ }).first();
      if (await chip.count()) {
        await tap(chip); await p.waitForTimeout(200);
        check(`${label}: a size preset fills the fields`, (await dims.getByLabel(/^Width/).inputValue()) !== '');
      }
      await tap(dims.getByLabel(/^Width/)); await p.waitForTimeout(120); await dims.getByLabel(/^Width/).fill('12.4');
      await tap(dims.getByLabel(/^Height/)); await p.waitForTimeout(120); await dims.getByLabel(/^Height/).fill('9.4');
      await tap(dims.getByRole('button', { name: 'in', exact: true })); await p.waitForTimeout(200);
      check(`${label}: the unit switches`, (await dims.getByRole('button', { name: 'in', exact: true }).getAttribute('aria-pressed')) === 'true');
      // A material preset fills its field.
      const mat = d.getByRole('group', { name: 'Materials, one tap' }).getByRole('button').first();
      const matWords = await mat.innerText();
      await tap(mat); await p.waitForTimeout(200);
      check(`${label}: a material preset fills the field`, (await d.getByLabel('Materials', { exact: true }).inputValue()) === matWords);
      // nothing wider than the screen
      const wide = await p.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth, ...[...document.querySelectorAll('[role=dialog] *')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'auto').map(e => e.className.slice(0, 40))]);
      check(`${label}: no sideways scroll`, wide[0] <= wide[1], JSON.stringify(wide.slice(0, 4)));
      // save
      await tap(bar.getByRole('button', { name: 'Save product' })); await p.waitForTimeout(800);
      check(`${label}: Save goes through with no error`, (await d.locator('p.text-detail').filter({ hasText: /fail|Pick/ }).count()) === 0);
    } catch (e) { check(`${label}: walk stopped`, false, e.message.split('\n')[0]); }
    check(`${label}: no page errors`, errs.length === 0, errs.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await b.close();
  for (const [ok, n, dt] of results) console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${dt && !ok ? '  -> ' + dt : ''}`);
  console.log(results.filter(r => r[0]).length + '/' + results.length + ' pass');
})();
