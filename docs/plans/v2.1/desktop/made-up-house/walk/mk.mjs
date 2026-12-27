// The house's measure (checkMock with pixels) on a list of pages, one browser, few palettes at a time, on the round (and today where asked).
// mk.mjs <json>: {paths:[..], kinds:[..], palettes:[names]|"worn"|"looks", sites:[..], reader, sel, lang, life, gold, most, n, tap:[..]}
import { launch, open, settle, through, pool } from "./lib.mjs";
import { mode } from "./house.mjs";
import { life } from "./life.mjs";
const { checkMock, WORN, LOOKS, EVERY } = await import(`${process.env.TREE ?? "/home/user/round-1c"}/scripts/mock-check.mjs`);
const o = JSON.parse(process.argv[2]);
const lists = o.palettes === "looks" ? LOOKS : Array.isArray(o.palettes) ? EVERY.filter((p) => o.palettes.includes(p[0])) : WORN;
const b = await launch(); await mode({});
const jobs = (o.sites ?? ["round"]).flatMap((site) => o.paths.flatMap((path) => (o.kinds ?? ["p390"]).map((kind) => ({ site, path, kind }))));
const out = [];
await pool(jobs, o.n ?? 2, async (j) => {
  const t0 = Date.now(); let ctx;
  try {
    const got = await open(b, { ...j, reader: o.reader ?? null, lang: o.lang ?? "en", store: o.life ? life() : {}, wait: o.wait ?? 1500 }); ctx = got.ctx; const page = got.page;
    page.setDefaultTimeout(6000);
    for (const t of o.tap ?? []) { await page.locator(t).first().click(); await page.waitForTimeout(900); }
    await settle(page, 100); await through(page);
    const r = await checkMock(page, o.sel ?? "main", { pixels: true, palettes: lists, allowGold: Boolean(o.gold) });
    const lines = new Map();
    for (const f of r.failures) { const k = `${f.check} · ${f.what}: ${f.detail}`.slice(0, o.long ?? 230); lines.set(k, [...(lines.get(k) ?? []), f.palette].filter(Boolean)); }
    out.push([`${j.path} ${j.kind} ${j.site}`, `${lines.size} kinds of fail, ${r.unmeasured.length} not measured (${lists.map((p) => p[0]).join(", ")}; ${Math.round((Date.now() - t0) / 1000)}s)`, [...lines].slice(0, o.most ?? 8).map(([k, p]) => `   NO ${k} [${p.join(", ")}]`), r.unmeasured.slice(0, 2).map((u) => `   ?? ${String(u).slice(0, 150)}`)]);
  } catch (e) { out.push([`${j.path} ${j.kind} ${j.site}`, `ERR ${String(e).split("\n")[0].slice(0, 160)}`, [], []]); }
  await ctx?.close().catch(() => {});
});
await b.close();
for (const [k, h, f, u] of out.sort((a, c) => (a[0] < c[0] ? -1 : 1))) console.log([`${k}: ${h}`, ...f, ...u].join("\n"));
