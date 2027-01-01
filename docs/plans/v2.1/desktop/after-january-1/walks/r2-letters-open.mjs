// The three letters opened at a phone's two widths and a computer's; every picture answered by this tree's own server on 3100, as a mail program would (a redirect followed).
process.env.TREE ??= "/home/user/checker/tonight"; const { launch } = await import("/home/user/checker/house/walk/lib.mjs"); import fs from "node:fs";
const b = await launch(); const L = "/home/user/checker/letters/"; const OUT = "/home/user/checker/shots/r2"; const links = new Set();
await Promise.all([["2027-01-03", null], ["2027-01-03", "prophet-malachi.v2.jpg"], ["2027-01-17", null], ["2027-01-17", "anthony-the-great.v2.jpg"], ["2027-01-24", null]].map(async ([d, old]) => { for (const [w, s] of [[390, 2], [434, 2], [760, 1]]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: s }); const p = await c.newPage(); const seen = [];
  await c.route((u) => u.protocol.startsWith("http"), async (r) => { const u = new URL(r.request().url()); const a = await fetch(`http://localhost:3100${u.pathname}${u.search}`); seen.push(`${u.pathname.split("/").pop()} ${a.status}${a.redirected ? " by way of " + new URL(a.url).pathname.split("/").pop() : ""} ${a.headers.get("content-type")}`); await r.fulfill({ status: a.status, contentType: a.headers.get("content-type"), body: Buffer.from(await a.arrayBuffer()) }); });
  let html = fs.readFileSync(`${L}${d}.html`, "utf8"); if (old) html = html.replaceAll(/(anthony-the-great|prophet-malachi)\.v3\.jpg/g, old);
  await p.setContent(html, { waitUntil: "load" }); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/letter-${d}${old ? "-old" : ""}-${w}.png`, fullPage: true });
  const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth + 1, pics: [...document.images].map((i) => `${i.src.split("/").pop()} ${i.naturalWidth}x${i.naturalHeight} shown ${Math.round(i.getBoundingClientRect().width)}x${Math.round(i.getBoundingClientRect().height)} alt "${i.alt}"`) }));
  console.log(`${d}${old ? " as a letter sent before the push" : ""} ${w}: over ${r.over}; ${seen.join(" ; ")}; ${r.pics.join(" ; ")}`); await c.close();
} }));
await b.close();
