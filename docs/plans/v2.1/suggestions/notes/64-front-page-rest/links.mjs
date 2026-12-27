// links.mjs <today> <new>   every address today's page links to is linked still; one heading of the first rank, a heading for each section, in order
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [today, now] = process.argv.slice(2);
const b = await chromium.launch();
const read = async (port, w, h, js = true) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, javaScriptEnabled: js, isMobile: w < 700, hasTouch: w < 700 });
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 60000 }); await p.waitForTimeout(1200);
  const out = await p.evaluate(() => {
    const where = (e) => (e.closest("footer") ? "foot" : e.closest("header,nav") ? "bar" : "page");
    const links = [...document.querySelectorAll("a[href]")].map((a) => [a.getAttribute("href"), where(a), a.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })]);
    const heads = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => h.checkVisibility({ checkVisibilityCSS: true })).map((h) => [h.tagName, h.textContent.trim().replace(/\s+/g, " ").slice(0, 70), where(h)]);
    const sections = [...document.querySelectorAll("main section")].filter((s) => s.checkVisibility()).map((s) => { const id = s.getAttribute("aria-labelledby"); return [id, s.getAttribute("aria-label"), document.getElementById(id)?.textContent.trim().slice(0, 40)]; });
    return { links, heads, sections, h1: document.querySelectorAll("h1").length, title: document.title, description: document.querySelector('meta[name="description"]')?.content, canonical: document.querySelector('link[rel="canonical"]')?.href, ld: document.querySelectorAll('script[type="application/ld+json"]').length };
  });
  await c.close();
  return out;
};
const clean = (h) => h.replace(/[?#].*$/, "");
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const [a, z, plain] = [await read(today, w, h), await read(now, w, h), await read(now, w, h, false)];
  const A = new Set(a.links.map(([x]) => x)), Z = new Set(z.links.map(([x]) => x)), P = new Set(plain.links.map(([x]) => x));
  const lost = [...A].filter((x) => !Z.has(x));
  console.log(`\n${w}x${h}: today ${A.size} addresses, new ${Z.size}, without scripts ${P.size}`);
  console.log("  exactly the same address no longer there:", lost.length ? lost.map((x) => `${x}${[...Z].some((y) => clean(y) === clean(x)) ? " (its page is, by another address)" : " LOST"}`).join(", ") : "none");
  console.log("  new:", [...Z].filter((x) => !A.has(x)).join(", "));
  console.log("  not in the page as it comes, before any script:", [...Z].filter((x) => !P.has(x)).join(", ") || "none");
  console.log("  h1:", z.h1, "· title and description the same:", a.title === z.title && a.description === z.description, "· canonical the same:", a.canonical === z.canonical, "· ld+json", a.ld, z.ld);
  let was = 0; const jumps = [];
  for (const [t, words] of z.heads) { const n = +t[1]; if (n > was + 1) jumps.push(`${t} "${words}" after H${was}`); was = n; }
  console.log("  headings:", z.heads.map(([t, x, at]) => `${t}${at === "page" ? "" : ` (${at})`} ${x}`).join(" | "));
  console.log("  a rank left out:", jumps.join("; ") || "none");
  console.log("  sections without a name:", z.sections.filter(([id, label, words]) => !label && !(id && words)).length, "of", z.sections.length);
}
await b.close();
