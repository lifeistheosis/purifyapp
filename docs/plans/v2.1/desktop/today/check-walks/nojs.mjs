/* eslint-disable -- a walk kept as it ran */
import fs from "node:fs";
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const browser = await launch();
const rows = [];
await Promise.all([["round","p390"],["today","p390"],["round","d1440"],["today","d1440"]].map(async ([site, kind]) => {
  const o = await open(browser, { site, kind, path: "/prayers/today", day: "2027-01-01T13:30:00Z", over: { javaScriptEnabled: false }, wait: 1200 });
  await o.page.screenshot({ path: `out/nojs-${site}-${kind}.png` });
  const at = await o.page.evaluate(() => { const r = document.getElementById("today-first"); const chain = []; for (let e = r; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) chain.push(`${e.tagName}#${e.id}.${String(e.className).slice(0, 40)} ${s.display}/${s.visibility}/${s.opacity}`); } return { there: !!r, chain, main: (document.querySelector("main")?.innerText ?? "").replace(/\n+/g, " | ").slice(0, 260), body: document.body.innerText.replace(/\n+/g, " | ").slice(0, 200) }; });
  rows.push(`${site} ${kind} ${JSON.stringify(at)}`); await o.ctx.close();
}));
console.log(rows.sort().join("\n")); await browser.close();
