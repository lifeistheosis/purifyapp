// The ways a hand comes to the end of a chapter and goes on, on a built app at Ven's phone's measure (434 by 964, a foot of 24).
//   node docs/plans/v2.1/pull-onward/pulls.mjs <the export's folder> [page] [some of the ways' words, with commas] [processor, times slower]
// Page: a Father's work by default; the Bible: /bible/titus/1/. The last word of each line is what the README wants.
import { launch, phone, Finger, sleep } from "../sheet-pull/lib.mjs";
const [web, page0 = "/saints/cyprian-of-carthage/on-the-mortality/", some = "", slow = "1"] = process.argv.slice(2);
const b = await launch();
const { page, cdp, said } = await phone(b, web, { page: page0, scale: 1, w: 434, h: 964, top: 46, foot: 24 });
if (+slow > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: +slow });
const f = new Finger(cdp);
const at = () => page.evaluate(() => ({ where: location.pathname + location.hash, left: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY) }));
const near = async (px) => { await page.evaluate((px) => window.scrollTo(0, document.documentElement.scrollHeight - innerHeight - px), px); await sleep(350); };
// A real thumb: it rolls back a few px as it lifts, and the page drifts off its end by some twenty.
const thumb = async () => { await f.down(210, 760); await f.to(470, 130); await f.to(474, 30); await f.up(); };
const flick = async (ms = 90, from = 760, to = 420) => { await f.down(210, from); await f.to(to, ms); await f.up(); };
const ways = [
  ["one long drag into the end, 260 px past it, held", "OPENS", async () => { await near(200); await f.down(210, 860); await f.to(400, 600); await sleep(1000); await f.up(); }],
  ["one long drag, 30 px past the end, the finger resting", "stays", async () => { await near(200); await f.down(210, 860); await f.to(630, 500); await sleep(1000); await f.up(); }],
  ["a hard swipe that runs far past the end and lifts", "stays", async () => { await near(200); await f.down(210, 900); await f.to(200, 330); await f.up(); }],
  ["a flick that glides into the end, nothing more", "stays", async () => { await near(500); await flick(); }],
  ["a flick into the end, then one more", "OPENS", async () => { await near(500); await flick(); await sleep(900); await flick(); }],
  ["three quick flicks, the first from 500 above", "OPENS", async () => { await near(500); for (let i = 0; i < 3; i++) { await flick(70); await sleep(160); } }],
  ["at the end: a pull, the thumb rolling back 4 px as it lifts", "OPENS", async () => { await near(0); await thumb(); }],
  ["the same thumb, from 22 px off the end, where the last one left it", "OPENS", async () => { await near(22); await thumb(); }],
  ["at the end: a pull and back up, 90 px", "stays", async () => { await near(0); await f.down(210, 700); await f.to(420, 200); await f.to(510, 120); await f.up(); }],
  ["at the end: the page drawn slowly back up, 40 px", "stays", async () => { await near(0); await f.down(210, 500); await f.to(540, 700); await f.up(); }],
  ["at the end: a very quick flick, 40 ms", "OPENS", async () => { await near(0); await flick(40, 700, 520); }],
  ["at the end: a small pull of 30 px", "OPENS", async () => { await near(0); await f.down(210, 700); await f.to(670, 120); await f.up(); }],
  ["at the end: a tap on the next chapter's name", "OPENS", async () => { await near(0); const p = await page.evaluate(() => { const e = document.querySelector("[data-keep-reading] .text-title, [data-way-on]"); const y = e?.getBoundingClientRect().top; if (y < 120) window.scrollBy(0, y - 400); /* a council's source stands under it, and at the very end the name is over the screen */ const r = e?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null; }); if (p) { await f.down(p[0], Math.max(60, p[1])); await sleep(50); await f.up(); } }],
];
let bad = 0;
for (const [name, want, go] of ways) {
  if (some && !some.split(",").some((n) => name.includes(n))) continue;
  const was = await at(); await go(); let s = was;
  for (let i = 0; i < 14 && s.where === was.where; i++) { await sleep(120); s = await at(); }
  const did = s.where !== was.where ? "OPENS" : "stays"; if (did !== want) bad++;
  console.log(did === want ? "ok   " : "NOT  ", did.padEnd(6), name.padEnd(66), `wanted: ${want}`); await sleep(500);
}
if (said.length) console.log("said", said.join(" | ")); await b.close(); console.log(bad ? `${bad} not as wanted` : "all as wanted");
