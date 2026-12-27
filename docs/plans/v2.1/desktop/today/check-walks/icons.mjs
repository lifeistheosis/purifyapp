process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs"); const [day, tag] = process.argv.slice(2);
const b = await launch(); const left = ["p320", "p390", "p430", "land", "t768", "t1024", "d1024", "d1280", "d1440", "d1920"];
await Promise.all(Array.from({ length: 5 }, async () => { for (let k = left.shift(); k; k = left.shift()) { const o = await open(b, { site: "round", kind: k, path: "/prayers/today", day, wait: 1200, over: { deviceScaleFactor: 1 }, store: { "purify:secondchance.done": "1" } });
  const r = await o.page.evaluate(() => { const i = document.querySelector('[data-f="picture"]'); const e = i?.tagName === "IMG" ? i : i?.querySelector("img") ?? i; const q = e?.getBoundingClientRect(); return e ? { tag: e.tagName, box: [q.left, q.top, q.width, q.height].map(Math.round), fit: getComputedStyle(e).objectFit, at: getComputedStyle(e).objectPosition, bg: getComputedStyle(e).backgroundPosition, n: [e.naturalWidth, e.naturalHeight] } : null; });
  await o.page.screenshot({ path: `out/icon-${tag}-${k}.png` }); console.log(tag, k, JSON.stringify(r)); await o.ctx.close(); } })); await b.close();
