// Every language: words off the page, cut, broken inside, over each other, or left in English. node tongues.mjs <kind> <letters> [site] [day]
import fs from "node:fs";
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const [kind = "p360", letters = "1", site = "round", day = "2027-01-01T14:00:00Z"] = process.argv.slice(2); const L = +letters;
const ALL = (process.env.LANGS ?? "en,ar,bg,de,el,es,fil,fr,hu,id,it,ka,ne,pl,pt,ro,ru,sr,tr,uk,ur").split(","), PAGES = (process.env.PAGES ?? "/prayers/today,/bible").split(","), WHO = process.env.WHO || null;
const browser = await launch(); const got = {};
const look = () => {
  const W = document.documentElement.clientWidth, out = { wide: document.documentElement.scrollWidth - W, off: [], cut: [], broke: [], lap: [], lines: [], h1: null };
  const roots = [document.querySelector("header"), document.querySelector("main")].filter(Boolean); const texts = [];
  for (const root of roots) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.data.trim()) continue; const e = n.parentElement; if (e.closest(".sr-only,[aria-hidden=true],[hidden],script,style,template,noscript")) continue; const s = getComputedStyle(e); if (s.visibility === "hidden") continue; const g = document.createRange(); g.selectNodeContents(n); const q = [...g.getClientRects()].filter((r) => r.width > 1 && r.height > 1); if (!q.length) continue; let op = 1; for (let p = e; p; p = p.parentElement) op *= +getComputedStyle(p).opacity; if (op < 0.02) continue; texts.push({ n, e, q, s }); } }
  const say = (n) => n.data.trim().replace(/\s+/g, " ").slice(0, 46);
  for (const { n, e, q } of texts) {
    let scroller = false; for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1) scroller = true; if (!scroller && /hidden|clip/.test(s.overflowX + s.overflowY)) { const r = p.getBoundingClientRect(); for (const z of q) if (z.left < r.left - 2 || z.right > r.right + 2 || z.top < r.top - 6 || z.bottom > r.bottom + 6) { out.cut.push(`"${say(n)}" in .${String(p.className).slice(0, 30)}`); break; } } if (s.textOverflow === "ellipsis" && p.scrollWidth > p.clientWidth + 1) out.cut.push(`"${say(n)}" dots`); }
    if (!scroller) for (const z of q) if (z.right > W + 1 || z.left < -1) { out.off.push(`"${say(n)}" ${Math.round(z.left)}..${Math.round(z.right)} of ${W}`); break; }
    const re = /[^\s\u00AD\-\u2010-\u2015\/]+/g; let m; while ((m = re.exec(n.data))) { if (m[0].length < 3) continue; const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const r = [...g.getClientRects()].filter((z) => z.width > 0.5); if (r.length > 1 && Math.abs(r[0].top - r[r.length - 1].top) > r[0].height * 0.5) out.broke.push(`"${m[0].slice(0, 40)}" in .${String(e.className || e.parentElement.className).slice(0, 30)}`); }
    out.lines.push(say(n));
  }
  const boxes = texts.filter((t) => !t.e.closest("header")).flatMap((t) => t.q.map((r) => ({ t, r }))).filter((b) => b.r.top < 6000);
  for (let i = 0; i < boxes.length; i++) for (let k = i + 1; k < boxes.length; k++) { const a = boxes[i], b = boxes[k]; if (a.t === b.t) continue; const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if (x > 3 && y > Math.min(a.r.height, b.r.height) * 0.42) out.lap.push(`"${say(a.t.n)}" over "${say(b.t.n)}"`); }
  const h = [...document.querySelectorAll("main h1")].find((x) => x.getClientRects().length); if (h) { const r = h.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(h); const q = [...g.getClientRects()].filter((z) => z.width > 1); out.h1 = { w: h.innerText.replace(/\s+/g, " "), size: getComputedStyle(h).fontSize, lines: new Set(q.map((z) => Math.round(z.top / 8))).size, room: Math.round(Math.min(...q.map((z) => Math.min(z.left - r.left, r.right - z.right)))) }; }
  for (const k of ["off", "cut", "broke", "lap"]) out[k] = [...new Set(out[k])]; return out;
};
const jobs = ALL.flatMap((lang) => PAGES.map((path) => ({ lang, path }))); const left = jobs.slice();
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = left.shift(); j; j = left.shift()) { try {
  const o = await open(browser, { site, kind, lang: j.lang, path: j.path, day, reader: WHO, reduce: true, wait: 900, store: { "purify:secondchance.done": "1" }, route: L !== 1 ? async (ctx) => ctx.addInitScript((l) => { const add = () => { const s = document.createElement("style"); s.textContent = `html{-webkit-text-size-adjust:${l * 100}%!important;text-size-adjust:${l * 100}%!important}`; document.documentElement.appendChild(s); }; if (document.documentElement) add(); else document.addEventListener("readystatechange", add, { once: true }); }, L) : null });
  await o.page.evaluate(async () => { await document.fonts.ready; }); got[`${j.path} ${j.lang}`] = await o.page.evaluate(look); await o.page.screenshot({ path: `out/t-${site}-${kind}-${letters}-${j.path.slice(1).replace("/", "-")}-${j.lang}${WHO ? "-" + WHO : ""}.png` }); await o.ctx.close(); } catch (e) { got[`${j.path} ${j.lang}`] = { err: String(e).slice(0, 160) }; } } }));
await browser.close(); let whole = 0; const eng = {};
for (const path of PAGES) { const en = new Set((got[`${path} en`]?.lines ?? []).filter((l) => /[A-Za-z]{4}/.test(l)));
  for (const lang of ALL) { const g = got[`${path} ${lang}`]; if (g.err) { console.log(`${path} ${lang}: FAILED ${g.err}`); continue; } const b = []; if (g.wide > 0) b.push(`wider than the page by ${g.wide}`); for (const k of ["off", "cut", "broke", "lap"]) if (g[k].length) b.push(`${k} ${g[k].length}: ${g[k].slice(0, 4).join("; ")}`); if (b.length) console.log(`${path} ${lang}: ${b.join(" | ")}`); else whole++; if (lang !== "en") for (const l of new Set(g.lines)) if (en.has(l)) (eng[`${path} "${l}"`] ??= []).push(lang); }
  console.log(`${path} titles: ${ALL.map((l) => { const h = got[`${path} ${l}`]?.h1; return h ? `${l} ${h.size}/${h.lines}${h.room < 0 ? " OUT " + h.room : ""}` : `${l} none`; }).join(", ")}`); }
console.log(`${kind} letters ${letters} ${site}: ${whole} of ${jobs.length} whole`); console.log("in English still:", Object.entries(eng).map(([k, v]) => `${k} (${v.length === ALL.length - 1 ? "all" : v.join(" ")})`).join("; ").slice(0, 1600) || "nothing");
fs.writeFileSync(`out/t-${site}-${kind}-${letters}.json`, JSON.stringify(got));
