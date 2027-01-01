// The five German pages whose line of source changed, read in a browser as a German reader: on this tree and on December 29's.
import fs from "node:fs"; process.env.TODAY_PORT = "3102"; process.env.ROUND_PORT = "3100";
const { launch, open, settle, pool } = await import("/home/user/checker/house/walk/lib.mjs"); const dir = "/home/user/checker/shots/german"; fs.mkdirSync(dir, { recursive: true });
const browser = await launch(); let bad = 0; const ven = { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2 };
const P = ["/prayers/morning", "/prayers/evening", "/prayers/creed", "/councils/first-nicaea/the-symbol-of-the-faith", "/faq", "/prayers/learning/sign-of-the-cross"];
await pool(P, 2, async (p) => { for (const site of ["today", "round"]) {
  const o = await open(browser, { site, path: p, lang: "de", wait: 1300, kind: "p430", over: ven }); const { page } = o; await settle(page, 500);
  // Everything that opens is opened, so that a line in a closed part is read too.
  await page.evaluate(async () => { for (const d of document.querySelectorAll("details")) d.open = true; for (const b of document.querySelectorAll('main button[aria-expanded="false"]')) { if (/menu|men|teilen|share/i.test(b.getAttribute("aria-label") ?? "")) continue; b.click(); await new Promise((r) => setTimeout(r, 60)); } }); await page.waitForTimeout(700);
  const g = await page.evaluate(() => { const t = document.body.innerText.replace(/\s+/g, " "); const w = /in eigener Verantwortung|Die deutsche Übersetzung ist unsere eigene|zeichneten es sich bei jeder Wendung/.exec(t); const d = /Diözese Berlin|Metropolie von Wien/.exec(t); return { lang: document.documentElement.lang, says: w ? t.slice(Math.max(0, w.index - 80), w.index + 120) : null, dioceses: d ? t.slice(Math.max(0, d.index - 60), d.index + 60) : null, h1: document.querySelector("h1")?.innerText }; });
  if (site === "round") { const ok = g.says && !g.dioceses; if (!ok) bad++; console.log(`${ok ? "yes" : "NO "} ${p} (${g.lang}, "${g.h1?.replace(/\n/g, " ")}"): "${g.says}"${g.dioceses ? ` STILL: "${g.dioceses}"` : ""}`); const l = page.getByText(/in eigener Verantwortung|ist unsere eigene|zeichneten es sich/).last(); if (await l.count()) { await l.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await page.waitForTimeout(300); await page.screenshot({ path: `${dir}/${p.split("/").pop()}.png` }); } }
  else console.log(`    before, ${p}: ${g.dioceses ? `"${g.dioceses}"` : "no dioceses read there"}`);
  await o.ctx.close(); } });
console.log(bad ? `${bad} NO` : "all yes"); await browser.close();
