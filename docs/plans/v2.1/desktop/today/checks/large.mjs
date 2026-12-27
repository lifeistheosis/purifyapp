// The first screen at larger letters: in the app as the Android shell makes them, on the website at 200% of the page (a browser's zoom).
import { createRequire } from "node:module"; import fs from "node:fs";
const S = "/tmp/claude-0/s/086583320301/scratchpad";
process.argv = [process.argv[0], "x", "/home/user/today-round", "1", "360", "en"];
const { chromium } = createRequire("/home/user/today-round/package.json")("playwright");
const { NATIVE_UA, ORIGIN, serveLikeTheShell } = await import("/home/user/today-round/scripts/lib/shell-server.mjs");
const src = fs.readFileSync("/home/user/purifyapp/docs/plans/v2.1/desktop/larger-letters/measure.mjs", "utf8");
const from = src.indexOf("const sized"), to = src.indexOf("const day = "), OUT = "/home/user/today-round/out";
const { larger, css } = new Function("fs", "OUT", "ORIGIN", `${src.slice(from, to).replace("export async function", "async function")}; return { larger, css };`)(fs, OUT, ORIGIN);
fs.mkdirSync(`${S}/v-large`, { recursive: true });
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const jobs = []; for (const k of (process.env.KS ?? "1.3,1.5").split(",").map(Number)) for (const l of (process.env.LS ?? "en,de,ar,ka,ru").split(",")) for (const w of [360, 390]) jobs.push([k, l, w]);
let bad = 0;
const look = () => {
  const r = document.getElementById("today-first"), out = []; if (!r) return ["none"];
  const g = document.createRange(), t = [], w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (!n.textContent.trim() || e.closest("[hidden],script,.sr-only") || !e.getClientRects().length) continue;
    g.selectNodeContents(n); for (const c of g.getClientRects()) if (c.width > 1) t.push({ e, w: n.textContent.trim(), c });
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible") out.push("cut: " + n.textContent.trim().slice(0, 40)); }
  for (let i = 0; i < t.length; i++) { const a = t[i]; if (a.c.right > innerWidth + 1 || a.c.left < -1) out.push("off the page: " + a.w.slice(0, 40));
    for (let j = i + 1; j < t.length; j++) { const d = t[j]; if (a.e === d.e || a.e.contains(d.e) || d.e.contains(a.e)) continue; const x = Math.min(a.c.right, d.c.right) - Math.max(a.c.left, d.c.left), y = Math.min(a.c.bottom, d.c.bottom) - Math.max(a.c.top, d.c.top); if (x > 2 && y > 4) out.push(`over each other: ${a.w.slice(0, 25)} / ${d.w.slice(0, 25)}`); } }
  const wide = document.documentElement.scrollWidth - innerWidth; if (wide > 0) out.push("wider " + wide);
  for (const a of r.querySelectorAll("a")) { if (a.closest("[hidden]") || !a.getClientRects().length) continue; const c = a.getBoundingClientRect(); if (a.scrollWidth > a.clientWidth + 1 && getComputedStyle(a).display !== "inline") out.push("too wide for its place: " + a.textContent.trim().slice(0, 30)); }
  return [...new Set(out)];
};
async function one([k, l, w]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 740 }, isMobile: true, hasTouch: true, userAgent: NATIVE_UA, colorScheme: "dark", timezoneId: "America/New_York", locale: l });
  await serveLikeTheShell(ctx, OUT); if (k !== 1) await larger(ctx, k);
  await ctx.route((u) => u.origin !== ORIGIN && u.protocol.startsWith("http"), (r) => r.abort());
  await ctx.addInitScript((l) => { for (const [a, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", "purify:tour": '{"2.0":"finished","2.1":"finished"}', "CapacitorStorage.purify_locale": l, purify_locale: l, "purify:locale": l })) localStorage.setItem(a, v); document.cookie = `purify_locale=${l}; path=/`; }, l);
  const p = await ctx.newPage(); await p.clock.setFixedTime(new Date("2026-12-14T09:20:00-05:00")); await p.goto(ORIGIN + "/"); await p.waitForSelector("#today-first [data-f=day]:not([data-held])", { timeout: 30000 }); const boxes = () => p.evaluate(() => JSON.stringify([...document.querySelectorAll("#today-first *")].filter((e) => e.getClientRects().length && !e.closest("script")).map((e) => { const c = e.getBoundingClientRect(); return [c.x, c.y, c.width, c.height].map((n) => Math.round(n)).join(); })));
  await p.waitForTimeout(1200); const was = await boxes();
  if (process.env.NEW) { await p.addStyleTag({ content: css(fs.readFileSync("/home/user/today-round/components/today/first-screen.css", "utf8"), k).replace(/\nhtml\{.*$/, "") }); await p.waitForTimeout(150); }
  if (k === 1 && process.env.NEW) { const a = JSON.parse(was), n = JSON.parse(await boxes()); const d = a.map((x, i) => [x, n[i]]).filter(([x, y]) => x !== y); console.log(l, w, "as before:", d.length === 0, d.slice(0, 3).join(" ; ")); }
  const said = await p.evaluate(look); if (said.length) bad++;
  console.log(k, l, w, said.length ? said.join(" | ") : "fine"); await p.screenshot({ path: `${S}/v-large/${l}-${w}-${k}.png` }); await ctx.close();
}
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map((j) => one(j).catch((e) => { bad++; console.log(j.join(" "), "FAILED", String(e).slice(0, 200)); })));
console.log(jobs.length, "looked at,", bad, "to see"); await b.close();
