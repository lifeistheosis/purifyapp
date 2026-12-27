// What the Data page says of the last sync, signed in, on opening it straight and after a while. s5-sync.mjs <reader>
import { launch, openApp, go, life, tap } from "./app.mjs"; const [reader = "catherine"] = process.argv.slice(2);
const b = await launch(); const { page, cdp } = await openApp(b, { reader, store: life() }); const read = (sel = "main") => page.evaluate(() => (document.querySelector("main")?.innerText ?? "").split("\n").filter((l) => /synced|sync/i.test(l)).slice(0, 5).join(" | "));
await go(page, "/"); await page.waitForTimeout(3000); await go(page, "/account/data/"); for (const s of [0.6, 3, 6]) { await page.waitForTimeout(s * 1000); console.log("data", s, await read()); }
await go(page, "/florilegium/"); await page.waitForTimeout(1500); console.log("florilegium", await read()); await go(page, "/account/data/"); await page.waitForTimeout(1500); console.log("data again", await read());
const btn = page.getByRole("button", { name: /^Sync now/ }); if (await btn.count()) { await tap(cdp, btn.first()).catch(async () => btn.first().click()); await page.waitForTimeout(2500); console.log("after Sync now", await read()); }
await b.close();
