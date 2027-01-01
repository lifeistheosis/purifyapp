// The three letters opened at a phone's width and a computer's; their pictures answered by this tree's own server.
process.env.TREE ??= "/home/user/checker/tonight"; const { launch } = await import("/home/user/checker/house/walk/lib.mjs"); import fs from "node:fs";
const b = await launch(); const L = "/home/user/checker/letters/"; const links = new Set();
await Promise.all(["2027-01-03", "2027-01-17", "2027-01-24"].flatMap((d) => [[390, 2], [760, 1]].map(async ([w, s]) => {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: s }); const p = await c.newPage(); const miss = [];
  await c.route((u) => u.protocol.startsWith("http"), async (r) => { const u = new URL(r.request().url()); const a = await fetch(`http://localhost:3100${u.pathname}${u.search}`); if (a.status !== 200) miss.push(`${a.status} ${u.pathname}`); await r.fulfill({ status: a.status, contentType: a.headers.get("content-type"), body: Buffer.from(await a.arrayBuffer()) }); });
  await p.setContent(fs.readFileSync(`${L}${d}.html`, "utf8"), { waitUntil: "load" }); await p.waitForTimeout(500); await p.screenshot({ path: `/home/user/checker/shots/letter-${d}-${w}.png`, fullPage: true });
  const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); if (w === 390) for (const a of await p.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => `${a.innerText.trim().replace(/\s+/g, " ").slice(0, 40)} -> ${a.getAttribute("href").replace(/token=[^&]+/, "token=…")}`))) links.add(a);
  console.log(`${d} ${w}: over ${over}, missing ${miss.join(",") || "none"}`); await c.close();
})));
await b.close(); console.log([...links].join("\n"));
