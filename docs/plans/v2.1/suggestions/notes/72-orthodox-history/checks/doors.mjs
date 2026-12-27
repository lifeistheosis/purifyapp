// doors.mjs <port> <path> ...   every door of these pages: does each address answer, does a finger's tap (or a click) lead where it says, and do the old links to the timeline still open it?
import { each, start, visit } from "./page.mjs";

const [port, ...paths] = process.argv.slice(2);
const b = await start(), base = `http://localhost:${port}`;
let bad = 0;
const say = (s) => { bad++; console.log("BAD ", s); };
// 1. The addresses, each asked once.
const all = new Set(), kinds = new Map();
await each(paths.flatMap((p) => [390, 1440].map((w) => [p, w])), async ([p, w]) => {
  const { ctx, page } = await visit(b, port, p, { w });
  const doors = await page.evaluate(() => [...document.querySelectorAll("main a[href]")].filter((a) => a.getBoundingClientRect().width).map((a) => ({ to: a.getAttribute("href"), kind: String(a.className).split(" ")[0] || "plain" })));
  if (!doors.length) say(`${p} ${w}: no door found`);
  doors.forEach((d, i) => { if (!d.to.startsWith("/")) return; all.add(d.to.split("#")[0]); const k = `${p}|${w}|${d.kind}`; kinds.set(k, [...(kinds.get(k) ?? []), { i, to: d.to }]); });
  await ctx.close();
});
const ask = (await b.newContext()).request;
await each([...all], async (to) => { const a = await ask.get(base + to, { maxRedirects: 0 }).catch((e) => ({ status: () => String(e).slice(0, 80) })); if (a.status() !== 200) say(`${to} answers ${a.status()}`); }, 6);
console.log(all.size, "addresses asked");
// 2. A tap on the first, the middle and the last door of each kind, on each page, on a phone and on a computer.
let taps = 0;
await each([...kinds].flatMap(([k, d]) => [...new Set([0, d.length >> 1, d.length - 1])].map((n) => [k, d[n]])), async ([k, door]) => {
  const [p, w] = k.split("|"), { ctx, page } = await visit(b, port, p, { w: +w, wait: 900 });
  const a = page.locator("main a[href]:visible").and(page.locator(`[href="${door.to}"]`)).first();
  await a.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
  await (+w < 1024 ? a.tap({ timeout: 6000 }) : a.click({ timeout: 6000 })).catch((e) => say(`${k} ${door.to}: ${String(e).split("\n")[0].slice(0, 120)}`));
  // On a computer an event of the timeline opens beside the list, and stands in the address.
  const to = door.to.split(/[?#]/)[0], beside = p === "/history/timeline" ? to.split("/").pop() : null;
  const there = await page.waitForURL((u) => u.pathname === to || (beside && u.searchParams.get("e") === beside), { timeout: 12_000 }).then(() => true, () => false);
  taps++;
  if (!there) say(`${k}: a tap on ${door.to} led to ${page.url().replace(base, "")}`);
  await ctx.close();
});
console.log(taps, "taps");
// 3. An old link to the timeline, with a choice in it, opens the timeline with that choice. A link with anything else opens History's front.
for (const q of ["era=apostolic", "cat=councils", "cert=known", "c=4", "q=nicaea", "e=pentecost"]) {
  const a = await ask.get(`${base}/history?${q}`, { maxRedirects: 0 }), to = (a.headers().location ?? "").replace(base, "");
  if (to !== `/history/timeline?${q}`) say(`/history?${q} goes to ${to || a.status()}`);
}
if ((await ask.get(`${base}/history?utm_source=x`, { maxRedirects: 0 })).status() !== 200) say("/history?utm_source=x does not open History's front");
await b.close();
console.log(bad ? `${bad} BAD` : "every door opens"); process.exitCode = bad ? 1 : 0;
