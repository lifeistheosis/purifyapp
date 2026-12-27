// A reader's hand on Job's page: opens a part by touch and by key, with motion and without, goes into a chapter and comes back.
//
//   node docs/plans/v2.1/suggestions/notes/75-theology-computer/hand.mjs <port>
//
// As it should be: the name tapped moves 0 px, no part changes column, the ring is seen, and after chapter 39 the page
// stands where it stood with the part still open.
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const port = process.argv[2];
/** How far the reader is, as the app keeps it: five chapters walked, two of them with a line in the ledger. WALK in the environment takes its place. */
const WALK = process.env.WALK ?? JSON.stringify({ v: 1, done: { 1: 1766000000000, 2: 1766100000000, 3: 1766200000000, 4: 1766300000000, 5: 1766400000000 }, opened: [], ledger: { 1: { text: "He prayed for his children before anything went wrong.", at: 1766000000000 }, 3: { text: "I can say the hard things to God too.", at: 1766200000000 } }, days: ["2026-12-25", "2026-12-26", "2026-12-27"], last: 6 });
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const open = async (w, h, { still = false, walk = WALK } = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 768, hasTouch: w < 768, reducedMotion: still ? "reduce" : "no-preference" });
  await ctx.addInitScript((walk) => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify.motion.notice", "1"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); if (walk && !localStorage.getItem("purify:walk:job")) localStorage.setItem("purify:walk:job", walk); }, walk);
  const p = await ctx.newPage(); const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|supabase|ERR_/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await p.goto(`http://localhost:${port}/walkthroughs/job`, { waitUntil: "load" });
  await p.waitForTimeout(1200);
  return { ctx, p, errors };
};
const tops = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll(".wk-part")].map((e) => [e.querySelector("h2").textContent.trim().split("  ")[0].slice(0, 22), [Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().top + scrollY), e.hasAttribute("data-open")]])));
const door = (p, name) => p.locator(".wk-part-door", { hasText: name });
await Promise.all([
  (async () => { // a phone, by touch, with motion
    const { ctx, p, errors } = await open(390, 844);
    const d = door(p, "The voice from");
    await d.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
    const y0 = await d.evaluate((e) => e.getBoundingClientRect().top);
    await d.tap();
    const frames = []; for (let i = 0; i < 14; i++) { frames.push(await p.evaluate(() => { const e = [...document.querySelectorAll(".wk-part")].at(-1); return Math.round(e.getBoundingClientRect().top); })); await p.waitForTimeout(30); }
    await p.waitForTimeout(500);
    const y1 = await d.evaluate((e) => e.getBoundingClientRect().top);
    console.log("phone tap: open", await d.getAttribute("aria-expanded"), "| the tapped name moved", Math.round(y1 - y0), "px | the part under it went", frames.join(" "), errors);
    // into a chapter of it and back
    const y2 = await p.evaluate(() => scrollY);
    await p.locator('a[href="/walkthroughs/job/39"]').tap();
    await p.waitForURL("**/job/39", { timeout: 20000 }); await p.waitForTimeout(1500);
    await p.goBack(); await p.waitForURL("**/walkthroughs/job", { timeout: 20000 }); await p.waitForTimeout(1500);
    console.log("back from 39: scroll was", y2, "now", await p.evaluate(() => scrollY), "| still open:", await door(p, "The voice from").getAttribute("aria-expanded"), errors);
    await ctx.close();
  })(),
  (async () => { // a computer, by keyboard, with motion: nothing tapped changes column
    const { ctx, p, errors } = await open(1440, 900);
    const before = await tops(p);
    await door(p, "The second round").focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(900);
    const after = await tops(p);
    const moved = Object.keys(before).filter((k) => before[k][0] !== after[k][0]);
    console.log("computer Enter: opened", after[Object.keys(after).find((k) => k.startsWith("The second"))]?.[2], "| parts that changed column:", moved.length, "| ring:", await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} | shadow ${s.boxShadow.slice(0, 60)}`; }), errors);
    await p.keyboard.press("Space"); await p.waitForTimeout(700);
    console.log("computer Space closes:", !(await tops(p))[Object.keys(after).find((k) => k.startsWith("The second"))]?.[2]);
    await p.keyboard.press("Tab"); console.log("Tab after a closed part goes to:", await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 40)));
    await ctx.close();
  })(),
  (async () => { // a phone, still
    const { ctx, p, errors } = await open(390, 844, { still: true });
    const d = door(p, "Elius speaks"); await d.scrollIntoViewIfNeeded(); await d.tap(); await p.waitForTimeout(60);
    console.log("still: open", await d.getAttribute("aria-expanded"), "| motions running:", await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length), errors);
    // close the part in hand by hand
    await door(p, "The first round").scrollIntoViewIfNeeded(); await door(p, "The first round").tap(); await p.waitForTimeout(100);
    console.log("the part in hand, tapped: open", await door(p, "The first round").getAttribute("aria-expanded"), "| its line is back:", await p.locator("text=Eliphaz begins by praising Job").isVisible());
    await ctx.close();
  })(),
]);
await b.close();
