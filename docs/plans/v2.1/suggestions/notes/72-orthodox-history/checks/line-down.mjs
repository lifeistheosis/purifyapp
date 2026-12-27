// line-down.mjs <port> [path] [width ...]   on a phone, from Christ's icon to today: is the line lit at every point no icon covers, and does anyone stand beside another?
import { LINE, need, each, start, visit } from "./page.mjs";

const sharp = need("sharp");
const [port, path = LINE, ...widths] = process.argv.slice(2);
const b = await start();
let bad = 0;
await each(widths.length ? widths : [320, 360, 390, 430], async (w) => {
  const { ctx, page } = await visit(b, port, path, { w: +w, dpr: 2 });
  const m = await page.evaluate(() => {
    const at = (e) => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top + scrollY, bottom: r.bottom + scrollY }; };
    const row = document.querySelector(".line-row"), men = [...document.querySelectorAll(".line-row > *")], s = getComputedStyle(row, "::before");
    return {
      christ: at(document.querySelector(".line-christ-icon")), row: at(row), x: at(row).left + parseFloat(s.insetInlineStart || s.left),
      icons: [...document.querySelectorAll(".line-row .line-icon")].map(at), men: men.length,
      beside: men.filter((li, i) => i && li.getBoundingClientRect().top < men[i - 1].getBoundingClientRect().bottom - 1).length,
    };
  });
  const from = Math.ceil(m.christ.bottom) + 1, to = Math.floor(m.row.bottom) - 1;
  const strip = await page.screenshot({ fullPage: true, clip: { x: m.x - 3, y: from, width: 7, height: to - from }, scale: "css" });
  const { data, info } = await sharp(strip).greyscale().raw().toBuffer({ resolveWithObject: true });
  let dark = 0, read = 0;
  for (let y = from; y < to; y++) {
    if (m.icons.some((i) => y >= i.top - 1 && y <= i.bottom + 1)) continue;
    read++;
    if (Math.max(...Array.from({ length: info.width }, (_, x) => data[(y - from) * info.width + x])) < 60) dark++;
  }
  if (dark || m.beside || !m.men || !read) bad++;
  console.log(w, "bishops", m.men, "| icons", m.icons.length, "| points of the line read", read, "| dark", dark, "| side by side", m.beside);
  await ctx.close();
});
await b.close();
console.log(bad ? `${bad} BAD` : "whole"); process.exitCode = bad ? 1 : 0;
