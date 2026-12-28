// rails.mjs <page[@reader]>... : every row on a page that goes sideways, under a thumb: it keeps to the finger, ends on a card's edge where it snaps,
// a roll does not send it back, a finger stops it on its way, and a finger drawn up on it moves the page and not the row.
import { launch, his, sleep } from "./lib.mjs"; const b = await launch(); const tag = process.env.TAG ?? "new"; const max = +(process.env.MAX ?? 8);
for (const arg of process.argv.slice(2)) {
  const [path, reader] = arg.split("@"); const a = await his(b, path, { reader: reader || null, wait: 2600 }); const { page, t } = a;
  // Down and up once, so what comes as one reads is there.
  await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < Math.min(h, 9000); y += 700) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 60)); } scrollTo({ top: 0, behavior: "instant" }); }); await sleep(300);
  const n = await page.evaluate(() => { const all = [...document.querySelectorAll("*")].filter((e) => { const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 24 && e.clientWidth > 120 && e.getClientRects().length && !e.closest("[inert]") && c.visibility !== "hidden"; }); window.__rails = all; return all.length; });
  console.log(`\n${arg}: ${n} rows`);
  for (let i = 0; i < Math.min(n, max); i++) {
    const at = () => page.evaluate((i) => { const e = window.__rails[i]; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); const pad = parseFloat(c.scrollPaddingInlineStart) || 0; const kids = [...e.querySelectorAll("*")].filter((k) => getComputedStyle(k).scrollSnapAlign !== "none"); const ends = Math.abs(Math.abs(e.scrollLeft) - (e.scrollWidth - e.clientWidth)) < 2 || Math.abs(e.scrollLeft) < 1; const rtl = c.direction === "rtl"; const off = kids.length ? Math.min(...kids.map((k) => { const q = k.getBoundingClientRect(); return Math.abs(rtl ? r.right - pad - q.right : q.left - r.left - pad); })) : null; return { x: +e.scrollLeft.toFixed(1), y: Math.round(scrollY), top: r.top, h: r.height, w: r.width, room: e.scrollWidth - e.clientWidth, snap: c.scrollSnapType, off: off === null ? null : +off.toFixed(1), ends, name: (e.getAttribute("aria-label") || e.closest("section,[aria-label]")?.getAttribute("aria-label") || e.closest("section")?.querySelector("h2,h3")?.textContent || e.className).slice(0, 34) }; }, i);
    await page.evaluate((i) => { const e = window.__rails[i]; e.scrollLeft = 0; e.scrollIntoView({ block: "center", behavior: "instant" }); }, i); await sleep(350); let s = await at(); if (s.h < 8 || s.top < 60 || s.top > 860) { console.log(`    ${i} "${s.name}" not in reach (${Math.round(s.top)})`); continue; }
    const cy = Math.min(860, Math.max(110, s.top + s.h / 2)); const no = [];
    // Slowly, held: it keeps to the finger.
    await t.down(330, cy); await t.to(210, cy + 2, 420); await t.hold(80); const held = await at(); const went = held.x - s.x; const should = Math.min(s.room, 120); if (Math.abs(went - should) > 17) no.push(`went ${went} under 120 of the finger`); await t.up(4); await sleep(800); const e1 = await at(); if (e1.y !== s.y) no.push(`the page moved ${e1.y - s.y}`); if (s.snap !== "none" && !/proximity/.test(s.snap) && e1.off > 1.5 && !e1.ends) no.push(`rests ${e1.off} off a card's edge`);
    // A flick with a roll.
    await page.evaluate((i) => { window.__rails[i].scrollTo({ left: 0, behavior: "instant" }); }, i); await sleep(250); const s2 = await at(); await t.draw(340, cy, 180, cy + 4, 110, 4); await sleep(1000); const e2 = await at(); if (e2.x - s2.x < Math.min(60, s.room - 4)) no.push(`a flick of 160 left it at ${e2.x}`); if (s.snap !== "none" && !/proximity/.test(s.snap) && e2.off > 1.5 && !e2.ends) no.push(`a flick rests ${e2.off} off`);
    // Up, on the row: the page's.
    const e3 = await at(); const roomY = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY); let up = "-"; if (roomY > 200) { await t.draw(200, cy, 206, Math.max(60, cy - 180), 240, 4); await sleep(700); const e4 = await at(); up = e4.y - e3.y; if (up < 60) no.push(`drawn up, the page went ${up}`); if (Math.abs(e4.x - e3.x) > 2) no.push(`drawn up, the row went ${e4.x - e3.x}`); }
    console.log(`${no.length ? "NO " : "ok "} ${tag} ${i} "${s.name}" ${s.snap}, ${Math.round(s.room)} long: followed ${went.toFixed(0)}, rests at ${e1.x} (${e1.off ?? "-"} off), a flick to ${e2.x} (${e2.off ?? "-"} off), page ${up}${no.length ? " <<< " + no.join("; ") : ""}`);
  }
  await a.ctx.close();
}
await b.close();
