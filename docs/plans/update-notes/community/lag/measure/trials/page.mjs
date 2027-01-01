// The privacy page's three places, in English and in German, as a phone shows them.
import { launch, open } from "/home/user/house/walk/lib.mjs"; import { createRequire } from "node:module";
const b = await launch(); const out = process.argv[2];
for (const [lang, marks] of [["en", ["Whether you are signed in or not, Purify", "Apart from the copy of Community posts", "never cached by the"]], ["de", ["Ob du angemeldet bist oder nicht, Purify", "Abgesehen von", "vom Service-Worker nie"]]]) {
  const a = await open(b, { site: "round", kind: "p390", reader: null, lang, path: "/privacy", goto: false });
  await a.page.goto(a.base + "/privacy", { waitUntil: "load" }); await a.page.waitForTimeout(2500);
  console.log(lang, await a.page.evaluate(() => [document.documentElement.lang, document.querySelector("h1")?.textContent]));
  for (const [i, m] of marks.entries()) { const at = await a.page.evaluate((m) => { const p = [...document.querySelectorAll("p")].find((x) => x.textContent.replace(/\s+/g, " ").includes(m)); if (!p) return null; p.scrollIntoView({ block: "center" }); return Math.round(p.getBoundingClientRect().height); }, m); console.log("  ", m, at); if (at) { await a.page.waitForTimeout(400); await a.page.screenshot({ path: `${out}/privacy-${lang}-${i + 1}.png` }); } }
  await a.ctx.close();
}
await b.close();
