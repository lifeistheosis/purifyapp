// wall.mjs <tag> <screen> <out> [cols] [w] : one screen in every look, on one wall.
import fs from "node:fs"; import { launch, PICS, sheet } from "./lib.mjs";
const [tag, screen, out, cols = "6", w = "290"] = process.argv.slice(2);
const L = [["Dark", "dark"], ["True black", "black"], ["Candlelight", "candlelight"], ["Monastery", "monastery"], ["Councils", "councils"], ["Cappadocian", "cappadocian"], ["Night sky", "nightsky"], ["Dawn", "dawn"], ["Incense", "incense"], ["Holy Mountain", "athos"], ["Forest", "forest"], ["Mosaic", "mosaic"], ["Damask", "damask"], ["Light", "parchment"], ["2026 Christmas", "christmas2026"], ["Jordan", "jordan"], ["Blush", "blush"], ["Roses", "rose"], ["Lavender", "lavender"], ["Olive", "olive"], ["Stone", "stone"], ["Linen", "linen"]];
const b = await launch(); const P = PICS; const f = L.map(([n, id]) => [n, `${P}/${tag}-${screen}-${id}.png`]).filter(([, f]) => fs.existsSync(f));
await sheet(b, f, out, { cols: +cols, w: +w, cap: 2000 }); await b.close(); console.log(f.length, out);
