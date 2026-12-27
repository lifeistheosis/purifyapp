// The Bible's front page in all 21 languages, at 360, 390, 768, 1024 and 1440 wide: is a word cut in two, does anything run
// off its place, do the two Testaments begin on one line, does the button keep one line?
//
//   node docs/plans/v2.1/suggestions/notes/70-bible-front/langs.mjs <port>
//
// A line that ends in <<< is a fault. DAY in the environment is the day the clock stands at.
import { createRequire } from "node:module";
import fs from "node:fs";
const root = process.env.ROOT ? new URL(`file://${process.env.ROOT}/`) : new URL("../../../../../../", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { chromium } = require("playwright");
const port = process.argv[2], DAY = process.env.DAY ?? "2026-12-27";
const all = process.argv[3]?.split(",") ?? fs.readdirSync(new URL("lib/i18n/messages", root)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const SIZES = [[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900]];
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const LAST = JSON.stringify({ book: "john", bookName: "John", chapter: 6, verse: 27, totalVerses: 71, at: Date.parse(`${DAY}T12:00:00Z`) });
const one = async (lang) => {
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: "reduce", colorScheme: "dark" });
  await ctx.route(/onrender\.com|purifyapp\.net/, (r) => r.abort());
  await ctx.addCookies([{ name: "purify_locale", value: lang, url: `http://localhost:${port}` }]);
  await ctx.addInitScript((last) => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:bible:last", last); }, LAST);
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date(`${DAY}T12:00:00Z`));
  await p.goto(`http://localhost:${port}/bible`, { waitUntil: "load", timeout: 60_000 });
  await p.waitForSelector(".bf-place[data-known]", { timeout: 20_000 });
  await p.waitForSelector("[data-bible-begin]", { timeout: 20_000 });
  const lines = [];
  for (const [width, height] of SIZES) {
    await p.setViewportSize({ width, height });
    // A phone's scrollbar takes no room, a computer's does.
    await p.evaluate((phone) => { document.documentElement.style.scrollbarGutter = phone ? "auto" : ""; }, width < 1024);
    await p.waitForTimeout(120);
    lines.push(await p.evaluate(({ width, lang }) => {
      const page = document.querySelector(".bf"), seen = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
      const cut = [], divided = [], off = [];
      const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.data.trim() || !seen(n.parentElement)) continue;
        for (const m of n.data.matchAll(/[^\s\u00ad-]+/g)) {
          const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
          const tops = new Set([...r.getClientRects()].filter((q) => q.width > 0.5).map((q) => Math.round(q.top / 6)));
          // Where the page asks for hyphens the browser divides a long word at a syllable, and shows it.
          if (tops.size > 1) (getComputedStyle(n.parentElement).hyphens === "auto" ? divided : cut).push(m[0]);
        }
      }
      for (const e of page.querySelectorAll("h1, h2, h3, a, p, .bf-ref, .bf-verses, .bf-quiet")) if (seen(e) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") off.push(e.textContent.trim().slice(0, 30));
      const top = (s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY);
      const first = [top("#ot .bf-book"), top("#nt .bf-book")], go = Math.round(document.querySelector("[data-bible-begin]").getBoundingClientRect().height);
      const over = document.documentElement.scrollWidth - innerWidth;
      const bad = cut.length || off.length || over > 0 || first[0] !== first[1] || go > 54;
      return `${String(width).padStart(4)} ${lang}: books at ${first.join(" and ")}, button ${go}${cut.length ? `, cut: ${[...new Set(cut)].join(", ")}` : ""}${divided.length ? `, divided: ${[...new Set(divided)].join(", ")}` : ""}${off.length ? `, off: ${off.join(" | ")}` : ""}${over > 0 ? `, page off by ${over}` : ""}${bad ? "   <<<" : ""}`;
    }, { width, lang }));
  }
  await ctx.close();
  return lines;
};
const work = [...all], out = [];
await Promise.all(Array.from({ length: 5 }, async () => { while (work.length) { const l = work.shift(); out.push(...(await one(l).catch((e) => [`${l}: ${String(e).slice(0, 160)}   <<<`]))); } }));
console.log(out.sort().join("\n"));
await b.close();
