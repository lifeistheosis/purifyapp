/* A section marked `middle` stands between the Overseer and the underseers (January 2, 2027). From the repository's root:
   SHOTS=/tmp/shots node docs/plans/underseers/checks/middle.mjs
   With it: one line from the Overseer through it to the sections, on a phone and a computer, and its panel. Without it: every
   ring stands where it stood on the page named in BEFORE. */
import * as L from "./lab.mjs";
let bad = 0; const ok = (what, yes, more = "") => { if (!yes) bad++; console.log(`${yes ? "ok  " : "BAD "} ${what}${more ? " · " + more : ""}`); };
const ID = "stand-in", add = `window.__seedFix = (b) => { const at = new Date(Date.now() - 4 * 60000).toISOString(); b.sections.unshift({ id: "${ID}", name: "Emergency agent", icon: "bolt", middle: true, order: 0, holds: "A stand-in between the Overseer and the underseers.", next: "It goes from chat to chat.", after: "Then the hand-over.", rules: ["It works on a copy of its own."] }); b.chats.push({ id: "e1", section: "${ID}", name: "The full check of a build", order: 1, state: "working", step: 2, effort: "high", at, doing: "Reading what the walks said." }, { id: "e2", section: "${ID}", name: "What the stopped chats left", order: 2, state: "working", step: 0, effort: "high", at, doing: "Reading where each stopped." }); b.log.unshift({ at, section: "${ID}", say: "A stand-in joins the tree." }); };`;
const rings = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("#tree .node")].map((n) => { const r = (n.querySelector(".ring") || n.querySelector(".at")).getBoundingClientRect(), t = n.querySelector(".txt").getBoundingClientRect(); return [n.dataset.key, { x: r.left + r.width / 2, y: r.top + r.height / 2 + scrollY, t: r.top + scrollY, b: r.bottom + scrollY, w: r.width, tl: t.left, tr: t.right, tt: t.top + scrollY, tb: t.bottom + scrollY }]; })));
const s = await L.serve({ "/": L.page("panel"), "/old": process.env.BEFORE ? L.page("panel", process.env.BEFORE) : "" }), b = await L.launch();
for (const [w, h] of [[360, 740], [390, 844], [412, 915], [434, 964], [1032, 900], [1280, 820], [1650, 880]]) {
  const at = async (path, seed) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 900 ? 2 : 1, colorScheme: "dark", timezoneId: "America/New_York", hasTouch: w < 900 }); if (seed) await c.addInitScript(seed); const p = await c.newPage(); p.on("pageerror", (e) => ok(`${w}: no fault`, false, e.message)); await p.goto(s.url + path); await p.waitForSelector(".node.sect"); await p.waitForTimeout(1700); return p; };
  const p = await at("/", add), r = await rings(p), o = r.overseer, m = r[ID], first = r.updates, fan = w >= 900;
  ok(`${w}: it stands between the two`, !!m && m.t > o.b && m.b < first.t, m && `${Math.round(o.b)} < ${Math.round(m.t)}..${Math.round(m.b)} < ${Math.round(first.t)}`);
  ok(`${w}: on the Overseer's own line`, Math.abs(m.x - o.x) < 1, `${m.x.toFixed(1)} and ${o.x.toFixed(1)}`);
  ok(`${w}: its words inside the screen, and under nothing`, m.tl > m.x && m.tr <= w && m.tt > Math.min(o.tb, o.b) - 1 && m.tb < first.t, `${Math.round(m.tl)}..${Math.round(m.tr)}, ${Math.round(m.tt)}..${Math.round(m.tb)}`);
  ok(`${w}: nothing wider than the screen`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const words = await p.evaluate((id) => document.querySelector(`.node[data-key="${id}"] .txt`).innerText, ID); ok(`${w}: says what it is on`, /Emergency agent/.test(words) && /2 at work/.test(words), words.replace(/\n/g, " | "));
  ok(`${w}: the sections are nine, without it`, await p.evaluate(() => document.querySelectorAll("#sections > .sec").length === 9));
  if (fan) ok(`${w}: each section's line ends at it`, await p.evaluate(({ x, y }) => { const box = document.getElementById("tree").getBoundingClientRect(); return [...document.querySelectorAll("#lines > path")].filter((q) => { const n = q.getTotalLength(), e = q.getPointAtLength(n); return Math.hypot(e.x - (x - box.left), e.y - (y - box.top - scrollY)) < 2; }).length === 9; }, { x: m.x, y: m.b }));
  if (L.SHOTS) await p.screenshot({ path: `${L.SHOTS}middle-${w}.png` });
  await p.locator(`.node[data-key="${ID}"]`).click(); await p.waitForTimeout(700);
  const open = await p.evaluate(() => ({ name: document.getElementById("sheet-name")?.textContent, text: document.getElementById("sheet").innerText, rail: [...document.querySelectorAll(".rail button")].map((n) => n.textContent.trim()) }));
  ok(`${w}: its panel`, open.name === "Emergency agent" && /Between the Overseer and the underseers/i.test(open.text) && /What the stopped chats left/.test(open.text), open.name); if (fan) ok(`${w}: in the rail right after the Overseer`, open.rail[open.rail.indexOf("Overseer") + 1] === "Emergency agent", open.rail.join(", "));
  if (L.SHOTS && (w === 390 || w === 1280)) await p.screenshot({ path: `${L.SHOTS}middle-panel-${w}.png` });
  await p.context().close();
  if (process.env.BEFORE) { const a = await at("/"), c = await at("/old"), [x, y] = [await rings(a), await rings(c)], off = Object.keys(y).filter((k) => !x[k] || Math.abs(x[k].x - y[k].x) > 0.5 || Math.abs(x[k].y - y[k].y) > 0.5); ok(`${w}: without it nothing moved`, !off.length && Object.keys(x).length === Object.keys(y).length, off.join(", ")); await a.context().close(); await c.context().close(); }
}
await b.close(); s.close(); console.log(bad ? `${bad} BAD` : "ALL OK"); process.exit(bad ? 1 : 0);
