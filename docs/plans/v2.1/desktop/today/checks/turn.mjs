// The moment between the page's script and React: the clock is turned while the app's code is held back. And whose name day it is.
import { createRequire } from "node:module";
const require = createRequire("/home/user/today-three/package.json");
const { chromium } = require("playwright");
import fs from "node:fs";
const S = "/tmp/claude-0/s/086583320301/scratchpad", port = 3331;
const reader = await import("/home/user/purifyapp/docs/plans/v2.1/suggestions/notes/reader.mjs");
const { look } = { look: eval("(" + /export const look = (\(\) => \{[\s\S]*?\n\});/.exec(fs.readFileSync(`${S}/walk.mjs`, "utf8"))[1] + ")") };
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const bare = (f) => { const { week, top, ...rest } = f; return rest; };
let bad = 0;
const ok = (yes, what) => { if (!yes) bad++; console.log(yes ? "ok" : "NO", what); };
async function open({ served, from, to, keep = {}, as, w = 390 }) {
  const day = from.slice(0, 10);
  fs.writeFileSync(`${S}/clock`, new Date((served ?? from) + "-05:00").toISOString()); await new Promise((r) => setTimeout(r, 250));
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 768 ? 844 : 900 }, isMobile: w < 768, hasTouch: w < 768, timezoneId: "America/New_York", locale: "en-US" });
  if (as) await reader.signIn(ctx, port, day, "1");
  await ctx.addInitScript((k) => { for (const [a, b] of Object.entries(k)) localStorage.setItem(a, b); }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", "purify:tour": '{"2.0":"finished"}', ...keep });
  const page = await ctx.newPage(); const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  page.on("console", (m) => { if (/hydrat|did not match|Encountered a script/i.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await page.clock.setFixedTime(new Date(from + "-05:00"));
  let let_go; const held = new Promise((r) => (let_go = r));
  await page.route((u) => /\/_next\/static\/.*\.js/.test(u.pathname), async (r) => { await held; await r.continue(); });
  await page.goto(`http://localhost:${port}/prayers/today`, { waitUntil: "commit" });
  await page.waitForFunction(() => document.querySelector("#today-first")?.dataset.part, null, { timeout: 20000 });
  const before = await page.evaluate(look);
  await page.evaluate(() => {
    document.querySelector("#today-first").__first = true; window.__seen = new Set();
    const tick = () => { const r = document.querySelector("#today-first"); if (r) window.__seen.add([...r.querySelectorAll("[data-f=greet],[data-f=feast],[data-f=prayer]")].map((e) => (e.closest("[hidden]") ? "" : e.textContent)).join("|")); requestAnimationFrame(tick); }; tick();
  });
  if (to) await page.clock.setFixedTime(new Date(to + "-05:00"));
  let_go();
  await page.waitForFunction(() => !document.querySelector("#today-first").hasAttribute("data-at"), null, { timeout: 30000 }).catch(() => errors.push("never woke"));
  await page.waitForTimeout(2500);
  const after = await page.evaluate(look);
  const anew = await page.evaluate(() => !document.querySelector("#today-first").__first);
  const frames = await page.evaluate(() => [...window.__seen]);
  await ctx.close();
  return { before, after, anew, errors, frames };
}
const same = (a, b) => JSON.stringify(bare(a)) === JSON.stringify(bare(b));
const morning = { "purify.prayers.morning.dates": '["2027-01-27"]' };
for (const w of [390, 1440]) {
  const five = await open({ from: "2027-01-27T16:59:59", to: "2027-01-27T17:00:01", keep: morning, w });
  const plain5 = await open({ from: "2027-01-27T17:00:01", keep: morning, w });
  ok(five.before.prayed !== "-" && five.anew && same(five.after, plain5.after) && five.after.prayed === "-", `${w} five o'clock: "${five.before.prayer} ${five.before.prayed}" > "${five.after.greet} ${five.after.prayer} ${five.after.prayed}", as a page opened after it`);
  ok(five.frames.every((f) => f.split("|").join("").length), `${w} never blank between: ${JSON.stringify(five.frames)}`);
  const night = await open({ from: "2027-01-06T23:59:58", to: "2027-01-07T00:00:02", w });
  const plain0 = await open({ from: "2027-01-07T00:00:02", w });
  ok(night.anew && same(night.after, plain0.after) && night.after.feast === "-" && night.after.long === undefined, `${w} midnight: "${night.before.feast}" > "${night.after.date} ${night.after.fast} ${night.after.greet} ${night.after.part} ${night.after.rows}"`);
  const still = await open({ from: "2027-01-06T10:00:00", w });
  ok(!still.anew && same(still.before, still.after), `${w} nothing turned: the same screen stands`);
  for (const day of ["2027-01-06T10:00:00", "2027-01-12T18:00:00"]) {
    const kept = await open({ served: "2027-01-04T10:00:00", from: day, w }), fresh = await open({ from: day, w });
    ok(kept.anew && same(kept.after, fresh.after) && !kept.errors.length, `${w} kept from January 4, opened ${day}: "${kept.after.date} ${kept.after.feast} ${kept.after.greet} ${kept.after.fast}", as a fresh page ${kept.errors}`);
  }
  for (const r of [five, plain5, night, plain0, still]) ok(!r.errors.length, `${w} no error ${r.errors}`);
}
const kept = (who) => ({ "purify:nameday.patron": JSON.stringify({ day: "2027-01-01", who, slug: process.env.PATRON, on: true }) });
const at = "2027-01-01T10:00:00";
const id = process.env.WHO;
const mine = await open({ from: at, as: true, keep: kept(id) });
ok(mine.before.nameday !== "-" && mine.after.nameday !== "-", `their own: ${mine.before.nameday} / ${mine.after.nameday}`);
const guest = await open({ from: at, keep: kept(id) });
ok(guest.before.nameday === "-" && guest.after.nameday === "-", `a guest after: ${guest.before.nameday} / ${guest.after.nameday}`);
const other = await open({ from: at, as: true, keep: kept("another") });
ok(other.before.nameday === "-", `another reader, before the page wakes: ${other.before.nameday}, awake (this reader's own patron asked for): ${other.after.nameday}`);
for (const r of [mine, guest, other]) ok(!r.errors.length, `no error ${r.errors}`);
fs.writeFileSync(`${S}/clock`, "");
await browser.close();
console.log(bad ? `${bad} NO` : "all ok"); process.exit(bad ? 1 : 0);
