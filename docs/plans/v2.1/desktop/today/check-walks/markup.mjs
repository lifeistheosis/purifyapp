/* eslint-disable -- a walk kept as it ran */
// No reader's own words in the page as it is sent; the small script's size; the page's weight as sent (gzip, brotli) and the scripts it asks for.
import zlib from "node:zlib"; import fs from "node:fs";
process.env.TREE = "/home/user/check/r3d";
const { cookiesFor, READERS } = await import("/home/user/house/walk/lib.mjs"); const { sql } = await import("/home/user/house/walk/house.mjs");
const nonce = (s) => s.replace(/nonce="[^"]*"|nonce\\":\\"[^"\\]*/g, "nonce").replace(/"[A-Za-z0-9_-]{22}"/g, '"n"');
for (const path of (process.argv[2] ?? "/prayers/today").split(",")) for (const [site, base] of [["round 2", "http://localhost:3101"], ["round 3", "http://localhost:3100"]]) {
  const guest = await (await fetch(base + path)).text(); const rows = [];
  for (const who of ["catherine", "arabic", "owner", "noname"]) {
    const c = await cookiesFor(who, base); const r = await fetch(base + path, { headers: { cookie: c.map((x) => `${x.name}=${x.value}`).join("; ") } }); const h = await r.text(); const u = READERS[who];
    const words = [u.name, u.name?.split(" ")[0], u.email, u.email.split("@")[0], who === "catherine" ? "Reading St. John" : null].filter(Boolean);
    const name = sql(`select coalesce(handle,'') from public.profiles p join auth.users a on a.id=p.id where a.email='${u.email}'`); if (name) words.push(name);
    const found = words.filter((w) => h.includes(w) && !guest.includes(w)); rows.push(`${who}: ${found.length ? "HOLDS " + found.join(", ") : "none of their words"} (${words.length} looked for), ${h.length - guest.length >= 0 ? "+" : ""}${h.length - guest.length} bytes to a guest's`);
  }
  const buf = Buffer.from(guest); const scripts = [...new Set([...guest.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g)].map((m) => m[1]))], css = [...new Set([...guest.matchAll(/href="(\/_next\/static\/[^"]+\.css)"/g)].map((m) => m[1]))];
  let js = 0, st = 0; const dir = site === "round 2" ? "/home/user/check/r2/.next" : "/home/user/check/r3/.next"; const size = (p) => { try { return zlib.brotliCompressSync(fs.readFileSync(dir + p.replace("/_next", ""))).length; } catch { return 0; } };
  for (const s of scripts) js += size(s); for (const s of css) st += size(s);
  const small = guest.match(/<script[^>]*>(\(function\(T\)[\s\S]*?)<\/script>/)?.[1] ?? "";
  console.log(`== ${site} ${path}: page ${buf.length} bytes, ${zlib.gzipSync(buf).length} gzip, ${zlib.brotliCompressSync(buf).length} brotli; ${scripts.length} scripts ${js} brotli; ${css.length} styles ${st} brotli; small script ${small.length} bytes (${small ? zlib.brotliCompressSync(Buffer.from(small)).length : 0} brotli)\n   ${rows.join("\n   ")}`);
}
console.log("reports of script-src:", sql("select body from public.csp_reports limit 1").slice(0, 300));
