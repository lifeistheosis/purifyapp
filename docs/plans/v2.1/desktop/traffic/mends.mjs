// The checker's list, mended, where its own walks do not look: node docs/plans/v2.1/desktop/gift/check/run.mjs <tree> ../../traffic/mends --built
import { check, end, wait } from "../gift/check/lib.mjs";
import { EVERY, checkMock, shut } from "../gift/check/browser.mjs";
import { at, squash, tapLand } from "./check/lib.mjs";
import * as seed from "./check/seed.mjs";
await seed.seed(); await seed.tellLive();
const SIZES = [[360, 740], [390, 844], [412, 915], [844, 390], [800, 1180]];
const sideways = (o) => o.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
/** A sheet or a card, whole between the bar above and the bar below, or sliding inside itself; its last line can be reached. */
const stands = (o, find) => o.page.evaluate((f) => { const d = [...document.querySelectorAll(f)].find((x) => x.getClientRects().length); if (!d) return null; d.scrollTop = d.scrollHeight; const r = d.getBoundingClientRect(); const bar = document.querySelector('nav[aria-label="Admin sections, primary"]').getBoundingClientRect(); const top = document.querySelector(".adm-topbar").getBoundingClientRect(); const last = [...d.querySelectorAll("li, p, button")].filter((x) => x.getClientRects().length).at(-1).getBoundingClientRect(); return { top: Math.round(r.top - top.bottom), foot: Math.round(bar.top - r.bottom), last: Math.round(bar.top - last.bottom), left: Math.round(r.left), right: Math.round(innerWidth - r.right) }; }, find);
const rules = async (o, scope, what) => { const t = await checkMock(o.page, scope, { pixels: true, palettes: EVERY.slice(0, 1) }); const bad = [...t.failures.filter((f) => f.check !== "palette").map((f) => `${f.check} ${f.what} ${f.detail}`), ...t.unmeasured]; check(!bad.length, `${what}: the design rules, with pixels${bad.length ? `: ${bad.slice(0, 5).join("; ")}` : ""}`); };

for (const [width, height] of SIZES) {
  const o = await at("traffic", { width, height }); const w = `${width} by ${height}`;
  await o.tap(o.page.locator("[data-live-readers] button").nth(2)); await wait(400); let s = await stands(o, "[data-live-reader-card]");
  check(s && s.top >= 0 && s.foot >= 4 && s.last >= 4 && s.left >= 0 && s.right >= 0, `a reader's card at ${w}: ${JSON.stringify(s)}`); await o.shot(`mend-reader-${width}`);
  await o.tap(o.page.getByRole("button", { name: "Close", exact: true }).locator("visible=true").first()); await wait(250);
  await o.page.evaluate(() => { scrollTo(0, 0); if (innerHeight < 500) { const r = document.querySelector("svg.adm-map").getBoundingClientRect(); scrollTo(0, r.top - 70); } }); await wait(200); await tapLand(o, "US"); await wait(200); const named = await o.page.locator('[role="dialog"]:visible ul button').count();
  check(named > 0, `the United States at ${w}: its ${width < 768 ? "sheet" : "card"} names ${named} who are there`); if (width < 768) { s = await stands(o, '[role="dialog"]'); check(s.top >= 0 && s.foot >= 4, `   it stands between the two bars: ${JSON.stringify(s)}`); } await o.shot(`mend-country-${width}`);
  check(await sideways(o), `   nothing slides sideways at ${w}`);
  // Its regions opened, with the eye on: the country and its visits stand in the line over the map.
  const open = o.page.locator('[role="dialog"]:visible').getByRole("button", { name: /regions/i }); await open.scrollIntoViewIfNeeded(); await o.tap(open); await o.settled(); await o.page.evaluate(() => { document.documentElement.setAttribute("data-adm-streamer", "1"); }); await o.page.mouse.move(1, 1); await wait(250);
  const sharp = await o.page.evaluate(() => { const out = []; const walk = document.createTreeWalker(document.querySelector('[aria-label="Where they are"]'), NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const t = walk.currentNode.data.trim(); const e = walk.currentNode.parentElement; if (!/\d|United States|California|Texas/.test(t) || /^(7|30) days$/.test(t) || !e.getClientRects().length) continue; let hid = false; for (let n = e; n; n = n.parentElement) if (/blur/.test(getComputedStyle(n).filter)) hid = true; if (!hid) out.push(t); } return out; });
  check(!sharp.length, `   the eye over a country's regions: ${sharp.join("; ") || "nothing to be read"}`); await o.done();

  const m = await at("overview", { width, height }); const b = await m.page.evaluate(() => [...document.querySelectorAll('[role="group"][aria-label="Period"] button')].filter((x) => x.getClientRects().length).map((x) => { const r = document.createRange(); r.selectNodeContents(x); const t = r.getBoundingClientRect(), q = x.getBoundingClientRect(); return [x.innerText, Math.round(t.left - q.left), Math.round(q.right - t.right), Math.round(q.height), Math.round(q.right)]; }));
  check(b.length === 5 && b.every(([, l, r, h, end]) => l >= 4 && r >= 4 && h >= (width < 768 ? 44 : 38) && end <= width) && await sideways(m), `Money's lengths of time at ${w}, each word inside its button: ${b.map((x) => `${x[0]} ${x[1]} and ${x[2]}`).join(", ")}`); await m.shot(`mend-money-${width}`); await m.done();

  const f = await at("sources", { width, height }); await f.pick("Over what time", "30 days"); await f.settled(); const under = async () => (await f.bars("How they found us")).filter((r) => r[0] !== "Direct").map((r) => ({ name: r[0], bar: Number(r[1].replace(/\D/g, "")), said: r[3].split(" · ") })); const first = await under(); const all = f.page.getByRole("button", { name: /^All \d+ names$/ }); const has = await all.count(); if (has) await f.tap(all); await wait(200); const every = await under(); const sum = (r) => r.said.reduce((s, x) => s + Number((x.match(/([\d,]+)$/)?.[1] ?? "0").replace(/,/g, "")), 0);
  check(every.every((r) => sum(r) === r.bar) && (!has || first.some((r) => / more$/.test(r.said.at(-1)))) && await sideways(f), `the names at ${w} come to their bar's own figure: ${every.map((r) => `${r.name} ${r.bar} of ${r.said.length}`).join(", ")}; before "All": ${first.map((r) => r.said.length).join(", ")}`); await f.shot(`mend-names-${width}`);
  const head = squash((await f.part("More about them")).split("\n")[1]); await f.tap(f.page.getByRole("button", { name: /^Phone or computer/ }).first()); await f.tap(f.page.getByRole("button", { name: /^Regions, anywhere/ }).first()); await wait(250); const rest = f.page.getByRole("button", { name: /^All \d+ regions$/ }); if (await rest.count()) { await f.tap(rest); await wait(150); } const regions = await f.bars("More about them"); const file = await f.file(f.page.getByRole("button", { name: "Download CSV" }).last()); const rows = file.text.trim().split("\n").length - 1;
  check(/counted from [\d,]+ visits\.$/.test(head) && regions.length === rows && file.name === "regions-30d.csv", `more about them at ${w}: "${head}"; ${regions.length} regions and ${rows} in ${file.name}`); await f.shot(`mend-more-${width}`);
  if (width === 390 || width === 800) await rules(f, ".adm-canvas", `Where from with all of it open at ${w}`); await f.done();
}
await shut(); end();
