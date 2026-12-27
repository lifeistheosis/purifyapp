// Whether every word of the front page's pieces has its room, in every language and at every width:
//   node fits.mjs <port> <languages, or all> <w>x<h>[,<w>x<h> ...]
// The page is no wider than the window; no word leaves the window or its box; no two words lie on each other; on a computer
// the words of each piece end inside the place they share; a button's words stand on one line, a heading's on six or fewer.
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [port, asked = "all", sizes = "360x740,390x844,820x1180,1024x768,1366x640,1440x900"] = process.argv.slice(2);
const root = process.env.ROOT ?? process.cwd();
const languages = asked === "all" ? readdirSync(`${root}/lib/i18n/messages`).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)) : asked.split(",");
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
const look = () => {
  const W = document.documentElement.clientWidth;
  const found = [];
  const say = (s) => found.length < 6 && found.push(s);
  if (document.documentElement.scrollWidth > W) say(`page ${document.documentElement.scrollWidth} wide`);
  const root = document.querySelector(".path");
  const shared = getComputedStyle(root.querySelector(".path-words")).position === "sticky";
  // Every line of words, where it stands.
  const rows = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.data.trim()) continue;
    const e = n.parentElement;
    if (e.closest(".sr-only, [aria-hidden=true].invisible, .path-row, svg")) continue;
    if (!e.checkVisibility({ visibilityProperty: true })) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    for (const q of r.getClientRects()) if (q.width > 1) rows.push({ x: q.left, r: q.right, y: q.top + scrollY, b: q.bottom + scrollY, w: n.data.trim().slice(0, 28), e, piece: e.closest(".path-words, .path-thing, .path-close, .path-reviews"), n });
  }
  for (const q of rows) if (q.x < -1 || q.r > W + 1) say(`"${q.w}" leaves the window (${Math.round(q.x)}..${Math.round(q.r)})`);
  // Words on words, inside one piece. A line's own box is taller than its letters: the middle of each is compared.
  for (let i = 0; i < rows.length; i++)
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i], c = rows[j];
      if (a.n === c.n || (shared && a.piece !== c.piece)) continue;
      const h = Math.min(a.b - a.y, c.b - c.y);
      const over = Math.min(a.b, c.b) - Math.max(a.y, c.y);
      if (over > h * 0.45 && Math.min(a.r, c.r) - Math.max(a.x, c.x) > 2) say(`"${a.w}" on "${c.w}"`);
    }
  if (shared)
    for (const words of root.querySelectorAll(".path-words")) {
      const box = words.getBoundingClientRect();
      const last = Math.max(...[...words.querySelectorAll("*")].filter((e) => !e.closest(".invisible")).map((e) => e.getBoundingClientRect().bottom));
      if (last > box.bottom + 1) say(`${words.querySelector("h2").id} runs ${Math.round(last - box.bottom)} under its place`);
    }
  for (const h of root.querySelectorAll("h2")) {
    const lines = Math.round((h.getBoundingClientRect().height + 1) / (parseFloat(getComputedStyle(h).lineHeight) || 1));
    if (lines > 6) say(`${h.id} takes ${lines} lines`);
  }
  for (const e of root.querySelectorAll("button, a")) {
    if (!e.checkVisibility() || e.matches(".path-saint, .path-verse-row") || !e.textContent.trim()) continue;
    const r = e.getBoundingClientRect();
    if (r.height > 76) say(`"${e.textContent.trim().slice(0, 24)}" stands ${Math.round(r.height)} tall`);
    if (r.height < 43.5 && !e.closest(".path-verses")) say(`"${e.textContent.trim().slice(0, 24)}" only ${Math.round(r.height)} tall`);
  }
  return { found, tall: document.documentElement.scrollHeight, one: Math.max(...[...root.querySelectorAll("h2")].map((h) => Math.round(h.getBoundingClientRect().height))) };
};
let bad = 0;
const queue = [...languages];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let lang = queue.shift(); lang; lang = queue.shift()) {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
    await c.addCookies([{ name: "purify_locale", value: lang, domain: "localhost", path: "/" }]);
    await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion.notice", "1"); });
    const p = await c.newPage();
    await p.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 60000 });
    if (process.env.CSS) await p.addStyleTag({ path: process.env.CSS });
    await p.evaluate(() => document.fonts.ready);
    for (const size of sizes.split(",")) {
      const [width, height] = size.split("x").map(Number);
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(250);
      const r = await p.evaluate(look);
      if (r.found.length) bad++;
      console.log(`${r.found.length ? "OFF" : "ok "} ${lang.padEnd(4)}${size.padEnd(10)}page ${r.tall}, tallest heading ${r.one}${r.found.length ? `\n      ${r.found.join("\n      ")}` : ""}`);
    }
    await c.close();
  }
}));
console.log(bad ? `${bad} OFF` : "every word has its room");
await b.close();
