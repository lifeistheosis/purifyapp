// shots.mjs <port> <outDir> <name>=<phone|desk|WxH>:<path>:<where>[:<offset>] ...   screens part way down a page, at twice their size
//   where: a number of points, "end", or a selector to bring to the top
import { open } from "../../shoot.mjs";
import { start, wake } from "./page.mjs";

const [port, out, ...asked] = process.argv.slice(2);
const pages = new Map();
for (const s of asked) {
  const [, name, size, path, where, off = 0] = /^([^=]+)=([^:]+):([^:]+):(.+?)(?::(-?\d+))?$/.exec(s), k = `${size} ${path}`;
  pages.set(k, [...(pages.get(k) ?? []), { name, where, off: +off }]);
}
const b = await start();
for (const [k, places] of pages) {
  const [size, path] = k.split(" "), [w, h] = size.split("x").map(Number);
  const { ctx, page } = await open(b, port, { kind: size === "desk" || w >= 1024 ? "desk" : "phone", path, day: "2026-12-27", time: "09:20" }, { deviceScaleFactor: 2, ...(h ? { viewport: { width: w, height: h } } : {}) });
  await wake(page);
  for (const { name, where, off } of places) {
    await page.evaluate(({ where, off }) => {
      const y = /^\d+$/.test(where) ? +where : where === "end" ? document.documentElement.scrollHeight : document.querySelector(where).getBoundingClientRect().top + scrollY;
      window.scrollTo({ top: y + off, behavior: "instant" });
    }, { where, off });
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${out}/${name}.png` });
  }
  await ctx.close();
}
await b.close();
