// holds.mjs : a verse, a downloaded Bible's verse, a paragraph and a prayer pressed and held by a thumb that trembles, drifts 5 px, and rolls as it lifts;
// a hold taken back; the same finger used to scroll; two taps
import { launch, his, sleep } from "./lib.mjs"; const b = await launch(); const tag = process.env.TAG ?? "new"; const only = (process.argv[2] ?? "").split(",").filter(Boolean);
const PLACES = {
  verse: { page: "/bible/john/1/", sel: "[data-verse-words], p[data-verse], [id='v3']", nth: 0, how: {} },
  paragraph: { page: "/saints/cyprian-of-carthage/on-the-mortality/", sel: "[id^='p-'] p, [data-paragraph] p", nth: 1, how: {} },
  prayer: { page: "/prayers/morning/", sel: "main p", nth: 3, how: {} },
};
const seen = (page) => page.evaluate(() => { const up = [...document.querySelectorAll("[role=dialog],[role=menu],[role=toolbar],[data-verse-focus],[data-press-pill]")].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").map((e) => e.getAttribute("aria-label") || e.getAttribute("role") || "?"); const sel = String(getSelection() ?? "").length; return { up, held: document.querySelectorAll("[data-held]").length, sel, y: Math.round(scrollY), pill: [...document.querySelectorAll("button")].filter((e) => /^(Copy|Copied|Save)$/.test(e.innerText?.trim()) && e.getClientRects().length).length }; });
for (const [k, o] of Object.entries(PLACES)) { if (only.length && !only.includes(k)) continue;
  const a = await his(b, o.page, { ...o.how, wait: 2400 }); const { page, t } = a;
  const spot = async () => page.evaluate(({ sel, nth }) => { const all = [...document.querySelectorAll(sel)].filter((e) => e.innerText?.trim().length > 60 && e.getClientRects().length); const e = all[nth] ?? all[0]; if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return { x: r.left + Math.min(180, r.width / 2), y: r.top + Math.min(r.height / 2, 40), words: e.innerText.slice(0, 40).replace(/\s+/g, " "), tag: e.tagName, id: e.id }; }, o);
  const clear = async () => { await page.keyboard.press("Escape"); await sleep(350); await page.evaluate(() => getSelection()?.removeAllRanges()); await sleep(250); };
  let s = await spot(); console.log(`\n${k} "${s?.words}" ${s?.tag} ${s?.id}`); if (!s) { await a.ctx.close(); continue; } await sleep(300);
  const line = async (what, want, go) => { s = await spot(); await sleep(260); const was = await seen(page); await go(); await sleep(650); const now = await seen(page); const open = now.up.length > was.up.length || now.held > was.held || now.sel > 0 || now.pill > was.pill; console.log(`${open === want ? "ok " : "NO "} ${tag} ${k} | ${what} | ${open ? "opens" : "stays"} ${JSON.stringify(now)}`); if (process.env.SHOT) await a.shot(`hold-${k}-${what.slice(0, 14).replace(/\W+/g, "-")}`); await clear(); };
  await line("held 700 ms, trembling, let go", true, async () => { await t.down(s.x, s.y); await t.hold(700); await t.up(0); });
  await line("held 700 ms, let go with a roll of 4", true, async () => { await t.down(s.x, s.y); await t.hold(700); t.way = [0, 1]; await t.up(4); });
  await line("held, drifting 5 px on the way", true, async () => { await t.down(s.x, s.y); await t.to(s.x + 2, s.y + 5, 300); await t.hold(420); await t.up(0); });
  await line("held 250 ms and let go", false, async () => { await t.down(s.x, s.y); await t.hold(250); await t.up(0); });
  await line("a slow scroll that starts on it", false, async () => { await t.down(s.x, s.y); await t.to(s.x + 4, s.y - 160, 900); await t.up(4); });
  await line("a finger that stops a glide and rests", false, async () => { await t.draw(s.x, s.y, s.x, s.y - 260, 90, 0); await sleep(140); await t.down(s.x, s.y); await sleep(120); await t.up(0); });
  await a.ctx.close();
}
await b.close();
