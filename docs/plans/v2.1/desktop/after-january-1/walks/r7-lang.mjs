// Row 7: Releases, Languages, as the owner reaches it by taps. node r7-lang.mjs <widths>
process.env.TREE ??= "/home/user/checker/tonight";
import fs from "node:fs";
const { launch, open } = await import("/home/user/checker/house/walk/lib.mjs"); const S = "/home/user/checker/shots/r7"; fs.mkdirSync(S, { recursive: true });
const K = { 390: { kind: "p390" }, 434: { kind: "p390", over: { viewport: { width: 434, height: 964 } } }, 820: { kind: "t820" }, land: { kind: "land" }, 1440: { kind: "d1440" } };
const d = JSON.parse(fs.readFileSync("/home/user/next/data/release/languages.json")); const before = d.releases.find((r) => r.version === "2.0");
const b = await launch(); const press = (p, l) => (p.viewportSize().width < 1000 ? l.tap() : l.click());
for (const w of (process.argv[2] ?? "390,1440").split(",")) {
  const o = await open(b, { site: "round", path: "/admin#tab=drop", reader: "owner", ...K[w], wait: 3000 }); const p = o.page; const say = (ok, ...x) => console.log(ok ? "ok " : "NO ", w, ...x);
  const way = p.getByRole("tab", { name: "Languages", exact: true }).or(p.getByRole("link", { name: "Languages", exact: true })).or(p.getByRole("button", { name: "Languages", exact: true })); const vis = way.locator("visible=true"); say(await vis.count() > 0, "the way in from Releases:", await vis.count(), await vis.first().evaluate((e) => e.tagName + " " + e.innerText).catch(() => "none"));
  if (await vis.count()) await press(p, vis.first()); else await p.goto(o.base + "/admin#tab=languages"); await p.waitForTimeout(1200);
  const text = async () => (await p.evaluate(() => document.body.innerText)).replace(/\s*\n+\s*/g, " | ");
  let t = await text(); say(/#tab=languages/.test(p.url()) && /Counted January 1, 2027, for version 2\.1\. Each release counts again\./.test(t), p.url().split("/").pop(), (t.match(/Languages \| How much of Purify each language has\.?/) ?? [""])[0]);
  await p.screenshot({ path: `${S}/lang-${w}-first.png` });
  const rows = async () => p.evaluate((names) => [...document.querySelectorAll("button, a, [role=button], summary")].filter((e) => names.some((n) => e.innerText.trim().startsWith(n)) && e.getBoundingClientRect().width > 150).map((e) => e.innerText.replace(/\s*\n+\s*/g, " | ")), Object.values(d.languages).map((l) => l.name));
  const first = await rows(); console.log("   ", first.length, "rows:", first.join(" ;; "));
  const more = p.getByRole("button", { name: /^Show \d+ more, with the menus alone$/ }); say(await more.count() === 1, await more.first().innerText()); await press(p, more.first()); await p.waitForTimeout(600);
  const all = await rows(); const miss = Object.entries(d.languages).filter(([c]) => c !== "en").filter(([, l]) => !all.some((r) => r.startsWith(l.name) && r.includes(`${Math.round(l.all)}%`))); say(all.length === 20 && !miss.length, all.length, "languages, each with its own share; missing:", miss.map(([c]) => c).join(",") || "none");
  await p.screenshot({ path: `${S}/lang-${w}-all.png`, fullPage: false });
  for (const code of ["ru", "de", "ar", "ne"]) {
    const l = d.languages[code]; const r = p.locator("button, a, [role=button], summary").filter({ hasText: new RegExp("^" + l.name) }).locator("visible=true").first(); await press(p, r); await p.waitForTimeout(900); t = await text();
    const want = `${l.all}% of what an English reader gets. It was ${before.languages[code].all}% in 2.0.`; const has = t.includes(want); const lines = [`All but ${5964 - l.parts.menus.units} of 5,964 lines`, l.parts.bible.units ? (l.parts.bible.percent === 100 ? "All 78 books" : `${l.parts.bible.units} of 78 books`) : "None of 78 books", l.parts.prayers.units ? `${l.parts.prayers.units} of 27 texts begun` : "None of 27 texts", `${l.parts.saints.units} of 361 pages begun`, "None of 270 works", "None of 260 chapters", "No native speaker and no priest has read what we translated."];
    const gone = lines.filter((x) => !t.includes(x)); const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    say(has && !gone.length && over <= 0, l.name, has ? want : `WANT ${want}`, gone.length ? "missing: " + gone.join("; ") : "", over > 0 ? "OVER " + over : ""); await p.screenshot({ path: `${S}/lang-${w}-${code}.png` });
    const shut = p.getByRole("button", { name: /^(Close|Back)$/i }).locator("visible=true"); if (await shut.count()) await press(p, shut.first()); else if (+w < 1000) await press(p, r).catch(() => {}); await p.waitForTimeout(500);
  }
  const fewer = p.getByRole("button", { name: "Show fewer" }); if (await fewer.count()) { await press(p, fewer.first()); await p.waitForTimeout(400); say((await rows()).length === first.length, "Show fewer puts them back:", (await rows()).length); } else say(false, "no Show fewer");
  console.log(w, "console:", JSON.stringify(o.said.filter((x) => !/interest-cohort|preloaded using/.test(x)).slice(0, 6)), "bad:", JSON.stringify(o.bad.slice(0, 6))); await o.ctx.close();
}
await b.close();
