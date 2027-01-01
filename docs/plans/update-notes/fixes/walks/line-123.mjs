// The short line for Android 123 (docs/plans/update-notes/fixes/README.md): the top bar over a prayer's icon when its words come
// late, and Android's own Back on the first steps with the ground under the phone's clock.   line-123.mjs bar|back
import { launch, his, TAG, FX, sleep } from "./lib.mjs"; import { sheet } from "/home/user/checks/app.mjs"; import { PHONE } from "/home/user/122/ps.mjs";
const what = process.argv[2] ?? "bar"; const W = +(process.env.W ?? 434), H = +(process.env.H ?? 964); const b = await launch(); const f = []; let bad = 0;
const ok = (n, yes, more = "") => { if (!yes) bad++; console.log(yes ? "ok " : "NO ", n, more); };
if (what === "bar") {
  const ways = { en: {}, modern: { store: { "purify:prayers.english": "modern" } }, de: { lang: "de" }, ar: { lang: "ar" } };
  for (const [n, o] of Object.entries(ways)) for (const path of (process.env.PAGES ?? "/prayers/morning/,/prayers/midday/,/prayers/evening/").split(",")) {
    const a = await his(b, path, { ...o, w: W, h: H, wait: 2600 });
    const at = () => a.page.evaluate(() => { const q = document.querySelector("[data-mobile-topbar]"); const t = document.getElementById("prayer-title"); return { y: Math.round(scrollY), solid: q.hasAttribute("data-solid"), named: q.hasAttribute("data-revealed"), title: t?.textContent, top: Math.round(t?.getBoundingClientRect().top ?? -1), foot: q.offsetHeight }; });
    const top = await at(); ok(`${n} ${path} clear at the top`, !top.solid && !top.named, JSON.stringify(top));
    const to = `${FX}/${TAG}-bar-${n}-${path.split("/")[2]}.png`; await a.page.screenshot({ path: to, scale: "css", clip: { x: 0, y: 0, width: W, height: 420 } }); f.push([`${n} ${path}`, to]);
    await a.page.evaluate(() => window.scrollTo({ top: 700, behavior: "instant" })); await sleep(500); const on = await at(); if (on.y > 0) ok(`${n} ${path} solid and named further down`, on.solid && on.named, JSON.stringify(on)); else console.log("   it does not scroll here");
    await a.page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await sleep(500); const back = await at(); ok(`${n} ${path} clear again`, !back.solid && !back.named, JSON.stringify(back)); await a.ctx.close();
  }
  await sheet(b, f, `${FX}/${TAG}-bar.png`, { cols: 6, w: 300 });
} else {
  const a = await his(b, "/", { seen: false, w: W, h: H, wait: 4500, init: `(${PHONE})()`, store: process.env.STORE ? JSON.parse(process.env.STORE) : {} });
  const now = () => a.page.evaluate(() => document.querySelector("[data-first-steps]")?.getAttribute("data-first-steps") ?? (document.querySelector("[role=dialog].lm-hero") ? `welcome: ${document.querySelector("[role=dialog].lm-hero h1, [role=dialog].lm-hero h2")?.textContent}` : "gone"));
  const press = async () => { const n = await a.page.evaluate(() => window.__back(false)); await sleep(900); return n; }; const tap = async (l) => { await l.first().click({ timeout: 5000 }); await sleep(900); };
  const shot = async (n) => { const to = `${FX}/${TAG}-back-${n}.png`; await a.page.screenshot({ path: to, scale: "css" }); f.push([n, to]); };
  const first = await now(); console.log("opens on", first); await press(); ok("Back on the first step leaves it", (await now()) === first, await now());
  const B = (re) => a.page.locator("[data-first-steps] button").filter({ hasText: re }).filter({ visible: true });
  await tap(B(/^Begin|^Open/)); ok("on the prayer", (await now()) === "prayer", await now()); await press(); ok("Back: the church", (await now()) === "today", await now());
  await tap(B(/^Begin|^Open/)); await tap(B(/not now/i)); ok("on the account", (await now()) === "account", await now()); await press(); ok("Back: the prayer", (await now()) === "prayer", await now());
  await tap(B(/not now/i)); await tap(B(/without/i)); ok("on where from", (await now()) === "background", await now()); await press(); ok("Back: the account", (await now()) === "account", await now());
  await tap(B(/without/i)); await tap(B(/prefer not/i)); await sleep(500); ok("on the church", (await now()) === "church", await now());
  console.log(await a.page.locator("[data-first-steps] button").filter({ visible: true }).allTextContents());
  await tap(B(/not|isn.t|none|no church/i)); await tap(B(/^Continue/)); ok("on what are you looking for", (await now()) === "intent", await now()); await sleep(900); await shot("intent-top");
  const clock = () => a.page.evaluate(() => { const c = document.querySelector(".fs-clock"); return c ? { o: getComputedStyle(c).opacity, h: c.getBoundingClientRect().height, top: c.getBoundingClientRect().top } : null; }); console.log("clock", await clock());
  await a.page.evaluate(() => { document.querySelector("[data-first-steps]").scrollTop = 190; }); await sleep(400); await shot("intent-moved"); const c = await clock(); ok("the clock has a ground", c?.o === "1" && c.top === 0 && c.h === 46, JSON.stringify(c));
  await press(); ok("Back: the church's question", (await now()) === "church", await now()); console.log("clock", await clock()); await press(); ok("Back: where from", (await now()) === "background", await now());
  await sheet(b, f, `${FX}/${TAG}-back.png`, { cols: 4, w: 434 }); console.log(a.said.filter((s) => /THROWN/.test(s)));
}
console.log(bad ? `${bad} NO` : "ALL OK"); await b.close();
