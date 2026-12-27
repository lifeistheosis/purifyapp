#!/usr/bin/env node
// A piece on its own page, as it opens: the darkest and the lightest, on a phone and a computer, on the seven palettes.
//   node docs/plans/v2.1/desktop/shop-front/piece.mjs <port> <folder>          the pictures, one sheet a piece and a size
//   node docs/plans/v2.1/desktop/shop-front/piece.mjs <port> <folder> --whole  the story whole too, on Dark and on Light
// It also says how far the ground stands from the piece's own colours (contrast, to 1), on the page and in the lists.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(path.join(process.cwd(), "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { WORN } = await import(pathToFileURL(path.join(process.cwd(), "scripts/mock-check.mjs")).href);
const [port, dir, ...flags] = process.argv.slice(2);
const PIECES = (process.env.PIECES ?? "prayer-rope-cross-tassel,eastern-orthodox-ring").split(",");
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const light = ([r, g, b]) => { const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

for (const slug of PIECES) for (const [size, w, h] of [["phone", 390, 844], ["computer", 1440, 900]]) {
  const phone = size === "phone";
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1, colorScheme: "dark", bypassCSP: true });
  await ctx.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); sessionStorage.setItem("purify.appNudge.seen", "1"); });
  await ctx.route(/\/api\/(shop\/(checkout|product-view)|analytics|visit)/, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${port}/shop/product/${slug}`, { waitUntil: "load" }).catch(() => {});
  const picture = page.locator("[data-carry-into] img").first();
  await picture.waitFor({ timeout: 20_000 });
  await picture.evaluate((i) => i.decode());
  await page.waitForTimeout(700);
  const shots = [];
  const said = [];
  for (const [label, mode, look] of WORN) {
    await page.evaluate(([m, l]) => { const e = document.documentElement; m ? e.setAttribute("data-reading-mode", m) : e.removeAttribute("data-reading-mode"); l ? e.setAttribute("data-look", l) : e.removeAttribute("data-look"); }, [mode, look]);
    await page.waitForTimeout(350);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(150);
    const shot = await page.screenshot({ type: "png" });
    shots.push(await sharp(shot).resize({ width: phone ? 300 : 620 }).png().toBuffer());
    // The ground beside the picture, and the lists' plate in the same palette, both read from the screen.
    const box = await picture.boundingBox();
    const at = await sharp(shot).extract({ left: Math.max(0, Math.round(box.x) - 12), top: Math.round(box.y + 20), width: 4, height: 4 }).removeAlpha().raw().toBuffer();
    const plate = await page.evaluate(() => { const d = document.createElement("div"); d.className = "shop-vitrine"; document.querySelector("main").append(d); const c = document.createElement("canvas").getContext("2d"); c.fillStyle = getComputedStyle(d).backgroundColor; c.fillRect(0, 0, 1, 1); d.remove(); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); });
    const own = await page.evaluate(async () => { const i = document.querySelector("[data-carry-into] img"); const c = document.createElement("canvas"); c.width = 200; c.height = 250; const x = c.getContext("2d"); x.drawImage(i, 0, 0, 200, 250); const d = x.getImageData(0, 0, 200, 250).data; const s = [0, 0, 0]; let n = 0; for (let p = 0; p < d.length; p += 4) if (d[p + 3] > 200) { n++; for (let k = 0; k < 3; k++) s[k] += d[p + k]; } return s.map((v) => v / n); }).catch(() => null);
    const g = [...at].slice(0, 3);
    said.push(`${label} rgb(${g}), ${own ? `${ratio(g, own).toFixed(2)} to 1` : "unread"}; the lists' plate rgb(${plate})${g.every((v, k) => Math.abs(v - plate[k]) <= 1) ? ", the same" : ", ANOTHER"}`);
    if (flags.includes("--whole") && (label === WORN[0][0] || mode === "parchment")) fs.writeFileSync(path.join(dir, `${slug}-${size}-whole-${label}.png`), await page.locator("[data-carry-into]").first().evaluateHandle((e) => e.closest(".overflow-clip.relative.-mx-5") ?? e).then((e) => e.asElement().screenshot()));
  }
  const tile = await sharp(shots[0]).metadata();
  const across = phone ? 7 : 4;
  await sharp({ create: { width: across * (tile.width + 8), height: Math.ceil(shots.length / across) * (tile.height + 8), channels: 3, background: "#777" } }).composite(shots.map((input, i) => ({ input, left: (i % across) * (tile.width + 8), top: Math.floor(i / across) * (tile.height + 8) }))).png().toFile(path.join(dir, `${slug}-${size}.png`));
  console.log(`${slug}, ${size}\n  ${said.join("\n  ")}`);
  await ctx.close();
}
await browser.close();
