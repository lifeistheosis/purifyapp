#!/usr/bin/env node
// His checklist as a page and as a paper: every note, what he asked, before and now. Pictures come from shoot.mjs, words from words.json.
//
//   node page.mjs --out <folder with before/ and after/> --extra <folder> --to <folder> [--own <his three private notes>]
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const TREE = process.env.TREE ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.."), sharp = createRequire(`${TREE}/package.json`)("sharp");
const arg = (n, or) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? or : process.argv[i + 1]; };
const OUT = arg("out"), EXTRA = arg("extra"), TO = arg("to"), SHOTS = arg("shots"), WORDS = JSON.parse(fs.readFileSync(arg("words"), "utf8"));
const OLD = arg("old", "Android 122"), NEW = arg("new", "Android 123"), DAY = arg("day", "January 2, 2027");
const status = JSON.parse(fs.readFileSync(`${TREE}/docs/plans/update-notes/status.json`, "utf8")).notes;
const own = arg("own") ? JSON.parse(fs.readFileSync(arg("own"), "utf8")) : [];
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const shots = JSON.parse(fs.readFileSync(path.join(SHOTS, "all.json"), "utf8"));
for (const f of fs.readdirSync(SHOTS).filter((f) => /^\d+\.json$/.test(f))) shots[parseInt(f)] = JSON.parse(fs.readFileSync(path.join(SHOTS, f), "utf8"));
fs.rmSync(path.join(TO, "p"), { recursive: true, force: true }); fs.mkdirSync(path.join(TO, "p"), { recursive: true });
const pic = async (from, name) => { const m = await sharp(from).metadata(); const to = `p/${name}${path.extname(from)}`; fs.copyFileSync(from, path.join(TO, to)); return { src: to, w: m.width, h: m.height }; };
const KIND = { done: "done", part: "part", have: "part", making: "no", plan: "no", not: "no", priest: "no", drawn: "no", chat: "chat" };
const SAYS = { done: "Done", part: "Partly done", have: "Works already, gets better", making: "Not built yet", plan: "Planned, not built", not: "Not begun", priest: "Made, waits for your priest", chat: "Not app work" };
const rows = [];
for (const n of Array.from({ length: 87 }, (_, i) => i + 1)) {
  const s = status.find((x) => x.n === n), w = WORDS[n] ?? {}, mine = own.find((x) => x.n === n), kind = KIND[s.state];
  const pairs = [], wide = [];
  if (w.pairs !== false) for (const [i, shot] of (shots[n]?.shots ?? []).entries()) {
    const at = (side) => { const f = path.join(OUT, side, `${n}-${i + 1}.webp`); return fs.existsSync(f) ? f : null; };
    const b = at("before"), a = at("after"); if (!a) continue;
    pairs.push({ say: shot.say, before: b ? await pic(b, `${n}-${i + 1}b`) : null, now: await pic(a, `${n}-${i + 1}n`) });
  }
  for (const [f, say, when] of w.wide ?? []) { const file = ["webp", "jpg"].map((x) => path.join(EXTRA, `${f}.${x}`)).find((x) => fs.existsSync(x)); if (!file) throw new Error(`no ${f}`); wide.push({ say, when, ...(await pic(file, `${n}x${wide.length + 1}`)) }); }
  const soon = w.soon === true;
  rows.push({ n, t: mine?.t ?? s.t, kind, state: soon ? "Comes with the next build" : SAYS[s.state], q: w.q, ask: w.ask, got: mine?.say ?? w.got, left: w.left, pairs, wide, same: /^Nothing yet/.test(w.got ?? "") ? "not changed yet" : /not rebuilt yet/i.test(w.got ?? "") ? "not rebuilt yet" : "" });
}
const count = (k) => rows.filter((r) => r.kind === k).length;
const font = fs.readFileSync(`${TREE}/public/invest/fonts/dm-sans-latin.woff2`).toString("base64");
fs.writeFileSync(path.join(TO, "rows.json"), JSON.stringify({ rows, OLD, NEW, DAY }));
const img = (p, alt, lazy = true) => `<img src="${p.src}" width="${p.w}" height="${p.h}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;
const pair = (r, p, i) => `<div class="pair"><p class="what">${esc(p.say)}</p><div class="two">${p.before ? `<figure><figcaption>Before</figcaption><button type="button" data-open="${r.n}-${i}-0" aria-label="Before, larger: ${esc(p.say)}">${img(p.before, `Before: ${p.say}`)}</button></figure>` : ""}<figure><figcaption>${r.same ? `Now: ${r.same}` : p.before ? "Now" : "Now, new"}</figcaption><button type="button" data-open="${r.n}-${i}-1" aria-label="Now, larger: ${esc(p.say)}">${img(p.now, `Now: ${p.say}`)}</button></figure></div></div>`;
const tall = (x) => x.h > x.w * 1.6;
const laid = (r, x, i) => `<figure class="${tall(x) ? "tall" : "wide"}"><figcaption>${esc(x.say)}</figcaption><button type="button" data-wide="${r.n}-${i}" aria-label="Larger: ${esc(x.say)}">${img(x, x.say)}</button></figure>`;
const note = (r) => `<section class="note" id="n${r.n}" data-kind="${r.kind}"><div class="words"><h2><span class="num">${r.n}</span>${esc(r.t)}</h2><p class="state ${r.kind}"><i></i>${esc(r.state)}</p>${r.ask ? `<p class="ask">${esc(r.ask)}</p>` : ""}${r.q ? `<p class="q">“${esc(r.q)}”</p>` : r.ask || r.kind === "chat" ? "" : `<p class="ask">An idea you said yes to.</p>`}<p><b>${r.kind === "chat" ? "Where it stands" : "In your build"}</b> ${esc(r.got)}</p>${r.left ? `<p><b>Left</b> ${esc(r.left)}</p>` : ""}</div><div class="pics">${r.pairs.map((p, i) => pair(r, p, i)).join("")}${r.wide.map((x, i) => laid(r, x, i)).join("")}</div></section>`;
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Purify: your 87 notes, before and after</title>
<meta name="claude:search" content="The checklist of Ven's 87 update notes for Purify: each note with a picture before and now">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="dark">
<style>
@font-face{font-family:"DM Sans";src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 1000;font-display:swap}
:root{--page:#101013;--card:#1d1d20;--fill:#2a2a2e;--line:#36363a;--ink:#f4f3f1;--quiet:#b4b2ae;--red:#f0776d;--green:#6fc597;--sand:#d8d2c6}
*{box-sizing:border-box;margin:0}html{background:var(--page);color:var(--ink);font:400 17px/1.5 "DM Sans",system-ui,sans-serif;-webkit-text-size-adjust:100%;scroll-padding-top:84px}
body{padding:28px 20px 96px;max-width:1240px;margin:0 auto}h1{font-size:32px;line-height:1.15;font-weight:700;letter-spacing:-.01em;text-wrap:balance}
.lead{margin-top:12px;color:var(--quiet);max-width:62ch}.lead b{color:var(--ink);font-weight:600}
nav{position:sticky;top:0;z-index:5;margin:20px -20px 0;padding:10px 20px;background:var(--page);border-bottom:1px solid var(--line);display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}nav::-webkit-scrollbar{display:none}
nav button{flex:none;min-height:44px;padding:0 16px;border-radius:22px;border:0;background:var(--fill);color:var(--ink);font:600 15px/1 "DM Sans",system-ui,sans-serif;cursor:pointer}nav button[aria-pressed=true]{background:var(--ink);color:#101013}
.note{padding:36px 0 40px;border-bottom:1px solid var(--line)}.note[hidden]{display:none}
h2{font-size:22px;line-height:1.25;font-weight:700;display:flex;gap:12px;text-wrap:pretty}.num{flex:none;min-width:30px;color:var(--quiet);font-weight:600;font-variant-numeric:tabular-nums}
.state{margin-top:8px;font-weight:600;font-size:16px;display:flex;align-items:center;gap:9px}.state i{width:11px;height:11px;border-radius:50%;background:var(--quiet)}.state.done i{background:var(--green)}.state.part i{background:linear-gradient(90deg,var(--green) 50%,var(--line) 50%)}.state.no i{background:var(--red)}
.q,.ask{margin-top:12px;color:var(--quiet)}.words p:not(.state):not(.q):not(.ask){margin-top:12px}.words b{display:block;font-size:14px;line-height:1.3;font-weight:600;color:var(--quiet)}
.pics{margin-top:20px;display:grid;gap:26px}.what{font-size:15px;color:var(--quiet);margin-bottom:8px}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end}
figure{min-width:0}figcaption{font-size:15px;line-height:1.3;font-weight:600;margin-bottom:8px;text-wrap:balance}figure button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;border-radius:16px}img{display:block;width:100%;height:auto;border-radius:16px;background:var(--card);box-shadow:0 0 0 1px var(--line)}.wide img{border-radius:12px}.tall{max-width:calc(50% - 6px)}
button:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
dialog{width:100vw;height:100dvh;max-width:none;max-height:none;border:0;padding:0;background:#0b0b0d;color:var(--ink)}dialog[open]{display:grid;grid-template-rows:auto 1fr auto}
.top{display:flex;align-items:center;gap:12px;padding:10px 12px 10px 20px}.top p{flex:1;font-size:16px;font-weight:600;line-height:1.25}.top button,.foot button{min-height:48px;border:0;border-radius:24px;padding:0 20px;background:var(--fill);color:var(--ink);font:600 16px/1 "DM Sans",system-ui,sans-serif;cursor:pointer}
.stage{min-height:0;overflow:auto;display:flex;align-items:safe center;justify-content:safe center;padding:0 8px;overscroll-behavior:contain}.stage img{width:auto;max-width:100%;max-height:100%;border-radius:14px}.stage.big img{max-width:none;max-height:none;height:min(78vh,100%)}
.foot{display:flex;gap:10px;justify-content:center;padding:12px 16px calc(14px + env(safe-area-inset-bottom))}.foot button{flex:1;max-width:220px}.foot button[aria-pressed=true]{background:var(--ink);color:#101013}
@media (min-width:920px){body{padding:48px 40px 120px}nav{margin-inline:-40px;padding-inline:40px}h1{font-size:44px}.note{display:grid;grid-template-columns:minmax(280px,380px) 1fr;gap:48px;padding:48px 0}.pics{margin-top:0;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));justify-items:start;align-items:start}.two{grid-template-columns:repeat(2,minmax(0,230px));gap:16px}.wide{grid-column:1/-1;max-width:820px}.tall{max-width:230px}}
@media (prefers-reduced-motion:no-preference){.stage img{animation:in .18s ease-out}@keyframes in{from{opacity:.4}}}
</style></head><body>
<h1>Your 87 notes, before and after</h1>
<p class="lead"><b>Before</b> is ${OLD}, the build you had when you wrote them. <b>Now</b> is ${NEW}, the new one. Tap a picture to see it large, and switch between the two. ${DAY}.</p>
<nav aria-label="Show"><button type="button" data-f="all" aria-pressed="true">All 87</button><button type="button" data-f="done" aria-pressed="false">Done ${count("done")}</button><button type="button" data-f="part" aria-pressed="false">Partly ${count("part")}</button><button type="button" data-f="no" aria-pressed="false">Not built yet ${count("no")}</button><button type="button" data-f="chat" aria-pressed="false">Not app work ${count("chat")}</button></nav>
<main>${rows.map(note).join("\n")}</main>
<dialog aria-label="The picture, large"><div class="top"><p></p><button type="button" data-close>Close</button></div><div class="stage"></div><div class="foot"><button type="button" data-side="0">Before</button><button type="button" data-side="1">Now</button></div></dialog>
<script>
const R=${JSON.stringify(Object.fromEntries(rows.map((r) => [r.n, { t: r.t, p: r.pairs.map((p) => [p.say, p.before?.src ?? null, p.now.src]), w: r.wide.map((x) => [x.say, x.src, tall(x) ? 1 : 0]) }]))).replace(/</g, "\\u003c")};
const d=document.querySelector("dialog"),say=d.querySelector(".top p"),stage=d.querySelector(".stage"),foot=d.querySelector(".foot");let at=null;
const draw=(src,alt)=>{const i=new Image();i.alt=alt;i.src=src;stage.replaceChildren(i)};
const show=(n,i,s)=>{at=[n,i];const p=R[n].p[i];say.textContent=n+". "+p[0];stage.className="stage";foot.hidden=!p[1];foot.style.display=p[1]?"":"none";for(const b of foot.children)b.setAttribute("aria-pressed",String(+b.dataset.side===s));draw(p[1+s],(s?"Now: ":"Before: ")+p[0])};
addEventListener("click",(e)=>{const b=e.target.closest("button");if(!b)return;
if(b.dataset.open){const[n,i,s]=b.dataset.open.split("-").map(Number);show(n,i,s);d.showModal()}
else if(b.dataset.wide){const[n,i]=b.dataset.wide.split("-").map(Number),x=R[n].w[i];say.textContent=n+". "+x[0];stage.className=x[2]?"stage":"stage big";foot.style.display="none";draw(x[1],x[0]);d.showModal();stage.scrollLeft=0}
else if(b.dataset.side)show(at[0],at[1],+b.dataset.side);
else if("close"in b.dataset)d.close();
else if(b.dataset.f){for(const x of document.querySelectorAll("nav button"))x.setAttribute("aria-pressed",String(x===b));for(const s of document.querySelectorAll(".note"))s.hidden=b.dataset.f!=="all"&&s.dataset.kind!==b.dataset.f;scrollTo({top:Math.min(scrollY,document.querySelector("main").offsetTop-70)})}});
stage.addEventListener("click",()=>{if(at&&foot.style.display!=="none"){const s=+foot.querySelector("[aria-pressed=true]").dataset.side;show(at[0],at[1],1-s)}});
</script></body></html>`;
fs.writeFileSync(path.join(TO, "index.html"), html);
console.log(`87 notes: done ${count("done")}, partly ${count("part")}, not built yet ${count("no")}, chat ${count("chat")}; ${fs.readdirSync(path.join(TO, "p")).length} pictures, ${Math.round(fs.readdirSync(path.join(TO, "p")).reduce((a, f) => a + fs.statSync(path.join(TO, "p", f)).size, 0) / 1e5) / 10} MB, page ${Math.round(html.length / 1000)} KB`);
console.log("without a picture:", rows.filter((r) => !r.pairs.length && !r.wide.length).map((r) => r.n).join(" "));
