#!/usr/bin/env node
// The whole way in one picture: each step on a computer above, at a phone's width below.
//
//   node docs/plans/v2.1/desktop/first-steps/whole-way.mjs <port> <out.jpg> [language]
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { at, launch, openPurify, still, visitor } from "./open.mjs";

const sharp = createRequire(path.join(process.cwd(), "package.json"))("sharp");
/** Two rows of screens on one sheet: a computer above, a phone's width below. */
export async function sheet(rows, out) {
  const GAP = 20, W = 640, H = Math.round((W * 900) / 1440), PW = 300, PH = Math.round((PW * 844) / 390);
  const n = Math.max(rows[0].length, rows[1].length);
  const parts = [];
  for (let i = 0; i < n; i++) {
    if (rows[0][i]) parts.push({ input: await sharp(rows[0][i]).resize(W, H).toBuffer(), left: GAP + i * (W + GAP), top: GAP });
    if (rows[1][i]) parts.push({ input: await sharp(rows[1][i]).resize(PW, PH).toBuffer(), left: GAP + i * (W + GAP) + (W - PW) / 2, top: GAP * 2 + H });
  }
  await sharp({ create: { width: GAP + n * (W + GAP), height: GAP * 3 + H + PH, channels: 3, background: "#4a4f59" } }).composite(parts).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [port, out, l = "en"] = process.argv.slice(2);
  const b = await launch();
  const rows = await Promise.all([[1440, 900], [390, 844]].map(async ([w, h]) => {
    const v = await visitor(b, { port, w, h, l, scale: 1.5 });
    const shots = [];
    const shot = async () => { await still(v.page, 1100); shots.push(await v.page.screenshot()); };
    const { page } = v;
    await page.goto(v.site, { waitUntil: "load" }); await still(page, 1500); await shot();
    await openPurify(v); await shot();
    const next = async (sel, name) => { await page.locator(`[data-first-steps] ${sel}`).first().click(); await at(page, name); };
    await next('[data-first-screen="prayer"] button >> nth=0', "finish");
    await page.waitForTimeout(1300); shots.push(await page.screenshot());
    await at(page, "account"); await shot();
    await page.getByRole("button", { name: "Continue without an account" }).click(); await at(page, "background");
    await page.getByRole("button", { name: "Catholic", exact: true }).click(); await shot();
    await page.getByRole("button", { name: "Continue", exact: true }).click(); await at(page, "church");
    await page.locator('[data-church-answer="not-yet"]').click(); await shot();
    await page.getByRole("button", { name: "Continue", exact: true }).click(); await at(page, "intent");
    await page.getByRole("button", { name: "The Gospels" }).click(); await page.getByRole("button", { name: "The Liturgy" }).click();
    await page.evaluate(() => document.querySelector("[data-first-steps]").scrollTo(0, 0)); await shot();
    await page.getByRole("button", { name: /^Continue with/ }).click(); await at(page, "week"); await shot();
    await page.getByRole("button", { name: "Begin", exact: true }).click(); await page.waitForURL(/bible/, { timeout: 25_000 }); await page.waitForTimeout(1500); await shot();
    await v.ctx.close();
    return shots;
  }));
  await b.close();
  await sheet(rows, out);
}
