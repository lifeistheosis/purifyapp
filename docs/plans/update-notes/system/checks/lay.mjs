// lay.mjs <out.png> <cols> <w> <name=file> ... : one sheet of pictures
import { launch, sheet } from "./lib.mjs";
const [out, cols, w, ...cells] = process.argv.slice(2);
const b = await launch();
await sheet(b, cells.map((c) => { const i = c.indexOf("="); return [c.slice(0, i), c.slice(i + 1)]; }), out, { cols: +cols, w: +w, cap: 2200 });
await b.close();
