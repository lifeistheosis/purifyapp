const { launch } = await import("/home/user/checker/house/walk/lib.mjs"); import fs from "node:fs";
const b = await launch(); fs.mkdirSync("/home/user/checker/shots/brief", { recursive: true });
for (const [dir, name] of [["final", "a-sat-note-open"], ["final", "d-mon-week"], ["final", "g-jan1"], ["live", "a-sat-note-open"]]) for (const w of [390, 760]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1, colorScheme: "dark" }); const p = await c.newPage();
  await p.route("https://purifyapp.net/**", async (r) => { const path = new URL(r.request().url()).pathname; const f = `/home/user/checker/final/public${path}`; if (fs.existsSync(f)) await r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: /png$/.test(f) ? "image/png" : /jpe?g$/.test(f) ? "image/jpeg" : "image/webp" }); else { console.log("missing", path); await r.abort(); } });
  await p.setContent(fs.readFileSync(`/home/user/checker/letters/brief-${dir}/${name}.html`, "utf8")); await p.waitForTimeout(400);
  const m = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, empty: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src), links: [...new Set([...document.links].map((a) => a.href))] }));
  console.log(dir, name, w, JSON.stringify(m).slice(0, 700)); await p.screenshot({ path: `/home/user/checker/shots/brief/${dir}-${name}-${w}.png`, fullPage: true }); await c.close(); }
await b.close();
