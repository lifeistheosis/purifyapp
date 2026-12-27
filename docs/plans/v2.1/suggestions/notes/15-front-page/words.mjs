// How light the picture gets behind the line on a computer as its mist goes, and the contrast that leaves.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/words.mjs <port> <w>x<h>[:<language>] ...
//
// The words are hidden, the mist is set to each of MOMENTS moments (its slowest strip goes round in 282 s), and behind
// every line of the title, whichever of its words is there, the lightest pixel of all of them is told, with the contrast
// of the title's own white on it.
import { createRequire } from "node:module";

import { open } from "../shoot.mjs";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");
const MOMENTS = Number(process.env.MOMENTS ?? 24);
const lin = (v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const [port, ...windows] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let failed = 0;

async function one(arg) {
  const [size, lang] = arg.split(":");
  const [width, height] = size.split("x").map(Number);
  const over = { viewport: { width, height }, deviceScaleFactor: 1 };
  if (lang) over.storageState = { cookies: [{ name: "purify_locale", value: lang, domain: "localhost", path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax" }], origins: [] };
  const { page, ctx } = await open(browser, Number(port), { kind: "desk", path: "/", day: "2027-01-18", time: "09:20" }, over);
  const mist = await page.waitForSelector(".mist-hero-mist[data-on]", { timeout: 20_000 }).then(() => true, () => false);
  const lines = await page.evaluate(() => {
    // All the words that take turns, each where it stands.
    for (const e of document.querySelectorAll(".front-turns > [data-words]")) {
      e.textContent = e.dataset.words;
      e.removeAttribute("data-words");
    }
    const g = document.createRange();
    g.selectNodeContents(document.querySelector("#front-title"));
    return [...g.getClientRects()].filter((r) => r.width > 1).map((r) => [r.left, r.top, r.right, r.bottom].map(Math.round));
  });
  await page.addStyleTag({ content: ".mist-hero-words{visibility:hidden!important}" });
  let light = 0;
  let when = 0;
  for (let k = 0; k < (mist ? MOMENTS : 1); k++) {
    const s = (k * 282) / MOMENTS;
    await page.evaluate(async (s) => {
      for (const a of document.querySelector(".mist-hero-mist").getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = a.animationName === "mist-come" ? 1e6 : s * 1000;
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, s);
    const { data, info } = await sharp(await page.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const [l, t, r, b] of lines) for (let y = Math.max(0, t); y < Math.min(height, b); y++) for (let x = Math.max(0, l); x < Math.min(width, r); x++) {
      const v = data[(y * info.width + x) * 3];
      if (v > light) [light, when] = [v, s];
    }
  }
  const contrast = 1.05 / (lin(light) + 0.05);
  if (contrast < 4.5 || !mist) failed++;
  console.log(`${contrast < 4.5 ? "LOW " : "ok  "} ${arg.padEnd(13)} ${lines.length} lines, to ${Math.max(...lines.map((l) => l[3]))}   lightest ${light} at ${Math.round(when)} s   contrast ${contrast.toFixed(1)}${mist ? "" : "   NO MIST"}`);
  await ctx.close();
}
for (let i = 0; i < windows.length; i += 3) await Promise.all(windows.slice(i, i + 3).map(one));
await browser.close();
process.exit(failed ? 1 : 0);
