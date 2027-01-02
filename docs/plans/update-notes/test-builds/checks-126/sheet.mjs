// sheet.mjs to.png [cols] [w] name=file... : several pictures on one sheet, each under a name of its own
import * as L from "../lib.mjs"; const [to, cols, w, ...files] = process.argv.slice(2); L.fs.mkdirSync(L.path.dirname(to), { recursive: true });
await L.sheetOf(files.map((f) => { const i = f.indexOf("="); return i > 0 ? [f.slice(0, i), f.slice(i + 1)] : f; }), to, { cols: +cols, w: +w }); console.log(to);
