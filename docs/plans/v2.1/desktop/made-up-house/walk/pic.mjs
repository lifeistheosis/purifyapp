// pic.mjs <name> <json options> : pictures with every option of open(), full life if asked. {reader,paths,kinds,sites,life,lang,palette,reduce,zoom,full}
import { launch, open, measure, settle, through, pool, S } from "./lib.mjs"; import { life } from "./life.mjs";
const name = process.argv[2], o = JSON.parse(process.argv[3]); const b = await launch(); const jobs = [], rows = [];
for (const site of o.sites ?? ["round", "today"]) for (const kind of o.kinds) for (const path of o.paths) for (const palette of o.palettes ?? [o.palette ?? null]) for (const lang of o.langs ?? [o.lang ?? "en"]) jobs.push({ site, kind, path, palette, lang });
await pool(jobs, o.n ?? 4, async (j) => { const tag = `${name}-${j.path.replace(/^\//, "").replace(/[\/?=&#@]/g, "_") || "front"}-${j.kind}${j.palette ? "-" + j.palette : ""}${j.lang !== "en" ? "-" + j.lang : ""}-${j.site}`;
  try { const { ctx, page, said, bad, status } = await open(b, { ...j, reader: o.reader ?? null, store: { ...(o.life ? life(o.life === true ? {} : o.life) : {}), ...(o.store ?? {}) }, reduce: o.reduce, zoom: o.zoom, day: o.day ?? null, wait: o.wait ?? 1800 }); await settle(page);
    const f = `${S}/pics/first/${tag}`; await page.screenshot({ path: `${f}.png` }); if (o.full !== false) { await through(page); } const m = await measure(page); if (o.full !== false) await page.screenshot({ path: `${f}-full.png`, fullPage: true });
    const noise = /interest-cohort|campaigns\/open|status of 404/; const over = m.over.filter((x) => !/Your cart|cart is empty|Browse the shop/.test(x));
    rows.push(`${tag} ${status} cls ${m.cls} ${m.wide ? "WIDE " + m.wide : ""} ${over.length && !/shop/.test(j.path) ? "OVER " + JSON.stringify(over.slice(0, 4)) : ""} ${m.cut.length && o.cut ? "CUT " + JSON.stringify(m.cut.slice(0, 6)) : ""} ${m.empty.length ? "EMPTY " + m.empty.slice(0, 2) : ""} ${said.filter((x) => !noise.test(x)).slice(0, 3).join(" | ")} ${bad.filter((x) => !noise.test(x)).slice(0, 3).join(" | ")}${o.moved ? " MOVED " + JSON.stringify(m.moved.slice(0, 6)) : ""}`); await ctx.close();
  } catch (e) { rows.push(`${tag} ERR ${String(e).slice(0, 200)}`); } });
await b.close(); console.log(rows.sort().join("\n"));
