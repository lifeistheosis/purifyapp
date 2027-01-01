import { open, launch } from "/home/user/purifyapp/docs/plans/update-notes/community/lag/measure/open.mjs";
const b = await launch(); const { page } = await open(b, { reader: "plus", hold: (w) => (w === "door" ? 150 : 0) });
page.on("response", async (r) => { const p = new URL(r.url()).pathname; if (/data_moves|entitlements/.test(p) && r.request().method() !== "OPTIONS") console.log(p, r.status(), (await r.text().catch(() => "?")).slice(0, 200), (r.request().headers().authorization ?? "none").slice(0, 20), r.request().headers().accept); });
await page.goto("https://localhost/", { waitUntil: "load" }); await page.waitForTimeout(8000);
console.log(await page.evaluate(() => Object.keys(localStorage).filter((k) => /psalm|accounts/.test(k)).map((k) => k + "=" + localStorage.getItem(k).slice(0, 80)))); await b.close();
