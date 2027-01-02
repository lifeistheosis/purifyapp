#!/usr/bin/env node
// His checklist as one file for the chat, in the shape of a phone: each note begins a page of its own. Reads rows.json of page.mjs.
//   node paper.mjs --page <page.mjs's folder> --to <file.pdf> [--wide 560]
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const TREE = process.env.TREE ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.."), need = createRequire(`${TREE}/package.json`), sharp = need("sharp"), { chromium } = need("playwright");
const arg = (n, or) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? or : process.argv[i + 1]; };
const DIR = arg("page"), TO = arg("to"), WIDE = Number(arg("wide", "560"));
const { rows, OLD, NEW, DAY } = JSON.parse(fs.readFileSync(path.join(DIR, "rows.json"), "utf8"));
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = fs.readFileSync(`${TREE}/public/invest/fonts/dm-sans-latin.woff2`).toString("base64");
const jpg = async (p, w) => `data:image/jpeg;base64,${(await sharp(path.join(DIR, p.src)).resize({ width: Math.min(w, p.w) }).flatten({ background: "#101013" }).jpeg({ quality: 80, mozjpeg: true }).toBuffer()).toString("base64")}`;
const tall = (x) => x.h > x.w * 1.6, count = (k) => rows.filter((r) => r.kind === k).length;
const sheets = [];
for (const r of rows) {
  const head = `<h2><span>${r.n}</span>${esc(r.t)}</h2><p class="state ${r.kind}"><i></i>${esc(r.state)}</p>`;
  const say = `${r.ask ? `<p class="q">${esc(r.ask)}</p>` : ""}${r.q ? `<p class="q">“${esc(r.q)}”</p>` : r.ask || r.kind === "chat" ? "" : `<p class="q">An idea you said yes to.</p>`}<p><b>${r.kind === "chat" ? "Where it stands" : "In your build"}</b>${esc(r.got)}</p>${r.left ? `<p><b>Left</b>${esc(r.left)}</p>` : ""}`;
  const pics = [];
  for (const p of r.pairs) pics.push(`<div class="what">${esc(p.say)}</div><div class="two">${p.before ? `<figure><figcaption>Before</figcaption><img src="${await jpg(p.before, WIDE)}"></figure>` : ""}<figure><figcaption>${r.same ? `Now: ${r.same}` : p.before ? "Now" : "Now, new"}</figcaption><img src="${await jpg(p.now, WIDE)}"></figure></div>`);
  const wides = []; for (const x of r.wide) wides.push(`<figure class="${tall(x) ? "tall" : "wide"}"><figcaption>${esc(x.say)}</figcaption><img src="${await jpg(x, tall(x) ? WIDE : 1300)}"></figure>`);
  // Two or three laid pictures share a page; each pair of phones has its own.
  const first = pics.shift() ?? (wides.length ? wides.splice(0, wides.length > 2 ? 2 : wides.length).join("") : "");
  sheets.push(`<section id="n${r.n}">${head}${say}${first ? `<div class="pics">${first}</div>` : ""}</section>`);
  for (const p of pics) sheets.push(`<section>${`<h3>${r.n}. ${esc(r.t)}</h3>`}<div class="pics">${p}</div></section>`);
  for (let i = 0; i < wides.length; i += 2) sheets.push(`<section><h3>${r.n}. ${esc(r.t)}</h3><div class="pics">${wides.slice(i, i + 2).join("")}</div></section>`);
}
const front = `<section class="front"><h1>Your 87 notes, before and after</h1><p><strong>Before</strong> is ${OLD}, the build you had when you wrote them. <strong>Now</strong> is ${NEW}, the new one.</p><ul><li><i class="done"></i><b>${count("done")}</b> done</li><li><i class="part"></i><b>${count("part")}</b> partly done</li><li><i class="no"></i><b>${count("no")}</b> not built yet</li><li><i></i><b>${count("chat")}</b> not app work</li></ul><p class="day">${DAY}</p></section>`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Your 87 notes, before and after</title><style>
@font-face{font-family:"DM Sans";src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 1000}
@page{size:450px 920px;margin:0}*{box-sizing:border-box;margin:0}html,body{background:#101013;color:#f4f3f1;font:400 16px/1.42 "DM Sans",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
section{width:450px;height:920px;padding:30px 22px 20px;break-after:page;overflow:hidden;display:flex;flex-direction:column}
h1{font-size:36px;line-height:1.12;letter-spacing:-.01em;text-wrap:balance}h2{font-size:22px;line-height:1.22;display:flex;gap:11px;text-wrap:pretty}h2 span{flex:none;min-width:28px;color:#b4b2ae;font-weight:600}h3{font-size:16px;font-weight:600;color:#b4b2ae;margin-bottom:4px}
i{display:inline-block;flex:none;width:11px;height:11px;border-radius:50%;background:#b4b2ae}.done i,i.done{background:#6fc597}.part i,i.part{background:linear-gradient(90deg,#6fc597 50%,#36363a 50%)}.no i,i.no{background:#f0776d}
.state{margin-top:7px;font-weight:600;display:flex;align-items:center;gap:9px}.q{margin-top:9px;color:#b4b2ae}section>p:not(.state):not(.q){margin-top:9px}section>p b{display:block;font-size:13.5px;line-height:1.3;color:#b4b2ae;font-weight:600}
.pics{margin-top:14px;flex:1;min-height:0;display:flex;flex-direction:column;gap:10px}.what{font-size:14px;color:#b4b2ae;line-height:1.3}.two{display:flex;gap:12px;flex:1;min-height:0}.two figure{flex:1;min-width:0;display:flex;flex-direction:column;min-height:0}figcaption{font-size:14px;line-height:1.3;font-weight:600;margin-bottom:6px;flex:none}
.two img{min-height:0;max-width:100%;max-height:100%;object-fit:contain;object-position:left top;align-self:flex-start;border-radius:13px;outline:1px solid #36363a;outline-offset:-1px}.wide img{width:100%;height:auto;border-radius:10px;display:block;max-height:520px;object-fit:contain;object-position:left top}.tall img{height:470px;width:auto;border-radius:13px;outline:1px solid #36363a;outline-offset:-1px}
.front{justify-content:center;gap:22px}.front p{font-size:19px;color:#b4b2ae;margin:0!important}.front strong{color:#f4f3f1}.front ul{list-style:none;padding:0;font-size:20px;display:grid;gap:12px}.front li{display:flex;align-items:center;gap:12px}.front li b{font-size:20px;display:inline}.front .day{font-size:16px}
</style></head><body>${front}${sheets.join("")}</body></html>`;
fs.writeFileSync(path.join(DIR, "..", "paper.html"), html);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }), p = await b.newPage({ viewport: { width: 450, height: 920 } });
await p.setContent(html, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready);
// A page whose words leave its pictures too little room is said, not hidden.
const thin = await p.evaluate(() => [...document.querySelectorAll("section")].map((s, i) => { const w = s.scrollHeight - s.clientHeight, im = [...s.querySelectorAll(".two img")].map((e) => e.getBoundingClientRect().height); return { i, id: s.id, over: w, least: im.length ? Math.round(Math.min(...im)) : null }; }).filter((x) => x.over > 1 || (x.least !== null && x.least < 330)));
await p.pdf({ path: TO, width: "450px", height: "920px", printBackground: true, preferCSSPageSize: true }); await b.close();
console.log(`${sheets.length + 1} pages, ${Math.round(fs.statSync(TO).size / 1e5) / 10} MB`, thin.length ? JSON.stringify(thin) : "every picture has its room");
