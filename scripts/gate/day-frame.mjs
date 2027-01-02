// The gate's probe for the day's frame (2.0; lib/onboarding/flags.ts, lit for every reader; the owner's
// yes of 2026-11-23 to "Done for today" at the end of the day's page). Asked of the export in out/,
// as a reader in their first week on the Android shell at phone size, with real touch.
//
// The frame serves a council, a saint, a moment in history and a lesson, and a prayer is kept by its
// own end (lib/onboarding/dayFrame.ts says why not the others yet). The reader walked is a Catholic
// reader, completely new, who asked for quiet: a lesson on the first day, a path on the second, a
// council on the third.
//
// The frame is on for every reader (his word, 2026-12-03: "Everyone"), so each walk is a reader's own,
// out of Testers mode. The walks with the frame off (as every reader had it before 2.0: the day's page
// wore nothing of the frame, and opening a step took it) run only on a build with the switch off, and
// otherwise say they have no reader. With the frame on:
//   1. a reader's own first pick opens one thing (19, below); no day of a week is left whose
//      page the frame does not serve;
//   2. on the council's day the page's head is untouched: its own bar and title stand where they
//      stand for every reader;
//   3. the week's line and Done stand at the end of the page's own column and nowhere else: never
//      on the first screen, not while the page arrives either, and nothing of them fixed over it;
//   4. back on Today without Done, the card still waits with the same step;
//   5. at the page's end the button stands whole between the bars, and a finger's tap on it is
//      answered in the house's motion, where the finger is: the week's card with the day kept,
//      tomorrow's step by name, and the way back to Today, whole between the bars;
//   6. Today then says the day is kept, with tomorrow's step by name, and offers nothing to begin;
//   7. the page opened again that day keeps its card and does not move by itself;
//   8. the next day tomorrow's step waits on Today, and the council's page wears nothing;
//   9. with motion reduced, Done is answered with no motion and the card stands whole;
//  10. at a tablet's size the card stands whole too, clear of the bars and of the Testers mark;
//  11. on a prayer's day (the owner's yes of 2026-11-23: the prayer's own finish keeps the day, with
//      no second button) the prayer's page wears nothing of the week, before its end or after it;
//      opening keeps nothing; the reader moving down through the prayer to its end keeps the day,
//      once; and Today then says so, with tomorrow's step by name. With the frame off, opening the
//      prayer takes the step, as before;
//  12. on a lesson's day (the owner's "keep going" of 2026-11-23) the lesson's own end gives way:
//      the week's line and Done stand where its one white button stood, the way on to the next
//      lesson is a quiet link, "Lesson read" is left unsaid while the lesson is still marked read,
//      and Done is answered as on a council's page, the quiet links keeping their place. With the
//      frame off, and the day after, the lesson's end is as every reader has it;
//  13. on a chapter's day (the owner's yes of 2026-11-23: reaching the end keeps the day by itself,
//      with nothing extra drawn) the Bible's reader wears nothing of the week; opening keeps
//      nothing; the end passed in half a second keeps nothing; the last verse on the screen for
//      two seconds keeps the day, and the reader stays in the chapter;
//  14. on the guide's day the same: opening keeps nothing, and walking the first Liturgy's guide
//      to its own last page keeps the day, the week's seventh, with nothing of the week drawn;
//  15. three days that open a list are kept by the list's own act (the owner's "do all" of
//      2026-11-23), with nothing of the week drawn: a path of the Fathers by its own "Mark as read",
//      made once; Find a parish by a finder opened, or the way to the guide; Your rule by the
//      reader's own rule said through, on its own page under the builder;
//  16. three days that opened a section's front page open one thing each: the newcomer's first is
//      the lesson What is prayer?, the seeker's are Pentecost, with Done at its end, and Ephesus;
//      and a seeker who asked for the councils or for history first begins at the road's own day
//      for it, Nicaea or Pentecost, never at a front page;
//  17. the two days that name the Church's own day are led into it (lib/onboarding/dayStep.ts). On
//      today's readings' day the card starts the day's readings as one walk and opens the first of
//      them, under the line the app already says of that walk; nothing of the week is drawn in the
//      Bible's reader; no reading before the last keeps the day; the walk's own Done does. With the
//      frame off the step is the day's page under its own line, taken when it is opened;
//  18. on the Church's year's day the card keeps the step's name, says no line under it, and opens
//      the page of who leads the day, with Done at its end as on any saint's day. On a day whose
//      lead has no page in the app the step is the calendar under its own line, and the calendar
//      has Done at its own end, after its closing prayer (the owner's "Fix all 3" of 2026-11-23);
//  19. a reader's own first pick opens one thing, never a section's front page (the same word):
//      a saint, Nicaea, Pentecost, the Creed, and for the fasts and feasts the calendar with Done;
//  20. in Testers mode (the readings' day is walked in it), the mark stands over the readings' bar.
//
// The tap on Done is recorded frame by frame and judged by the gate's own motion check
// (scripts/gate/frames.mjs): no cut, no jump, no flash; and with motion reduced, nothing that moves.
//
// Run from the repository's root on the export in out/. With --stills <dir> it keeps pictures.
//   node scripts/gate/day-frame.mjs [--stills dir]
import fs from "node:fs";

import { chromium } from "playwright";

import { assertMotion, motionOptions, pinMotion } from "../lib/motion.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../lib/shell-server.mjs";
import { asAndroidShell } from "../lib/sells-plus.mjs";
import { judgeFrames, recordFrames, stripOf } from "./frames.mjs";
import { installGate } from "./inpage.mjs";

const OWN = "/opt/pw-browsers/chromium";
const OUT = new URL("../../out", import.meta.url).pathname;
const at = process.argv.indexOf("--stills");
const STILLS = at > 0 ? process.argv[at + 1] : null;
if (!fs.existsSync(`${OUT}/index.html`)) {
  console.error(`no export in ${OUT}: cut one first (node scripts/gate/export.mjs)`);
  process.exit(1);
}

// The walk's days are the device's own: today, the day before it and the day after, as the reader's
// phone (in New York) counts them. Today's pages run on the container's own clock, never a pinned
// one. A pinned clock moves the page's own timeline (performance.timeOrigin) away from the one the
// screen's frames are stamped on, and the gate's motion check, which reads the two together, could
// then no longer tell a glide from a flash: every frame of a move read as a still one (2026-11-23,
// this probe's first runs: "something drawn for 2 frames and gone" on a line the page was carrying
// up the screen). Only the day after is reached by a clock moved a day on, and nothing is judged
// frame by frame there.
const ZONE = "America/New_York";
const dayOf = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
const A_DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const DAY = dayOf(NOW);
const YESTERDAY = dayOf(NOW - A_DAY);
const COUNCIL = "/councils/first-nicaea";
/** A Catholic reader, completely new, who asked for quiet: the Jesus Prayer's lesson, the Fathers' path, then the First Council of Nicaea. */
const READER = {
  "purify:onboarded": "4",
  "purify:level": "inquirer",
  "purify:depth": "inquirer",
  "purify:background": "catholic",
  "purify:intent": "quiet",
  "purify:intents": '["quiet"]',
  "purify:firststeps.eligible": "1",
  "purify:onboarded.day": dayOf(NOW - 2 * A_DAY),
  "purify:fasting-rule": "hidden",
  "purify:calendar.style": "new",
  "purify:whatsNewSeen": "99",
};
/** Another Christian tradition, completely new, who asked for quiet: the Jesus Prayer's lesson, then the Creed, then the First Council of Nicaea. */
const PRAYING = { ...READER, "purify:background": "christian" };
const CREED = "/prayers/creed";
/** One day kept, yesterday: today is the second day, a prayer. */
const SECOND_DAY = { "purify:week": JSON.stringify({ at: 1, day: YESTERDAY, passed: 0 }) };
/** Two days kept, the second yesterday: today is the third day. */
const THIRD_DAY = { "purify:week": JSON.stringify({ at: 2, day: YESTERDAY, passed: 0 }) };
/** Testers mode, as lib/onboarding/testers.ts starts it. */
const TESTING = { "purify:testers": '{"v":1,"keys":{}}' };
// The frame is lit for every reader from 2.0 (his word, 2026-12-03: "Everyone"). Every walk is then a
// reader's own, out of Testers mode, and a walk with the frame off has no reader left: each says so.
// Testers mode is walked once, on the readings' day, for its mark over the readings' bar (20).
const LIT = /export const DAY_FRAME_LIVE = true;/.test(fs.readFileSync("lib/onboarding/flags.ts", "utf8"));
const ON = LIT ? {} : TESTING;
const unwalked = (what) => console.log(`    --   ${what}: no reader has the frame off since it was lit for everyone`);
// The device's motion verdict (scripts/lib/motion.mjs) is dated a day and a half on, so it is not
// stale on the day after either: a stale verdict is measured again four seconds in, and a walk that
// asked for reduced motion would be walked with motion on without a word.
const VERDICT_AT = NOW + 1.5 * A_DAY;

const browser = await chromium.launch(fs.existsSync(OWN) ? { executablePath: OWN } : {});
let faults = 0;
const fault = (why) => {
  faults++;
  console.log(`    NO   ${why}`);
};
const ok = (what) => console.log(`    ok   ${what}`);
const check = (cond, good, bad) => (cond ? ok(good) : fault(bad));

async function reader(keys, { motion = "on", scale = 1, width = 390, height = 844 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "America/New_York", ...motionOptions(motion) });
  await pinMotion(ctx, motion);
  await ctx.addInitScript(({ kept, verdictAt }) => {
    try {
      if (!localStorage.getItem("purify:onboarded")) for (const [k, v] of Object.entries(kept)) localStorage.setItem(k, v);
      localStorage.setItem("purify.motion.device.at", String(verdictAt));
    } catch {}
    window.__frame = { transitions: 0, seen: [], watch: false };
    const own = document.startViewTransition?.bind(document);
    if (own)
      document.startViewTransition = (update) => {
        window.__frame.transitions++;
        return own(update);
      };
  }, { kept: keys, verdictAt: VERDICT_AT });
  await installGate(ctx);
  await asAndroidShell(ctx);
  await serveLikeTheShell(ctx, OUT, {});
  return ctx;
}
async function open(ctx, path, { tomorrow = false, on = null } = {}) {
  const page = await ctx.newPage();
  // `on`: the reader's phone on another day, by a clock moved to it. Nothing is judged frame by frame there.
  if (tomorrow || on) await page.clock.install({ time: on ?? new Date(Date.now() + A_DAY) });
  await go(page, path, { timeout: 30000 });
  await page.waitForTimeout(3500);
  return page;
}
const today = (ctx, when) => open(ctx, "/", when);
const still = async (page, name) => {
  if (STILLS) await page.screenshot({ path: `${STILLS}/${name}.png` });
};
const card = (page) =>
  page.evaluate(() => {
    const c = document.querySelector("[data-first-step]");
    const k = document.querySelector("[data-first-step-kept]");
    // What the card says as it is heard (components/onboarding/WeekCard.tsx): its marks show the count, the name of its door says it.
    const words = (x) => (x ? [...x.querySelectorAll(".week-card-line, .week-card-title")].map((p) => p.textContent.trim()) : null);
    const step = words(c);
    if (step && /^Your first week$/.test(step[0])) step[0] = c.querySelector("a")?.getAttribute("aria-label")?.match(/^Your first week · \d of 7/)?.[0] ?? step[0];
    // The kept card leads nowhere: its one button only puts it away for the day.
    return { step, href: c?.querySelector("a")?.getAttribute("href") ?? null, kept: words(k), keptLinks: k ? k.querySelectorAll("a").length : 0 };
  });
const tap = async (page, selector) => {
  const box = await page.locator(selector).first().boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
};
const begin = async (page) => {
  // The card stands under the first screen: brought to the middle, clear of the tab bar.
  await page.evaluate(() => document.querySelector("[data-first-step] a").scrollIntoView({ block: "center", behavior: "instant" }));
  await tap(page, "[data-first-step] a");
};
/** What the page shows of itself and of the frame, as measured. */
const measure = (page) =>
  page.evaluate(() => {
    const r = (x) => {
      if (!x) return null;
      const b = x.getBoundingClientRect();
      return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), height: Math.round(b.height) };
    };
    const end = document.querySelector("[data-day-end]");
    const done = document.querySelector("[data-day-done]");
    const mark = document.querySelector("[data-day-mark]");
    const kept = document.querySelector("[data-day-kept]");
    const main = document.querySelector("main");
    const bar = document.querySelector('main [data-screen-edge="top"]');
    const h1 = document.querySelector("main h1");
    const column = end?.parentElement ?? null;
    const padded = (x) => {
      const b = x.getBoundingClientRect();
      const s = getComputedStyle(x);
      return { left: Math.round(b.left + parseFloat(s.paddingLeft)), right: Math.round(b.right - parseFloat(s.paddingRight)) };
    };
    // Anything a reader would see or tap that follows the frame's end in the page.
    const after = end
      ? [...main.querySelectorAll("*")].filter((x) => end.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING && !end.contains(x) && x.getBoundingClientRect().height > 1 && (x.textContent.trim() || x.matches("a, button, img, svg"))).length
      : 0;
    const fixed = end ? [end, ...end.querySelectorAll("*")].some((y) => ["fixed", "sticky"].includes(getComputedStyle(y).position)) : false;
    const pill = document.querySelector(".testers-mark");
    const link = kept?.querySelector("a") ?? null;
    const lb = link?.getBoundingClientRect();
    const hit = lb ? document.elementFromPoint(lb.left + lb.width / 2, lb.top + lb.height / 2) : null;
    return {
      path: location.pathname,
      y: Math.round(scrollY),
      pageHeight: document.documentElement.scrollHeight,
      bar: r(bar),
      h1: h1 ? { words: h1.textContent.trim(), ...r(h1) } : null,
      end: r(end),
      column: column ? padded(column) : null,
      mark: mark ? { words: mark.textContent.trim(), ...r(mark) } : null,
      done: done ? { words: done.textContent.trim(), ...r(done) } : null,
      kept: kept ? { words: [...kept.querySelectorAll(".week-card-title, .week-card-line")].map((x) => x.textContent.trim()), link: link?.querySelector(".week-card-go")?.textContent.trim() ?? null, href: link?.getAttribute("href") ?? null, linkHit: !!hit && link.contains(hit), ...r(kept) } : null,
      after,
      fixed,
      ceiling: Math.round(Math.max(0, ...[...document.querySelectorAll('[data-screen-edge="top"]')].map((x) => x.getBoundingClientRect().bottom))),
      floor: Math.round(Math.min(innerHeight, ...[...document.querySelectorAll('[data-screen-edge="bottom"]')].map((x) => x.getBoundingClientRect().top))),
      pill: r(pill),
      transitions: window.__frame.transitions,
      week: localStorage.getItem("purify:week"),
    };
  });
const apart = (a, b) => !a || !b || a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left || b.right <= a.left;
/** The tap on Done, recorded frame by frame and judged as the gate judges any tap's change. */
const judgedDone = async (ctx, page, motion) => {
  const cdp = await ctx.newCDPSession(page);
  const rec = await recordFrames(page, cdp, () => tap(page, "[data-day-done]"), { moves: motion === "reduce" });
  const v = await judgeFrames(rec, { motion });
  await cdp.detach().catch(() => {});
  // With --stills, each fail's frames side by side, to see what was drawn.
  if (STILLS) for (const [n, f] of v.fails.entries()) if (f.frames) await stripOf(rec, f.frames, `${STILLS}/done-${motion}-${f.kind}-${n}.png`);
  return { frames: rec.frames.length, fails: v.fails.map((f) => `${f.kind}: ${f.detail}`), unsure: v.unsure ?? [], glides: (v.glides ?? []).length };
};
const toEnd = async (page) => {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(900);
};

console.log("The day's frame: a reader in their first week on the Android shell at 390 by 844, with touch");

// The page as a reader has it on a day that is not theirs (with the frame off, as before 2.0).
let plain = null;
if (!LIT) console.log("\n  With the frame off, as every reader had it before 2.0 (the third day, a council)");
if (LIT) {
  console.log("\n  The council's page on a day that is not the reader's (the second day): as every reader has it");
  const ctx = await reader({ ...READER, ...SECOND_DAY });
  const page = await open(ctx, COUNCIL);
  plain = await measure(page);
  check(!plain.end && !plain.mark, `the page (${plain.path}) wears nothing of the frame on a day that is not the reader's`, "the council's page wears the frame on a day that is not the reader's");
  await ctx.close();
} else {
  const ctx = await reader({ ...READER, ...THIRD_DAY });
  const page = await today(ctx);
  const c = await card(page);
  if (!c.step || !c.href) fault(`no step on Today: ${JSON.stringify(c)}`);
  else {
    check(c.href.replace(/\/$/, "") === COUNCIL, `today's step is "${c.step[1]}" (${c.href})`, `today's step opens ${c.href}, not ${COUNCIL}`);
    await begin(page);
    await page.waitForTimeout(3000);
    plain = await measure(page);
    check(!plain.end, `the page (${plain.path}) wears nothing of the frame`, "the page wears the frame's end with the frame off");
    check(/"at":3/.test(plain.week ?? ""), "opening the step took it, as before", `the week is ${plain.week} after opening`);
  }
  await ctx.close();
}

console.log("\n  With the frame on, a reader's own first pick: one thing, never a section's front page");
{
  // A Catholic reader, completely new, by what they asked for first (the owner's "Fix all 3" of
  // 2026-11-23: saints = a saint, councils = Nicaea, history = Pentecost, beliefs = the Creed,
  // feasts = the calendar with Done).
  for (const [pick, asked, title, href, end] of [
    ["saints", "the lives of the saints", "St. Leo the Great", "/saints/leo-the-great", "done"],
    ["councils", "the councils", "First Council of Nicaea", "/councils/first-nicaea", "done"],
    ["history", "the Church's history", "Pentecost", "/history/pentecost", "done"],
    ["beliefs", "what the Orthodox believe", "The Nicene Creed", "/prayers/creed", "own"],
    ["feasts", "the fasts and feasts", "Fasts and feasts", "/calendar", "done"],
  ]) {
    const ctx = await reader({ ...READER, "purify:intent": pick, "purify:intents": JSON.stringify([pick]), ...ON });
    const page = await today(ctx);
    const c = await card(page);
    if (c.step?.[0] !== "Your first week · 1 of 7" || c.step[1] !== title || c.href?.replace(/\/$/, "") !== href) fault(`asked for ${asked} first, a reader begins at ${JSON.stringify(c.step)} (${c.href}), not at "${title}"`);
    else {
      await begin(page);
      await page.waitForTimeout(3000);
      const m = await measure(page);
      check(m.path.replace(/\/$/, "") === href && (!m.week || /"at":0/.test(m.week)), `asked for ${asked} first, they begin at "${title}", and opening it kept nothing`, `asked for ${asked} first, Begin opened ${m.path} and the week is ${m.week}`);
      if (end === "done") {
        await toEnd(page);
        const e = await measure(page);
        check(e.mark?.words === "Your first week · 1 of 7" && e.done?.words === "Done for today" && e.done.top >= e.ceiling && e.done.bottom <= e.floor, "    with Done for today at its end, whole between the bars", `the page ends on ${JSON.stringify(e.mark)} and ${JSON.stringify(e.done)}, the bars at ${e.ceiling} and ${e.floor}`);
      } else check(!m.end && !m.done, "    kept by its own end: nothing of the week is drawn on it", `the page shows the frame's end: ${JSON.stringify(m.end)}`);
    }
    await ctx.close();
  }
}

console.log("\n  With the frame on, the council's day");
{
  const ctx = await reader({ ...READER, ...THIRD_DAY, ...ON }, { scale: STILLS ? 2 : 1 });
  let page = await today(ctx);
  const c = await card(page);
  if (!c.step || !c.href) {
    fault(`no step on Today: ${JSON.stringify(c)}`);
  } else {
    console.log(`    today for this reader: ${c.step[0]}, ${c.step[1]} (${c.href})`);
    await still(page, "day-1-today");
    // While the page arrives: every frame, where Done stands, if it stands anywhere.
    await page.evaluate(() => {
      window.__frame.watch = true;
      const tick = () => {
        const d = document.querySelector("[data-day-done]");
        if (d) window.__frame.seen.push(Math.round(d.getBoundingClientRect().top));
        if (window.__frame.watch) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await begin(page);
    await page.waitForTimeout(3000);
    const seen = await page.evaluate(() => {
      window.__frame.watch = false;
      return { frames: window.__frame.seen.length, highest: window.__frame.seen.length ? Math.min(...window.__frame.seen) : null };
    });

    // 2 and 3.
    const p = await measure(page);
    check(p.path.replace(/\/$/, "") === COUNCIL, `Begin opened the day's page (${p.path})`, `Begin opened ${p.path}, not ${COUNCIL}`);
    check(
      plain && p.bar?.top === plain.bar?.top && p.h1?.top === plain.h1?.top && p.h1.words === plain.h1.words,
      `the page's head is untouched: its bar at ${p.bar?.top} and "${p.h1?.words}" at ${p.h1?.top}, as for every reader`,
      `the page's head moved: its bar at ${p.bar?.top} and its title at ${p.h1?.top}; with the frame off they stand at ${plain?.bar?.top} and ${plain?.h1?.top}`,
    );
    check(p.mark?.words === "Your first week · 3 of 7" && p.done?.words === "Done for today" && p.done.height >= 44 && p.mark.bottom <= p.done.top, `the week's line and Done stand together: "${p.mark?.words}", then "${p.done?.words}" (${p.done?.height} high)`, `the frame's end shows ${JSON.stringify(p.mark)} and ${JSON.stringify(p.done)}`);
    check(p.after === 0, "nothing of the page follows them: they are its end", `${p.after} part${p.after === 1 ? "" : "s"} of the page follow the frame's end`);
    check(p.column && p.done.left === p.column.left && p.done.right === p.column.right, `in the page's own column (${p.column?.left} to ${p.column?.right})`, `Done runs from ${p.done?.left} to ${p.done?.right}; the page's column from ${p.column?.left} to ${p.column?.right}`);
    check(p.done.top + p.y > 844, `not on the first screen: Done stands at ${p.done.top + p.y} of ${p.pageHeight}, reached by reading down`, `Done stands at ${p.done.top + p.y}, on the first screen`);
    check(seen.frames > 0 && seen.highest > 844, `nor while the page arrived: over ${seen.frames} frames it never stood above ${seen.highest}`, `while the page arrived Done stood at ${seen.highest} (${seen.frames} frames read)`);
    check(!p.fixed, "nothing of the frame is fixed or sticky over the page", "a part of the frame is fixed or sticky");
    check(/"at":2/.test(p.week ?? ""), "opening the step kept nothing", `the week is ${p.week} after opening`);
    await still(page, "day-2-page");

    // 4.
    await page.goBack();
    await page.waitForTimeout(2500);
    const again = await card(page);
    check(again.step?.[1] === c.step[1] && !again.kept, "back on Today without Done, the card waits with the same step", `Today shows ${JSON.stringify(again)}`);

    // 5.
    await begin(page);
    await page.waitForTimeout(2500);
    await toEnd(page);
    const before = await measure(page);
    const motion = await assertMotion(page, "on");
    check(!motion, "the app's motion is on, as a reader's phone has it", motion);
    check(before.done && before.mark.top >= before.ceiling && before.done.bottom <= before.floor, `at the page's end the line and Done stand whole between the bars (${before.mark?.top} to ${before.done?.bottom}, the bars at ${before.ceiling} and ${before.floor})`, `at the page's end Done runs to ${before.done?.bottom} with the tab bar's top at ${before.floor}`);
    check(apart(before.done, before.pill), "and clear of the Testers mark", `the Testers mark (${JSON.stringify(before.pill)}) stands over Done (${JSON.stringify(before.done)})`);
    await still(page, "day-3-done");
    await page.evaluate(() => (window.__frame.transitions = 0));
    const seenDone = await judgedDone(ctx, page, "on");
    await page.waitForTimeout(900);
    const after = await measure(page);
    check(after.transitions > 0, "the tap was answered in the house's motion", "the button changed with a cut: no transition began");
    check(!seenDone.fails.length && !seenDone.unsure.length, `frame by frame (${seenDone.frames} frames), the gate's motion check finds no cut, no jump and no flash`, `the gate's motion check on the tap: ${[...seenDone.fails, ...seenDone.unsure.map((u) => `unsure: ${u}`)].join("; ")}`);
    check(!after.done && !after.mark && after.kept?.words[0] === "Day 3 of 7, kept" && /^Tomorrow: /.test(after.kept.words[1] ?? ""), `the week's card stands in their place: "${after.kept?.words.join('", "')}"`, `after Done the page shows ${JSON.stringify(after.kept)}, the button ${after.done ? "still there" : "gone"}`);
    const moved = after.y - before.y;
    check(after.kept && Math.abs(after.kept.top + moved - before.mark.top) <= 2, `where the finger is: the card's head stands where the line's did${moved ? `, and the page went ${moved} with it` : ", and the page did not move"}`, `the card's head is at ${after.kept?.top} (the page moved ${moved}); the line's was at ${before.mark.top}`);
    check(after.kept && after.kept.top >= after.ceiling && after.kept.bottom <= after.floor, `the card is whole between the bars (${after.kept?.top} to ${after.kept?.bottom}, the bars at ${after.ceiling} and ${after.floor})`, `the card runs from ${after.kept?.top} to ${after.kept?.bottom} with the bars at ${after.ceiling} and ${after.floor}`);
    check(apart(after.kept, after.pill), "and clear of the Testers mark", `the Testers mark (${JSON.stringify(after.pill)}) stands over the card (${after.kept?.top} to ${after.kept?.bottom})`);
    check(after.kept?.link === "Back to Today" && after.kept.href === "/" && after.kept.linkHit, "it offers the way back to Today, and a finger reaches it", `its link is ${JSON.stringify(after.kept?.link)} to ${after.kept?.href}, under the finger: ${after.kept?.linkHit}`);
    check(new RegExp(`"at":3,"day":"${DAY}","passed":0`).test(after.week ?? ""), "the day is kept on the device, today", `the week is ${after.week}`);
    await still(page, "day-4-kept");

    // 6.
    await page.evaluate(() => (window.__frame.transitions = 0));
    await tap(page, "[data-day-kept] a");
    await page.waitForTimeout(3000);
    const home = await page.evaluate(() => ({ path: location.pathname, transitions: window.__frame.transitions }));
    const kept = await card(page);
    check(home.path === "/" && home.transitions > 0, "Back to Today opens Today in the house's motion", `it went to ${home.path} with ${home.transitions} transitions`);
    check(!kept.step && kept.kept?.[0] === "Day 3 of 7, kept" && kept.kept[1] === after.kept?.words[1] && kept.keptLinks === 0, `Today says the day is kept: "${kept.kept?.join('", "')}", with nothing to begin`, `Today shows ${JSON.stringify(kept)}`);
    await still(page, "day-5-today-kept");
    await page.close();

    // 7.
    page = await open(ctx, COUNCIL);
    const later = await measure(page);
    check(later.kept?.words[0] === "Day 3 of 7, kept" && !later.done, "opened again that day, the page keeps its card at its end", `opened again the page shows ${JSON.stringify(later.kept)} and ${JSON.stringify(later.done)}`);
    check(later.y === 0, "and it opens at its head: the page does not move by itself", `the page opened at ${later.y}`);
    await page.close();

    // 8.
    page = await today(ctx, { tomorrow: true });
    const next = await card(page);
    check(next.step?.[0] === "Your first week · 4 of 7" && `Tomorrow: ${next.step[1]}` === after.kept?.words[1] && !next.kept, `the next day, the step named waits on Today: "${next.step?.join('", "')}"`, `the next day Today shows ${JSON.stringify(next)}`);
    await page.close();
    page = await open(ctx, COUNCIL, { tomorrow: true });
    const old = await measure(page);
    check(!old.end, "and the council's page wears nothing: it is no longer anyone's day", `the next day the council's page shows ${JSON.stringify(old.end)}`);
  }
  await ctx.close();
}

console.log("\n  With motion reduced");
{
  const ctx = await reader({ ...READER, ...THIRD_DAY, ...ON }, { motion: "reduce" });
  const page = await open(ctx, COUNCIL);
  await toEnd(page);
  const before = await measure(page);
  const motion = await assertMotion(page, "reduce");
  check(!motion, "the app's motion is reduced, as on a phone it judges slow", motion);
  if (!before.done) fault("no Done at the page's end");
  else {
    await page.evaluate(() => (window.__frame.transitions = 0));
    const seenDone = await judgedDone(ctx, page, "reduce");
    await page.waitForTimeout(600);
    const after = await measure(page);
    check(after.transitions === 0 && after.kept?.words[0] === "Day 3 of 7, kept", "Done is answered with no motion: the card stands at once", `with motion reduced ${after.transitions} transitions began; the page shows ${JSON.stringify(after.kept)}`);
    check(!seenDone.fails.length && !seenDone.unsure.length, `frame by frame (${seenDone.frames} frames), nothing moves`, `the gate's motion check on the tap, motion reduced: ${[...seenDone.fails, ...seenDone.unsure.map((u) => `unsure: ${u}`)].join("; ")}`);
    check(after.kept && after.kept.top >= after.ceiling && after.kept.bottom <= after.floor && after.kept.linkHit, `whole between the bars (${after.kept?.top} to ${after.kept?.bottom}), its way back under the finger`, `the card runs from ${after.kept?.top} to ${after.kept?.bottom} with the bars at ${after.ceiling} and ${after.floor}; its link under the finger: ${after.kept?.linkHit}`);
  }
  await ctx.close();
}

console.log("\n  At a tablet's size (800 by 1280)");
{
  const ctx = await reader({ ...READER, ...THIRD_DAY, ...ON }, { width: 800, height: 1280 });
  const page = await open(ctx, COUNCIL);
  await toEnd(page);
  const before = await measure(page);
  if (!before.done) fault("no Done at the page's end");
  else {
    check(before.done.left === before.column.left && before.done.right < before.column.right && before.done.bottom <= before.floor && apart(before.done, before.pill), `Done stands at the column's start, no wider than a button (${before.done.left} to ${before.done.right}), clear of the bars and of the Testers mark`, `Done runs from ${before.done.left} to ${before.done.right} in a column from ${before.column.left} to ${before.column.right}; its foot at ${before.done.bottom}, the bar at ${before.floor}, the Testers mark ${JSON.stringify(before.pill)}`);
    await tap(page, "[data-day-done]");
    await page.waitForTimeout(2600);
    const after = await measure(page);
    check(after.kept && after.kept.top >= after.ceiling && after.kept.bottom <= after.floor && apart(after.kept, after.pill) && after.kept.linkHit, `the card stands whole between the bars (${after.kept?.top} to ${after.kept?.bottom}), clear of the Testers mark, its way back under the finger`, `the card runs from ${after.kept?.top} to ${after.kept?.bottom} with the bars at ${after.ceiling} and ${after.floor}; the Testers mark ${JSON.stringify(after.pill)}; its link under the finger: ${after.kept?.linkHit}`);
  }
  await ctx.close();
}

console.log("\n  A lesson's day (the first day, the Jesus Prayer)");
{
  const LESSON = "/prayers/learning/jesus-prayer";
  // The lesson's own end: what it says, what is white in it, and where its links stand.
  const ending = (page) =>
    page.evaluate(() => {
      const end = document.querySelector("[data-lesson-end]");
      const r = (x) => {
        if (!x) return null;
        const b = x.getBoundingClientRect();
        return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) };
      };
      const white = (x) => {
        const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(x).backgroundColor);
        const [red, green, blue, alpha = "1"] = m ? m[1].split(",").map((v) => v.trim()) : [0, 0, 0, "0"];
        return Number(alpha) > 0.9 && Math.min(Number(red), Number(green), Number(blue)) > 200;
      };
      const links = end ? [...end.querySelectorAll("a, button")] : [];
      const on = end?.querySelector("[data-lesson-on]") ?? null;
      const h1 = document.querySelector("main h1");
      return {
        path: location.pathname,
        h1: h1 ? { words: h1.textContent.trim(), top: Math.round(h1.getBoundingClientRect().top + scrollY) } : null,
        line: h1?.nextElementSibling?.textContent.trim() ?? null,
        whites: links.filter(white).map((x) => x.textContent.trim()),
        names: links.map((x) => x.textContent.trim()),
        read: end?.querySelector('[role="status"]')?.textContent.trim() ?? null,
        on: on ? { words: on.textContent.trim(), href: on.getAttribute("href"), ...r(on) } : null,
        marked: /jesus-prayer/.test(localStorage.getItem("purify.learning.read") ?? ""),
      };
    });

  // As every reader has it: with the frame lit, the lesson on a day that is not the reader's.
  let plainLesson = null;
  if (LIT) {
    const ctx = await reader({ ...READER, ...SECOND_DAY });
    const page = await open(ctx, LESSON);
    await toEnd(page);
    await page.waitForTimeout(2600);
    plainLesson = await ending(page);
    check(
      plainLesson.whites.length === 1 && /^Next lesson: /.test(plainLesson.whites[0]) && plainLesson.read === "Lesson read",
      `on a day that is not the reader's, its end is the lesson's own: "${plainLesson.whites[0]}" and "${plainLesson.read}"`,
      `on a day that is not the reader's its end is ${JSON.stringify({ whites: plainLesson.whites, read: plainLesson.read })}`,
    );
    await ctx.close();
  } else {
    const ctx = await reader(READER);
    const page = await today(ctx);
    const c = await card(page);
    if (!c.step || c.href?.replace(/\/$/, "") !== LESSON) fault(`with the frame off, today's step is ${JSON.stringify(c.step)} (${c.href}), not the lesson`);
    else {
      await begin(page);
      await page.waitForTimeout(3000);
      const m = await measure(page);
      await toEnd(page);
      await page.waitForTimeout(2600);
      plainLesson = await ending(page);
      check(/"at":1/.test(m.week ?? "") && !m.end, "with the frame off, opening the lesson took the step, as before, and it wears nothing of the frame", `with the frame off the week is ${m.week} and the page shows ${JSON.stringify(m.end)}`);
      check(plainLesson.whites.length === 1 && /^Next lesson: /.test(plainLesson.whites[0]) && plainLesson.read === "Lesson read", `its end is the lesson's own: "${plainLesson.read}", then one white button, "${plainLesson.whites[0]}"`, `with the frame off the lesson's end shows ${JSON.stringify(plainLesson)}`);
    }
    await ctx.close();
  }

  const ctx = await reader({ ...READER, ...ON }, { scale: STILLS ? 2 : 1 });
  let page = await today(ctx);
  const c = await card(page);
  if (!c.step || c.href?.replace(/\/$/, "") !== LESSON) {
    fault(`today's step is ${JSON.stringify(c.step)} (${c.href}), not the lesson`);
  } else {
    console.log(`    today for this reader: ${c.step[0]}, ${c.step[1]} (${c.href})`);
    await page.evaluate(() => {
      window.__frame.seen = [];
      window.__frame.watch = true;
      const tick = () => {
        const d = document.querySelector("[data-day-done]");
        if (d) window.__frame.seen.push(Math.round(d.getBoundingClientRect().top));
        if (window.__frame.watch) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await begin(page);
    await page.waitForTimeout(3000);
    const seen = await page.evaluate(() => {
      window.__frame.watch = false;
      return { frames: window.__frame.seen.length, highest: window.__frame.seen.length ? Math.min(...window.__frame.seen) : null };
    });
    const p = await measure(page);
    const head = await ending(page);
    check(p.path.replace(/\/$/, "") === LESSON && /"at":0/.test(p.week ?? '"at":0'), `Begin opened the lesson (${p.path}), and opening kept nothing`, `Begin opened ${p.path}; the week is ${p.week}`);
    check(plainLesson && head.h1?.top === plainLesson.h1?.top && head.line === plainLesson.line, `the lesson's head is untouched: "${head.h1?.words}", "${head.line}", as for every reader`, `the lesson's head reads ${JSON.stringify(head.line)} at ${head.h1?.top}; for every reader ${JSON.stringify(plainLesson?.line)} at ${plainLesson?.h1?.top}`);
    check(seen.frames > 0 && seen.highest > 844, `Done never stood on the first screen while the lesson arrived (${seen.frames} frames, never above ${seen.highest})`, `while the lesson arrived Done stood at ${seen.highest} (${seen.frames} frames read)`);

    await toEnd(page);
    await page.waitForTimeout(2600);
    const before = await measure(page);
    const e = await ending(page);
    check(before.mark?.words === "Your first week · 1 of 7" && before.done?.words === "Done for today", `the lesson's end gives way: "${before.mark?.words}", then "${before.done?.words}"`, `the lesson's end shows ${JSON.stringify(before.mark)} and ${JSON.stringify(before.done)}`);
    check(e.whites.length === 1 && e.whites[0] === "Done for today", "Done is the one white button in it", `the white buttons in the lesson's end: ${JSON.stringify(e.whites)}`);
    check(e.on && /^Next lesson: /.test(e.on.words) && e.on.top >= before.done.bottom, `the way on stays, as a quiet link under it: "${e.on?.words}"`, `the way on is ${JSON.stringify(e.on)}; Done ends at ${before.done?.bottom}`);
    check(e.read === null && e.marked, "\"Lesson read\" is left unsaid, and the lesson is marked read all the same", `the lesson's end says ${JSON.stringify(e.read)}; marked read on the device: ${e.marked}`);
    check(before.done.bottom <= before.floor && apart(before.done, before.pill), `Done stands whole over the bars, clear of the Testers mark (${before.done.top} to ${before.done.bottom})`, `Done runs to ${before.done.bottom} with the tab bar at ${before.floor} and the Testers mark ${JSON.stringify(before.pill)}`);
    await still(page, "lesson-1-done");

    await page.evaluate(() => (window.__frame.transitions = 0));
    const seenDone = await judgedDone(ctx, page, "on");
    await page.waitForTimeout(900);
    const after = await measure(page);
    const e2 = await ending(page);
    check(after.transitions > 0 && !seenDone.fails.length && !seenDone.unsure.length, `the tap is answered in the house's motion, and frame by frame (${seenDone.frames} frames) the gate's motion check finds no cut, no jump and no flash`, `the tap on Done: ${after.transitions} transitions; the gate's motion check: ${[...seenDone.fails, ...seenDone.unsure.map((u) => `unsure: ${u}`)].join("; ") || "nothing"}`);
    check(!after.done && after.kept?.words[0] === "Day 1 of 7, kept" && after.kept.words[1] === "Tomorrow: Start with the Fathers", `the week's card stands in their place: "${after.kept?.words.join('", "')}"`, `after Done the lesson's end shows ${JSON.stringify(after.kept)}`);
    check(after.kept && after.kept.top >= after.ceiling && after.kept.bottom <= after.floor && apart(after.kept, after.pill) && after.kept.linkHit, `whole between the bars (${after.kept?.top} to ${after.kept?.bottom}), clear of the Testers mark, its way back under the finger`, `the card runs from ${after.kept?.top} to ${after.kept?.bottom} with the bars at ${after.ceiling} and ${after.floor}; the Testers mark ${JSON.stringify(after.pill)}; its link under the finger: ${after.kept?.linkHit}`);
    check(e2.on && e2.on.words === e.on?.words && e2.whites.length === 0 && e2.read === null, "the lesson's quiet links keep their place under it, and nothing in the end is white", `after Done the lesson's end shows ${JSON.stringify(e2)}`);
    check(new RegExp(`"at":1,"day":"${DAY}","passed":0`).test(after.week ?? ""), "the day is kept on the device, today", `the week is ${after.week}`);
    await still(page, "lesson-2-kept");
    await page.close();

    page = await today(ctx);
    const kept = await card(page);
    check(!kept.step && kept.kept?.[0] === "Day 1 of 7, kept" && kept.kept[1] === "Tomorrow: Start with the Fathers", `Today says the day is kept: "${kept.kept?.join('", "')}"`, `Today shows ${JSON.stringify(kept)}`);
    await page.close();

    page = await open(ctx, LESSON, { tomorrow: true });
    await toEnd(page);
    await page.waitForTimeout(1200);
    const old = await measure(page);
    const e3 = await ending(page);
    check(!old.end && e3.whites.length === 1 && /^Next lesson: /.test(e3.whites[0]), "the day after, the lesson's end is every reader's again: its own white button, nothing of the frame", `the day after the lesson's end shows ${JSON.stringify(e3)} and the frame ${JSON.stringify(old.end)}`);
  }
  await ctx.close();
}

// The reader moves down through the prayer as a hand does, a part of a screen at a time, to its end.
// Where the prayer has a screen of its own (2.1, lib/prayers/screen.ts), it is begun first and scrolls by itself.
const prayThrough = async (page) => {
  const begins = page.locator("[data-prayer-still] > header [data-service-actions] > button").first();
  if ((await begins.count()) && !(await page.locator("[data-prayer-screen][data-open]").count())) {
    await begins.tap();
    await page.waitForTimeout(1500);
  }
  for (let i = 0; i < 80; i++) {
    const done = await page.evaluate(() => {
      const room = document.querySelector("[data-prayer-screen][data-open] [data-prayer-screen-body]") ?? document.documentElement;
      room.scrollBy(0, 260);
      return Math.ceil(room.scrollTop + room.clientHeight) >= room.scrollHeight;
    });
    await page.waitForTimeout(120);
    if (done) break;
  }
  await page.waitForTimeout(1500);
};

console.log("\n  A prayer's day (the second day, the Creed)");
{
  // What the prayer's page shows of the week, and of its own end.
  const prayer = (page) =>
    page.evaluate(() => {
      const main = document.querySelector("main");
      const words = main.innerText;
      const end = document.querySelector("[data-rule-end]");
      return {
        path: location.pathname,
        frame: !!document.querySelector("[data-day-end], [data-day-done], [data-day-kept], [data-day-mark]"),
        week: /Your first week|Done for today|of 7, kept|Tomorrow:/.test(words),
        complete: end?.querySelector("[data-rule-complete-words]")?.textContent.trim() ?? null,
        kept: localStorage.getItem("purify:week"),
        y: Math.round(scrollY),
        tall: document.documentElement.scrollHeight,
      };
    });

  if (!LIT) {
    const ctx = await reader({ ...PRAYING, ...SECOND_DAY });
    const page = await today(ctx);
    const c = await card(page);
    if (!c.step || c.href?.replace(/\/$/, "") !== CREED) fault(`with the frame off, today's step is ${JSON.stringify(c.step)} (${c.href}), not the Creed`);
    else {
      await begin(page);
      await page.waitForTimeout(3000);
      const m = await prayer(page);
      check(/"at":2/.test(m.kept ?? "") && !m.frame && !m.week, "with the frame off, opening the prayer took the step, as before, and its page wears nothing of the week", `with the frame off the week is ${m.kept}; the page shows the frame: ${m.frame}, the week's words: ${m.week}`);
    }
    await ctx.close();
  } else unwalked("a prayer's day with the frame off");

  const ctx = await reader({ ...PRAYING, ...SECOND_DAY, ...ON }, { scale: STILLS ? 2 : 1 });
  let page = await today(ctx);
  const c = await card(page);
  if (!c.step || c.href?.replace(/\/$/, "") !== CREED) {
    fault(`today's step is ${JSON.stringify(c.step)} (${c.href}), not the Creed`);
  } else {
    console.log(`    today for this reader: ${c.step[0]}, ${c.step[1]} (${c.href})`);
    await begin(page);
    await page.waitForTimeout(3000);
    const opened = await prayer(page);
    check(opened.path.replace(/\/$/, "") === CREED && !opened.frame && !opened.week, "the prayer's page wears nothing of the week: no line, no Done, no card", `the prayer's page shows the frame: ${opened.frame}, the week's words: ${opened.week}`);
    check(/"at":1/.test(opened.kept ?? "") && !opened.complete, "opening it kept nothing, and the prayer is not yet said", `after opening the week is ${opened.kept} and the prayer's end says ${JSON.stringify(opened.complete)}`);

    await page.goBack();
    await page.waitForTimeout(2500);
    const waits = await card(page);
    check(waits.step?.[1] === c.step[1] && !waits.kept, "back on Today before the prayer is said, the card waits with the same step", `Today shows ${JSON.stringify(waits)}`);

    await begin(page);
    await page.waitForTimeout(2500);
    await prayThrough(page);
    const said = await prayer(page);
    check(said.complete === "Glory to God. The rule is complete for today.", `moving down through the prayer to its end, the prayer's own end answers: "${said.complete}"`, `at the prayer's end (${said.y} of ${said.tall}) its end says ${JSON.stringify(said.complete)}`);
    check(new RegExp(`"at":2,"day":"${DAY}","passed":0`).test(said.kept ?? ""), "and the day is kept on the device, by that end alone", `the week is ${said.kept}`);
    check(!said.frame && !said.week, "still nothing of the week on the prayer's page: no retention loop inside a prayer", `after its end the prayer's page shows the frame: ${said.frame}, the week's words: ${said.week}`);
    await still(page, "prayer-1-said");

    // Told again (the page read on, the store heard twice): the day is kept once.
    await page.evaluate(() => (document.querySelector("[data-prayer-screen][data-open] [data-prayer-screen-body]") ?? document.documentElement).scrollTo(0, 0));
    await prayThrough(page);
    const again = await prayer(page);
    check(new RegExp(`"at":2,"day":"${DAY}","passed":0`).test(again.kept ?? ""), "read through again, the day is still kept once", `after a second reading the week is ${again.kept}`);
    await page.close();

    page = await today(ctx);
    const kept = await card(page);
    check(!kept.step && kept.kept?.[0] === "Day 2 of 7, kept" && kept.kept[1] === "Tomorrow: First Council of Nicaea" && kept.keptLinks === 0, `Today says the day is kept: "${kept.kept?.join('", "')}", with nothing to begin`, `Today shows ${JSON.stringify(kept)}`);
    await still(page, "prayer-2-today-kept");
    await page.close();

    page = await today(ctx, { tomorrow: true });
    const next = await card(page);
    check(next.step?.[0] === "Your first week · 3 of 7" && next.step[1] === "First Council of Nicaea" && !next.kept, `the next day, the step named waits on Today: "${next.step?.join('", "')}"`, `the next day Today shows ${JSON.stringify(next)}`);
  }
  await ctx.close();

  // A prayer that is not today's step keeps nothing of the week. And one said earlier the same day
  // keeps the day as its page is opened: it was said today.
  {
    const ctx2 = await reader({ ...PRAYING, ...ON });
    let page2 = await open(ctx2, CREED);
    await prayThrough(page2);
    const other = await prayer(page2);
    check(other.complete && (!other.kept || /"at":0/.test(other.kept)), "on a day that is not the prayer's (the first day, a lesson), saying it keeps nothing of the week", `said on another day, the prayer's end says ${JSON.stringify(other.complete)} and the week is ${other.kept}`);
    // The same reader with the first day kept yesterday: today is the Creed's day, and the Creed is said already.
    await page2.evaluate((week) => localStorage.setItem("purify:week", week), SECOND_DAY["purify:week"]);
    await page2.close();
    page2 = await open(ctx2, CREED);
    const m = await prayer(page2);
    check(new RegExp(`"at":2,"day":"${DAY}","passed":0`).test(m.kept ?? "") && m.complete && !m.frame && !m.week, "a prayer already said today keeps the day as its page is opened, its end at rest", `opened already said, the week is ${m.kept} and the prayer's end says ${JSON.stringify(m.complete)}`);
    await ctx2.close();
  }
}

// What a page with an end of its own shows of the week: nothing, on any day.
const ownEndPage = (page) =>
  page.evaluate(() => {
    const main = document.querySelector("main");
    const mark = document.querySelector("[data-day-own-end]");
    return {
      path: location.pathname,
      hash: location.hash,
      frame: !!document.querySelector("[data-day-end], [data-day-done], [data-day-kept], [data-day-mark]"),
      week: /Your first week|Done for today|of 7, kept|Tomorrow:/.test(main.innerText),
      mark: mark ? { top: Math.round(mark.getBoundingClientRect().top + scrollY), tall: Math.round(mark.getBoundingClientRect().height) } : null,
      kept: localStorage.getItem("purify:week"),
    };
  });

console.log("\n  A chapter's day (the fourth day, the Gospel of John)");
{
  const CHAPTER = "/bible/john/1";
  const FOURTH_DAY = { "purify:week": JSON.stringify({ at: 3, day: YESTERDAY, passed: 0 }) };
  if (!LIT) {
    const ctx = await reader({ ...PRAYING, ...FOURTH_DAY });
    const page = await today(ctx);
    const c = await card(page);
    if (!c.step || c.href?.replace(/\/$/, "") !== CHAPTER) fault(`with the frame off, today's step is ${JSON.stringify(c.step)} (${c.href}), not the chapter`);
    else {
      await begin(page);
      await page.waitForTimeout(3000);
      const m = await ownEndPage(page);
      check(/"at":4/.test(m.kept ?? "") && !m.mark && !m.frame && !m.week, "with the frame off, opening the chapter took the step, as before, and nothing of the week is in its page", `with the frame off the week is ${m.kept}; the page holds the mark: ${JSON.stringify(m.mark)}, the frame: ${m.frame}, the week's words: ${m.week}`);
    }
    await ctx.close();
  } else unwalked("a chapter's day with the frame off");

  const ctx = await reader({ ...PRAYING, ...FOURTH_DAY, ...ON }, { scale: STILLS ? 2 : 1 });
  let page = await today(ctx);
  const c = await card(page);
  if (!c.step || c.href?.replace(/\/$/, "") !== CHAPTER) {
    fault(`today's step is ${JSON.stringify(c.step)} (${c.href}), not the chapter`);
  } else {
    console.log(`    today for this reader: ${c.step[0]}, ${c.step[1]} (${c.href})`);
    await begin(page);
    await page.waitForTimeout(3000);
    const opened = await ownEndPage(page);
    check(opened.path.replace(/\/$/, "") === CHAPTER && !opened.frame && !opened.week, "the Bible's reader wears nothing of the week: no line, no Done, no card", `the chapter's page shows the frame: ${opened.frame}, the week's words: ${opened.week}`);
    check(/"at":3/.test(opened.kept ?? "") && opened.mark && opened.mark.top > 844 && opened.mark.tall <= 1, `opening it kept nothing; its end is ${opened.mark?.top} down the page, marked by nothing a reader sees`, `after opening the week is ${opened.kept}; the end's mark: ${JSON.stringify(opened.mark)}`);

    // The end passed on the way somewhere else: on the screen for half a second, then gone.
    await page.evaluate(() => document.querySelector("[data-day-own-end]").scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(2800);
    const passed = await ownEndPage(page);
    check(/"at":3/.test(passed.kept ?? ""), "the end passed in half a second keeps nothing", `after passing the end the week is ${passed.kept}`);

    // Read down to the last verse, and rest there.
    await page.evaluate(() => document.querySelector("[data-day-own-end]").scrollIntoView({ block: "center" }));
    await page.waitForTimeout(2900);
    const read = await ownEndPage(page);
    check(new RegExp(`"at":4,"day":"${DAY}","passed":0`).test(read.kept ?? ""), "the last verse on the screen for two seconds keeps the day", `after resting at the end the week is ${read.kept}`);
    check(read.path.replace(/\/$/, "") === CHAPTER && !read.frame && !read.week && !read.mark, "the reader stays in the chapter, still with nothing of the week on it, and the mark is gone", `after the day is kept the page is ${read.path}; the frame: ${read.frame}, the week's words: ${read.week}, the mark: ${JSON.stringify(read.mark)}`);
    await still(page, "chapter-1-read");
    await page.close();

    page = await today(ctx);
    const kept = await card(page);
    check(!kept.step && kept.kept?.[0] === "Day 4 of 7, kept" && kept.kept[1] === "Tomorrow: The Council of Chalcedon" && kept.keptLinks === 0, `Today says the day is kept: "${kept.kept?.join('", "')}"`, `Today shows ${JSON.stringify(kept)}`);
  }
  await ctx.close();
}

console.log("\n  The guide's day (the seventh day, Your first Liturgy)");
{
  const GUIDE = "/start/first-liturgy";
  const SEVENTH_DAY = { "purify:week": JSON.stringify({ at: 6, day: YESTERDAY, passed: 0 }) };
  if (!LIT) {
    const ctx = await reader({ ...PRAYING, ...SEVENTH_DAY });
    const page = await today(ctx);
    const c = await card(page);
    if (!c.step || c.href?.replace(/\/$/, "") !== GUIDE) fault(`with the frame off, today's step is ${JSON.stringify(c.step)} (${c.href}), not the guide`);
    else {
      await begin(page);
      await page.waitForTimeout(3000);
      const m = await ownEndPage(page);
      check(/"at":7/.test(m.kept ?? "") && !m.frame && !m.week, "with the frame off, opening the guide took the step, as before", `with the frame off the week is ${m.kept}; the frame: ${m.frame}, the week's words: ${m.week}`);
    }
    await ctx.close();
  } else unwalked("the guide's day with the frame off");

  const ctx = await reader({ ...PRAYING, ...SEVENTH_DAY, ...ON }, { scale: STILLS ? 2 : 1 });
  let page = await today(ctx);
  const c = await card(page);
  if (!c.step || c.href?.replace(/\/$/, "") !== GUIDE) {
    fault(`today's step is ${JSON.stringify(c.step)} (${c.href}), not the guide`);
  } else {
    console.log(`    today for this reader: ${c.step[0]}, ${c.step[1]} (${c.href})`);
    await begin(page);
    await page.waitForTimeout(3000);
    const opened = await ownEndPage(page);
    check(opened.path.replace(/\/$/, "") === GUIDE && !opened.frame && !opened.week && /"at":6/.test(opened.kept ?? ""), "the guide wears nothing of the week, and opening it kept nothing", `the guide shows the frame: ${opened.frame}, the week's words: ${opened.week}; the week is ${opened.kept}`);

    // Walk the guide as a reader does: say yes, choose a kind of church, then on through each part to its last page.
    // A test build has the guide of 2.1, whose parts are pages and not places in one (components/start/walk/WalkPage.tsx).
    const anew = (await page.locator("[data-walk-opening]").count()) > 0;
    const place = () => page.evaluate((pages) => (pages ? location.pathname.replace(/\/$/, "").split("/").pop() : location.hash || "#intro"), anew);
    const LAST = anew ? "you-are-ready" : "#ready";
    const cards = [];
    for (let i = 0; i < 14; i++) {
      const at = await place();
      cards.push(at);
      if (at === LAST) break;
      const asks = page.locator('main [role="radio"]');
      if ((await asks.count()) && !(await page.locator('main [role="radio"][aria-checked="true"]').count())) {
        await asks.first().scrollIntoViewIfNeeded();
        await asks.first().tap();
        await page.waitForTimeout(500);
      }
      // The card's one lit button: the answer on the first card, Next on the others. A card with
      // none is a card that did not come (2026-11-23: "After the Liturgy" was "Something went wrong"
      // when it was opened from the foot of the card before it).
      const on = anew ? page.locator("[data-walk-begin], [data-walk-next]").last() : page.locator("main section button.ui-full, main section button.ui-quiet.ui-on").last();
      if (!(await on.count())) {
        fault(`the guide's card at ${at} offers no way on; the page says "${(await page.evaluate(() => document.querySelector("main").innerText)).replace(/\s+/g, " ").slice(0, 90)}"`);
        break;
      }
      await on.scrollIntoViewIfNeeded();
      await on.tap();
      await page.waitForTimeout(1100);
      // Short of its last page, the day is not kept.
      const mid = { at: await place(), kept: await page.evaluate(() => localStorage.getItem("purify:week")) };
      if (mid.at !== LAST && !/"at":6/.test(mid.kept ?? "")) {
        fault(`the day was kept at ${mid.at}, short of the guide's last page: ${mid.kept}`);
        break;
      }
    }
    await page.waitForTimeout(800);
    const done = await ownEndPage(page);
    check(cards.at(-1) === LAST && cards.length >= 8, `the guide walked to its own last page, card by card (${cards.length - 1} cards before it)`, `the walk ended at ${cards.at(-1)} after ${cards.join(", ")}`);
    check(new RegExp(`"at":7,"day":"${DAY}","passed":0`).test(done.kept ?? ""), "its last page keeps the day, the week's seventh, and no card before it did", `at the guide's last page the week is ${done.kept}`);
    check(!done.frame && !done.week, "with nothing of the week drawn on it", `the guide's last page shows the frame: ${done.frame}, the week's words: ${done.week}`);
    await still(page, "guide-1-ready");
    await page.close();

    page = await today(ctx);
    const kept = await card(page);
    // The week's close (C1, mock-up 14, his yes of 2026-12-02): the week said kept in one sentence,
    // with the step after it by name (the guide's road goes on to Find a parish).
    check(
      !kept.step && kept.kept?.[0] === "Your first week is kept." && kept.kept[1] === "Tomorrow: Find a parish" && kept.keptLinks === 0,
      `Today says the week's last day is kept, and the week with it: "${kept.kept?.join('", "')}"`,
      `Today shows ${JSON.stringify(kept)}`,
    );
    await still(page, "guide-2-today-kept");
  }
  await ctx.close();
}

const { "purify:intent": _pick, "purify:intents": _picks, ...NO_PICK } = READER;
void _pick;
void _picks;
/** A practicing reader who chose nothing: Your rule, today's readings, the Psalter, the Church's year, Pray with the Fathers, before sleep, Start with the Fathers. */
const PRACTICING = { ...NO_PICK, "purify:level": "practicing", "purify:depth": "practicing", "purify:background": "orthodox" };
const weekAt = (at) => ({ "purify:week": JSON.stringify({ at, day: YESTERDAY, passed: 0 }) });
const keptAt = (n) => new RegExp(`"at":${n},"day":"${DAY}","passed":0`);

console.log("\n  A path's day (the second day, Start with the Fathers)");
{
  const PATH = "/reading/paths/start";
  if (!LIT) {
    const ctx = await reader({ ...READER, ...weekAt(1) });
    const page = await today(ctx);
    await begin(page);
    await page.waitForTimeout(3000);
    const m = await ownEndPage(page);
    check(m.path.replace(/\/$/, "") === PATH && /"at":2/.test(m.kept ?? ""), "with the frame off, opening the path took the step, as before", `with the frame off the page is ${m.path} and the week ${m.kept}`);
    await ctx.close();
  } else unwalked("a path's day with the frame off");
  const ctx = await reader({ ...READER, ...weekAt(1), ...ON });
  let page = await today(ctx);
  const c = await card(page);
  if (!c.step || c.href?.replace(/\/$/, "") !== PATH) fault(`today's step is ${JSON.stringify(c.step)} (${c.href}), not the path`);
  else {
    console.log(`    today for this reader: ${c.step[0]}, ${c.step[1]} (${c.href})`);
    await begin(page);
    await page.waitForTimeout(3000);
    const opened = await ownEndPage(page);
    check(!opened.frame && !opened.week && /"at":1/.test(opened.kept ?? ""), "the path's page wears nothing of the week, and opening it kept nothing", `the path shows the frame: ${opened.frame}, the week's words: ${opened.week}; the week is ${opened.kept}`);
    const mark = page.locator('main button[aria-pressed="false"]').first();
    await mark.scrollIntoViewIfNeeded();
    await mark.tap();
    await page.waitForTimeout(900);
    const marked = await ownEndPage(page);
    check(keptAt(2).test(marked.kept ?? ""), "its own \"Mark as read\" on a day of the path keeps the day", `after the mark the week is ${marked.kept}`);
    // The mark taken back and made again: the day is kept once.
    const read = page.locator('main button[aria-pressed="true"]').first();
    await read.tap();
    await page.waitForTimeout(500);
    await page.locator('main button[aria-pressed="false"]').first().tap();
    await page.waitForTimeout(700);
    const again = await ownEndPage(page);
    check(keptAt(2).test(again.kept ?? "") && !again.frame && !again.week, "taken back and made again, the day is still kept once, with nothing of the week drawn", `after a second mark the week is ${again.kept}; the frame: ${again.frame}, the week's words: ${again.week}`);
    await page.close();
    page = await today(ctx);
    const kept = await card(page);
    check(!kept.step && kept.kept?.[0] === "Day 2 of 7, kept" && kept.kept[1] === "Tomorrow: First Council of Nicaea", `Today says the day is kept: "${kept.kept?.join('", "')}"`, `Today shows ${JSON.stringify(kept)}`);
  }
  await ctx.close();
}

console.log("\n  Find a parish's day (the seventh day)");
{
  const PARISH = "/parishes";
  for (const [what, selector] of [
    ["a parish finder", "[data-parish-finder]"],
    ["the way to the first Liturgy's guide", "[data-parish-guide]"],
  ]) {
    const ctx = await reader({ ...READER, ...weekAt(6), ...ON });
    const page = await today(ctx);
    const c = await card(page);
    if (!c.step || c.href?.replace(/\/$/, "") !== PARISH) fault(`today's step is ${JSON.stringify(c.step)} (${c.href}), not Find a parish`);
    else {
      await begin(page);
      await page.waitForTimeout(3000);
      const opened = await ownEndPage(page);
      check(!opened.frame && !opened.week && /"at":6/.test(opened.kept ?? ""), "the page wears nothing of the week, and opening it kept nothing", `Find a parish shows the frame: ${opened.frame}, the week's words: ${opened.week}; the week is ${opened.kept}`);
      // A finder opens a parish's own site, outside Purify: here the tap is let through and the way out held back.
      await page.evaluate((sel) => document.querySelector(sel).addEventListener("click", (e) => e.preventDefault(), { once: true }), selector);
      const link = page.locator(selector).first();
      await link.scrollIntoViewIfNeeded();
      await link.tap();
      await page.waitForTimeout(900);
      const tapped = await page.evaluate(() => localStorage.getItem("purify:week"));
      check(keptAt(7).test(tapped ?? ""), `opening ${what} keeps the day, the reader's own act`, `after opening ${what} the week is ${tapped}`);
    }
    await ctx.close();
  }
  if (!LIT) {
    const ctx = await reader({ ...READER, ...weekAt(6) });
    const page = await today(ctx);
    await begin(page);
    await page.waitForTimeout(3000);
    const m = await ownEndPage(page);
    check(m.path.replace(/\/$/, "") === PARISH && /"at":7/.test(m.kept ?? ""), "with the frame off, opening Find a parish took the step, as before", `with the frame off the page is ${m.path} and the week ${m.kept}`);
    await ctx.close();
  } else unwalked("Find a parish's day with the frame off");
}

console.log("\n  Your rule's day (a practicing reader's first day)");
{
  const BUILDER = "/prayers/personal";
  /** A rule of the reader's own for the morning: one prayer, the Creed. */
  const OWN_RULE = { "purify.prayers.mine": JSON.stringify({ v: 1, morning: [{ kind: "prayer", rule: "creed", prayer: "symbol-of-faith" }], evening: [], minutes: { morning: 2, evening: 0 }, updatedAt: "2026-11-20T00:00:00.000Z" }) };
  const ctx = await reader({ ...PRACTICING, ...OWN_RULE, ...ON });
  let page = await today(ctx);
  const c = await card(page);
  if (!c.step || c.href?.replace(/\/$/, "") !== BUILDER) fault(`today's step is ${JSON.stringify(c.step)} (${c.href}), not Your rule`);
  else {
    console.log(`    today for this reader: ${c.step[0]}, ${c.step[1]} (${c.href})`);
    await begin(page);
    await page.waitForTimeout(3000);
    const opened = await ownEndPage(page);
    check(opened.path.replace(/\/$/, "") === BUILDER && !opened.frame && !opened.week && (!opened.kept || /"at":0/.test(opened.kept)), "the builder wears nothing of the week, and opening it kept nothing", `Your rule shows the frame: ${opened.frame}, the week's words: ${opened.week}; the week is ${opened.kept}`);
    await page.close();
    page = await open(ctx, `${BUILDER}/morning`);
    await prayThrough(page);
    const said = await page.evaluate(() => ({ complete: document.querySelector("[data-rule-complete-words]")?.textContent.trim() ?? null, kept: localStorage.getItem("purify:week"), week: /Your first week|Done for today|of 7, kept|Tomorrow:/.test(document.querySelector("main").innerText) }));
    check(said.complete && keptAt(1).test(said.kept ?? ""), "the reader's own rule said through, on its own page, keeps the day", `after their rule the end says ${JSON.stringify(said.complete)} and the week is ${said.kept}`);
    check(!said.week, "with nothing of the week drawn on it", "the reader's own rule shows the week's words");
    await page.close();
    page = await today(ctx);
    const kept = await card(page);
    check(!kept.step && kept.kept?.[0] === "Day 1 of 7, kept" && kept.kept[1] === "Tomorrow: Today's readings", `Today says the day is kept: "${kept.kept?.join('", "')}"`, `Today shows ${JSON.stringify(kept)}`);
  }
  await ctx.close();
}

console.log("\n  Three days that opened a section's front page");
{
  // The newcomer's first day: the introduction's own first step.
  {
    const ctx = await reader({ ...NO_PICK, "purify:background": "other-faith", ...ON });
    const page = await today(ctx);
    const c = await card(page);
    check(c.step?.[0] === "Your first week · 1 of 7" && c.step[1] === "What is prayer?" && c.href?.replace(/\/$/, "") === "/prayers/learning/what-is-prayer", `a newcomer's first day is the lesson "${c.step?.[1]}", where it was Start here`, `a newcomer's first day is ${JSON.stringify(c.step)} (${c.href})`);
    await ctx.close();
  }
  // The seeker who asked for the Fathers: their path, St. Ignatius, then Pentecost, Nicaea and Ephesus.
  const SEEKER = { ...READER, "purify:background": "none", "purify:intent": "fathers", "purify:intents": '["fathers"]' };
  {
    const ctx = await reader({ ...SEEKER, ...weekAt(2), ...ON }, { scale: STILLS ? 2 : 1 });
    const page = await today(ctx);
    const c = await card(page);
    if (c.step?.[1] !== "Pentecost" || c.href?.replace(/\/$/, "") !== "/history/pentecost") fault(`a seeker's third day is ${JSON.stringify(c.step)} (${c.href}), not Pentecost`);
    else {
      await begin(page);
      await page.waitForTimeout(3000);
      await toEnd(page);
      const m = await measure(page);
      check(m.path.replace(/\/$/, "") === "/history/pentecost" && m.mark?.words === "Your first week · 3 of 7" && m.done?.words === "Done for today" && m.done.bottom <= m.floor, `a seeker's day in the Church's history is one moment, "${c.step[1]}", with Done at its end`, `Pentecost's page (${m.path}) ends on ${JSON.stringify(m.mark)} and ${JSON.stringify(m.done)}`);
      await still(page, "pentecost-1-done");
    }
    await ctx.close();
  }
  {
    const ctx = await reader({ ...SEEKER, ...weekAt(4), ...ON });
    const page = await today(ctx);
    const c = await card(page);
    check(c.step?.[0] === "Your first week · 5 of 7" && c.step[1] === "The Council of Ephesus" && c.href?.replace(/\/$/, "") === "/councils/ephesus", `and their day among the councils is one council, "${c.step?.[1]}"`, `a seeker's fifth day is ${JSON.stringify(c.step)} (${c.href})`);
    await ctx.close();
  }
  // A seeker who asked for the councils first, or for the Church's history: the road's own day
  // leads their week, and no front page is added to it (lib/onboarding/week.ts, ROAD_DAY_FOR).
  for (const [pick, asked, title, href] of [
    ["councils", "the councils", "First Council of Nicaea", "/councils/first-nicaea"],
    ["history", "the Church's history", "Pentecost", "/history/pentecost"],
  ]) {
    const ctx = await reader({ ...READER, "purify:background": "none", "purify:intent": pick, "purify:intents": JSON.stringify([pick]), ...ON });
    const page = await today(ctx);
    const c = await card(page);
    check(c.step?.[0] === "Your first week · 1 of 7" && c.step[1] === title && c.href?.replace(/\/$/, "") === href, `a seeker who asked for ${asked} first begins at "${c.step?.[1]}", one thing, not at a front page`, `a seeker who asked for ${asked} first begins at ${JSON.stringify(c.step)} (${c.href})`);
    await ctx.close();
  }
}

console.log("\n  Today's readings' day (a practicing reader's second day)");
{
  const DAY_PAGE = "/prayers/today";
  const OWN_LINE = "The saint, the fast and the readings for today.";
  if (!LIT) {
    const ctx = await reader({ ...PRACTICING, ...weekAt(1) });
    const page = await today(ctx);
    const c = await card(page);
    check(c.step?.[1] === "Today's readings" && c.step[2] === OWN_LINE && c.href?.replace(/\/$/, "") === DAY_PAGE, "with the frame off the step is as it was: the day's page, under its own line", `with the frame off the step is ${JSON.stringify(c.step)} (${c.href})`);
    await begin(page);
    await page.waitForTimeout(3000);
    const m = await ownEndPage(page);
    check(m.path.replace(/\/$/, "") === DAY_PAGE && /"at":2/.test(m.kept ?? ""), "and opening it took the step, as before", `with the frame off the page is ${m.path} and the week ${m.kept}`);
    await ctx.close();
  } else unwalked("today's readings' day with the frame off");
  const ctx = await reader({ ...PRACTICING, ...weekAt(1), ...TESTING }, { scale: STILLS ? 2 : 1 });
  let page = await today(ctx);
  const c = await card(page);
  // Where Today's own door to the day's readings leads: the first of them on the first screen.
  const own = await page.evaluate(() => document.querySelector("#today-first [data-readings]:not([hidden]) a")?.getAttribute("href") ?? null);
  const chapter = (href) => (href ?? "").replace(/\/(#|$)/, "$1");
  if (c.step?.[1] !== "Today's readings" || !/^\/bible\/[a-z0-9-]+\/\d+#v\d+$/.test(chapter(c.href))) fault(`today's step is ${JSON.stringify(c.step)} (${c.href}), not the day's readings`);
  else {
    console.log(`    today for this reader: ${c.step[0]}, ${c.step[1]} (${c.href})`);
    check(own !== null && chapter(own) === chapter(c.href), "Begin opens the first of the day's readings, where Today's own door to them leads", `Begin opens ${c.href}, and Today's own door ${own}`);
    await still(page, "readings-1-today");
    await begin(page);
    await page.waitForTimeout(3500);
    const bar = () =>
      page.evaluate(() => {
        const shell = [...document.querySelectorAll('[data-screen-edge="bottom"]')].find((x) => /\d+ of \d+/.test(x.textContent));
        const said = [...document.querySelectorAll('[data-screen-edge="bottom"] [role="status"]')].map((x) => x.textContent.trim());
        return {
          path: location.pathname,
          hash: location.hash,
          flow: document.documentElement.classList.contains("has-readings-flow"),
          words: shell ? [...shell.querySelectorAll("p")].map((x) => x.textContent.trim()) : null,
          buttons: shell ? [...shell.querySelectorAll("button")].map((b) => b.textContent.trim() || b.getAttribute("aria-label")) : [],
          said,
          frame: !!document.querySelector("[data-day-end], [data-day-done], [data-day-kept], [data-day-mark], [data-day-own-end]"),
          week: /Your first week|Done for today|of 7, kept|Tomorrow:/.test(document.querySelector("main").innerText),
          kept: localStorage.getItem("purify:week"),
        };
      });
    let b = await bar();
    const total = Number(/^1 of (\d+)/.exec(b.words?.[0] ?? "")?.[1] ?? 0);
    check(/^\/bible\//.test(b.path) && b.flow && total > 0, `the Bible's reader opens at the first reading with the walk's own bar: "${b.words?.join('", "')}"`, `the page is ${b.path}${b.hash} and the bar says ${JSON.stringify(b.words)}`);
    check(!b.frame && !b.week && /"at":1/.test(b.kept ?? ""), "it wears nothing of the week, and opening kept nothing", `the reader shows the frame: ${b.frame}, the week's words: ${b.week}; the week is ${b.kept}`);
    // The walk runs in Testers mode: its mark stands over the readings' bar, never on the bar's own words.
    const foot = await page.evaluate(() => {
      const r = (x) => {
        if (!x) return null;
        const q = x.getBoundingClientRect();
        return { top: Math.round(q.top), bottom: Math.round(q.bottom), left: Math.round(q.left), right: Math.round(q.right) };
      };
      const shell = [...document.querySelectorAll('[data-screen-edge="bottom"]')].find((x) => /\d+ of \d+/.test(x.textContent));
      return { pill: r(document.querySelector(".testers-mark")), bar: r(shell?.firstElementChild ?? null) };
    });
    check(foot.pill && foot.bar && apart(foot.pill, foot.bar), `the Testers mark stands over the readings' bar, not on it (the mark ${foot.pill?.top} to ${foot.pill?.bottom}, the bar ${foot.bar?.top} to ${foot.bar?.bottom})`, `the Testers mark (${JSON.stringify(foot.pill)}) stands on the readings' bar (${JSON.stringify(foot.bar)})`);
    await still(page, "readings-1b-bar");
    // The card says the step's name and no more (docs/plans/v2.1/start-card/): its picture says what the day is.
    check(c.step.length === 2, "the card says the step's name, and no line under it", `of ${total} reading${total === 1 ? "" : "s"} the card says ${JSON.stringify(c.step.slice(2))}`);
    let walked = total > 0;
    for (let i = 1; walked && i < total; i++) {
      await page.locator('[data-screen-edge="bottom"]').getByRole("button", { name: /^Next: / }).tap();
      await page.waitForTimeout(2800);
      b = await bar();
      // A reading that runs over two chapters (Hebrews 7:26-8:2, on January 1) has a page for each: one more Next, under the same number.
      if (new RegExp(`^${i} of ${total}`).test(b.words?.[0] ?? "")) {
        await page.locator('[data-screen-edge="bottom"]').getByRole("button", { name: /^Next: / }).tap();
        await page.waitForTimeout(2800);
        b = await bar();
      }
      if (!new RegExp(`^${i + 1} of ${total}`).test(b.words?.[0] ?? "") || !/"at":1/.test(b.kept ?? "") || b.frame || b.week) {
        fault(`at reading ${i + 1} of ${total} the bar says ${JSON.stringify(b.words)}, the week is ${b.kept}, the frame: ${b.frame}, the week's words: ${b.week}`);
        walked = false;
      }
    }
    if (walked) {
      ok(`the walk went reading by reading to its last (${total} of ${total}), and none before the last kept the day`);
      check(b.buttons.includes("Done"), "the last reading ends on the walk's own Done", `the last reading's bar offers ${JSON.stringify(b.buttons)}`);
      await page.locator('[data-screen-edge="bottom"]').getByRole("button", { name: "Done", exact: true }).tap();
      await page.waitForTimeout(700);
      b = await bar();
      check(b.said.includes("Today's readings are read.") && keptAt(2).test(b.kept ?? ""), `that Done keeps the day, and the bar answers as it always has: "${b.said.join('", "')}"`, `after Done the bar says ${JSON.stringify(b.said)} and the week is ${b.kept}`);
      check(!b.frame && !b.week, "with nothing of the week drawn in the Bible's reader", "the Bible's reader shows the week's words");
      await still(page, "readings-2-read");
      await page.close();
      page = await today(ctx);
      const kept = await card(page);
      check(!kept.step && kept.kept?.[0] === "Day 2 of 7, kept" && kept.kept[1] === "Tomorrow: The Psalter", `Today says the day is kept: "${kept.kept?.join('", "')}"`, `Today shows ${JSON.stringify(kept)}`);
    }
  }
  await ctx.close();
}

console.log("\n  The Church's year's day (a practicing reader's fourth day)");
{
  const CALENDAR = "/calendar";
  const OWN_LINE = "Today's saint, fast and readings, and the feasts ahead.";
  // Who leads a day on the new calendar, as lib/calendar/useChurchDay.ts takes it (a feast if the
  // day has one, else its first), and their page where the app has one: read from the calendar's
  // own files, so the walk does not depend on the day it is run.
  const DAILY = JSON.parse(fs.readFileSync(new URL("../../data/calendar/daily-saints.json", import.meta.url), "utf8"));
  const PROFILED = new Set(JSON.parse(fs.readFileSync(new URL("../../data/calendar/profiled-saints.json", import.meta.url), "utf8")).map((x) => x.slug));
  const leadPage = (day) => {
    const all = DAILY[day.slice(5)] ?? [];
    const lead = all.find((x) => x.kind === "feast") ?? all[0];
    return lead?.slug && PROFILED.has(lead.slug) ? `/saints/${lead.slug}` : null;
  };
  const ahead = (n) => dayOf(NOW + n * A_DAY);
  const days = Array.from({ length: 400 }, (_, n) => n);
  const withPage = days.find((n) => leadPage(ahead(n)));
  const without = days.find((n) => n > 0 && !leadPage(ahead(n)));
  const on = (n) => (n === 0 ? {} : { on: new Date(NOW + n * A_DAY) });
  const keptOn = (at, day) => new RegExp(`"at":${at},"day":"${day}","passed":0`);

  if (withPage == null) fault("no day in the coming year whose lead has a page: the Church's year's day could not be walked");
  else {
    const day = ahead(withPage);
    const saint = leadPage(day);
    if (!LIT) {
      const ctx = await reader({ ...PRACTICING, ...weekAt(3) });
      const page = await today(ctx, on(withPage));
      const c = await card(page);
      check(c.step?.[1] === "The Church's year" && c.step[2] === OWN_LINE && c.href?.replace(/\/$/, "") === CALENDAR, "with the frame off the step is as it was: the calendar, under its own line", `with the frame off the step is ${JSON.stringify(c.step)} (${c.href})`);
      await begin(page);
      await page.waitForTimeout(3000);
      const m = await ownEndPage(page);
      check(m.path.replace(/\/$/, "") === CALENDAR && /"at":4/.test(m.kept ?? "") && !m.frame, "and opening it took the step, as before", `with the frame off the page is ${m.path}, the week ${m.kept}, the frame: ${m.frame}`);
      await ctx.close();
    } else unwalked("the Church's year's day with the frame off");
    const ctx = await reader({ ...PRACTICING, ...weekAt(3), ...ON }, { scale: STILLS ? 2 : 1 });
    let page = await today(ctx, on(withPage));
    const c = await card(page);
    if (c.step?.[1] !== "The Church's year" || c.href?.replace(/\/$/, "") !== saint) fault(`on ${day} the step is ${JSON.stringify(c.step)} (${c.href}), not the page of who leads the day (${saint})`);
    else {
      console.log(`    today for this reader (${day}): ${c.step[0]}, ${c.step[1]} (${c.href})`);
      check(c.step.length === 2, "the card keeps the step's name and says no line under it: its own promised the fast, the readings and the feasts ahead", `the card says ${JSON.stringify(c.step)}`);
      await still(page, "year-1-today");
      await begin(page);
      await page.waitForTimeout(3000);
      const head = await measure(page);
      check(head.path.replace(/\/$/, "") === saint && /"at":3/.test(head.week ?? ""), `Begin opened the page of who leads the day, "${head.h1?.words}", and opening kept nothing`, `Begin opened ${head.path} and the week is ${head.week}`);
      check(!head.done || head.done.top > 844, "Done does not stand on the first screen", `Done stands at ${head.done?.top} as the page opens`);
      await toEnd(page);
      const m = await measure(page);
      check(m.mark?.words === "Your first week · 4 of 7" && m.done?.words === "Done for today" && m.done.top >= m.ceiling && m.done.bottom <= m.floor && apart(m.done, m.pill), `at the page's end the week's line and Done stand whole between the bars, clear of the Testers mark (${m.mark?.top} to ${m.done?.bottom})`, `the page ends on ${JSON.stringify(m.mark)} and ${JSON.stringify(m.done)}, the bars at ${m.ceiling} and ${m.floor}, the Testers mark ${JSON.stringify(m.pill)}`);
      await still(page, "year-2-done");
      await tap(page, "[data-day-done]");
      await page.waitForTimeout(1600);
      const k = await measure(page);
      check(k.kept?.words[0] === "Day 4 of 7, kept" && k.kept.words[1] === "Tomorrow: Pray with the Fathers" && keptOn(4, day).test(k.week ?? ""), `Done keeps the day, and the week's card stands in its place: "${k.kept?.words.join('", "')}"`, `after Done the page shows ${JSON.stringify(k.kept)} and the week is ${k.week}`);
      check(k.kept && k.kept.top >= k.ceiling && k.kept.bottom <= k.floor && apart(k.kept, k.pill) && k.kept.linkHit, "whole between the bars, clear of the Testers mark, its way back under the finger", `the card stands at ${JSON.stringify(k.kept)}, the bars at ${k.ceiling} and ${k.floor}`);
      await still(page, "year-3-kept");
      await page.close();
      page = await today(ctx, on(withPage));
      const kept = await card(page);
      check(!kept.step && kept.kept?.[0] === "Day 4 of 7, kept" && kept.kept[1] === "Tomorrow: Pray with the Fathers", `Today says the day is kept: "${kept.kept?.join('", "')}"`, `Today shows ${JSON.stringify(kept)}`);
    }
    await ctx.close();
  }

  if (without == null) console.log("    (every day of the coming year has a lead with a page: the calendar's own day is not walked)");
  else {
    // The calendar's own day (the owner's "Fix all 3" of 2026-11-23: "Church's year on a day with
    // no saint page: the calendar gets "Done for today" at its end").
    const day = ahead(without);
    const ctx = await reader({ ...PRACTICING, ...weekAt(3), ...ON }, { scale: STILLS ? 2 : 1 });
    let page = await today(ctx, on(without));
    const c = await card(page);
    if (c.step?.[1] !== "The Church's year" || c.step.length !== 2 || c.href?.replace(/\/$/, "") !== CALENDAR) fault(`on ${day}, a day whose lead has no page, the step is ${JSON.stringify(c.step)} (${c.href}), not the calendar`);
    else {
      ok(`on a day whose lead has no page in the app (${day}) the step is the calendar, under its own line`);
      await begin(page);
      await page.waitForTimeout(3000);
      const head = await measure(page);
      check(head.path.replace(/\/$/, "") === CALENDAR && /"at":3/.test(head.week ?? ""), "Begin opened the calendar, and opening kept nothing: the day waits for the reader's own Done", `Begin opened ${head.path} and the week is ${head.week}`);
      check(!head.done || head.done.top > 844, "Done does not stand on the first screen", `Done stands at ${head.done?.top} as the calendar opens`);
      await toEnd(page);
      const m = await measure(page);
      check(m.mark?.words === "Your first week · 4 of 7" && m.done?.words === "Done for today" && m.done.top >= m.ceiling && m.done.bottom <= m.floor && apart(m.done, m.pill), `at the calendar's end, after its closing prayer, the week's line and Done stand whole between the bars, clear of the Testers mark (${m.mark?.top} to ${m.done?.bottom})`, `the calendar ends on ${JSON.stringify(m.mark)} and ${JSON.stringify(m.done)}, the bars at ${m.ceiling} and ${m.floor}, the Testers mark ${JSON.stringify(m.pill)}`);
      check(m.after === 0 && !m.fixed, "nothing of the page follows it, and nothing of it is fixed over the page", `after the end stand ${m.after} things; fixed: ${m.fixed}`);
      await still(page, "calendar-1-done");
      await tap(page, "[data-day-done]");
      await page.waitForTimeout(1600);
      const k = await measure(page);
      check(k.kept?.words[0] === "Day 4 of 7, kept" && k.kept.words[1] === "Tomorrow: Pray with the Fathers" && keptOn(4, day).test(k.week ?? ""), `Done keeps the day, and the week's card stands in its place: "${k.kept?.words.join('", "')}"`, `after Done the calendar shows ${JSON.stringify(k.kept)} and the week is ${k.week}`);
      check(k.kept && k.kept.top >= k.ceiling && k.kept.bottom <= k.floor && apart(k.kept, k.pill) && k.kept.linkHit, "whole between the bars, clear of the Testers mark, its way back under the finger", `the card stands at ${JSON.stringify(k.kept)}, the bars at ${k.ceiling} and ${k.floor}`);
      await still(page, "calendar-2-kept");
      await page.close();
      page = await today(ctx, on(without));
      const kept = await card(page);
      check(!kept.step && kept.kept?.[0] === "Day 4 of 7, kept" && kept.kept[1] === "Tomorrow: Pray with the Fathers", `Today says the day is kept: "${kept.kept?.join('", "')}"`, `Today shows ${JSON.stringify(kept)}`);
    }
    await ctx.close();
    if (!LIT) {
      // With the frame off, on the same day: as every reader has it.
      const plainCtx = await reader({ ...PRACTICING, ...weekAt(3) });
      const plainPage = await today(plainCtx, on(without));
      await begin(plainPage);
      await plainPage.waitForTimeout(3000);
      const m = await ownEndPage(plainPage);
      check(m.path.replace(/\/$/, "") === CALENDAR && keptOn(4, day).test(m.kept ?? "") && !m.frame && !m.week, "with the frame off, on that day, opening the calendar took the step and the calendar wears nothing of the week", `with the frame off the page is ${m.path}, the week ${m.kept}, the frame: ${m.frame}, the week's words: ${m.week}`);
      await plainCtx.close();
    } else unwalked("the calendar's day, opened with the frame off");
  }
}

await browser.close();
console.log(faults ? `\nthe day's frame: ${faults} fault${faults === 1 ? "" : "s"}` : "\nthe day's frame: a day is kept by Done at the end of its page, or by its page's own end or act, and ends on tomorrow");
process.exit(faults ? 1 : 0);
