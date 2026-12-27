// Point 5, the look: node box.mjs 360,390 en,ar,fil      (widths, languages)
// Each state, on every palette and look, held to the design rules by scripts/mock-check.mjs (the open card with pixels;
// the closed box without, since the only words it would add are the card's own, hidden under the lid).
import { check, end, faults } from "./lib.mjs";
import { EVERY, checkMock, measure, open, shut, OUT } from "./browser.mjs";
import { createRequire } from "node:module";
import { TREE } from "./browser.mjs";
const sharp = createRequire(`${TREE}/package.json`)("sharp");
const widths = (process.argv[2] ?? "360,390,412,800,1032,1440").split(",").map(Number), langs = (process.argv[3] ?? "en,ar,fil").split(","); await faults([]);
const jobs = []; for (const lang of langs) for (const width of widths) jobs.push([lang, width]);
/** The state on every palette and look, small, side by side: for the eye. */
async function sheet(page, name) {
  const was = await page.evaluate(() => [document.documentElement.getAttribute("data-reading-mode"), document.documentElement.getAttribute("data-look")]);
  const wear = (mode, look) => page.evaluate(([m, l]) => { const h = document.documentElement; h.toggleAttribute("data-reading-mode", Boolean(m)); if (m) h.setAttribute("data-reading-mode", m); h.toggleAttribute("data-look", Boolean(l)); if (l) h.setAttribute("data-look", l); }, [mode ?? null, look ?? null]);
  const parts = []; let i = 0; for (const [, mode, look] of EVERY) { await wear(mode, look); await page.waitForTimeout(450); const img = await sharp(await page.screenshot()).resize({ width: 170 }).png().toBuffer({ resolveWithObject: true }); parts.push({ input: img.data, left: (i % 11) * 176, top: Math.floor(i / 11) * (img.info.height + 6), h: img.info.height }); i++; }
  await wear(...was); const h = parts[0].h; await sharp({ create: { width: 11 * 176, height: 2 * (h + 6), channels: 3, background: "#777" } }).composite(parts.map(({ input, left, top }) => ({ input, left, top }))).png().toFile(`${OUT}/${name}-palettes.png`);
}
async function one([lang, width]) {
  const o = await open({ width, lang }); const at = `${lang} ${width}`;
  try {
    for (const state of ["tied", "open"]) {
      if (state === "tied") await o.sealed(); else { await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(500); }
      const dir = await o.page.evaluate(() => document.documentElement.dir || "ltr"); const a = await measure(o.page);
      check(!a.length && dir === (lang === "ar" ? "rtl" : "ltr"), `${at} ${state}: everything is on the screen, whole, and ${dir === "rtl" ? "right to left" : "left to right"}${a.length ? `: ${a.join("; ")}` : ""}`); await o.shot(`${lang}-${width}-${state}`);
      if (width === 390 && lang === "en") await sheet(o.page, `${lang}-${width}-${state}`);
      const t = await checkMock(o.page, ".giftbox", { pixels: state === "open", palettes: EVERY }); if (state === "tied") t.unmeasured = t.unmeasured.filter((u) => !/a picture is drawn across it/.test(u));
      const ok = !t.failures.length && !t.unmeasured.length; check(ok, `${at} ${state}: the design rules on all ${EVERY.length} palettes and looks${ok ? "" : `: ${[...t.failures.map((f) => `${f.check} ${f.palette ?? ""} ${f.what} ${f.detail}`), ...t.unmeasured].join("; ")}`}`);
    }
    console.log(`note  ${at}: "${await o.words()}"`); check(!o.faults.length && o.claims.length === 1, `${at}: no error on the page, one asking${o.faults.length ? `: ${o.faults.join(" ")}` : ""}`);
  } catch (e) { check(false, `${at}: ${String(e).split("\n")[0].slice(0, 200)}`); await o.shot(`${lang}-${width}-stopped`).catch(() => {}); } finally { await o.done(); }
}
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await one(jobs.shift()); })); await shut(); end();
