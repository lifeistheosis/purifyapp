// kit.mjs <tag> [look,...] : the pieces by name on one page, in the app itself (system-pieces.css, 9b), as a picture in each look asked for, and then checkMock with pixels on it in all 22.
// A specimen for the chats that draw, never a screen. Copy a piece's markup from here.
import fs from "node:fs"; import { launch, openApp, shot, PICS, TREE } from "./lib.mjs"; const { checkMock, EVERY } = await import(`${TREE}/scripts/mock-check.mjs`);
const [tag, looks = "default,parchment,rose"] = process.argv.slice(2); const b = await launch();
const svg = (d, s = 22) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ON = svg('<path d="m9 6 6 6-6 6"/>', 20), YES = svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 16), FIND = svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>'), BOOK = svg('<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Zm0 0v13"/>'), MOON = svg('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>');
const ICON = fs.readdirSync(`${process.env.APP_OUT ?? `${TREE}/out`}/saints/icons`).find((f) => /anthony-the-great.*\.(webp|avif|jpg)$/.test(f));
export const KIT = `
<section style="display:grid;gap:34px;padding:12px 21px 40px">
 <div><h2 class="ui-heading">Heading, 22</h2><p class="ui-line">And at most one quiet line, 15</p></div>
 <div class="ui-card"><h2 class="ui-heading">A card</h2><p class="ui-text" style="margin-top:6px">What is read on it stands at 17, on the card's own color.</p><p class="ui-caption" style="margin-top:6px">A caption, 13</p><button type="button" class="ui-quiet" style="margin-top:17px">Quiet button</button></div>
 <div class="ui-group">
  <button type="button" class="ui-row">${BOOK}<span class="ui-words">A row</span>${ON}</button>
  <button type="button" class="ui-row"><img class="ui-plate" alt="" style="object-position:50% 9%" src="/saints/icons/${ICON}"><span class="ui-words">A row with an icon<small>And its second line, 15</small></span>${ON}</button>
  <div class="ui-row">${MOON}<span class="ui-words" id="k-s">A switch</span><button type="button" role="switch" aria-checked="true" aria-labelledby="k-s" class="ui-switch"></button></div>
  <div class="ui-row">${MOON}<span class="ui-words" id="k-t">A switch, off</span><button type="button" role="switch" aria-checked="false" aria-labelledby="k-t" class="ui-switch"></button></div>
  <button type="button" role="checkbox" aria-checked="true" class="ui-row"><span class="ui-check" data-on>${YES}</span><span class="ui-words">Chosen: filled, with a check</span></button>
  <button type="button" role="checkbox" aria-checked="false" class="ui-row"><span class="ui-check">${YES}</span><span class="ui-words">Not chosen</span></button>
 </div>
 <div style="display:flex;flex-wrap:wrap;gap:13px"><button type="button" class="ui-full">Full button</button><button type="button" class="ui-full" disabled>Not ready</button></div>
 <div role="group" aria-label="A choice" class="ui-choice"><button type="button" aria-pressed="true">Pray</button><button type="button" aria-pressed="false">Talk</button><button type="button" aria-pressed="false">Following</button></div>
 <div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="ui-chip" aria-pressed="true">All</button><button type="button" class="ui-chip" aria-pressed="false">Saints</button><button type="button" class="ui-chip" aria-pressed="false">Scripture</button></div>
 <input class="ui-field" aria-label="A field" placeholder="A field">
 <div role="img" aria-label="Two of five" class="ui-track"><i data-on></i><i data-on></i><i></i><i></i><i></i></div>
 <div class="ui-sheet" style="margin-inline:-21px;padding:10px 21px 21px"><span class="ui-handle" style="margin-bottom:14px"></span><h2 class="ui-heading">A sheet</h2><div class="ui-group" style="margin-top:8px"><button type="button" class="ui-row">${FIND}<span class="ui-words">Its rows are a group</span>${ON}</button><button type="button" class="ui-row">${BOOK}<span class="ui-words">Parted by a hairline</span>${ON}</button></div></div>
</section>`;
const lay = (page) => page.evaluate((html) => { const m = document.querySelector("main"); const d = document.createElement("div"); d.id = "kit"; d.className = "bg-night"; d.innerHTML = html; m.replaceChildren(d); scrollTo(0, 0); }, KIT);
await Promise.all(looks.split(",").map(async (look) => { const a = await openApp(b, "/settings/about/", { look, scale: 2, h: 1560, reduce: true }); await lay(a.page); await a.page.waitForTimeout(700); await shot(a.page, `${tag}-kit-${look}`, { clip: await a.page.evaluate(() => { const q = document.querySelector("#kit").getBoundingClientRect(); return { x: 0, y: q.top, width: 434, height: Math.min(innerHeight - q.top, q.height) }; }) }); await a.ctx.close(); }));
const a = await openApp(b, "/settings/about/", { look: "default", h: 1560, reduce: true }); await lay(a.page); await a.page.waitForTimeout(500); const r = await checkMock(a.page, "#kit", { palettes: EVERY, pixels: true }); console.log(`checkMock on the kit, ${EVERY.length} looks: ${r.failures.length} faults, ${r.unmeasured.length} unmeasured`); for (const f of r.failures.slice(0, 30)) console.log("  ", typeof f === "string" ? f.slice(0, 220) : JSON.stringify(f).slice(0, 220)); await b.close(); console.log(PICS);
