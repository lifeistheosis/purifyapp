// The reveals, checked: nothing a visitor should see is ever hidden, whoever they are and however they come.
//
//   node comes.mjs <port>
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const port = process.argv[2] ?? "3125";
const URL_ = `http://localhost:${port}/`;
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const DESK = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
const open = async (o, init) => {
  const c = await b.newContext({ colorScheme: "dark", serviceWorkers: "block", ...o });
  await c.addInitScript(() => localStorage.setItem("purify.motion.notice", "1"));
  if (init) await c.addInitScript(init);
  const p = await c.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  return { c, p, errors };
};
// What of the parts is on the screen and cannot be seen, or only half: its own opacity and that of all it stands in.
const unseen = (p, least = 0.99) =>
  p.evaluate((least) => {
    const out = [];
    for (const el of document.querySelectorAll(".path [data-comes]")) {
      const whole = el.getBoundingClientRect();
      const r = { top: whole.top, bottom: whole.bottom, left: whole.left, right: whole.right, width: whole.width };
      // What the wall of saints cuts off at its own edge nobody sees yet.
      const wall = el.closest(".path-wall");
      if (wall) {
        const w = wall.getBoundingClientRect();
        [r.top, r.bottom, r.left, r.right] = [Math.max(r.top, w.top), Math.min(r.bottom, w.bottom), Math.max(r.left, w.left), Math.min(r.right, w.right)];
        if (r.bottom <= r.top || r.right <= r.left) continue;
      }
      // Under its own line at the window's foot a part has not come yet (PathNight.tsx, LATER).
      const line = innerHeight * (1 - ({ icon: 0.14, dark: 0.2, rope: 0.34 }[el.dataset.comes] ?? 0.08)) - 2;
      if (!r.width || r.bottom <= 73 || r.top >= line || r.right <= 0 || r.left >= innerWidth) continue;
      const words = el.closest("[data-path-words]");
      if (words && getComputedStyle(words).position === "sticky" && words.dataset.at !== "on") continue;
      let o = 1;
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      if (o < least) out.push(`${el.tagName.toLowerCase()} ${el.dataset.comes} ${(el.textContent || el.className).trim().slice(0, 24)} y${Math.round(r.top)} o${o.toFixed(2)}`);
    }
    return out;
  }, least);
const count = (p) => p.evaluate(() => ({ parts: document.querySelectorAll(".path [data-comes]").length, waiting: document.querySelectorAll("[data-wait]").length, coming: document.querySelectorAll("[data-coming]").length }));
const say = (what, ok, more = "") => console.log(ok ? "ok  " : "BAD ", what, more);

for (const [name, view] of process.env.ONLY === "tablet" ? [] : [["phone", PHONE], ["desk", DESK]]) {
  // 1. At rest on the opening.
  {
    const { c, p, errors } = await open(view);
    await p.goto(URL_, { waitUntil: "load" });
    const early = await count(p);
    await p.waitForTimeout(3000);
    const rest = await count(p);
    say(`${name}: at rest, nothing at all is hidden`, !(await unseen(p)).length && rest.waiting === 0, JSON.stringify({ early, rest }));
    // 2. Down at a hand's pace, then a rest: all of it is there.
    const end = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    let half = 0;
    for (let y = 0; y <= end; y += 60) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await p.waitForTimeout(16);
      half = Math.max(half, (await unseen(p, 0.05)).length);
    }
    await p.waitForTimeout(3500);
    const after = await count(p);
    say(`${name}: once gone through, none waits and nothing is left on a part`, after.waiting === 0 && after.coming === 0, JSON.stringify(after));
    // On the way back up everything stands there.
    let back = [];
    for (let y = end; y >= 0; y -= 240) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await p.waitForTimeout(name === "desk" ? 1100 : 60);
      back = back.concat(await unseen(p));
    }
    say(`${name}: on the way back up nothing is hidden`, !back.length, back.slice(0, 4).join(" | "));
    say(`${name}: no error`, !errors.length, errors.join(" | "));
    await c.close();
  }
  // 3. A leap to the end, then up again.
  {
    const { c, p } = await open(view);
    await p.goto(URL_, { waitUntil: "load" });
    await p.waitForTimeout(1600);
    await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await p.waitForTimeout(400);
    const n = await count(p);
    const end = await p.evaluate(() => scrollY);
    let back = [];
    for (let y = end; y >= 0; y -= 300) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await p.waitForTimeout(name === "desk" ? 1100 : 90);
      if (y < end - 900) back = back.concat(await unseen(p));
    }
    say(`${name}: after a leap to the end, what was passed stands there`, !back.length && n.waiting === 0, `${JSON.stringify(n)} ${back.slice(0, 4).join(" | ")}`);
    await c.close();
  }
  // 4. The page read again half way down: nothing on the screen goes out.
  {
    const { c, p } = await open(view);
    await p.goto(URL_, { waitUntil: "load" });
    await p.waitForTimeout(1500);
    let bad = [];
    for (const share of [0.3, 0.55, 0.8]) {
      await p.evaluate((s) => scrollTo({ top: document.documentElement.scrollHeight * s, behavior: "instant" }), share);
      await p.waitForTimeout(1500);
      await p.reload({ waitUntil: "domcontentloaded" });
      for (let i = 0; i < 30; i++) {
        await p.waitForTimeout(100);
        const y = await p.evaluate(() => scrollY);
        if (y > 300 && i > (name === "desk" ? 14 : 3)) bad = bad.concat((await unseen(p)).map((s) => `${share} ${i} ${s}`));
      }
    }
    say(`${name}: read again half way down, nothing goes out`, !bad.length, bad.slice(0, 4).join(" | "));
    await c.close();
  }
  // 5. By the keyboard: what a ring stands on is there.
  {
    const { c, p } = await open(view);
    await p.goto(URL_, { waitUntil: "load" });
    await p.waitForTimeout(1500);
    let bad = [];
    let stops = 0;
    for (let i = 0; i < 140; i++) {
      await p.keyboard.press("Tab");
      const at = await p.evaluate(() => !!document.activeElement?.closest(".path"));
      if (!at) {
        if (stops) break;
        continue;
      }
      stops++;
      // The page may move to it first. Then it stands there at once: its ring never comes in with it.
      for (let k = 0, was = -1; k < 30; k++) {
        const y = await p.evaluate(() => Math.round(scrollY));
        if (y === was) break;
        was = y;
        await p.waitForTimeout(90);
      }
      await p.waitForTimeout(240);
      const o = await p.evaluate(() => {
        let o = 1;
        for (let n = document.activeElement; n && n.nodeType === 1; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
        const r = document.activeElement.getBoundingClientRect();
        return { o, on: r.bottom > 0 && r.top < innerHeight, what: (document.activeElement.getAttribute("aria-label") || document.activeElement.textContent).trim().slice(0, 30) };
      });
      if (o.o < 0.99 || !o.on) bad.push(`${o.what} ${o.o.toFixed(2)} ${o.on}`);
    }
    say(`${name}: ${stops} stops of the keyboard, each seen`, stops > 20 && !bad.length, bad.slice(0, 5).join(" | "));
    await c.close();
  }
  // 6. Less motion: nothing waits, nothing comes.
  {
    const { c, p } = await open({ ...view, reducedMotion: "reduce" });
    await p.goto(URL_, { waitUntil: "load" });
    await p.waitForTimeout(1600);
    let most = 0;
    let bad = [];
    const end = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= end; y += 300) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await p.waitForTimeout(60);
      const n = await count(p);
      most = Math.max(most, n.waiting, n.coming);
      bad = bad.concat(await unseen(p));
    }
    say(`${name}: less motion, nothing waits or comes`, most === 0 && !bad.length, `${most} ${bad.slice(0, 3).join(" | ")}`);
    await c.close();
  }
  // 7. No scripts.
  {
    const { c, p } = await open({ ...view, javaScriptEnabled: false });
    await p.goto(URL_, { waitUntil: "load" });
    const html = await p.content();
    say(`${name}: no scripts, nothing marked to wait`, !/data-wait|data-coming/.test(html.replace(/<script[\s\S]*?<\/script>/g, "")));
    await c.close();
  }
}
// 8. A tall window, as a search engine opens it.
{
  const { c, p } = await open({ viewport: { width: 412, height: 12140 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await p.goto(URL_, { waitUntil: "load" });
  await p.waitForTimeout(2600);
  const n = await count(p);
  say("a tall window: all of it is there", n.waiting === 0 && !(await unseen(p)).length, JSON.stringify(n));
  await c.close();
}
// 9. A tablet turned to its side before a hand has moved. ONLY=tablet runs this and the tall window alone.
{
  const { c, p } = await open({ viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await p.goto(URL_, { waitUntil: "load" });
  await p.waitForTimeout(1500);
  await p.setViewportSize({ width: 1180, height: 820 });
  await p.waitForTimeout(500);
  let bad = [];
  let longest = 0;
  const end = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let y = 0; y <= end; y += 200) {
    await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
    await p.waitForTimeout(1500);
    // A part with a picture waits for it, 1.2 s at the most: a picture asked for the first time can be late.
    let left = await unseen(p);
    let waited = 1500;
    while (left.length && waited < 3300) {
      await p.waitForTimeout(150);
      waited += 150;
      left = await unseen(p);
    }
    if (waited > 1500) longest = Math.max(longest, waited);
    bad = bad.concat(left.map((s) => `y${y} ${s}`));
  }
  say("a tablet turned to its side: all of it comes", !bad.length, `${bad.slice(0, 5).join(" | ")}${longest ? ` the longest took ${longest} ms` : " each within 1.5 s"}`);
  await c.close();
}
await b.close();
