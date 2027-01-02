// ../beside.webp: the build he had in his hand above, the new one below, four screens each, one made-up reader in both.
//   node beside.mjs <export of Android 123> <the new export> <to.webp>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [before, now, to, side, folder] = process.argv.slice(2);
const { launch, openApp, sleep, still, TREE } = await import("../../../system/checks/lib.mjs");

/** A choice of the old editor, far below the card: its group, then the nth of it. */
const inTheForm = (label, nth) => async (page) => {
  const group = page.locator(`[role$="group"][aria-label="${label}"]`).first();
  await group.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await sleep(500);
  await group.locator('button,[role="radio"]').nth(nth).tap(); await sleep(900); await still(page);
};

// One side's four pictures, in a process of its own: which export is read is settled as the checks' own file is loaded.
if (side) {
  const { PROFILES } = await import("./sample.mjs"), of = (id) => PROFILES.find((s) => s.id === id), b = await launch();
  const old = { edit: inTheForm("Banner color", 6), "edit-theme": inTheForm("Profile theme", 7) };
  for (const id of ["own", "dressed", "edit", "edit-theme"]) {
    const { page, ctx } = await openApp(b, of(id).to, { look: "default", scale: 2, ...of(id).o }), act = (side === "before" && old[id]) || of(id).act;
    if (act) await act(page);
    await page.waitForFunction(() => !document.querySelector(".pf-verse-held"), null, { timeout: 20000 }); await sleep(400);
    await page.screenshot({ path: path.join(folder, `${side}-${id}.png`) });
    await ctx.close();
  }
  await b.close();
  process.exit(0);
}

const at = fs.mkdtempSync(path.join(os.tmpdir(), "beside-")), sharp = createRequire(`${TREE}/package.json`)("sharp");
for (const [s, out] of [["before", before], ["now", now]]) execFileSync(process.execPath, [fileURLToPath(import.meta.url), before, now, to, s, at], { env: { ...process.env, APP_OUT: out }, stdio: "inherit" });
const faces = `${TREE}/app/fonts/google`, face = fs.readFileSync(`${faces}/${fs.readdirSync(faces).find((f) => /^dmsans.*u0-.*woff2$/.test(f))}`).toString("base64"), W = 460;
const picture = async (f) => `data:image/webp;base64,${(await sharp(path.join(at, f)).resize({ width: W }).webp({ quality: 92 }).toBuffer()).toString("base64")}`;
let html = "";
for (const [s, word] of [["before", "Android 123"], ["now", "Now"]]) {
  html += `<h2>${word}</h2><div class=r>`;
  for (const [id, name] of [["own", "Your own profile"], ["dressed", "A member, with everything on"], ["edit", "A banner chosen"], ["edit-theme", "A theme chosen"]]) html += `<figure><img src="${await picture(`${s}-${id}.png`)}"><figcaption>${name}</figcaption></figure>`;
  html += "</div>";
}
const b = await launch(), page = await (await b.newContext({ viewport: { width: 4 * W + 3 * 28 + 80, height: 900 }, deviceScaleFactor: 1 })).newPage();
await page.setContent(`<style>@font-face{font-family:D;src:url(data:font/woff2;base64,${face}) format("woff2");font-weight:100 1000}body{margin:0;padding:40px;background:#8d9095;color:#101013;font-family:D}h2{margin:0 0 18px;font-size:34px;font-weight:600}.r{display:flex;gap:28px;margin-bottom:44px}figure{margin:0;width:${W}px}img{display:block;width:100%;border-radius:22px}figcaption{margin-top:12px;font-size:22px}</style>${html}`);
await page.evaluate(() => document.fonts.ready);
await sharp(await page.screenshot({ fullPage: true })).webp({ quality: 84 }).toFile(to);
await b.close(); fs.rmSync(at, { recursive: true });
console.log(`${to}: ${Math.round(fs.statSync(to).size / 1024)} KB`);
