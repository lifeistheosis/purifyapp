// thru.mjs : a tap made while a page is still moving (lib/ui/tapWhileMoving.ts). In the app's export: a cover in the Library, then Back, at several
// moments after the first tap; and the other way, Back and then a cover. A tap of its own is answered; the second half of a double tap is not.
import { launch, openApp, sleep } from "./lib.mjs"; const b = await launch(); let bad = 0;
const cover = (p) => p.evaluate(() => { const l = [...document.querySelectorAll("main a")].find((x) => { const r = x.getBoundingClientRect(); return r.width > 60 && r.height > 80 && r.top > 150 && r.bottom < 860; }); const r = l.getBoundingClientRect(); return [new URL(l.href).pathname, r.x + r.width / 2, r.y + r.height / 2]; });
const back = (p) => p.evaluate(() => { const r = [...document.querySelectorAll("button, a")].find((x) => x.getClientRects().length && /^back/i.test(x.getAttribute("aria-label") ?? "")).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
const say = (ok, words) => { if (!ok) bad++; console.log(`${ok ? "  ok " : "  NO "} ${words}`); };
for (const gap of [150, 350, 450, 700]) {
  const a = await openApp(b, "/reading/", { scale: 1 }), p = a.page, at = () => new URL(p.url()).pathname, [to, x, y] = await cover(p); await p.touchscreen.tap(x, y); await sleep(1800); const [bx, by] = await back(p); await p.touchscreen.tap(bx, by); await sleep(1800);
  await p.touchscreen.tap(x, y); await sleep(gap); await p.touchscreen.tap(bx, by); await sleep(1800);
  say(at() === (gap < 300 ? to : "/reading/"), `a cover, and Back ${gap} ms after: ${at()}`);
  if (at() !== "/reading/") { await p.touchscreen.tap(bx, by); await sleep(1800); } await p.touchscreen.tap(x, y); await sleep(1800);
  await p.touchscreen.tap(bx, by); await sleep(gap); await p.touchscreen.tap(x, y); await sleep(1800);
  say(at() === (gap < 300 ? "/reading/" : to), `Back, and a cover ${gap} ms after: ${at()}`); await a.ctx.close();
}
await b.close(); console.log(bad ? `${bad} taps were not answered as they should be` : "all well"); process.exit(bad ? 1 : 0);
