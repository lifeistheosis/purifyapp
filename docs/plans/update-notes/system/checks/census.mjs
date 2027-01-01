// census.mjs <out.json> [part/of] : how many kinds of card, row, button, pill, icon button, switch and heading the app shows today, counted by how each is drawn.
import fs from "node:fs"; import { launch, openApp } from "./lib.mjs"; import { PAGES } from "./screens.mjs";
const count = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const memo = new Map(); const col = (c) => { if (memo.has(c)) return memo.get(c); cx.clearRect(0, 0, 1, 1); cx.fillStyle = "rgba(0,0,0,0)"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; const v = d[3] === 0 ? "none" : `${d[0]},${d[1]},${d[2]}${d[3] < 254 ? `/${Math.round(d[3] / 2.55)}` : ""}`; memo.set(c, v); return v; };
  const seen = (e) => { if (e.closest("[data-tab-bar], .sr-only, [aria-hidden=true]")) return false; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(e); return s.visibility === "visible" && s.display !== "none"; };
  const fill = (s) => { const im = s.backgroundImage && s.backgroundImage !== "none" ? (/url\(/.test(s.backgroundImage) ? "picture" : "fade:" + s.backgroundImage.replace(/\s+/g, " ").slice(0, 160)) : ""; const c = col(s.backgroundColor); return [im, c === "none" ? "" : c].filter(Boolean).join(" on ") || "none"; };
  const shadows = (s) => (s.boxShadow === "none" ? "" : s.boxShadow.split(/,(?![^(]*\))/).map((x) => x.trim()).filter((x) => !/rgba?\(0, 0, 0, 0\)/.test(x) && !/^\S.*\b0px 0px 0px 0px/.test(x)).join("; "));
  const edge = (s) => { const w = ["Top", "Right", "Bottom", "Left"].map((k) => (s[`border${k}Style`] === "none" ? 0 : parseFloat(s[`border${k}Width`]))); return w.some((x) => x > 0) ? `${w.join("/")} ${col(s.borderTopColor)}` : ""; };
  const rad = (s, r) => { const v = parseFloat(s.borderTopLeftRadius) || 0; return v >= Math.min(r.width, r.height) / 2 - 1 ? "pill" : Math.round(v); };
  const face = (s) => (/lora/i.test(s.fontFamily.split(",")[0]) ? "Lora" : /serif/i.test(s.fontFamily.split(",")[0]) && /dm/i.test(s.fontFamily.split(",")[0]) ? "DM Serif" : /dm.?sans/i.test(s.fontFamily.split(",")[0]) ? "DM Sans" : s.fontFamily.split(",")[0]);
  const type = (s) => `${face(s)} ${Math.round(parseFloat(s.fontSize) * 2) / 2} ${s.fontWeight}${s.fontStyle === "italic" ? " italic" : ""}`;
  const says = (e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
  const firstWords = (e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; const out = []; while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; const p = n.parentElement; if (!p.getClientRects().length || p.closest(".sr-only")) continue; out.push(p); } return [...new Set(out)]; };
  const out = { card: {}, row: {}, button: {}, pill: {}, icon: {}, switch: {}, heading: {}, field: {} };
  const add = (k, sig, e) => { const o = (out[k][sig] ??= { n: 0, eg: says(e).slice(0, 40) || e.getAttribute("aria-label") || "", cls: (typeof e.className === "string" ? e.className : "").slice(0, 120) }); o.n++; };
  const root = document.querySelector("#main, main") ?? document.body; const W = innerWidth;
  for (const e of root.querySelectorAll("*")) {
    if (!seen(e)) continue; const s = getComputedStyle(e), r = e.getBoundingClientRect(), tag = e.tagName;
    if (/^H[1-6]$/.test(tag) || e.getAttribute("role") === "heading") { const t = firstWords(e)[0]; if (t) { const q = getComputedStyle(t); add("heading", `${type(q)}`, e); } }
    const role = e.getAttribute("role"); const f = fill(s), ed = edge(s), sh = shadows(s); const dressed = f !== "none" || ed || sh;
    if (role === "switch" || role === "tablist" || role === "radiogroup" || tag === "SELECT" || (tag === "INPUT" && /range|checkbox|radio/.test(e.type))) { const on = e.querySelector('[aria-selected="true"], [aria-checked="true"], [data-state="on"]'); const o = on ? getComputedStyle(on) : null; add("switch", [role ?? tag.toLowerCase() + ":" + (e.type ?? ""), Math.round(r.height), rad(s, r), f.slice(0, 90), ed, o ? `chosen ${rad(o, on.getBoundingClientRect())} ${fill(o).slice(0, 90)} ${edge(o)} ${shadows(o) ? "shadow" : ""}` : ""].join(" | "), e); continue; }
    if (tag === "INPUT" || tag === "TEXTAREA") { add("field", [Math.round(r.height), rad(s, r), f, ed].join(" | "), e); continue; }
    const press = tag === "BUTTON" || (tag === "A" && e.hasAttribute("href")) || role === "button" || role === "tab" || role === "radio";
    const words = says(e); const pic = !!e.querySelector("img, picture, canvas") || /url\(/.test(s.backgroundImage);
    if (press && !words && e.querySelector("svg") && r.width <= 76 && r.height <= 76) { add("icon", [`${Math.round(r.width)}x${Math.round(r.height)}`, rad(s, r), f.slice(0, 120), ed, sh ? "shadow" : ""].join(" | "), e); continue; }
    if (press && words && dressed && !pic && r.height >= 24 && r.height <= 68 && r.width < W * 0.96 && words.length <= 42 && firstWords(e).length <= 2) { const t = getComputedStyle(firstWords(e)[0] ?? e); const round = rad(s, r) === "pill"; add(round ? "pill" : "button", [Math.round(r.height), rad(s, r), f.slice(0, 140), ed, sh ? "shadow" : "", type(t), col(t.color)].join(" | "), e); continue; }
    if (press && words && r.width >= W * 0.6 && r.height >= 40 && r.height <= 132 && !pic) { const ws = firstWords(e); const t = getComputedStyle(ws[0] ?? e), u = ws[1] ? getComputedStyle(ws[1]) : null; add("row", [type(t), u ? type(u) : "one line", Math.round(r.height / 4) * 4, e.querySelector("svg") ? "mark" : "", dressed ? "own ground" : ""].join(" | "), e); }
    const pr = e.parentElement ? getComputedStyle(e.parentElement) : null;
    if (r.width >= 140 && r.height >= 68 && (parseFloat(s.borderTopLeftRadius) || 0) >= 6 && (f !== "none" || ed || sh) && !(pr && fill(pr) === f && !ed && !sh)) add("card", [rad(s, r), f, ed, sh, pic ? "with a picture" : ""].join(" | "), e);
  }
  return out;
};
const [file, part] = process.argv.slice(2); const [k, of] = (part ?? "1/1").split("/").map(Number);
const list = PAGES.filter((_, i) => i % of === k - 1); const b = await launch(); const rows = {};
await Promise.all([0, 1, 2].map(async () => { while (list.length) { const to = list.shift(); try { const a = await openApp(b, to, { scale: 1, wait: to === "/" ? 5200 : 1500 }); rows[to] = await a.page.evaluate(count); await a.ctx.close(); } catch (e) { console.log("ERR", to, String(e).slice(0, 120)); } } }));
await b.close(); fs.writeFileSync(file, JSON.stringify(rows)); console.log(Object.keys(rows).length, "screens");
