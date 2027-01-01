// Community opened a second time, as a finger opens it, frame by frame: what stands in the first frame, and what moves when the answers come.
//   APP_OUT=… node kept.mjs <scenario,…>
import { launch, open, go } from "./open.mjs";
const WHICH = (process.argv[2] ?? "first,again,new,scrolled,staff,offline,back").split(",");
const LATE = +(process.env.LATE ?? 500), RATE = +(process.env.RATE ?? 1), SHOTS = process.env.SHOTS;
const feed = await (await fetch("http://localhost:3100/api/community/posts?feasts=both")).json();
const b = await launch();
const logOn = (page, ms = 3000) => page.evaluate((ms) => { window.__log = []; const t0 = performance.now(); const f = () => { const rows = [...document.querySelectorAll("article")].filter((a) => a.offsetParent); window.__log.push({ t: Math.round(performance.now() - t0), at: location.pathname, n: rows.length, y: Math.round(scrollY), h: document.documentElement.scrollHeight, busy: document.querySelectorAll("main [aria-busy]").length, tabs: document.querySelectorAll("[data-feed-tab]").length, lit: document.querySelectorAll('article [aria-pressed="true"]').length, queue: document.querySelectorAll('a[href^="/community/moderate"]').length, rest: document.querySelectorAll("[data-posts-rest]").length, rows: rows.slice(0, 40).map((a) => [a.id.slice(5, 9), Math.round(a.getBoundingClientRect().top)]).filter(([, y]) => y > -900 && y < 1100).slice(0, 4) }); if (performance.now() - t0 < ms) requestAnimationFrame(f); else window.__logDone = true; }; window.__logDone = false; requestAnimationFrame(f); }, ms);
const logOff = async (page) => { await page.waitForFunction(() => window.__logDone, null, { timeout: 15000 }); return page.evaluate(() => window.__log); };
const told = (log) => { let was = ""; const out = []; for (const f of log) { const { t, rows, ...rest } = f; const says = JSON.stringify({ ...rest, rows }); if (says !== was) out.push(`   ${String(t).padStart(5)} ${f.at} posts ${f.n} y ${f.y} tall ${f.h}${f.busy ? " WAITING" : ""} tabs ${f.tabs} lit ${f.lit}${f.queue ? " queue" : ""}${f.rest ? " rest-held" : ""} ${f.rows.map(([i, y]) => `${i}@${y}`).join(" ")}`); was = says; } return out; };
async function app(o = {}) {
  const say = { posts: feed.posts, down: false, late: LATE };
  const a = await open(b, { reader: "catherine", reduce: false, ...o, hold: (w, p) => (/\/api\/community\//.test(p) ? say.late : 0) });
  await a.ctx.route(/\/api\/community\/posts\?feasts/, async (r) => { await new Promise((k) => setTimeout(k, say.late)); if (say.down) return r.abort("internetdisconnected"); await r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": r.request().headers().origin ?? "*", "access-control-allow-credentials": "true" }, body: JSON.stringify({ posts: say.posts }) }).catch(() => {}); });
  a.say = say; a.page.setDefaultTimeout(8000);
  const touch = (type, p) => a.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] }); a.touch = touch;
  a.press = async (l) => { const x = await l.boundingBox(); const at = { x: x.x + Math.min(x.width / 2, 150), y: x.y + x.height / 2 }; await touch("touchStart", at); await touch("touchEnd"); };
  a.door = async () => { const d = a.page.locator('a[href="/community/"]').first(); await d.scrollIntoViewIfNeeded(); await a.page.waitForTimeout(500); return d; };
  return a;
}
/** Community opened once and left again for Discover, by its links. */
const before = async (a) => { await go(a.page, "/discover/"); await a.page.waitForTimeout(1500); await a.press(await a.door()); await a.page.waitForFunction(() => document.querySelectorAll("article").length > 20); await a.page.waitForTimeout(1500); await a.press(a.page.locator('[data-tab-bar] a[href="/discover/"]').first()); await a.page.waitForFunction(() => location.pathname.startsWith("/discover")); await a.page.waitForTimeout(1200); };
const show = async (title, a, act, ms) => { const d = await a.door(); if (RATE > 1) await a.cdp.send("Emulation.setCPUThrottlingRate", { rate: RATE }); await logOn(a.page, ms); await a.press(d); if (act) await act(); const log = await logOff(a.page); console.log(`== ${title}`); const lines = told(log); console.log((process.env.TAIL ? lines.slice(-process.env.TAIL) : lines.slice(0, 60)).join("\n")); return log; };
const fresh = (n) => ({ ...feed.posts[0], id: `00000000-0000-4000-8000-00000000000${n}`, body: "A new post, made up, that came while the reader was away. ".repeat(3), created_at: new Date().toISOString(), pinned_at: null, reply_count: 0, like_count: 0 });
for (const w of WHICH) {
  const a = await app(w === "staff" ? { reader: "owner" } : {});
  try {
    if (w === "first") { await go(a.page, "/discover/"); await a.page.waitForTimeout(1500); await show("the first time", a); }
    else {
      await before(a);
      if (w === "again" || w === "staff") await show(w === "staff" ? "again, for one of the team" : "again, and nothing new", a);
      if (w === "new") { a.say.posts = [fresh(1), ...feed.posts]; await show("again, with one new post", a); }
      if (w === "scrolled") { a.say.posts = [fresh(1), ...feed.posts]; a.say.late = 900; await show("again, scrolled down before the new post comes", a, async () => { await a.page.waitForFunction(() => location.pathname.startsWith("/community") && document.querySelectorAll("article").length); await a.page.waitForTimeout(350); for (let i = 0; i < 2; i++) { await a.touch("touchStart", { x: 217, y: 740 }); for (let k = 1; k <= 26; k++) { await a.touch("touchMove", { x: 217, y: 740 - k * 17 }); await a.page.waitForTimeout(9); } await a.touch("touchEnd"); await a.page.waitForTimeout(150); } }, 4500); }
      if (w === "offline") { a.say.down = true; await show("again, with no connection", a); }
      if (w === "back") { await a.press(await a.door()); await a.page.waitForFunction(() => document.querySelectorAll("article").length > 20); await a.page.waitForTimeout(1500); await a.page.evaluate(() => scrollTo(0, 5200)); await a.page.waitForTimeout(900); const was = await a.page.evaluate(() => Math.round(scrollY)); await a.press(a.page.locator('[data-tab-bar] a[href="/discover/"]').first()); await a.page.waitForFunction(() => location.pathname.startsWith("/discover")); await a.page.waitForTimeout(1200); await logOn(a.page, 2500); await a.page.evaluate(() => history.back()); const log = await logOff(a.page); console.log(`== a step back to ${was}`); console.log(told(log).slice(0, 24).join("\n")); }
      if (w === "amen") { await a.press(await a.door()); await a.page.waitForFunction(() => document.querySelectorAll("article").length > 20); await a.page.waitForTimeout(1500); const like = a.page.locator("article").nth(1).locator("button[aria-pressed]").first(); const was = await like.getAttribute("aria-pressed"); await a.press(like); await a.page.waitForTimeout(900); console.log("== an Amen given: was", was, "now", await like.getAttribute("aria-pressed")); await a.page.waitForTimeout(21000); await a.press(a.page.locator('[data-tab-bar] a[href="/discover/"]').first()); await a.page.waitForTimeout(1500); await show("again, after it", a); await a.press(a.page.locator("article").nth(1).locator("button[aria-pressed]").first()); await a.page.waitForTimeout(900); }
    }
    if (SHOTS) await a.page.screenshot({ path: `${SHOTS}-${w}.png` });
  } catch (e) { console.log(`== ${w}: ${String(e).slice(0, 300)}`); }
  await a.ctx.close();
}
await b.close();
