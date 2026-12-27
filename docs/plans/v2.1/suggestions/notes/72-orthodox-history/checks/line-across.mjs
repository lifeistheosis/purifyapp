// line-across.mjs <port> [path] [width ...]   on a wider screen, row after row: does the line run from each man to the next with no gap?
import { LINE, need, each, start, visit } from "./page.mjs";

const sharp = need("sharp");
const [port, path = LINE, ...widths] = process.argv.slice(2);
const b = await start();
let bad = 0;
await each(widths.length ? widths : [800, 1032, 1280, 1440], async (w) => {
  const { ctx, page } = await visit(b, port, path, { w: +w, dpr: 2 });
  // Every man in turn: the edges of his icon, or of his name; and the height the line has in his row (the middle of its tallest icon).
  const men = await page.evaluate(() => [...document.querySelectorAll(".line-row > *")].map((li) => {
    const top = li.getBoundingClientRect().top, own = li.querySelector(".line-icon"), name = li.querySelector(".line-name, .line-today-name");
    const range = document.createRange(); range.selectNodeContents(name); const words = range.getBoundingClientRect(), edge = own ? own.getBoundingClientRect() : words;
    const tallest = [...li.closest(".line-row").children].filter((x) => Math.abs(x.getBoundingClientRect().top - top) < 2).map((x) => x.querySelector(".line-icon")).filter(Boolean).map((x) => x.getBoundingClientRect()).sort((a, b) => b.height - a.height)[0];
    return { id: li.id || li.className, icon: !!own, left: edge.left, right: edge.right, top: top + scrollY, y: (tallest ? tallest.top + tallest.height / 2 : words.top + words.height / 2) + scrollY, near: tallest ? 2 : 4 };
  }));
  const { data, info } = await sharp(await page.screenshot({ fullPage: true, scale: "css" })).greyscale().raw().toBuffer({ resolveWithObject: true });
  const lit = (x, y, near) => Math.max(...Array.from({ length: 2 * near + 1 }, (_, i) => data[(Math.round(y) + i - near) * info.width + Math.round(x)]));
  let read = 0, broken = 0;
  men.forEach((m, i) => {
    const was = men[i - 1];
    if (!was || Math.abs(m.top - was.top) > 2) return;
    const from = was.right + (was.icon ? 2 : 15), to = m.left - (m.icon ? 2 : 15);
    let dark = 0;
    for (let x = from; x < to; x++) if (lit(x, m.y, m.near) < 60) dark++;
    read++;
    if (dark > 3) { broken++; console.log(w, "the line breaks between", was.id, "and", m.id, dark, "of", Math.round(to - from)); }
  });
  if (broken || !read) bad++;
  console.log(w, "bishops", men.length, "| stretches read between two in a row", read, "| broken", broken);
  await ctx.close();
}, 2);
await b.close();
console.log(bad ? `${bad} BAD` : "whole"); process.exitCode = bad ? 1 : 0;
