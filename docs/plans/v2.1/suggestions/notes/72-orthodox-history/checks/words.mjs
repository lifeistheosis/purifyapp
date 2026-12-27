// words.mjs <port> <path> ...   at ten widths, on a Church's line and on the page over the twelve: no word past its own place, past the page, over another's words or over an icon
//   W="390 1440" for other widths, L=ar for a language
import { start, visit, each } from "./page.mjs";

const [port, ...paths] = process.argv.slice(2);
const widths = (process.env.W ?? "320 360 390 430 640 768 1024 1280 1440 1920").split(" ").map(Number);
const b = await start(), said = {};
let bad = 0;
await each(paths.flatMap((p) => widths.map((w) => [p, w])), async ([p, w]) => {
  const { ctx, page } = await visit(b, port, p, { w, lang: process.env.L ?? "en", wait: 500 });
  const r = await page.evaluate(() => {
    const lines = (el) => {
      const out = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const n = walk.currentNode, range = document.createRange();
        if (!n.data.trim()) continue;
        range.selectNodeContents(n);
        for (const q of range.getClientRects()) if (q.width > 1) out.push({ l: q.left, r: q.right, t: q.top, b: q.bottom, s: n.data.trim().slice(0, 28) });
      }
      return out;
    };
    const places = [...document.querySelectorAll(".line-row > *, .line-church, .line-lead, .line-christ-words, .line-promise, .line-sources")].map((el) => ({ box: el.getBoundingClientRect(), rects: lines(el) }));
    const icons = [...document.querySelectorAll(".line-icon, .line-christ-icon, .line-church-icon")].map((i) => i.getBoundingClientRect()).map((q) => ({ l: q.left, r: q.right, t: q.top, b: q.bottom }));
    const meets = (a, c) => a.l < c.r - 1.5 && a.r > c.l + 1.5 && a.t < c.b - 3 && a.b > c.t + 3;
    const out = new Set();
    let read = 0;
    places.forEach((p, i) => p.rects.forEach((q) => {
      read++;
      if (q.r > innerWidth + 0.5 || q.l < -0.5) out.add(`past the page: ${q.s}`);
      if (q.r > p.box.right + 1 || q.l < p.box.left - 1) out.add(`past its place by ${Math.round(Math.max(q.r - p.box.right, p.box.left - q.l))}: ${q.s}`);
      if (icons.some((k) => meets(q, k))) out.add(`over an icon: ${q.s}`);
      for (const near of places.slice(Math.max(0, i - 8), i)) for (const o of near.rects) if (meets(q, o)) out.add(`over "${o.s}": ${q.s}`);
    }));
    return { read, wide: document.documentElement.scrollWidth - innerWidth, out: [...out] };
  });
  if (r.wide > 0) r.out.push(`the page is wider by ${r.wide}`);
  if (!r.read) r.out.push("no words found: the parts have other names now");
  bad += r.out.length;
  (said[p] ??= {})[w] = `${w}:${r.read}${r.out.length ? " BAD" : ""}`;
  for (const o of r.out.slice(0, 6)) console.log(p, w, o);
  await ctx.close();
});
await b.close();
for (const p of paths) console.log(p.split("/").pop(), "words read at each width:", widths.map((w) => said[p][w]).join(" "));
console.log(bad ? `${bad} BAD` : "clean"); process.exitCode = bad ? 1 : 0;
