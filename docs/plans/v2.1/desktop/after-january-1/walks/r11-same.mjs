// "Stands as it does today": the same page on the round and on today's site, pixel by pixel and word by word.
// same.mjs <json> {paths:[..], kinds:[..], reader, palette, lang, life, reduce, store, n, tag}
import { createRequire } from "node:module";
import fs from "node:fs"; process.env.TREE ??= "/home/user/checker/tonight"; const { launch, open, settle, through, pool, measure, KINDS } = await import("/home/user/checker/house/walk/lib.mjs"); const S = "/home/user/checker/shots/r11"; fs.mkdirSync(S + "/pics/same", { recursive: true }); KINDS.v434 = { ...KINDS.p390, viewport: { width: 434, height: 964 } };
const mode = async () => {}; const life = () => ({});
const require = createRequire(`${process.env.TREE ?? "/home/user/round-1c"}/package.json`); const sharp = require("sharp");
const o = JSON.parse(process.argv[2]); const b = await launch(); await mode({}); const rows = [];
const jobs = o.paths.flatMap((path) => (o.kinds ?? ["p390", "d1440"]).map((kind) => ({ path, kind })));
const raw = async (buf) => sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
await pool(jobs, o.n ?? 2, async ({ path, kind }) => {
  const tag = `${o.tag ?? "same"}-${path.replace(/^\//, "").replace(/\W+/g, "_") || "front"}-${kind}${o.palette ? "-" + o.palette : ""}${o.lang && o.lang !== "en" ? "-" + o.lang : ""}${o.reader ? "-" + o.reader : ""}`;
  try {
    const got = {};
    await Promise.all(["round", "today"].map(async (site) => {
      const { ctx, page, said, bad, status } = await open(b, { site, kind, path, reader: o.reader ?? null, palette: o.palette ?? null, lang: o.lang ?? "en", reduce: o.reduce !== false, store: { ...(o.life ? life() : {}), ...(o.store ?? {}) }, wait: o.wait ?? 1800, day: o.day ?? null });
      page.setDefaultTimeout(8000); await settle(page, 200); await through(page); await page.addStyleTag({ content: "*,*::before,*::after{animation:none !important;transition:none !important;caret-color:transparent !important} video{visibility:hidden !important}" }); await page.waitForTimeout(500);
      const m = await measure(page); const text = await page.evaluate(() => (document.querySelector("main") ?? document.body).innerText); const all = await page.evaluate(() => document.body.innerText);
      const buf = await page.screenshot({ fullPage: true, path: `${S}/pics/same/${tag}-${site}.png` });
      const noise = /interest-cohort|campaigns\/open|status of 404|csp-report|preloaded using link preload|Refused to|ERR_BLOCKED/;
      got[site] = { status, m, text, all, img: await raw(buf), said: [...new Set([...said, ...bad].filter((x) => !noise.test(x)).map((x) => x.replace(/localhost:310[01]/g, "SITE").replace(/localhost:310[23]/g, "SITE").replace(/chunks\/[\w.~-]+/g, "CHUNK").slice(0, 160)))], at: new URL(page.url()).pathname };
      await ctx.close();
    }));
    const [A, B] = [got.round, got.today]; const w = Math.min(A.img.info.width, B.img.info.width), h = Math.min(A.img.info.height, B.img.info.height);
    let n = 0; const bands = []; let x0 = w, x1 = 0;
    for (let y = 0; y < h; y++) { let row = 0, l = w, r = 0; for (let x = 0; x < w; x++) { const i = (y * w + x) * 3; const d = Math.max(Math.abs(A.img.data[i] - B.img.data[i]), Math.abs(A.img.data[i + 1] - B.img.data[i + 1]), Math.abs(A.img.data[i + 2] - B.img.data[i + 2])); if (d > (o.over ?? 10)) { row++; l = Math.min(l, x); r = Math.max(r, x); } } if (row) { n += row; const last = bands.at(-1); if (last && y - last.b < 24) { last.b = y; last.n += row; last.l = Math.min(last.l, l); last.r = Math.max(last.r, r); } else bands.push({ a: y, b: y, n: row, l, r }); x0 = Math.min(x0, l); x1 = Math.max(x1, r); } }
    const la = A.text.split("\n").map((x) => x.trim()).filter(Boolean), lb = B.text.split("\n").map((x) => x.trim()).filter(Boolean); const only = (p, q) => { const left = [...q]; return p.filter((x) => { const i = left.indexOf(x); if (i >= 0) { left.splice(i, 1); return false; } return true; }); };
    const [oa, ob] = [only(la, lb), only(lb, la)];
    const same = n === 0 && A.img.info.height === B.img.info.height && !oa.length && !ob.length && JSON.stringify(A.said) === JSON.stringify(B.said);
    rows.push([`${path} ${kind}${o.palette ? " " + o.palette : ""}${o.reader ? " " + o.reader : ""}`, `${same ? "same" : "DIFFERS"} · ${A.status}/${B.status} at ${A.at}${A.at !== B.at ? " / " + B.at : ""} · high ${A.img.info.height}/${B.img.info.height} · ${n} px (${((100 * n) / (w * h)).toFixed(3)}%)${bands.length ? " in " + bands.slice(0, 7).map((q) => `y${q.a}-${q.b} x${q.l}-${q.r} (${q.n})`).join(", ") : ""} · moved ${A.m.cls}/${B.m.cls}${A.m.wide ? " WIDE " + A.m.wide : ""}${oa.length || ob.length ? `\n      only the round: ${JSON.stringify(oa.slice(0, 6)).slice(0, 420)}\n      only today: ${JSON.stringify(ob.slice(0, 6)).slice(0, 420)}` : ""}${JSON.stringify(A.said) !== JSON.stringify(B.said) ? `\n      console round: ${A.said.slice(0, 3).join(" | ") || "clean"}\n      console today: ${B.said.slice(0, 3).join(" | ") || "clean"}` : A.said.length ? `\n      console, both: ${A.said.slice(0, 2).join(" | ")}` : ""}`]);
  } catch (e) { rows.push([`${path} ${kind}`, `ERR ${String(e).split("\n")[0].slice(0, 200)}`]); }
});
await b.close(); console.log(rows.sort((a, c) => (a[0] < c[0] ? -1 : 1)).map(([k, v]) => `${k}: ${v}`).join("\n"));
