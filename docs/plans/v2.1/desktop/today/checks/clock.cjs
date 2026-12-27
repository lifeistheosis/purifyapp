// The server's clock follows a file, so a page can be asked for on any day.
const fs = require("node:fs");
const Real = Date;
let off = 0, seen = 0;
const now = () => {
  const t = Real.now();
  if (t - seen > 100) { seen = t; try { const at = fs.readFileSync(process.env.CLOCK_FILE, "utf8").trim(); off = at ? Real.parse(at) - t : 0; } catch { off = 0; } }
  return t + off;
};
class Told extends Real { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } }
if (process.env.CLOCK_FILE && !globalThis.__told) { globalThis.__told = 1; Told.parse = Real.parse; Told.UTC = Real.UTC; Object.defineProperty(Told, 'name', { value: 'Date' }); globalThis.Date = Told; }
