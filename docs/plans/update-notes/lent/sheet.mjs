// A draft of the parish's sheet for Great Lent 2027 (N74), to be looked at. It is not printed and not on the website.
//
//   NODE_PATH=$(npm root -g) node docs/plans/update-notes/lent/sheet.mjs
//
// One side of paper, Letter or A4, black on white. Its days come from forty-days.mjs, so the sheet and the plan can
// never say two things. It writes sheet.png beside this file, and refuses a sheet that runs past the paper, cuts a
// word, wraps a line that must not wrap, carries a dash, or prints on more than one page of either paper.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { CLEAN_MONDAY, DAYS } from "./forty-days.mjs";

const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const data = (f, type) => `data:${type};base64,${readFileSync(here(f)).toString("base64")}`;
const DAY = 86_400_000;
const MONTH = ["January", "February", "March", "April", "May"];
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const PAPER = { Letter: { width: 816, height: 1056 }, A4: { width: 794, height: 1123 } };

/** The days of the forty that carry a name, by their number. None is a fixed feast, so the sheet serves both calendars. */
const NAMED = {
  1: "Clean Monday",
  7: "Sunday of Orthodoxy",
  14: "St. Gregory Palamas",
  21: "The Holy Cross",
  28: "St. John of the Ladder",
  35: "St. Mary of Egypt",
};
const AFTER = ["Lazarus Saturday", "Palm Sunday", "Holy Monday", "Holy Tuesday", "Holy Wednesday", "Holy Thursday", "Holy Friday", "Holy Saturday", "Pascha"];

const cell = (i) => {
  const at = new Date(CLEAN_MONDAY + i * DAY);
  if (at.getUTCDay() !== (i + 1) % 7) throw new Error(`day ${i + 1} stands under the wrong weekday`);
  const date = i === 0 || at.getUTCDate() === 1 ? `${MONTH[at.getUTCMonth()]} ${at.getUTCDate()}` : `${at.getUTCDate()}`;
  const d = DAYS[i];
  if (!d) {
    const name = AFTER[i - DAYS.length];
    return `<div class="${name === "Pascha" ? "pascha" : "after"}"><p class="when"><span>${date}</span></p><p class="big">${name.replace(" ", "<br>")}</p></div>`;
  }
  const [book, ...chapters] = d.label.split(" ");
  return `<div><p class="when"><span>${date} · Day ${d.day}</span></p><p class="big">${book}<br>${chapters.join(" ")}</p>${NAMED[d.day] ? `<p class="name">${NAMED[d.day]}</p>` : ""}</div>`;
};

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Gospels in Lent, 2027. Draft.</title><style>
@font-face{font-family:"DM Sans";src:url(${data("../../../../app/fonts/google/dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2", "font/woff2")}) format("woff2");font-weight:100 1000}
@page{margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#fff;color:#000;font-family:"DM Sans",sans-serif}
.sheet{--days:repeat(6,1fr) 1.36fr;width:100vw;height:100vh;padding:46px 48px 42px;display:flex;flex-direction:column}
.parish{display:grid;grid-template-columns:3fr 2fr;gap:28px}
.parish p{display:flex;align-items:flex-end;gap:10px;font-size:14px;line-height:1;height:30px}
.parish i{flex:1;border-bottom:1px solid #000;height:100%}
.title{margin-top:30px;display:flex;justify-content:space-between;align-items:baseline}
h1{font-size:46px;line-height:1;letter-spacing:-.022em;font-weight:700}
.draft{font-size:14px}
.line{margin-top:11px;font-size:17.5px;line-height:1.35}
.grid{margin-top:22px;flex:1;display:grid;grid-template-columns:var(--days);grid-template-rows:auto repeat(7,1fr)}
.grid>b{font-size:12.5px;font-weight:500;padding-bottom:7px}
.grid>div{border-top:1px solid #000;padding:7px 9px 0 0}
.grid>div:nth-child(7n){padding-inline-end:0}
.when{font-size:12px;line-height:1.25}
.big{margin-top:5px;font-size:17px;line-height:1.16;font-weight:700;letter-spacing:-.015em}
.name{margin-top:4px;font-size:12px;line-height:1.25}
.after .big{font-weight:400;font-size:16px;line-height:1.23}
.pascha .big{font-size:30px;line-height:1.1;letter-spacing:-.025em}
.notes{border-top:1px solid #000;padding-top:12px;display:grid;grid-template-columns:var(--days);font-size:15px;line-height:1.4}
.notes p{grid-column:span 3;white-space:nowrap}
.notes p:last-child{grid-column:span 1}
.notes b{font-weight:700;display:block}
.foot{margin-top:20px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;line-height:1.25}
.foot span{display:flex;align-items:center;gap:7px}
.foot img{height:17px;filter:brightness(0)}
</style></head><body><main class="sheet">
<div class="parish"><p>Parish<i></i></p><p>Services<i></i></p></div>
<div class="title"><h1>The Gospels in Lent</h1><span class="draft">Draft</span></div>
<p class="line">All four in the forty days of Great Lent 2027. About eleven minutes a day, in any Bible.</p>
<div class="grid">${WEEK.map((w) => `<b>${w}</b>`).join("")}
${Array.from({ length: 49 }, (_, i) => cell(i)).join("\n")}
</div>
<div class="notes"><p><b>Missed a day?</b>Read today’s with everyone.</p><p><b>The fast</b>Ask your priest.</p><p><b>Holy Week</b>Come to church.</p></div>
<div class="foot"><span><img src="${data("../../../../public/purify-cross-mark.png", "image/png")}" alt="">Made by Purify. Hear each day’s reading, free: purifyapp.net/lent</span><span>A mistake? purifyapp.net/support</span></div>
</main></body></html>`;

const { chromium } = createRequire(import.meta.url)("playwright");
// The browser of this machine by its path: where the repository has its own Playwright installed, that one looks for another.
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(own) ? { executablePath: own } : {});
const faults = [];
const out = mkdtempSync(join(tmpdir(), "sheet-"));
try {
  for (const [paper, viewport] of Object.entries(PAPER)) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const seen = await page.evaluate(() => {
      const f = [];
      const root = document.documentElement;
      if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth) f.push(`runs past the paper: ${root.scrollWidth} by ${root.scrollHeight}`);
      const box = (e) => e.getBoundingClientRect();
      for (const c of document.querySelectorAll(".grid>div")) {
        const r = document.createRange();
        r.selectNodeContents(c);
        if (r.getBoundingClientRect().bottom > box(c).bottom - 1) f.push(`fills its day: ${c.innerText.replace(/\n/g, " ")}`);
      }
      const lines = (e) => {
        const r = document.createRange();
        r.selectNodeContents(e);
        return new Set([...r.getClientRects()].map((b) => Math.round(b.top))).size;
      };
      for (const e of document.querySelectorAll(".when span,.name,.line,.foot span,.grid>b,h1")) if (lines(e) > (e.querySelector("img") ? 2 : 1)) f.push(`wraps: ${e.innerText}`);
      for (const e of document.querySelectorAll(".big")) if (lines(e) > 2) f.push(`wraps: ${e.innerText.replace(/\n/g, " ")}`);
      for (const e of document.querySelectorAll("p,b,h1,span")) if (box(e).right > innerWidth - 40 || box(e).bottom > innerHeight - 30) f.push(`too near the edge: ${e.innerText.slice(0, 40)}`);
      if (/[\u2013\u2014]/.test(document.body.innerText)) f.push("carries a dash");
      if (!document.fonts.check('700 17px "DM Sans"')) f.push("DM Sans did not load");
      return f;
    });
    faults.push(...seen.map((s) => `${paper}: ${s}`));
    const pdf = join(out, `${paper}.pdf`);
    await page.pdf({ path: pdf, format: paper, printBackground: true });
    const pages = Number(/Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [pdf], { encoding: "utf8" }))[1]);
    if (pages !== 1) faults.push(`${paper}: prints on ${pages} pages`);
    if (paper === "Letter") await page.screenshot({ path: here("sheet.png") });
    await page.close();
  }
} finally {
  await browser.close();
  rmSync(out, { recursive: true, force: true });
}
if (faults.length) {
  console.error(faults.join("\n"));
  process.exit(1);
}
console.log("sheet.png: one page on Letter and on A4, nothing cut, nothing past the paper");
