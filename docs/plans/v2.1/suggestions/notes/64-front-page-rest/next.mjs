// Next, under Learn, pressed as people press it: once, twice at once, five times at once, before anything else, and with
// a picture that is late or never comes. The words and the picture must end on the same line, and never show another's.
//
//   node next.mjs <port>
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const port = process.argv[2] ?? "3125";
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
const KEYS = ["first millennium", "gathered the Scriptures", "apostles left us"];
const PICS = ["pantocrator", "evangelist", "apostles"];
const say = (what, ok, more = "") => console.log(ok ? "ok  " : "BAD ", what, more);

async function open({ phone = true, late = null, never = null, less = false } = {}) {
  const c = await b.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: phone,
    hasTouch: phone,
    colorScheme: "dark",
    serviceWorkers: "block",
    reducedMotion: less ? "reduce" : "no-preference",
  });
  await c.addInitScript(() => localStorage.setItem("purify.motion.notice", "1"));
  const p = await c.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  if (late) await p.route(new RegExp(`/front/${late.which}`), async (r) => { await new Promise((f) => setTimeout(f, late.ms)); await r.continue(); });
  if (never) await p.route(new RegExp(`/front/${never}`), (r) => r.abort());
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await p.waitForTimeout(1200);
  return { c, p, errors };
}
const go = async (p) => {
  const to = await p.evaluate(() => { const s = document.querySelector(".path-learn"); const t = (innerWidth >= 1024 && s.querySelector("[data-path-thing]")) || s; return t.getBoundingClientRect().top + scrollY - 73; });
  for (let y = 0; y < to; y += 260) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(50); }
  await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), to);
};
/** What is told and what is seen, now. */
const now = (p) => p.evaluate(({ KEYS, PICS }) => {
  const words = document.querySelector("#path-learn").innerText;
  const link = document.querySelector(".path-learn .path-foot a")?.getAttribute("href");
  const pics = [...document.querySelectorAll(".path-icon")].map((i) => ({ is: PICS.findIndex((k) => (i.currentSrc || i.src).includes(k)), o: Number(getComputedStyle(i).opacity), seen: getComputedStyle(i).visibility !== "hidden" }));
  return { told: KEYS.findIndex((k) => words.replace(/\s+/g, " ").includes(k)), link, up: pics.filter((x) => x.seen && x.o > 0.02).map((x) => `${x.is}:${x.o.toFixed(2)}`), whole: pics.filter((x) => x.seen && x.o > 0.98).map((x) => x.is) };
}, { KEYS, PICS });
const press = (p, times) => p.evaluate((n) => { const b = document.querySelector(".path-learn .path-foot button"); for (let i = 0; i < n; i++) b.click(); }, times);
/** Watches every frame for `ms`: how many pictures were up at once, at most. */
const most = (p, ms) => p.evaluate((ms) => new Promise((done) => {
  let most = 0; const from = performance.now();
  const step = () => { most = Math.max(most, [...document.querySelectorAll(".path-icon")].filter((i) => getComputedStyle(i).visibility !== "hidden" && Number(getComputedStyle(i).opacity) > 0.02).length); performance.now() - from < ms ? requestAnimationFrame(step) : done(most); };
  requestAnimationFrame(step);
}), ms);

for (const phone of [true, false]) {
  const w = phone ? "phone" : "computer";
  const { c, p, errors } = await open({ phone });
  await go(p);
  await p.waitForTimeout(3000);
  let at = 0;
  for (const times of [1, 1, 1, 2, 2, 3, 5, 4]) {
    const watch = most(p, 1500);
    await press(p, times);
    at = (at + times) % 3;
    const up = await watch;
    const n = await now(p);
    say(`${w}: pressed ${times} at once`, n.told === at && n.whole.length === 1 && n.whole[0] === at && up === 1, `told ${n.told} seen ${n.whole} wanted ${at}, up at once ${up}, to ${n.link}`);
  }
  // Two presses a tenth of a second apart: the second comes while the first is still going.
  for (const gap of [60, 120, 250, 400]) {
    await press(p, 1);
    await p.waitForTimeout(gap);
    const watch = most(p, 1500);
    await press(p, 1);
    at = (at + 2) % 3;
    const up = await watch;
    const n = await now(p);
    say(`${w}: two presses, ${gap} ms apart`, n.told === at && n.whole[0] === at && n.whole.length === 1 && up === 1, `told ${n.told} seen ${n.whole} wanted ${at}, up at once ${up}`);
  }
  say(`${w}: no error`, !errors.length, errors.join(" | "));
  await c.close();
}
// The next picture is late: the words wait for it 1.2 s at most, then go on; it comes when it is there.
{
  const { c, p } = await open({ late: { which: "evangelist", ms: 6000 } });
  await go(p);
  await p.waitForTimeout(1500);
  await press(p, 1);
  await p.waitForTimeout(700);
  const early = await now(p);
  await p.waitForTimeout(1200);
  const mid = await now(p);
  await p.waitForTimeout(5500);
  const end = await now(p);
  say("a late picture: first nothing moves, then the words go on, then it comes", early.told === 0 && early.whole[0] === 0 && mid.told === 1 && mid.whole[0] === 0 && end.told === 1 && end.whole[0] === 1, JSON.stringify([early, mid, end].map((x) => [x.told, x.whole])));
  await c.close();
}
// It never comes: the words turn, the picture stays, and the one after comes as it should.
{
  const { c, p } = await open({ never: "evangelist" });
  await go(p);
  await p.waitForTimeout(2500);
  await press(p, 1);
  await p.waitForTimeout(2000);
  const one = await now(p);
  await press(p, 1);
  await p.waitForTimeout(2000);
  const two = await now(p);
  say("a picture that never comes: the words turn, the last picture stays, the next one comes", one.told === 1 && one.whole[0] === 0 && two.told === 2 && two.whole[0] === 2, JSON.stringify([one, two].map((x) => [x.told, x.whole])));
  await c.close();
}
// Less motion: it changes at once.
{
  const { c, p } = await open({ less: true });
  await go(p);
  await p.waitForTimeout(2500);
  await press(p, 1);
  await p.waitForTimeout(250);
  const n = await now(p);
  say("less motion: changed at once, nothing fades", n.told === 1 && n.whole[0] === 1 && n.up.length === 1, JSON.stringify([n.told, n.up]));
  await c.close();
}
await b.close();
