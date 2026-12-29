// Opens every packed text of a built iPhone app with the project's own function, writes the plain folder, and holds it beside Android's.
//   node open-pack.mjs <folder with Payload/App.app/public> <plain out> <Android's assets/public>
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
const { open, filesOf } = await import("/home/user/purifyapp/scripts/ios-pack.mjs");
const [IN, OUT, AND] = process.argv.slice(2); const t0 = Date.now(); let packed = 0, plain = 0, bad = 0; const names = new Set();
for (const rel of filesOf(IN)) { const buf = fs.readFileSync(path.join(IN, rel)); let to = rel, body = buf; if (rel.endsWith(".br")) { to = rel.slice(0, -3); try { body = open(buf); packed++; } catch (e) { bad++; console.log("BAD", rel, String(e).slice(0, 90)); continue; } } else plain++; names.add(to); const f = path.join(OUT, to); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); }
console.log(`packed ${packed}, plain ${plain}, would not open ${bad}, in ${Date.now() - t0} ms`);
const a = new Set(filesOf(AND)); const h = (f) => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex"); let same = 0; const differ = [], onlyI = [], onlyA = [];
for (const n of names) { if (!a.has(n)) { onlyI.push(n); continue; } if (h(path.join(OUT, n)) === h(path.join(AND, n))) same++; else differ.push(n); } for (const n of a) if (!names.has(n)) onlyA.push(n);
console.log(`same as Android's ${same}, differ ${differ.length}, only the iPhone's ${onlyI.length}, only Android's ${onlyA.length}`);
const kind = (l) => { const c = {}; for (const n of l) { const k = n.startsWith("_next/") ? "_next" : path.extname(n) || "none"; c[k] = (c[k] ?? 0) + 1; } return JSON.stringify(c); };
console.log("differ", kind(differ), differ.slice(0, 4)); console.log("only iPhone", kind(onlyI), onlyI.slice(0, 6)); console.log("only Android", kind(onlyA), onlyA.slice(0, 6));
