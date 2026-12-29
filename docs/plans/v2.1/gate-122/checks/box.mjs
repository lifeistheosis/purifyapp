// box.mjs : the EIKON Box as a Pro member meets it, on an export or on a store file's own web part (the store's build has its switch on, a gate's export has it off).
//   APP_OUT the web part, TAG a word for the pictures. The box's two answers are made up here (nobody's address: "1 Lamp Street").
import { launch, his, sleep, sharp, PICS } from "./lib.mjs"; import fs from "node:fs";
const TAG = process.env.TAG ?? "b122", b = await launch(), D = `${PICS}/box-${TAG}`; fs.mkdirSync(D, { recursive: true });
const DAY = process.env.DAY ?? "2027-01-04T12:00:00-05:00"; let bad = 0; const say = (ok, s) => { if (!ok) bad++; console.log(`${ok ? "ok" : "NO"}  ${s}`); };
const addr = { name: "Basil Lampas", address: { line1: "1 Lamp Street", line2: "Apartment 4", city: "Springfield", state: "OH", postal_code: "00000", country: "US" } };
const drop = (o = {}) => ({ id: "d-2027-01", title: "The Theophany box", periodMonth: "2027-01-01", teaser: "An icon of the Baptism, a bottle for the great blessing of water, and a booklet of the feast.", imageUrl: null, status: "open", claimsOpenAt: null, claimsCloseAt: "2027-01-20T00:00:00Z", ...o });
const box = (status, o = {}) => ({ id: "c1", status, claimedAt: "2027-01-02T12:00:00Z", tracking: null, shippingAddress: status === "owed" ? null : addr, cancelReason: null, ...o });
const cur = (o) => ({ eligible: true, drop: drop(), claim: null, savedAddress: null, suggestedAddress: null, box: null, waiting: 0, ...o });
const past = [["The Nativity box", "2026-12-01", "delivered"], ["The box of Saint Nicholas, with an icon and a very long name of its own", "2026-11-01", "shipped"]].map(([dropTitle, periodMonth, status], i) => ({ ...box(status, { id: `h${i}`, tracking: status === "shipped" ? "9400100000000000000000" : null }), dropId: `o${i}`, dropTitle, periodMonth, imageUrl: null, dropStatus: "shipped" }));
const STATES = {
  none: cur({ drop: null }), address: cur({}), suggested: cur({ suggestedAddress: addr }), owed2: cur({ box: box("owed"), waiting: 2 }), claimed: cur({ claim: box("claimed"), box: box("claimed"), savedAddress: addr }),
  packed: cur({ drop: drop({ status: "fulfilling" }), claim: box("packed"), box: box("packed"), savedAddress: addr }), shipped: cur({ drop: drop({ status: "shipped" }), claim: box("shipped", { tracking: "9400100000000000000000" }), box: box("shipped", { tracking: "9400100000000000000000" }), savedAddress: addr }),
  cancelled: cur({ claim: box("cancelled"), box: box("cancelled"), savedAddress: addr }), closed: cur({ drop: drop({ status: "closed" }) }), notpro: cur({ eligible: false, drop: null }), broken: { __status: 500, __raw: "{}" },
};
const answers = (s) => ({ "/api/eikon-box/current": STATES[s], "/api/eikon-box/mine": { claims: s === "claimed" ? [{ ...box("claimed"), dropId: "d-2027-01", dropTitle: "The Theophany box", periodMonth: "2027-01-01", imageUrl: null, dropStatus: "open" }, ...past] : [] } });
const measure = (p) => p.evaluate(() => {
  const main = document.querySelector("main") ?? document.body, vw = document.documentElement.clientWidth, out = [];
  for (const e of main.querySelectorAll("h1,h2,p,span,button,a,li,label,input,select")) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; if (r.right > vw + 0.5 || r.left < -0.5) out.push(`past the edge: ${e.tagName} "${(e.textContent || e.name || "").trim().slice(0, 40)}" ${r.left.toFixed(0)}..${r.right.toFixed(0)}`); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible" && getComputedStyle(e).textOverflow !== "ellipsis") out.push(`cut: ${e.tagName} "${(e.textContent || "").trim().slice(0, 40)}"`); }
  return { out, wide: document.documentElement.scrollWidth - vw };
});
const only = (process.env.ONLY ?? "").split(",").filter(Boolean); const want = (n) => !only.length || only.includes(n);
// 1. The page in every state at his size
if (want("states")) for (const s of Object.keys(STATES)) for (const pal of s === "claimed" || s === "address" ? [null, "parchment", "christmas"] : [null]) {
  const a = await his(b, "/account/eikon-box/", { reader: s === "notpro" ? "plus" : "pro", day: DAY, answers: answers(s), palette: pal, wait: 2600, scale: 1.5 });
  const m = await measure(a.page), text = await a.page.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 230)); await a.shot(`box-${TAG}/page-${s}-${pal ?? "dark"}`);
  say(!m.out.length && m.wide <= 0 && !a.said.some((x) => /THROWN/.test(x)), `${s} (${pal ?? "dark"}): ${text}${m.out.length ? " || " + m.out.slice(0, 4).join(" ; ") : ""}${a.said.length ? " || said: " + a.said.slice(0, 2).join(" ; ") : ""}`); await a.ctx.close();
}
// 2. The row on You, and on Settings
if (want("rows")) for (const [w, h] of [[434, 964], [360, 640], [820, 1180]]) for (const path of ["/account/", "/settings/"]) {
  const a = await his(b, path, { reader: "pro", day: DAY, answers: answers("claimed"), wait: 2600, w, h }); const r = await a.page.evaluate(() => { const l = [...document.querySelectorAll('a[href*="/account/eikon-box"]')].filter((e) => e.getClientRects().length); return l.map((e) => { const q = e.getBoundingClientRect(); return `"${e.innerText.replace(/\s+/g, " ").slice(0, 80)}" ${q.width.toFixed(0)}x${q.height.toFixed(0)}`; }); });
  if (r.length) { await a.page.evaluate(() => document.querySelector('a[href*="/account/eikon-box"]')?.scrollIntoView({ block: "center" })); await sleep(400); } await a.shot(`box-${TAG}/row-${path.replace(/\W/g, "")}-${w}`); console.log(`--  ${w}x${h} ${path}: ${r.length ? r.join(" ; ") : "no row"}`); await a.ctx.close();
}
// 3. The card "Where should your box go?" on the screens it can stand over
if (want("card")) for (const [name, path] of [["prayers", "/prayers/"], ["evening", "/prayers/evening/"], ["bible", "/bible/genesis/1/"], ["discover", "/discover/"], ["calendar", "/calendar/"], ["you", "/account/"], ["news", "/whats-new/"], ["pricing", "/pricing/"], ["saint", "/saints/"], ["box", "/account/eikon-box/"]]) {
  const a = await his(b, path, { reader: "pro", day: DAY, answers: answers("address"), wait: 3200, scale: 1.5, store: { "purify:chant.ask": "off" } });
  const r = await a.page.evaluate(() => { const c = [...document.querySelectorAll("[data-foot-bar]")].find((e) => /Where should your box go/.test(e.textContent)); if (!c) return null; const card = c.firstElementChild.getBoundingClientRect(), hit = []; const under = [...document.querySelectorAll("a,button")].filter((e) => !c.contains(e) && e.getClientRects().length).map((e) => [e, e.getBoundingClientRect()]).filter(([e, q]) => q.bottom > card.top + 4 && q.top < card.bottom - 4 && q.right > card.left && q.left < card.right && q.top < innerHeight && ["fixed", "sticky"].includes((function up(x) { while (x && x !== document.body) { const p = getComputedStyle(x).position; if (p === "fixed" || p === "sticky") return p; x = x.parentElement; } return ""; })(e))); for (const [e, q] of under) hit.push(`${(e.getAttribute("aria-label") || e.innerText || "").replace(/\s+/g, " ").slice(0, 30)} ${q.top.toFixed(0)}..${q.bottom.toFixed(0)}`); return { card: [card.left, card.top, card.right, card.bottom].map(Math.round), hit }; });
  await a.shot(`box-${TAG}/card-${name}`); console.log(`--  card on ${path}: ${r ? `at ${r.card.join(",")} | held things under it: ${r.hit.join(" ; ") || "none"}` : "not there"}${a.said.some((x) => /THROWN/.test(x)) ? " || " + a.said[0] : ""}`); await a.ctx.close();
}
await b.close(); console.log(bad ? `${bad} NO` : "none NO");
