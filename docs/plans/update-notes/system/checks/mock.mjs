// mock.mjs <out.json> <screens,...|all> [selector] : checkMock, with pixels, in all 22 looks, on the app's own screens as they are.
import fs from "node:fs"; import { launch, openApp, TREE } from "./lib.mjs"; import { SCREENS } from "./screens.mjs";
const { checkMock, EVERY } = await import(`${TREE}/scripts/mock-check.mjs`);
const [file, which = "all", sel] = process.argv.slice(2); const q = SCREENS.filter((s) => which === "all" || which.split(",").includes(s.id)); const b = await launch(); const out = {}; const t0 = Date.now();
for (const s of q) { try { const a = await openApp(b, s.to, { look: "default", ...(s.o ?? {}) }); if (s.act) await s.act(a.page); const r = await checkMock(a.page, sel ?? (s.id === "sheet" ? "[role=dialog]" : s.to === "/" ? "[data-arrives-whole]" : "main, #main"), { palettes: EVERY, pixels: true }); out[s.id] = { failures: r.failures, unmeasured: r.unmeasured, allowed: [...(r.allowed ?? [])] }; await a.ctx.close(); console.log(s.id, r.failures.length, Math.round((Date.now() - t0) / 1000) + "s"); } catch (e) { console.log("ERR", s.id, String(e).slice(0, 200)); } fs.writeFileSync(file, JSON.stringify(out)); }
await b.close();
