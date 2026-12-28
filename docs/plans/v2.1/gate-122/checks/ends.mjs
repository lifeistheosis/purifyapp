// ends.mjs <page> [how: ar, still, slow, member] : a page's end under a thumb that rolls back 0, 4 and 8 px, and never holds perfectly still.
// Each way says what it wants; "NOT" where it does something else. The page goes on from part to part as it opens them.
import { launch, his, sleep } from "./lib.mjs";
// Laid down and held: on a place with no link under it (this browser follows a link held and let go; a phone does not).
const [path, how = "", some = ""] = process.argv.slice(2); const b = await launch(); const has = (w) => how.split(",").includes(w); const tag = process.env.TAG ?? "new";
const a = await his(b, path, { wait: 2600, lang: has("ar") ? "ar" : "en", reduce: has("still"), slow: has("slow") ? 4 : 1, reader: has("member") ? "plus" : null }); const { page, t } = a;
const at = () => page.evaluate(() => ({ where: location.pathname + location.hash, left: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY), y: Math.round(scrollY), held: !!document.querySelector("[data-end-held]") }));
const near = async (px) => { await page.evaluate((px) => window.scrollTo({ top: document.documentElement.scrollHeight - innerHeight - px, behavior: "instant" }), px); await sleep(400); };
const x = 210; const last = has("last"); const opens = last ? "stays" : "OPENS";
const ways = [
  ...[0, 4, 8].map((r) => [`at the end: a pull of 290 px, roll ${r}`, opens, async () => { await near(0); await t.draw(x, 760, x + 8, 470, 150, r); }]),
  ...[4, 8].map((r) => [`22 px off the end: the same, roll ${r}`, opens, async () => { await near(22); await t.draw(x, 760, x - 6, 470, 150, r); }]),
  ["44 px off: a pull of 120 px, roll 4", opens, async () => { await near(44); await t.draw(x, 700, x, 580, 200, 4); }],
  ["at the end: a small slow pull of 40 px, roll 8", opens, async () => { await near(0); await t.draw(x, 700, x, 660, 400, 8); }],
  ["200 px off: one long drag 260 px past, held as a thumb holds", opens, async () => { await near(200); await t.down(x, 880); await t.to(x, 420, 600); await t.hold(900); await t.up(4); }],
  ["500 px off: a hard swipe that glides into the end, roll 4", "stays", async () => { await near(500); await t.draw(x, 800, x, 420, 100, 4); }],
  ["200 px off: a hard swipe 500 px past, roll 8", "stays", async () => { await near(200); await t.draw(x, 900, x, 200, 260, 8); }],
  ["900 px off: two slow reading drags that end at the end, roll 4", "stays", async () => { await near(900); await t.draw(x, 800, x, 330, 520, 4); await sleep(420); await t.draw(x, 800, x, 330, 520, 4); }],
  ["at the end: back up 60 px slowly, roll 8 the other way", "stays", async () => { await near(0); await t.draw(x, 500, x, 560, 500, 8); }],
  ["at the end: back up 300 px with a flick, roll 4", "stays", async () => { await near(0); await t.draw(x, 400, x, 700, 120, 4); }],
  ["at the end: a thumb laid down and held 1.2 s", "stays", async () => { await near(0); const free = await page.evaluate((x) => { const link = (y) => document.elementFromPoint(x, y)?.closest("a, button, [role=button]"); for (let y = 640; y > 140; y -= 14) if (![-24, -12, 0, 12, 24].some((d) => link(y + d))) return y; return 640; }, x); await t.down(x, free); await t.hold(1200); await t.up(0); await sleep(300); await page.keyboard.press("Escape"); await sleep(300); }],
  ["at the end: a finger drawn sideways 180 px, drifting up 10", "stays", async () => { await near(0); await t.draw(330, 600, 150, 590, 260, 4); }],
  ["at the end: a pull taken back 120 px before it lifts", "stays", async () => { await near(0); await t.down(x, 760); await t.to(x, 560, 200); await t.to(x, 680, 160); await t.up(0); }],
  ["a tap on the next one's name, the thumb moving 4 px", opens, async () => { await near(0); const p = await page.evaluate(() => { const e = document.querySelector("[data-keep-on], [data-way-on]"); if (!e) return null; let r = e.getBoundingClientRect(); if (r.top < 130) { window.scrollBy({ top: r.top - 420, behavior: "instant" }); r = e.getBoundingClientRect(); } return [r.left + r.width / 2, r.top + 24]; }); if (!p) return; await sleep(350); await t.down(p[0], p[1]); await sleep(40); await t.to(p[0] + 1, p[1] + 4, 40); await t.up(0); }],
];
let bad = 0; const t0 = Date.now();
for (const [name, want, go] of ways) {
  if (some && !some.split(";").some((n) => name.includes(n))) continue;
  const was = await at(); await go(); let s = await at(); for (let i = 0; i < 12 && s.where === was.where; i++) { await sleep(120); s = await at(); }
  const did = s.where !== was.where ? "OPENS" : "stays"; let more = "";
  if (did === "OPENS") { await sleep(700); const top = await at(); await t.draw(x, 700, x, 420, 160, 4); await sleep(900); const after = await at(); more = `${was.where} to ${s.where}, stands at ${top.y}; a drag there keeps it: ${after.where === s.where}`; if (after.where !== s.where || top.y > 12) { bad++; more += " <<< NOT"; } }
  if (s.held && did === "stays") more += " still marked as held";
  if (did !== want) bad++; console.log(did === want ? "ok  " : "NOT ", tag, path, how, "|", did, "|", name, did === want ? "" : `| wanted: ${want}`, "|", more); await sleep(350);
}
const thrown = a.said.filter((q) => /THROWN/.test(q) && !/not implemented on android/.test(q)); if (thrown.length) { bad++; console.log("NOT  said", thrown.join(" ").slice(0, 300)); }
console.log(bad ? `${bad} NOT as wanted` : "all as wanted", path, how, `(${((Date.now() - t0) / 1000).toFixed(0)} s)`); await b.close();
