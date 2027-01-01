// The parish's sheet for Great Lent 2027 (N74, his Yes of January 1, 2027), in both its versions, from one page.
//
//   node docs/plans/update-notes/lent/sheet.mjs
//
// It writes, beside this file:
//   sheet.html        the sheet to type into: a parish and its services, then Print. Left empty, it prints the lines
//                     to write on by hand. One file that asks nothing of any address, so nothing typed can leave it.
//   sheet-letter.pdf  the one to write on by hand, for Letter and for A4. Printed from that same page.
//   sheet-a4.pdf
//   sheet.png         how each comes out of the printer, and the page on a phone
//   sheet-typed.png
//   sheet-page.png
//
// The days come from forty-days.mjs and the bulletin's lines from bulletin.txt, so no two of them can say two things.
// It is a draft, and says so: DRAFT below comes off when purifyapp.net/lent is live and his priest has read it.
//
// It refuses a sheet that prints on more than one page, runs past the paper or too near its edge, cuts or wraps what
// must stand on one line, carries a dash, or asks anything of any address, with nine ways of filling it in, on both
// papers, and once as a browser prints it that does not know the paper's margins (older Safari).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { CLEAN_MONDAY, DAYS } from "./forty-days.mjs";

const DRAFT = true;

const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const root = (f) => here(`../../../../${f}`);
const data = (f, type) => `data:${type};base64,${readFileSync(root(f)).toString("base64")}`;
const DAY = 86_400_000;
const MONTH = ["January", "February", "March", "April", "May"];
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const PAPER = { letter: { width: 816, height: 1056 }, a4: { width: 794, height: 1123 } };

/* ── The sheet ─────────────────────────────────────────────────────── */

/** Where a mistake is told: the app's own address. Never purifyapp.net/support, which opens Purify Plus and the shop. */
const WRITE = readFileSync(root("lib/legal/entity.ts"), "utf8").match(/SUPPORT_EMAIL = "([^"]+@purifyapp\.net)"/)?.[1];
if (!WRITE) throw new Error("lib/legal/entity.ts has no SUPPORT_EMAIL");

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

const day = (i) => {
  const at = new Date(CLEAN_MONDAY + i * DAY);
  if (at.getUTCDay() !== (i + 1) % 7) throw new Error(`day ${i + 1} stands under the wrong weekday`);
  const date = i === 0 || at.getUTCDate() === 1 ? `${MONTH[at.getUTCMonth()]} ${at.getUTCDate()}` : `${at.getUTCDate()}`;
  const d = DAYS[i];
  if (!d) {
    const name = AFTER[i - DAYS.length];
    return `<div class="${name === "Pascha" ? "day pascha" : "day after"}"><span class="when">${date}</span><span class="big">${name.replace(" ", "<br>")}</span></div>`;
  }
  const [book, ...chapters] = d.label.split(" ");
  return `<div class="day"><span class="when">${date} \u00b7 Day ${d.day}</span><span class="big">${book}<br>${chapters.join(" ")}</span>${NAMED[d.day] ? `<span class="name">${NAMED[d.day]}</span>` : ""}</div>`;
};

const sheet = `<div class="sheet">
<div class="head">
<div class="row" id="on-parish"><span>Parish</span><i></i><b></b></div>
<div class="row" id="on-services"><span>Services</span><i></i><div class="list"><div></div></div></div>
</div>
<div class="title"><h2>The Gospels in Lent</h2>${DRAFT ? "<span>Draft</span>" : ""}</div>
<div class="line">All four in the forty days of Great Lent 2027. About eleven minutes a day, in any Bible.</div>
<div class="days">${WEEK.map((w) => `<b>${w}</b>`).join("")}
${Array.from({ length: 49 }, (_, i) => day(i)).join("\n")}
</div>
<div class="notes"><div><b>Missed a day?</b>Read today\u2019s with everyone.</div><div><b>The fast</b>Ask your priest.</div><div><b>Holy Week</b>Come to church.</div></div>
<div class="foot"><span><img src="${data("public/purify-cross-mark.png", "image/png")}" alt="">Made by Purify. Hear each day\u2019s reading, free: purifyapp.net/lent</span><span>A mistake? ${WRITE}</span></div>
</div>`;

/** The sheet is 700 wide on either paper, so what fits on the screen fits on the page. */
const sheetCss = `
.paper{width:816px;height:1056px;padding-top:46px;background:#fff;color:#000;transform:scale(var(--k,1));transform-origin:0 0}
.sheet{width:700px;height:964px;margin:0 auto;display:flex;flex-direction:column;--days:repeat(6,1fr) 1.36fr;font-size:14px;line-height:1.3;-webkit-font-smoothing:auto}
.sheet h2,.sheet b{font-weight:700}
.head{height:78px;flex:none}
.row{height:39px;display:flex;align-items:flex-end;gap:10px;line-height:1}
.row i{flex:1;height:100%;border-bottom:1px solid #000}
.row>b,.row>.list{display:none}
.row.on{height:auto;display:block}
.row.on>span,.row.on>i{display:none}
.row.on>b{display:block;line-height:1.12;letter-spacing:-.015em;overflow-wrap:anywhere;text-wrap:balance}
.row.on>.list{display:block;overflow:hidden;line-height:1.32}
.row.on+.row.on{margin-top:6px}
/* Services stand on one line, parted by middle dots; the dot that would begin a line falls outside it. */
.list>div{display:flex;flex-wrap:wrap;margin-inline-start:-14px}
.list span{position:relative;max-width:100%;padding-inline-start:14px;overflow-wrap:anywhere}
.list span::before{content:"\\00b7";position:absolute;inset-inline-start:5px}
.title{margin-top:27px;display:flex;justify-content:space-between;align-items:baseline}
.title h2{margin:0;font-size:43px;line-height:1;letter-spacing:-.022em}
.line{margin-top:9px;font-size:17px;line-height:1.3}
.days{margin-top:16px;flex:1;display:grid;grid-template-columns:var(--days);grid-template-rows:auto repeat(7,1fr)}
.days>b{font-size:12.5px;font-weight:500;padding-bottom:6px}
.day{border-top:1px solid #000;padding:6px 8px 0 0}
.day:nth-child(7n){padding-inline-end:0}
.day span{display:block}
.when,.day .name{font-size:12px;line-height:1.25}
.big{margin-top:4px;font-size:17px;line-height:1.16;font-weight:700;letter-spacing:-.015em}
.day .name{margin-top:3px}
.after .big{font-weight:400;font-size:16px;line-height:1.23}
.pascha .big{font-size:30px;line-height:1.1;letter-spacing:-.025em}
.notes{border-top:1px solid #000;padding-top:11px;display:grid;grid-template-columns:var(--days);font-size:15px;line-height:1.38}
.notes div{grid-column:span 3;white-space:nowrap}
.notes div:last-child{grid-column:span 1}
.notes b{display:block}
.foot{margin-top:15px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;line-height:1.25}
.foot span{display:flex;align-items:center;gap:7px}
.foot img{height:17px;filter:brightness(0)}
`;

/** What is printed: the sheet and nothing round it. */
const printCss = `
@page{margin:0}
@media print{
:root{color-scheme:light}
html,body{background:#fff}
.k-page{max-width:none;padding:0}
.k-title,.k-foot,.k-section:not(.holds),.holds>h2,.holds>p{display:none}
.k-section.holds{margin:0}
.stage{height:auto!important;overflow:visible;border-radius:0;outline:0}
/* A browser that does not know the paper: small enough for Letter inside the widest margins one sets by itself. */
.paper{width:auto;height:auto;padding-top:30px;transform:none;break-inside:avoid}
.sheet{height:906px}
}
@media print and (min-width:815px) and (max-width:817px) and (min-height:1055px) and (max-height:1057px){.paper{padding-top:46px}.sheet{height:964px}}
@media print and (min-width:793px) and (max-width:795px) and (min-height:1121px) and (max-height:1124px){.paper{padding-top:52px}.sheet{height:1019px}}
`;

/* ── The page round it: the design kit's, with two fields of its own ── */

const pageCss = `
.quiet{color:var(--k-ink-3)!important;font-size:var(--k-text-ui)!important;line-height:1.5!important}
.k-section>h2+p{color:var(--k-ink-3)}
.field{display:block}
.field+.field{margin-top:var(--k-space-4)}
.field span{display:flex;justify-content:space-between;gap:var(--k-space-3);margin-bottom:6px;font-size:var(--k-text-ui);line-height:20px;font-weight:600;color:var(--k-ink)}
.field small{font-size:var(--k-text-detail);font-weight:400;color:var(--k-ink-3)}
.field textarea{display:block;width:100%;min-height:48px;margin:0;padding:11px 14px;border:1px solid var(--k-line);border-radius:var(--k-radius-md);background:var(--k-well);color:var(--k-ink);font-family:inherit;font-size:16px;line-height:24px;resize:none;overflow:hidden}
.field ::placeholder{color:var(--k-ink-3);opacity:1}
/* As the app's own: a tapped field lights its fine edge, and the ring is the keyboard's (app/globals.css, "A field a finger or a mouse has reached"). */
:root[data-input="pointer"] .field :focus-visible{outline:1px solid color-mix(in srgb,var(--k-ink) 32%,transparent);outline-offset:-1px}
.stage{overflow:hidden;border-radius:4px;outline:1px solid var(--k-line)}
#lines{margin:0 0 var(--k-space-4);padding:0}
#lines p+p{margin-top:var(--k-space-2)}
`;

/** What the page does, in his own browser. It sets what is typed on the sheet, prints, and copies the three lines. */
function inHisBrowser() {
  const at = (s) => document.querySelector(s);
  const html = document.documentElement;
  addEventListener("pointerdown", () => (html.dataset.input = "pointer"), true);
  addEventListener("keydown", (e) => e.key === "Tab" && (html.dataset.input = "keyboard"), true);

  // The paper is drawn at its own size, and made as small as the screen asks.
  const small = () => {
    const k = Math.min(1, at(".stage").clientWidth / 816);
    at(".paper").style.setProperty("--k", k);
    at(".stage").style.height = `${1056 * k}px`;
  };

  /** The largest size, from the first to the last, at which it stands inside its room. */
  const fit = (el, from, to, tall) => {
    for (let size = from; size >= to; size -= 0.5) {
      el.style.fontSize = `${size}px`;
      if (el.offsetHeight <= tall && el.scrollWidth <= el.clientWidth) return true;
    }
    return false;
  };

  /** A field is as tall as what is in it, so nothing typed is out of sight. */
  const grow = (field) => {
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight + 2}px`;
  };

  const HEAD = 78, LINE = 39, GAP = 6;
  const set = () => {
    grow(at("#parish"));
    grow(at("#services"));
    const parish = at("#parish").value.replace(/\s+/g, " ").trim();
    const services = at("#services").value.split("\n").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
    const name = at("#on-parish>b");
    const list = at("#on-services>.list");
    at("#on-parish").classList.toggle("on", Boolean(parish));
    at("#on-services").classList.toggle("on", services.length > 0);
    name.textContent = parish.replace(/(^|\s)(St\.?|Sts\.?|SS\.?|Saints?) /gi, "$1$2\u00a0"); // a saint's name stays with its "Saint"
    list.firstChild.replaceChildren(...services.map((s) => Object.assign(document.createElement("span"), { textContent: s })));
    if (services.length) fit(list, 14.5, 8, parish ? 38 : HEAD - LINE - GAP);
    if (parish) {
      const room = services.length ? HEAD - GAP - list.offsetHeight : HEAD - LINE;
      // On one line if it can be read from a pew's length, and on two or three if not.
      name.style.whiteSpace = "nowrap";
      if (!fit(name, 26, 18, room)) {
        name.style.whiteSpace = "";
        fit(name, 24, 8, room);
      }
    }
  };

  at("#parish").addEventListener("input", set);
  at("#parish").addEventListener("keydown", (e) => e.key === "Enter" && (e.preventDefault(), at("#services").focus()));
  at("#services").addEventListener("input", set);
  at("#print").addEventListener("click", () => print());
  at("#copy").addEventListener("click", async () => {
    const lines = [...document.querySelectorAll("#lines p")].map((p) => p.textContent).join("\n");
    try {
      await navigator.clipboard.writeText(lines);
    } catch {
      getSelection().selectAllChildren(at("#lines"));
      document.execCommand("copy");
      getSelection().removeAllRanges();
    }
    at("#copy").textContent = "Copied";
    setTimeout(() => (at("#copy").textContent = "Copy"), 2500);
  });
  addEventListener("resize", () => (small(), set()));
  addEventListener("beforeprint", set);
  document.fonts.addEventListener("loadingdone", set);
  small();
  set();
}

const kit = ["tokens.css", "pieces.css"].map((f) => readFileSync(root(`docs/brand/kit/${f}`), "utf8")).join("\n").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*\n+/g, "\n").trim();
const FACE = "app/fonts/google/dmsans-v17-rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu";
const MORE = /U\+0100[^"']*/.exec(readFileSync(root("app/fonts/google/index.ts"), "utf8"))[0];
const faces = `@font-face{font-family:"DM Sans";src:url(${data(`${FACE}6-K6z9mXgjU0.woff2`, "font/woff2")}) format("woff2");font-weight:100 1000;unicode-range:${MORE}}
@font-face{font-family:"DM Sans";src:url(${data(`${FACE}0-K6z9mXg.woff2`, "font/woff2")}) format("woff2");font-weight:100 1000}`;
const script = `(${inHisBrowser})()`;
const only = `default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${createHash("sha256").update(script).digest("base64")}'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'`;
const lines = readFileSync(here("bulletin.txt"), "utf8").trim().split("\n");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${only}">
<meta name="viewport" content="width=device-width, initial-scale=1">
${DRAFT ? '<meta name="robots" content="noindex">\n' : ""}<title>The Gospels in Lent 2027, for your parish${DRAFT ? " (draft)" : ""}</title>
<style>
${faces}
${kit}
:root{--k-pic-cross:url("${data("public/purify-cross-mark.png", "image/png")}")}
${pageCss.trim()}
${sheetCss.trim()}
${printCss.trim()}
</style>
</head>
<body>
<main class="k-page">
<header class="k-title">
<span class="k-mark" role="img" aria-label="Purify"></span>
<span class="k-eyebrow">Great Lent 2027${DRAFT ? " \u00b7 Draft" : ""}</span>
<h1>A sheet for your parish</h1>
<p class="k-lede">The four Gospels in forty days, for any Bible.</p>
</header>
<section class="k-section" aria-labelledby="h-parish">
<h2 id="h-parish">Your parish</h2>
<p>Leave it empty to write it by hand.</p>
<div class="k-tray k-card">
<label class="field"><span>Parish</span><textarea id="parish" rows="1" maxlength="160" autocomplete="off" spellcheck="false" enterkeyhint="next" placeholder="St. Nicholas Orthodox Church"></textarea></label>
<label class="field"><span>Services <small>One on each line</small></span><textarea id="services" rows="4" maxlength="400" autocomplete="off" spellcheck="false" placeholder="Sunday, Divine Liturgy, 10:00 AM"></textarea></label>
<button class="k-button" id="print" type="button">Print</button>
</div>
<p class="quiet">What you type stays on this page. It is kept nowhere and sent to no one.</p>
</section>
<section class="k-section holds" aria-labelledby="h-sheet">
<h2 id="h-sheet">The sheet</h2>
<p>One page, on Letter or A4.</p>
<div class="stage" dir="ltr"><div class="paper" data-mock-allow="palette" data-mock-why="it is paper: black on white, whatever the page wears">
${sheet}
</div></div>
</section>
<section class="k-section" aria-labelledby="h-bulletin">
<h2 id="h-bulletin">For the bulletin</h2>
<p>Or to say after the Liturgy.</p>
<div id="lines">${lines.map((l) => `<p>${l}</p>`).join("")}</div>
<button class="k-button k-button-quiet" id="copy" type="button">Copy</button>
</section>
<footer class="k-foot"><p>Edgar, the Purify Team</p><p class="k-meta">purifyapp.net</p></footer>
</main>
<script>${script}</script>
</body>
</html>
`;
writeFileSync(here("sheet.html"), html);

/* ── Filled in nine ways, printed on both papers, and held to its rules ── */

/** Made-up parishes, each a way the two fields can be filled. The first but one is the picture. */
const LONG = "Holy Dormition of the Mother of God and Saint Seraphim of Sarov Orthodox Cathedral of Example City";
const FOUR = ["Saturday, Great Vespers, 5:00 PM", "Sunday, Hours and Divine Liturgy, 9:40 AM", "Wednesday, Presanctified Liturgy, 6:30 PM", "Friday, Akathist to the Mother of God, 7:00 PM"];
const WAYS = {
  "left empty": ["", []],
  "a very long name and four services": [LONG, FOUR],
  "a short name and one service": ["St. Example Church", ["Sunday, Divine Liturgy, 10:00 AM"]],
  "a name alone": [LONG, []],
  "services alone": ["", FOUR],
  "as long as the fields allow": ["Example Parish of the Mother of God ".repeat(5).slice(0, 160), Array.from({ length: 12 }, (_, i) => `Weekday ${i + 1}, a service, 10:${10 + i} AM`)],
  "the widest letters, and no space": ["W".repeat(160), ["W".repeat(200), "M".repeat(190)]],
  "other alphabets": ["Храм Святителя Николая, Пример", ["Κυριακή, Θεία Λειτουργία, 10:00", "Duminică, Sfânta Liturghie, 10:00"]],
  "typed with stray spaces and empty lines": ["  St.   Example   Church ", ["", "  Sunday,  10:00 AM ", "", "Saturday, 5:00 PM", ""]],
};

const { chromium } = createRequire(import.meta.url)("playwright");
// The browser of this machine by its path: where the repository has its own Playwright installed, that one looks for another.
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(own) ? { executablePath: own } : {});
const faults = [];
const out = mkdtempSync(join(tmpdir(), "sheet-"));
const pdfPages = (f) => Number(/Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [f], { encoding: "utf8" }))[1]);
const picture = (pdf, to) => execFileSync("pdftoppm", ["-png", "-r", "144", "-singlefile", pdf, here(to).replace(/\.png$/, "")]);

/** What is wrong with the sheet as it stands on the page now, for a paper of this size. */
const wrong = (typed) => {
  const f = [];
  const box = (e) => e.getBoundingClientRect();
  const words = (e) => e.innerText.replace(/\s+/g, " ").trim().slice(0, 48);
  /** Where its letters stand: the boxes of its words alone, never of what holds them. */
  const inked = (e) => {
    const boxes = [];
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const r = document.createRange();
      r.selectNodeContents(n);
      boxes.push(...[...r.getClientRects()].filter((b) => b.width && b.height));
    }
    return boxes;
  };
  const rows = (e) => new Set(inked(e).map((b) => Math.round(b.top))).size;
  if (document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth) f.push(`runs past the paper: ${document.documentElement.scrollWidth} by ${document.documentElement.scrollHeight}`);
  for (const e of document.querySelectorAll(".head,.title,.line,.days,.notes,.foot")) for (const b of inked(e)) if (b.left < 38 || b.top < 38 || b.right > innerWidth - 38 || b.bottom > innerHeight - 38) f.push(`too near the edge: ${words(e)}`);
  for (const e of document.querySelectorAll(".day")) if (inked(e).some((b) => b.bottom > box(e).bottom - 1 || b.right > box(e).right)) f.push(`fills its day: ${words(e)}`);
  for (const e of document.querySelectorAll(".when,.day .name,.line,.days>b,.title h2,.notes div")) if (rows(e) > (e.matches(".notes div") ? 2 : 1)) f.push(`wraps: ${words(e)}`);
  for (const e of document.querySelectorAll(".big")) if (rows(e) > 2) f.push(`wraps: ${words(e)}`);
  const head = box(document.querySelector(".head"));
  for (const e of document.querySelectorAll(".head b,.head .list span")) for (const b of inked(e)) if (b.bottom > head.bottom + 1 || b.right > head.right + 1) f.push(`runs out of the head: ${words(e)}`);
  const said = document.querySelector(".head").innerText;
  for (const t of typed) if (!said.replace(/\s+/g, "").includes(t.replace(/\s+/g, ""))) f.push(`is not on the sheet whole: ${t.slice(0, 40)}`);
  if (!typed.length && !/Parish[\s\S]*Services/.test(said)) f.push("has lost the two lines to write on");
  if (/[\u2013\u2014]/.test(document.body.innerText)) f.push("carries a dash");
  if (!document.fonts.check('700 17px "DM Sans"')) f.push("DM Sans did not load");
  return [...new Set(f)];
};

try {
  const asked = [];
  const ctx = await browser.newContext({ viewport: { width: 1032, height: 900 } });
  const page = await ctx.newPage();
  page.on("request", (r) => r.url().startsWith("data:") || asked.push(r.url()));
  page.on("pageerror", (e) => faults.push(`the page broke: ${e.message}`));
  await page.goto(pathToFileURL(here("sheet.html")).href);
  await page.evaluate(() => document.fonts.ready);
  // As an older Safari prints it: no word of the page's margins or its size, a quarter inch kept, a little larger.
  const old = await ctx.newPage();
  await old.setContent(html.replace("@page{margin:0}", "").replace(/@media print and [^{]+\{(\.[^{]+\{[^}]*\})+\}/g, ""));
  await old.evaluate(() => document.fonts.ready);

  for (const [way, [parish, services]] of Object.entries(WAYS)) {
    const typed = [parish, ...services].map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean);
    for (const p of [page, old]) {
      await p.emulateMedia({ media: null }); // the screen to type on, and paper when it prints
      await p.fill("#parish", parish);
      await p.fill("#services", services.join("\n"));
      await p.evaluate(() => document.fonts.ready);
    }
    const kept = await page.evaluate(() => [document.querySelector("#parish").value, ...document.querySelector("#services").value.split("\n")].map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean));
    for (const [paper, size] of Object.entries(PAPER)) {
      await page.emulateMedia({ media: "print" });
      await page.setViewportSize(size);
      faults.push(...(await page.evaluate(wrong, typed.length ? kept : [])).map((s) => `${way}, ${paper}: ${s}`));
      const pdf = way === "left empty" ? here(`sheet-${paper}.pdf`) : join(out, `${paper}.pdf`);
      await page.pdf({ path: pdf, width: `${size.width}px`, height: `${size.height}px` });
      if (pdfPages(pdf) !== 1) faults.push(`${way}, ${paper}: prints on ${pdfPages(pdf)} pages`);
      if (paper === "letter" && way === "left empty") picture(pdf, "sheet.png");
      if (paper === "letter" && parish === LONG && services.length) picture(pdf, "sheet-typed.png");
      const pdfOld = join(out, "old.pdf");
      await old.pdf({ path: pdfOld, format: paper === "a4" ? "A4" : "Letter", scale: 1.0667, margin: { top: "0.25in", bottom: "0.25in", left: "0.25in", right: "0.25in" } });
      if (pdfPages(pdfOld) !== 1) faults.push(`${way}, ${paper}, as an older Safari: prints on ${pdfPages(pdfOld)} pages`);
    }
    await page.setViewportSize({ width: 1032, height: 900 });
  }
  if (asked.length !== 1 || !asked[0].startsWith("file:")) faults.push(`the page asked something of: ${asked.join(", ")}`);

  // The two buttons, with a browser's clipboard and without one; and the page's own rule against sending, tried.
  await page.emulateMedia({ media: null });
  const did = await page.evaluate(async () => {
    const got = {};
    window.print = () => (got.print = true);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t) => (got.copy = t) } });
    document.querySelector("#print").click();
    document.querySelector("#copy").click();
    await new Promise((r) => setTimeout(r, 50));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    document.addEventListener("copy", () => (got.old = String(getSelection())), { once: true });
    document.querySelector("#copy").click();
    await new Promise((r) => setTimeout(r, 50));
    got.says = document.querySelector("#copy").textContent;
    got.refused = await new Promise((r) => {
      addEventListener("securitypolicyviolation", (e) => r(e.effectiveDirective), { once: true });
      fetch("https://purifyapp.net/").then(() => r("sent"), () => setTimeout(() => r("failed, but not by the page's own rule"), 500));
    });
    return got;
  });
  if (!did.print) faults.push("the Print button does not print");
  if (did.copy !== lines.join("\n")) faults.push(`the Copy button copies: ${did.copy}`);
  if ((did.old ?? "").split(/\n+/).join("\n") !== lines.join("\n")) faults.push(`without a clipboard, the Copy button copies: ${did.old}`);
  if (did.says !== "Copied") faults.push("the Copy button does not say that it copied");
  if (did.refused !== "connect-src") faults.push(`the page can send: ${did.refused}`);

  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const his = await phone.newPage();
  await his.goto(pathToFileURL(here("sheet.html")).href);
  await his.fill("#parish", LONG);
  await his.fill("#services", FOUR.join("\n"));
  await his.evaluate(() => (document.activeElement.blur(), document.fonts.ready));
  if (await his.evaluate(() => document.documentElement.scrollWidth > innerWidth)) faults.push("on a phone: scrolls sideways");
  await his.screenshot({ path: here("sheet-page.png"), fullPage: true });
} finally {
  await browser.close();
  rmSync(out, { recursive: true, force: true });
}
if (faults.length) {
  console.error(faults.join("\n"));
  process.exit(1);
}
console.log(`sheet.html (${Math.round(html.length / 1024)} KB): ${Object.keys(WAYS).length} ways of filling it in, each one page on Letter and on A4, nothing cut, nothing asked of any address`);
