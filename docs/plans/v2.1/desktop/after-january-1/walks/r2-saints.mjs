process.env.TREE ??= "/home/user/checker/tonight";
const { launch, open, settle, through, measure, pool } = await import("/home/user/checker/house/walk/lib.mjs");
const OUT = "/home/user/checker/shots/r2"; (await import("node:fs")).mkdirSync(OUT, { recursive: true }); const b = await launch();
const VEN = { kind: "p430", over: { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" } };
const KINDS = { 434: VEN, 390: { kind: "p390", scale: 2 }, 820: { kind: "t820" }, land: { kind: "land" }, 1440: { kind: "d1440" } };
const jobs = ["anthony-the-great", "prophet-malachi", "xenia-of-rome"].flatMap((s) => Object.keys(KINDS).map((w) => [s, w]));
await pool(jobs, 4, async ([slug, w]) => {
  const o = await open(b, { site: "round", ...KINDS[w], path: `/saints/${slug}`, wait: 900 }); const { page } = o; await settle(page, 300);
  await page.screenshot({ path: `${OUT}/saint-${slug}-${w}.png` });
  const m = await measure(page);
  const pics = await page.evaluate(() => [...document.images].filter((i) => /saints\/icons/.test(i.currentSrc || i.src)).map((i) => { const r = i.getBoundingClientRect(), s = getComputedStyle(i); return `${(i.currentSrc || i.src).replace(/^https?:\/\/[^/]+/, "").slice(0, 110)} own ${i.naturalWidth}x${i.naturalHeight} shown ${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.x)},${Math.round(r.y + scrollY)} ${s.objectPosition} alt "${i.alt}"`; }));
  const og = await page.evaluate(() => document.querySelector('meta[property="og:image"]')?.content);
  const credit = await page.evaluate(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.textContent.trim(); if (/BLAGO|CC BY|Creative Commons|Photo|Wikimedia|Public domain/i.test(t) && !n.parentElement.closest("script,style")) { const r = n.parentElement.getBoundingClientRect(); out.push(`"${n.parentElement.innerText.trim().slice(0, 140)}" y ${Math.round(r.y + scrollY)} ${Math.round(r.width)}x${Math.round(r.height)} ${n.parentElement.tagName}${n.parentElement.href ? " -> " + n.parentElement.href : ""}`); } } return [...new Set(out)].slice(0, 5); });
  console.log(`\n== ${slug} ${w}: ${o.status} h1 ${m.h1.join(" | ")} · wide ${m.wide ?? "no"} · over ${m.over.length} · cut ${m.cut.length} ${m.cut.slice(0, 2).join(" ; ")} · empty ${m.empty.length} ${m.empty.join(" ; ")} · moved ${m.cls}\n   ${pics.join("\n   ")}\n   og ${og}\n   credit ${credit.join(" / ") || "none"}\n   answers ${o.bad.join(" ; ") || "all well"} · said ${o.said.filter((x) => !/preload/.test(x)).slice(0, 3).join(" | ") || "quiet"}`);
  await o.ctx.close();
});
await b.close();
