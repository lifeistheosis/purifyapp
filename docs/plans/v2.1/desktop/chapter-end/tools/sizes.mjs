import fs from "node:fs"; import zlib from "node:zlib";
const L = ["john/1","psalms/118","psalms/116","luke/24","revelation/22","genesis/1","1-thessalonians/5"];
const hrefs = (h) => new Set([...h.matchAll(/<a\b[^>]*?href="([^"]+)"/g)].map((m) => m[1]));
for (const p of L) {
  const r = {}; for (const [n, o] of [["b", 3201], ["a", 3202]]) { const h = await (await fetch(`http://127.0.0.1:${o}/bible/${p}`)).text(); r[n] = { h, s: Buffer.byteLength(h), g: zlib.gzipSync(h, { level: 6 }).length, l: hrefs(h) }; if (n === "a") fs.writeFileSync(`html/after/${p.replace("/", "-")}.html`, h); }
  console.log(p.padEnd(18), "html", r.b.s, "->", r.a.s, r.a.s - r.b.s, " gz", r.b.g, "->", r.a.g, r.a.g - r.b.g, " links lost:", [...r.b.l].filter((x) => !r.a.l.has(x)).join(" ") || "none", " gained:", [...r.a.l].filter((x) => !r.b.l.has(x)).join(" ") || "none", " all", r.a.l.size);
}
