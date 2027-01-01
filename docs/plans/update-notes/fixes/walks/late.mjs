// The account server answers after SLOW ms: the top bar's Plus button and the look, every second, on a phone with something kept and on one with nothing.
import { launch, reader, TAG, FX, sleep } from "./lib.mjs"; const b = await launch(); const ms = +(process.env.SLOWLY ?? 5000);
for (const [name, store] of [["nothing kept", {}], ["kept from before", { "purify.reader.plusModes": "1", "purify:premiumTier": "plus" }]]) {
  const a = await reader(b, "/", { wait: 0, hold: (w, p) => (/auth\/v1\/user/.test(p) ? ms : 0), palette: null, store: { "purify.reader.theme": "rose", ...store } }); const { page } = a; const t0 = Date.now(); const line = [];
  for (let i = 0; i < 9; i++) { line.push(`${((Date.now() - t0) / 1000).toFixed(0)}s ${await page.evaluate(() => `${document.documentElement.getAttribute("data-reading-mode") ?? document.documentElement.getAttribute("data-look") ?? "dark"}, ${[...document.querySelectorAll("header a, [data-tab-topbar] a, [data-tab-topbar] button")].some((e) => e.getClientRects().length && /^Plus$/.test(e.innerText.trim()) && getComputedStyle(e).visibility !== "hidden") ? "Plus button" : "no Plus button"}`)}`); await sleep(1000); }
  console.log(name, "|", line.join(" | ")); await page.screenshot({ path: `${FX}/${TAG}-late-${name.split(" ")[0]}.png`, scale: "css" }); await page.context().close(); }
await b.close();
