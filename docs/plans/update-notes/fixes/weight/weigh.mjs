// weigh.mjs <export> <out.json>: every file's bytes, packed bytes (deflate 6, as lib/build/exportSize.ts) and a hash of its content
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { createHash } from "node:crypto";
const [dir, out] = process.argv.slice(2); const o = {};
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { const b = fs.readFileSync(p); o[path.relative(dir, p)] = [b.length, zlib.deflateRawSync(b, { level: 6 }).length, createHash("sha1").update(b).digest("hex").slice(0, 12)]; } } };
walk(dir); fs.writeFileSync(out, JSON.stringify(o)); const v = Object.values(o); console.log(v.length, "files", (v.reduce((a, x) => a + x[0], 0) / 1048576).toFixed(1), "MB,", (v.reduce((a, x) => a + x[1], 0) / 1048576).toFixed(2), "packed");
