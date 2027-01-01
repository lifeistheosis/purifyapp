// The four saints' pages at 390, 434 (Ven's phone) and 1440: whole page seen, the picture measured against its frame, the maker named, nothing run over or cut.
process.env.TREE ??= "/home/user/checker/tonight";
const { launch, open, settle, through, measure, pool } = await import("/home/user/checker/house/walk/lib.mjs");
const OUT = "/home/user/checker/shots"; const site = process.env.SITE ?? "round"; const b = await launch();
const SAINTS = (process.argv[2] ?? "seraphim-of-sarov,prophet-malachi,anthony-the-great,xenia-of-rome").split(",");
const KINDS = { 390: { kind: "p390", scale: 2 }, 434: { kind: "p430", over: { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2.8125 } }, 1440: { kind: "d1440", scale: 1 } };
const jobs = SAINTS.flatMap((s) => Object.keys(KINDS).map((w) => [s, w]));
await pool(jobs, 4, async ([slug, w]) => {
  const o = await open(b, { site, ...KINDS[w], path: `/saints/${slug}` }); const { page } = o; await through(page);
  await page.screenshot({ path: `${OUT}/saint-${site}-${slug}-${w}-top.png` });
  const m = await measure(page);
  const pics = await page.evaluate((slug) => [...document.images].filter((i) => /saints\/icons|covers/.test(i.currentSrc || i.src) && i.getBoundingClientRect().width > 90).map((i) => { const r = i.getBoundingClientRect(), s = getComputedStyle(i); return `${(i.currentSrc || i.src).replace(/^https?:\/\/[^/]+/, "").slice(0, 90)} own ${i.naturalWidth}x${i.naturalHeight} shown ${Math.round(r.width)}x${Math.round(r.height)} at y ${Math.round(r.y + scrollY)} ${s.objectFit} ${s.objectPosition} alt "${i.alt}"`; }), slug);
  const meta = await page.evaluate(() => ({ og: document.querySelector('meta[property="og:image"]')?.content, canon: document.querySelector('link[rel="canonical"]')?.href, desc: document.querySelector('meta[name="description"]')?.content }));
  const text = await page.evaluate(() => document.querySelector("main")?.innerText ?? document.body.innerText);
  const credit = text.split("\n").filter((l) => /BLAGO|CC BY|Creative Commons|Photo|picture:|Picture|icon of|Public domain/i.test(l)).slice(0, 6);
  console.log(`\n== ${slug} ${w}: ${o.status} · ${m.title}\n   h1 ${m.h1.join(" | ")} · wide ${m.wide ?? "no"} · over ${m.over.length} ${m.over.slice(0, 3).join(" ; ")} · cut ${m.cut.length} ${m.cut.slice(0, 3).join(" ; ")} · empty ${m.empty.length} ${m.empty.join(" ; ")} · moved ${m.cls}\n   ${pics.join("\n   ")}\n   og ${meta.og}\n   credit ${credit.join(" / ") || "none"}\n   answers ${o.bad.join(" ; ") || "all well"} · said ${o.said.filter((x) => !/preload/.test(x)).slice(0, 3).join(" | ") || "quiet"}`);
  const h = await page.evaluate(() => document.documentElement.scrollHeight); const vp = page.viewportSize();
  await page.screenshot({ path: `${OUT}/saint-${site}-${slug}-${w}-full.png`, fullPage: true, ...(w === "434" ? {} : {}) }).catch((e) => console.log("full:", String(e).slice(0, 120)));
  await o.ctx.close();
});
await b.close();
