// webcard.mjs [slug] : the web's card, drawn up and put down from each place a thumb lands on it: its little bar, its name, its words, its foot
import { launch, his, sleep } from "./lib.mjs"; const slug = process.argv[2] ?? "basil-the-great"; const tag = process.env.TAG ?? "new"; const b = await launch();
const a = await his(b, `/saints/${slug}/web/`, { wait: 3400 }); const { page, t } = a;
const st = () => page.evaluate(() => { const c = document.querySelector("[data-saint-web-card]"); const r = c.getBoundingClientRect(); const g = [...c.querySelectorAll(".saint-web-grab")].map((e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(Math.round); }); const tall = c.querySelector(".saint-web-card-tall"); return { state: c.hasAttribute("data-away") ? "away" : c.dataset.state, top: Math.round(r.top), bottom: Math.round(r.bottom), grab: g, scroll: tall ? [Math.round(tall.scrollTop), tall.scrollHeight, tall.clientHeight] : null }; });
const under = (x, y) => page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return `${e?.tagName.toLowerCase()}.${(e?.className?.baseVal ?? e?.className ?? "").toString().slice(0, 40)}${e?.closest(".saint-web-pull") ? " (in a part that is pulled)" : ""}`; }, [x, y]);
const tallen = async () => { let s = await st(); if (s.state === "short") { await t.draw(217, s.top + 40, 217, s.top - 90, 130, 0); await sleep(900); s = await st(); } return s; };
let s = await st(); console.log("short:", JSON.stringify(s)); s = await tallen(); console.log("tall:", JSON.stringify(s)); if (process.env.SHOT) await a.shot("webcard-tall");
for (const [name, dy] of [["its little bar", null], ["16 px under its edge", 16], ["its name", 48], ["its words", 130], ["its lower words", 220]]) for (const [ms, d] of [[110, 90], [500, 170]]) {
  s = await tallen(); const y = dy === null ? s.grab.find((g) => g[2] > 0 && g[1] > s.top - 20)?.[1] + 2 : s.top + dy; if (!y) { console.log("     no little bar seen"); continue; } const on = await under(217, y);
  await t.draw(217, y, 217, y + d, ms, 4); await sleep(900); const n = await st(); console.log(`${n.state === "short" ? "ok " : "NO "} ${tag} web | drawn down ${d} px in ${ms} ms from ${name} (y ${y}, on ${on}): ${n.state}, top ${s.top} to ${n.top}, scrolled ${n.scroll}`);
  if (n.state === "away") { await page.evaluate(() => document.querySelector("[data-saint-web-handle]").click()); await sleep(700); }
}
await b.close();
