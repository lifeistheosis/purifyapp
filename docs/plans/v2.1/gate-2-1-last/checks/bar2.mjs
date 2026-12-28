// What floats over the bar, thing by thing, by touch: how far it stands from the bar, whether each of its buttons takes the touch, and a picture. bar2.mjs <name> <opts json> [only,...]
import fs from "node:fs"; import { launch, openApp, go, touch, sheet, life } from "/home/user/checks/app.mjs"; import { faults } from "/home/user/checks/faults.mjs";
const [name, o = "{}", only = ""] = process.argv.slice(2); const base = JSON.parse(o); const P = "/home/user/mine/app-pics/bar"; fs.mkdirSync(P, { recursive: true });
const CART = { "purify:shop.cart": JSON.stringify([{ slug: "byzantine-three-beam-wall-cross", title: "Byzantine three-beam wall cross", priceCents: 100, currency: "usd", quantity: 2 }, { slug: "orthodox-cross-beanie", title: "Orthodox cross beanie", priceCents: 100, currency: "usd", quantity: 1 }]) };
const JOBS = [
  ["Player, a chant's page", {}, "/chants/psalm-135/", [["button[aria-label='Play']:visible", 2500]]],
  ["Player on Today", {}, "/chants/psalm-135/", [["button[aria-label='Play']:visible", 2000], ["[data-tab-bar] li:nth-child(1) a", 2600]]],
  ["Player on Discover's end", {}, "/chants/psalm-135/", [["button[aria-label='Play']:visible", 2000], ["[data-tab-bar] li:nth-child(3) a", 2200], ["END", 900]]],
  ["Cart, two lines", { store: { ...life(), ...CART } }, "/shop/cart/", []],
  ["Buying bar", {}, "/shop/", [["main a:has-text('ICXC Nika') >> nth=0", 3200]]],
  ["Journal, Write", {}, "/journal/", []],
  ["Journal's end", { long: true }, "/journal/", [["END", 700]]],
  ["Saved, Undo", {}, "/saved/", [["main li button >> nth=0", 900]]],
  ["Bible chapter's dock", {}, "/bible/john/1/", [["Y700", 900], ["Y500", 900]]],
  ["Verse's hold", {}, "/bible/john/3/", [["[data-verse='3'], #v3", 1400]]],
  ["A Father's work, pill", {}, "/saints/basil-the-great/on-the-holy-spirit/", [["Y900", 700], ["Y700", 900]]],
  ["Theology study, pill", {}, "/theology/holy-trinity/", [["Y900", 700], ["Y700", 900]]],
  ["A saint", {}, "/saints/nicholas-the-wonderworker/", [["Y900", 700], ["Y700", 900]]],
  ["A saint's web", {}, "/saints/nicholas-the-wonderworker/web/", []],
  ["The rope", {}, "/prayers/prayer-rope/", []],
  ["Bell's sheet", { reader: "catherine", store: {} }, "/", [["[data-tab-topbar] button[aria-label*='otif']", 1600]]],
  ["Morning prayers", {}, "/prayers/morning/", [["Y700", 700], ["Y500", 800]]],
  ["Plus window", {}, "/", [["[data-tab-topbar] a:has-text('Plus'), [data-tab-topbar] button:has-text('Plus')", 2200]]],
];
const over = (page) => page.evaluate(() => { const nav = document.querySelector("[data-tab-bar]"); const N = nav?.getBoundingClientRect(); const shown = nav && getComputedStyle(nav).visibility !== "hidden" && N.top < innerHeight - 10; const out = [];
  for (const e of document.querySelectorAll("body *")) { const s = getComputedStyle(e); if (s.position !== "fixed" && s.position !== "sticky") continue; if (s.visibility === "hidden" || +s.opacity < 0.05) continue; if (nav && (e === nav || nav.contains(e) || e.contains(nav))) continue; const kids = [...e.querySelectorAll("a,button,input,textarea,[role=button],[role=slider]"), ...(e.matches("a,button") ? [e] : [])].filter((k) => k.getClientRects().length && getComputedStyle(k).visibility !== "hidden").map((k) => ({ k, r: k.getBoundingClientRect() })).filter(({ r }) => r.width > 6 && r.bottom > innerHeight - 240 && r.top < innerHeight && r.left < innerWidth && r.right > 0); if (!kids.length) continue;
    const row = kids.map(({ k, r }) => { const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = r.top + r.height / 2; const hit = y < innerHeight ? document.elementFromPoint(x, y) : null; const ok = hit ? k.contains(hit) || hit.contains(k) || (k.labels && [...k.labels].some((l) => l.contains(hit))) : false; return `${(k.getAttribute("aria-label") || k.textContent || k.placeholder || k.tagName).trim().replace(/\s+/g, " ").slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)} gap ${(shown ? N.top - r.bottom : innerHeight - r.bottom).toFixed(1)}${ok ? "" : " NOT UNDER THE THUMB: " + (hit ? hit.tagName + "." + String(hit.className).slice(0, 40) : "outside")}`; });
    if (!out.some((o) => row.every((r) => o.includes(r)))) out.push(row.slice(0, 7).join("; ")); } return { bar: shown ? `bar ${N.height.toFixed(0)} at ${N.top.toFixed(0)}` : "no bar", out }; });
const list = JOBS.map((j, i) => [i, j]).filter(([i]) => !only || only.split(",").includes(String(i))); const b = await launch(); const pics = []; const lines = []; const q = [...list];
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const [i, [n, extra, path, steps]] = q.shift(); const { ctx, page, cdp, said } = await openApp(b, { store: life({ long: extra.long }), scale: 1.5, ...base, ...extra }); if (base.insets) await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: base.insets }); let line = ""; try { await go(page, path); await page.waitForTimeout(1900);
  for (const [sel, wait] of steps) { if (sel === "END") await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); else if (/^Y\d/.test(sel)) await page.evaluate((y) => scrollTo(0, y), +sel.slice(1)); else await touch(page, cdp, sel, { wait: 50 }); await page.waitForTimeout(wait); }
  const r = await over(page); const f = `${P}/${name}-${String(i).padStart(2, "0")}.png`; await page.screenshot({ path: f }); pics[i] = [n, f]; const x = (await faults(page)).filter((x) => /EDGE|WIDER/.test(x)); line = `${n}: ${r.bar} | ${r.out.join(" || ") || "nothing floats"}${x.length ? " FAULT " + x.slice(0, 3).join(" | ") : ""}`; } catch (e) { line = `${n}: ERROR ${String(e).split("\n")[0].slice(0, 200)}`; try { const f = `${P}/${name}-${String(i).padStart(2, "0")}.png`; await page.screenshot({ path: f }); pics[i] = [n + " (error)", f]; } catch {} } const th = said.filter((x) => x.startsWith("THROWN") && !x.includes("plugin is not implemented")); lines[i] = line.slice(0, 900) + (th.length ? ` THROWN ${th[0].slice(0, 160)}` : ""); await ctx.close(); } }));
console.log(lines.filter(Boolean).join("\n")); await sheet(b, pics.filter(Boolean), `${P}/${name}.png`, { cols: 6, w: 330, cap: 760 }); await b.close();
