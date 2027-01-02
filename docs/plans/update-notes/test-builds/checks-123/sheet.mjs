// sheet.mjs to.png [cols] [w] files... : several pictures on one sheet
import * as L from "./lib.mjs"; const [to, cols, w, ...files] = process.argv.slice(2); await L.sheetOf(files, to, { cols: +cols, w: +w }); console.log(to);
