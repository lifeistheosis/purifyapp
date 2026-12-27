// Space on a computer's prayer pages, pressed as a reader presses it, on a built website (his note 2 of 2026-12-23: "On
// a computer, Space begins a prayer, and each press glides to the next part; Shift and Space goes back"). The sums are
// held by lib/prayers/__tests__/spaceKey.test.ts.
//
//   node scripts/gate/website.mjs build
//   node scripts/gate/website.mjs start --port 3100
//   node scripts/space-walk.mjs http://localhost:3100
//
// On each prayer, in three windows, from the head of the page:
//   · the first press begins it, and each press after goes further down, until the end of the rule answers;
//   · where the page comes to rest the line lit is one of the prayer it went to, and every line of the rule was wholly in
//     sight at one rest or another: no press carries a reader past words they have not seen;
//   · Shift and Space goes back to the head; a press during a glide goes on from where the glide is going;
//   · on a button, in a field and with a window open it does that thing's job and the page stands still;
//   · held down it goes one part on; and with Purify's motion off the page is there at once, with no glide.
//
// It exits 1 if one of these is not so.

import { chromium } from "playwright";

const BASE = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
const PRAYERS = ["/prayers/morning", "/prayers/evening", "/prayers/hours/first-hour", "/prayers/akathists/theotokos"];
const WINDOWS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 600 },
];

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
let failed = 0;
const say = (ok, line) => {
  if (!ok) failed += 1;
  console.log(`${ok ? "  ✓" : "  ✗"} ${line}`);
};

async function open(path, viewport, motion = "on") {
  const ctx = await browser.newContext({ viewport });
  await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) => route.abort());
  await ctx.addInitScript((m) => {
    localStorage.setItem("purify.motion", m);
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" }));
    localStorage.setItem("purify:whatsNewSeen", "99");
  }, motion);
  const page = await ctx.newPage();
  const res = await page.goto(BASE + path, { waitUntil: "load" });
  if (res.status() !== 200) throw new Error(`${path} answers ${res.status()}`);
  await page.waitForSelector("[data-prayer-reader] [data-line]");
  await page.waitForTimeout(700);
  return { ctx, page };
}

const at = (page) => page.evaluate(() => Math.round(scrollY));
/** Waits until the page has stood still for a while: what a glide comes to. */
const rest = (page) =>
  page.evaluate(
    () =>
      new Promise((done) => {
        let last = scrollY;
        let since = performance.now();
        const look = () => {
          if (scrollY !== last) {
            last = scrollY;
            since = performance.now();
          }
          if (performance.now() - since > 140) done(Math.round(scrollY));
          else requestAnimationFrame(look);
        };
        look();
      }),
  );
const press = async (page, key = "Space") => {
  await page.keyboard.press(key);
  return rest(page);
};
/** Which lines stand wholly in sight, under the website's bar; which prayer is lit; whether the rule has ended. */
const sees = (page) =>
  page.evaluate(() => {
    const bar = Math.max(0, ...[...document.querySelectorAll('[data-screen-edge="top"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.height && r.top < innerHeight / 2).map((r) => r.bottom));
    const lines = [...document.querySelectorAll("[data-prayer-reader] [data-step] [data-line]")];
    const end = document.querySelector("[data-rule-complete-words]")?.getBoundingClientRect();
    return {
      count: lines.length,
      whole: lines.flatMap((l, i) => {
        const r = l.getBoundingClientRect();
        return r.top >= bar - 1 && r.bottom <= innerHeight + 1 ? [i] : [];
      }),
      lit: document.querySelector("[data-lit]")?.closest("[data-step]")?.id ?? null,
      focus: document.activeElement?.id || document.activeElement?.tagName,
      ended: Boolean(end && end.top > bar && end.bottom < innerHeight),
    };
  });

for (const viewport of WINDOWS) {
  for (const path of PRAYERS) {
    console.log(`${path} at ${viewport.width} by ${viewport.height}`);
    const { ctx, page } = await open(path, viewport);
    const parts = await page.evaluate(() => [...document.querySelectorAll("[data-prayer-reader] [data-step]")].filter((s) => s.querySelector("[data-line]")).map((s) => s.id));
    const seen = new Set();
    const lit = [];
    let y = 0;
    let presses = 0;
    let down = true;
    let state = await sees(page);
    for (const i of state.whole) seen.add(i);
    while (presses < 400) {
      const now = await press(page);
      state = await sees(page);
      for (const i of state.whole) seen.add(i);
      presses += 1;
      if (now <= y) down = false;
      y = now;
      if (state.lit && lit.at(-1) !== state.lit) lit.push(state.lit);
      if (state.ended || !down) break;
    }
    say(state.ended && down, `${presses} presses from the head to the end of the rule, always further down`);
    const missing = parts.filter((p) => !lit.includes(p));
    say(missing.length === 0, missing.length ? `never lit: ${missing.join(", ")}` : `each of its ${parts.length} parts was lit in turn`);
    say(seen.size === state.count, `${seen.size} of ${state.count} lines were wholly in sight at one rest or another`);

    let backs = 0;
    while (y > 0 && backs < 60) {
      const now = await press(page, "Shift+Space");
      backs += 1;
      if (now >= y) break;
      y = now;
    }
    say(y === 0 && backs <= parts.length + 2, `Shift and Space came back to the head in ${backs} presses`);
    await ctx.close();
  }
}

console.log("Whose press it is, at 1280 by 720");
{
  const { ctx, page } = await open("/prayers/morning", { width: 1280, height: 720 });
  const save = page.locator(".prayer-action[aria-pressed]").first();
  await save.focus();
  const was = await save.getAttribute("aria-pressed");
  await press(page);
  say((await at(page)) === 0 && (await save.getAttribute("aria-pressed")) !== was, "on Save it saves, and the page stands still");

  await page.locator('.prayer-action[aria-haspopup="dialog"]').click();
  await page.waitForTimeout(500);
  await press(page);
  say((await at(page)) === 0 && (await page.locator('[role="dialog"][aria-modal="true"]').count()) <= 1, "with About open the page behind it stands still");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await page.evaluate(() => document.activeElement?.blur());

  const field = await page.evaluate(() => {
    const input = document.createElement("input");
    input.id = "walk-field";
    document.querySelector("[data-prayer-reader]").prepend(input);
    input.focus();
    return true;
  });
  await page.keyboard.type("a b");
  say(field && (await page.inputValue("#walk-field")) === "a b" && (await at(page)) === 0, "in a field it is a space");
  await page.evaluate(() => document.getElementById("walk-field").remove());

  await press(page);
  const first = await sees(page);
  const begun = await at(page);
  say(begun > 0 && first.focus === `${first.lit}-title`, `with nothing in hand it begins the prayer (${first.lit}), and the focus is on its name`);

  // Two presses, the second while the first is still gliding, come to where two presses one after the other come.
  await press(page);
  const slow = await press(page);
  await press(page, "Shift+Space");
  await press(page, "Shift+Space");
  const from = await at(page);
  await page.keyboard.press("Space");
  await page.waitForTimeout(60);
  await page.keyboard.press("Space");
  const quick = await rest(page);
  say(from === begun && Math.abs(quick - slow) <= 2, `two quick presses go two parts on (${from} to ${quick}, and ${slow} when pressed slowly)`);

  // Home, the reader's own key, straight after a glide: the next press begins again from there.
  await page.keyboard.press("Home");
  await rest(page);
  await page.keyboard.down("Space");
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(40);
    await page.keyboard.down("Space");
  }
  await page.keyboard.up("Space");
  say(Math.abs((await rest(page)) - begun) <= 2, "held down it goes one part on, and no further");
  await ctx.close();
}
{
  const { ctx, page } = await open("/prayers/morning", { width: 1280, height: 720 }, "off");
  const steps = await page.evaluate(async () => {
    const out = [];
    const hear = () => out.push(Math.round(scrollY));
    addEventListener("scroll", hear);
    dispatchEvent(new Event("walk"));
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    out.push(Math.round(scrollY));
    await new Promise((r) => setTimeout(r, 700));
    return out;
  });
  say(steps[0] > 0 && steps.every((y) => y === steps[0]), `with motion off it is there at once (${[...new Set(steps)].join(", ")})`);
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} to put right` : "\nSpace carries a reader through the whole of a prayer");
process.exit(failed ? 1 : 0);
