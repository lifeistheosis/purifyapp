// How high the Fathers' sheet rests: on a chapter's first tap, and on the next.
//   node fathers-height.mjs            the export in out/
//   READER_OUT=<an export made with patches/fathers-height.patch> node fathers-height.mjs
// Each page is opened anew, and its first tap comes at once, as a reader's can: before the notes are read ahead.
import { phone, tap, bring, browser } from "../phone.mjs";
const places = [["john", 1], ["matthew", 5], ["romans", 8]];
const top = (p) => p.page.evaluate(() => { const e = document.querySelector("[data-sheet-panel]"); return e ? Math.round(100 * (1 - e.getBoundingClientRect().top / innerHeight)) : null; });
await Promise.all(places.map(async ([book, chapter]) => {
  const p = await phone(`/bible/${book}/${chapter}/`, { scale: 1, ready: "#v1" }), out = [];
  const marked = await p.page.evaluate(() => [...document.querySelectorAll("[data-verse]")].filter((v) => v.querySelector('button[aria-label^="Open commentary"]')).map((v) => v.id.slice(1)));
  for (const v of marked.slice(0, 2)) {
    await bring(p, `#v${v}`, 420);
    await tap(p, `#v${v} button[aria-label^="Open commentary"]`, { after: 1800 });
    out.push(`verse ${v}: ${await top(p)}% of the screen`);
    await p.page.keyboard.press("Escape"); await p.page.waitForTimeout(900);
  }
  console.log(`${book} ${chapter}, first tap ${out[0]}; next tap ${out[1]}; errors ${p.errors.length}`);
  await p.ctx.close();
}));
await browser.close();
