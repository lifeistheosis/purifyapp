// Job's page in all 21 languages, 360 and 1024 wide: does the button keep one line, do the facts fit, does anything run off?
//
//   node docs/plans/v2.1/suggestions/notes/75-theology-computer/langs.mjs <port>
//
// A line that ends in <<< is a fault.
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const port = process.argv[2];
/** How far the reader is, as the app keeps it: five chapters walked, two of them with a line in the ledger. WALK in the environment takes its place. */
const WALK = process.env.WALK ?? JSON.stringify({ v: 1, done: { 1: 1766000000000, 2: 1766100000000, 3: 1766200000000, 4: 1766300000000, 5: 1766400000000 }, opened: [], ledger: { 1: { text: "He prayed for his children before anything went wrong.", at: 1766000000000 }, 3: { text: "I can say the hard things to God too.", at: 1766200000000 } }, days: ["2026-12-25", "2026-12-26", "2026-12-27"], last: 6 });
import fs from "node:fs";
const all = fs.readdirSync(new URL("../../../../../../lib/i18n/messages", import.meta.url)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const job = async (lang, w, h) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 768, reducedMotion: "reduce" });
  await ctx.addCookies([{ name: "purify_locale", value: lang, url: `http://localhost:${port}` }]);
  await ctx.addInitScript((walk) => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:walk:job", walk); }, WALK);
  const p = await ctx.newPage(); await p.goto(`http://localhost:${port}/walkthroughs/job`, { waitUntil: "load" }); await p.waitForSelector("[data-walk-done]", { timeout: 20000 }); await p.waitForTimeout(150);
  const r = await p.evaluate(() => { const far = document.querySelector(".wk-far"); const f = [...far.querySelectorAll("span")].map((e) => Math.round(e.getBoundingClientRect().width)); return { lang: document.documentElement.lang, box: Math.round(far.getBoundingClientRect().width), facts: f, lines: Math.round(far.getBoundingClientRect().height / parseFloat(getComputedStyle(far).lineHeight)), go: Math.round(document.querySelector(".wk-go").getBoundingClientRect().width), goLines: Math.round(document.querySelector(".wk-go").getBoundingClientRect().height), ends: Math.round(document.querySelector(".wk-words").getBoundingClientRect().bottom), over: document.documentElement.scrollWidth - innerWidth }; });
  await ctx.close(); return `${w} ${lang}: ${JSON.stringify(r)}${r.facts.some((x) => x > r.box) || r.over > 0 || r.goLines > 60 ? "   <<<" : ""}`;
};
const work = all.flatMap((l) => [[l, 360, 740], [l, 1024, 768]]); const out = [];
await Promise.all(Array.from({ length: 4 }, async () => { while (work.length) out.push(await job(...work.shift())); }));
console.log(out.sort().join("\n")); await b.close();
