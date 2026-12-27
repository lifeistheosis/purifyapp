// languages.mjs <port>   the four pages in each of the 21 languages, on a phone and on a computer: does anything report an error, is a page wider than the screen, and does His name stand beside His icon on a phone?
import { LANGUAGES, LINE, OVER, start, visit, each } from "./page.mjs";

const [port, ...only] = process.argv.slice(2);
const b = await start(), said = [];
let bad = 0, read = 0;
const jobs = (only.length ? only : LANGUAGES).flatMap((lang) => ["/history", OVER, LINE, `${LINE}/jeremias-ii`].flatMap((path) => [390, 1440].map((w) => [lang, path, w])));
await each(jobs, async ([lang, path, w]) => {
  const wrong = [];
  const { ctx, page } = await visit(b, port, path, { w, lang, before: (p) => {
    p.on("pageerror", (e) => wrong.push(String(e).slice(0, 160)));
    p.on("console", (m) => m.type() === "error" && /React|ydrat|#4\d\d/.test(m.text()) && wrong.push(m.text().slice(0, 160)));
  } });
  await page.waitForFunction((l) => document.documentElement.lang.startsWith(l), lang, { timeout: 15_000 }).catch(() => wrong.push("the language never came"));
  for (const at of path === LINE && w < 1024 ? [360, 390, 430] : [w]) {
    if (at !== w) { await page.setViewportSize({ width: at, height: 844 }); await page.waitForTimeout(120); }
    const r = await page.evaluate(() => { const i = document.querySelector(".line-christ-icon"), t = document.querySelector(".line-christ-words"); return { wide: document.documentElement.scrollWidth - innerWidth, under: !!(i && t) && t.getBoundingClientRect().top >= i.getBoundingClientRect().bottom }; });
    if (r.wide > 0) wrong.push(`wider by ${r.wide} at ${at}`);
    if (r.under && path === LINE && w < 1024) wrong.push(`His name stands under His icon at ${at}`);
  }
  read++;
  if (wrong.length) { bad++; said.push(`${lang} ${path} ${w}: ${[...new Set(wrong)].join(" | ")}`); }
  await ctx.close();
});
await b.close();
for (const s of said.sort()) console.log(s);
console.log(`${read} pages opened, ${bad ? `${bad} BAD` : "none with a fault"}`); process.exitCode = bad ? 1 : 0;
