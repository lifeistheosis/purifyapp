import { launch, his, sleep } from "../lib.mjs";
const b = await launch(); const a = await his(b, "/"); const page = a.page ?? a; const log = []; page.on("request", (r) => { const u = new URL(r.url()); if (/index\.txt|\.html$|__next|frame\.json/.test(u.pathname) || r.resourceType() === "document") log.push(r.resourceType() + " " + u.pathname); }); page.on("framenavigated", (f) => f === page.mainFrame() && log.push("NAV " + f.url()));
await sleep(2500); log.push("----start");
for (const r of ["/bible/john/3/", "/saints/paul-of-thebes/", "/heresies/arianism/", "/calendar/", "/dictionary/"]) { await page.evaluate((r) => window.next.router.push(r), r); await page.waitForFunction((r) => location.pathname === r, r, { timeout: 9000 }).catch(() => {}); await sleep(1200); log.push("== " + r + " opened " + await page.evaluate(() => window.__opened)); }
console.log(log.slice(0, 90).join("\n")); await b.close();
