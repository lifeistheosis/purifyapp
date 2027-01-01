// lights.mjs <band|cal|note> : the two soft lights that go off with the pair's last commit, and the note's two lines, each photographed and measured the same way on
// any export (TAG names it), so that the new one can be held against the one before it.
//   band  Today's band for a speaker: his face on the right, on the left, no face (the lit cross); on Dark, Light and 2026 Christmas; at 434, 390 and a tablet's 820
//   cal   the Calendar's square of today at 820 and 1280, on a fast-free, an ordinary, a fasting day and a feast, on the same three looks: is the ring whole
//   note  What's new at 360, 390 and 434, Dark and Light, in English and in the language of LANG2 (de)
import { launch, his, sleep, fs, sharp } from "./lib.mjs";
const [what] = process.argv.slice(2); const TAG = process.env.TAG ?? "x"; const OUT = `/home/user/122/pics/lights-${TAG}`; fs.mkdirSync(OUT, { recursive: true });
const b = await launch(); const LOOKS = (process.env.LOOKS ?? "null,parchment,christmas").split(",").map((x) => (x === "null" ? null : x)); const nameOf = (l) => l ?? "dark";
const DAYS = (process.env.DAYS ?? "2026-12-29,2026-12-30,2026-12-31,2027-01-01,2027-01-02,2027-01-03,2027-01-04,2027-01-05,2027-01-06,2027-01-07,2027-01-08,2027-01-09,2027-01-10,2027-01-11,2027-01-12,2027-01-14,2027-01-16,2027-01-17,2027-01-18,2027-01-20,2027-01-22,2027-01-25,2027-01-30").split(",");
const off = { "purify:chant.ask": "off" };
const thrown = (a) => (a.said ?? a.threw ?? []).length;

if (what === "band") {
  const found = {}; const kinds = ["right", "left", "none"];
  if (process.env.KINDS) for (const p of process.env.KINDS.split(",")) { const [k, d] = p.split("="); found[k] = d; }
  else for (const d of DAYS) { if (kinds.every((k) => found[k])) break; const a = await his(b, "/", { day: `${d}T12:10:00-05:00`, store: off, wait: 4800 }); const f = await a.page.evaluate(() => document.querySelector(".today-band")?.getAttribute("data-face") ?? "no band"); console.log(`     ${d}: ${f}`); if (kinds.includes(f) && !found[f]) found[f] = d; await a.page.context().close(); }
  console.log("     " + JSON.stringify(found)); const rows = [];
  for (const look of LOOKS) for (const [kind, d] of Object.entries(found)) for (const [w, h] of [[434, 964], [390, 844], [820, 1180]]) {
    const a = await his(b, "/", { day: `${d}T12:10:00-05:00`, store: off, palette: look, w, h, wait: 4800, scale: 2, reduce: true }); const { page } = a;
    // The band without a face: his picture cannot be had, from the website or from the app, so the lit cross stands where he would.
    if (kind === "none") { const refused = []; await page.context().route(/\/covers\/authors\/|\/saints\/icons\//, (r) => { refused.push(r.request().url().split("/").pop()); return r.abort(); }); await page.reload(); await sleep(6500); if (!refused.length) console.log("     nothing was refused"); }
    const m = await page.evaluate(async () => { const e = document.querySelector(".today-band"); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); await new Promise((r) => setTimeout(r, 900)); const r = e.getBoundingClientRect(); const g = e.querySelector(".today-band-glow"); const c = e.querySelector("[data-band-cross]"); const st = (x) => x ? getComputedStyle(x) : null;
      const pics = [...e.querySelectorAll("img")].map((i) => i.naturalWidth); const texts = [...e.querySelectorAll("blockquote, a, p, span")].filter((x) => x.childElementCount === 0 && x.textContent.trim()).map((x) => `${x.textContent.trim().slice(0, 24)}: ${st(x).color}`);
      return { box: [r.left, r.top, r.width, r.height].map((v) => +v.toFixed(1)), glow: g ? (st(g).display === "none" ? "hidden" : st(g).backgroundImage.slice(0, 60)) : "none", cross: c ? st(c).filter : null, lights: [...e.querySelectorAll("*")].filter((x) => /gradient/.test(st(x).backgroundImage) || st(x).filter !== "none" || st(x).boxShadow !== "none" || st(x).textShadow !== "none").map((x) => `${x.tagName.toLowerCase()}.${String(x.className.baseVal ?? x.className).slice(0, 40)}`), pics, texts: texts.slice(0, 6) }; });
    if (!m) { console.log(`NO   ${kind} ${d}, ${nameOf(look)}, ${w}: no band`); await page.context().close(); continue; }
    const f = `${OUT}/band-${kind}-${nameOf(look)}-${w}.png`; const pad = 10; await page.screenshot({ path: f, clip: { x: Math.max(0, m.box[0] - pad), y: Math.max(0, m.box[1] - pad), width: Math.min(w, m.box[2] + 2 * pad), height: m.box[3] + 2 * pad } });
    // The light, by the picture itself: how far the lightest of the ground's own points stand from its darkest, along a line where no letter stands.
    console.log(`ok   ${kind} ${d}, ${nameOf(look)}, ${w}: ${m.box.join(" ")}; light ${m.glow}; cross ${m.cross}; lit things ${JSON.stringify(m.lights)}; pictures ${m.pics}; ${JSON.stringify(m.texts)}`); await page.context().close();
  }
}

if (what === "cal") {
  const days = (process.env.CDAYS ?? "2026-12-29,2027-01-12,2027-01-13,2027-01-06").split(",");
  for (const [w, h] of (process.env.CSIZES ?? "1032x1376,1280x800").split(",").map((x) => x.split("x").map(Number))) for (const look of LOOKS) for (const d of days) {
    const a = await his(b, "/calendar/", { day: `${d}T12:10:00-05:00`, store: off, palette: look, w, h, wait: 3200, scale: 2, reduce: true }); const { page } = a;
    const m = await page.evaluate(async () => { const e = [...document.querySelectorAll("a")].filter((x) => /outline-\[rgb\(var\(--tone\)/.test(x.className)).find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; const r0 = e.getBoundingClientRect(); if (r0.bottom > innerHeight - 120 || r0.top < 80) { e.scrollIntoView({ block: "center", behavior: "instant" }); await new Promise((r) => setTimeout(r, 500)); }
      const r = e.getBoundingClientRect(); const s = getComputedStyle(e); const g = getComputedStyle(e, "::before"); const top = (x, y) => { const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)); };
      const pts = { "top": [r.left + r.width / 2, r.top + 1], "right": [r.right - 1, r.top + r.height / 2], "foot": [r.left + r.width / 2, r.bottom - 1], "left": [r.left + 1, r.top + r.height / 2] };
      return { box: [r.left, r.top, r.width, r.height].map((v) => +v.toFixed(2)), outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineOffset} ${s.outlineColor}`, z: s.zIndex, pos: s.position, before: g.content === "none" ? "none" : g.backgroundImage.slice(0, 50), ground: s.backgroundColor, over: Object.entries(pts).filter(([, p]) => !top(...p)).map(([k]) => k), num: getComputedStyle(e.querySelector("span")).color, text: e.innerText.replace(/\s+/g, " ").slice(0, 60) }; });
    if (!m) { console.log(`NO   ${d}, ${nameOf(look)}, ${w}: no square of today`); await page.screenshot({ path: `${OUT}/cal-${d}-${nameOf(look)}-${w}.png` }); await page.context().close(); continue; }
    const f = `${OUT}/cal-${d}-${nameOf(look)}-${w}.png`; const pad = Math.round(m.box[2] * 0.6); const clip = { x: Math.max(0, Math.floor(m.box[0] - pad)), y: Math.max(0, Math.floor(m.box[1] - pad)) }; clip.width = Math.min(w - clip.x, Math.ceil(m.box[2] + 2 * pad)); clip.height = Math.min(h - clip.y, Math.ceil(m.box[3] + 2 * pad)); await page.screenshot({ path: f, clip });
    await page.screenshot({ path: `${OUT}/calpage-${d}-${nameOf(look)}-${w}.png` });
    // The ring, by the picture: along the middle of each of its four sides, two rows of the picture inside the square must be one colour from end to end, and not the ground's.
    const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const at = (x, y) => { const i = (Math.round(y) * info.width + Math.round(x)) * 4; return [data[i], data[i + 1], data[i + 2]]; }; const S = 2; const X = (m.box[0] - clip.x) * S, Y = (m.box[1] - clip.y) * S, W = m.box[2] * S, H = m.box[3] * S; const far = (a, c) => Math.max(...a.map((v, i) => Math.abs(v - c[i])));
    const sides = { top: (t, q) => [X + t * W, Y + q], foot: (t, q) => [X + t * W, Y + H - 1 - q], left: (t, q) => [X + q, Y + t * H], right: (t, q) => [X + W - 1 - q, Y + t * H] }; // The ground is the colour that most of the square's inside has: a letter is never taken for it.
    const votes = {}; for (let u = 0.1; u <= 0.9; u += 0.04) for (let v = 0.1; v <= 0.9; v += 0.04) { const k = at(X + W * u, Y + H * v).map((c) => Math.round(c / 4) * 4).join(","); votes[k] = (votes[k] ?? 0) + 1; } const mid = Object.entries(votes).sort((p, q) => q[1] - p[1])[0][0].split(",").map(Number); const ring = {};
    for (const [k, p] of Object.entries(sides)) { let least = 999, most = 0; const seen = []; for (let t = 0.04; t <= 0.96; t += 0.02) { const c = at(...p(t, 2)); seen.push(c); } const ref = seen[Math.floor(seen.length / 2)]; for (const c of seen) { most = Math.max(most, far(c, ref)); least = Math.min(least, far(c, mid)); } ring[k] = { colour: ref.join(","), spread: most, offGround: least }; }
    const ground = [0.2, 0.35, 0.5, 0.65, 0.8].map((t) => at(X + W * t, Y + H * 0.8).join(",")); const whole = Object.values(ring).every((r) => r.spread <= 14 && r.offGround >= 18) && !m.over.length;
    console.log(`${whole ? "ok  " : "NO  "} ${d}, ${nameOf(look)}, ${w}: ${m.text} | ${m.box.join(" ")} | ring ${m.outline}, z ${m.z}, ${m.pos} | light ${m.before} | ${JSON.stringify(ring)} | over it: ${m.over.join(",") || "nothing"} | ground across ${ground.join(" ; ")} | number ${m.num}`); await page.context().close();
  }
}

if (what === "note") {
  const day = process.env.DAY ?? "2027-01-01T12:10:00-05:00"; const langs = ["en", ...(process.env.LANG2 ?? "de").split(",")];
  for (const lang of langs) for (const look of (process.env.NLOOKS ?? "null,parchment").split(",").map((x) => (x === "null" ? null : x))) for (const [w, h] of [[360, 740], [390, 844], [434, 964]]) {
    const a = await his(b, "/whats-new/", { day, lang, store: off, palette: look, w, h, wait: 3200, scale: 2, reduce: true }); const { page } = a;
    const m = await page.evaluate(() => { const want = [/^Today, Discover, the Bible and the Calendar/, /^The Calendar is redrawn/, /^Begin opens your prayer/, /^Discover has a picture/]; const all = [...document.querySelectorAll("main *, [data-page] *, body *")]; const out = [];
      for (const re of want) { const e = all.find((x) => x.childElementCount === 0 && re.test((x.textContent || "").trim())); if (!e) continue; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); const range = document.createRange(); range.selectNodeContents(e); const lines = new Set([...range.getClientRects()].map((q) => Math.round(q.top))).size; let p = e.parentElement; let hid = false; while (p) { const q = getComputedStyle(p); if (q.display === "none" || q.visibility === "hidden") hid = true; p = p.parentElement; } const closed = !!e.closest("details:not([open])"); const seen = r.width > 0 && r.height > 0 && !hid; out.push({ text: e.textContent.trim(), top: Math.round(r.top + scrollY), left: +r.left.toFixed(1), right: +r.right.toFixed(1), lines, size: s.fontSize, colour: s.color, seen, closed, lang: e.closest("[lang]")?.getAttribute("lang"), dir: e.closest("[dir]")?.getAttribute("dir") }); }
      return { rows: out, wide: document.documentElement.scrollWidth, high: document.documentElement.scrollHeight, foldedBy: [...document.querySelectorAll("button, summary")].map((x) => x.textContent.trim().slice(0, 40)).filter(Boolean).slice(0, 14) }; });
    const f = `${OUT}/note-${lang}-${nameOf(look)}-${w}.png`; await page.screenshot({ path: f, fullPage: true }); const said = m.rows.length >= 1 && m.wide <= w && m.rows.every((r) => r.seen && r.left >= 8 && r.right <= w - 8);
    console.log(`${said ? "ok  " : "NO  "} ${lang}, ${nameOf(look)}, ${w}: page ${m.wide} wide, ${m.high} high; ${m.rows.map((r) => `"${r.text}" at ${r.top}, ${r.left} to ${r.right}, ${r.lines} line${r.lines > 1 ? "s" : ""}, ${r.size}, ${r.colour}, ${r.lang}${r.dir ? " " + r.dir : ""}${r.closed ? ", FOLDED" : ""}${r.seen ? "" : ", NOT SEEN"}`).join("; ")} | ${JSON.stringify(m.foldedBy)}`); await page.context().close();
  }
}
await b.close();
