// Both pages in the apps' own export, opened as the phone's shell opens it (../../made-up-house/walk/app.mjs), with no network behind it.
//
//   TREE=<the round's folder, its export in out/> [SHOT=<folder>] node docs/plans/v2.1/desktop/theology-job/checks/app.mjs [a word of the rows below]
//
// The size of the letters is the app's own reading here (lib/ui/lettersPrepaint.ts), not set by hand: `letters` is what it read.
import { openApp, go } from "../../made-up-house/walk/app.mjs"; import { KINDS, chromium } from "../../made-up-house/walk/lib.mjs"; import { measure } from "./measure.mjs";
const kind = (w, h) => (KINDS[`${w}x${h}`] = { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, `${w}x${h}`);
const walk = JSON.stringify({ v: 1, done: { 1: 1766000000000, 2: 1766100000000, 3: 1766200000000, 4: 1766300000000, 5: 1766400000000 }, opened: [], ledger: {}, days: ["2026-12-25", "2026-12-26", "2026-12-27"], last: 6 });
const J = ["job", "/walkthroughs/job/"], T = ["theology", "/theology/"];
const rows = [[J, 360, 740, [1, 1.15, 1.3], ["en", "ka", "de"]], [J, 390, 844, [1, 1.3], ["en", "ka", "ru"]], [J, 1024, 768, [1, 1.15, 1.3], ["en", "ka"]], [J, 1133, 744, [1, 1.3], ["en", "ka"]], [T, 390, 844, [1, 1.3], ["en"]], [T, 1024, 768, [1, 1.15, 1.3], ["en", "fil", "ka"]], [T, 1180, 820, [1, 1.3], ["en", "ka", "de"]]]
  .flatMap(([[name, at], w, h, ks, langs]) => ks.flatMap((k) => langs.map((lang) => ({ name, at, w, h, k, lang })))).filter((r) => !process.argv[2] || Object.values(r).join(" ").includes(process.argv[2]));
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
await Promise.all(Array.from({ length: 3 }, async () => {
  while (rows.length) {
    const { name, at, w, h, k, lang } = rows.shift(); const is = `${name} ${w}x${h} ${k} ${lang}`;
    try {
      const { ctx, page, said } = await openApp(b, { kind: kind(w, h), lang, letters: k, store: name === "job" ? { "purify:walk:job": walk } : {}, scale: process.env.SHOT ? 2 : 1 });
      await go(page, at); await page.waitForFunction(() => [...document.querySelectorAll("h1, h2")].some((e) => e.getClientRects().length), null, { timeout: 20000 }); await page.waitForTimeout(1500);
      console.log(is, JSON.stringify(await page.evaluate(measure)), said.filter((s) => /THROWN/.test(s)).join(" "));
      if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/app-${is.replaceAll(" ", "-")}.png` });
      await ctx.close();
    } catch (e) { console.log(is, "FAILED", String(e).slice(0, 200)); }
  }
}));
await b.close();
