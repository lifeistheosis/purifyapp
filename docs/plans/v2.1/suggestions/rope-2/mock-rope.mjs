// The prayer rope, two variants for his yes (2026-12-19), drawn on the native export with the held
// change (rope-2/held.patch) and held to checkMock.
import path from "node:path";
import { checkMock, openPhone, printMockCheck } from "../../../../../scripts/mock-check.mjs";
import { go } from "../../../../../scripts/lib/shell-server.mjs";
const SHOTS = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import fs from "node:fs";
const OUT = path.resolve("out/rope-mock");
fs.mkdirSync(OUT, { recursive: true });
for (const f of ["rope-quiet.png", "rope-bright.png"]) fs.copyFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "assets", f), path.join(OUT, f));
let ok = true;
for (const [route, name] of [["/prayers/rope/?n=12", "variant-1-side"], ["/prayers/rope-whole/?n=12", "variant-2-whole"]]) {
  const { browser, page } = await openPhone({ scale: 2 });
  await go(page, route);
  await sleep(4000);
  await page.getByRole("button", { name: "Not now" }).first().tap().catch(() => {});
  await sleep(800);
  await page.screenshot({ path: path.join(SHOTS, `${name}.jpg`), type: "jpeg", quality: 75 });
  const res = await checkMock(page, "body", { pixels: true });
  ok = printMockCheck(res, name) && ok;
  if (name === "variant-1-side") {
    await page.getByRole("button", { name: "Your rope" }).tap();
    await sleep(1500);
    await page.screenshot({ path: path.join(SHOTS, "your-rope.jpg"), type: "jpeg", quality: 75 });
    const res2 = await checkMock(page, "body", { pixels: true });
    ok = printMockCheck(res2, "your rope sheet") && ok;
  }
  await browser.close();
}
process.exit(ok ? 0 : 1);
