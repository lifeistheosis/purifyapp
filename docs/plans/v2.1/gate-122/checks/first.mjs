// first.mjs : does the export open as his phone, and what do the pages look like: a contact sheet of the places a sheet is opened from
import { launch, his, sheetNow, sleep, PICS } from "./lib.mjs"; import { sheet } from "/home/user/checks/app.mjs";
const b = await launch(); const pages = process.argv.slice(2); const out = [];
await Promise.all([0, 1].map(async (k) => { for (let i = k; i < pages.length; i += 2) { const [path, reader] = pages[i].split("@"); const a = await his(b, path, { reader: reader || null, wait: 2500 }); const n = path.replace(/\W+/g, "_") + (reader ?? ""); await a.shot(n); out.push([pages[i], `${PICS}/${n}.png`]); console.log(pages[i], await a.page.evaluate(() => location.pathname), a.said.slice(0, 3).join(" | ").slice(0, 300)); await a.ctx.close(); } }));
await sheet(b, out, `${PICS}/first.png`, { cols: 4, w: 434, cap: 964 }); await b.close();
