#!/usr/bin/env node
// Every way a reader can take the gift's box, tapped in the built app: a made-up reader, a made-up gift, and every
// answer given here (app.mjs beside this file). It fails if one of them does.
//
//   node docs/plans/v2.1/gift-box/walk.mjs [part, by commas]        OUT=<folder> keeps a picture of each
//   node docs/plans/v2.1/gift-box/walk.mjs real                     its speed, alone and on a quiet machine
import { browser, button, go, phase, printed, waiting } from "./app.mjs";

const OUT = process.env.OUT;
const results = [];
const say = (ok, words) => {
  results.push(Boolean(ok));
  console.log(`${ok ? "pass" : "FAIL"}  ${words}`);
};
const shot = (page, name) => (OUT ? page.screenshot({ path: `${OUT}/walk-${name}.png` }) : null);
const box = (page) => page.locator(".giftbox").count();
const at = (page) => page.locator(".giftbox").getAttribute("data-phase");
const words = async (page, what = ".giftbox") => (await page.locator(what).first().innerText()).replace(/\s+/g, " ").trim();
const gone = (page) => page.locator(".giftbox").waitFor({ state: "detached", timeout: 5000 }).then(() => true, () => false);
const free = (page) => page.evaluate(() => document.body.dataset.overlayOpen === undefined && getComputedStyle(document.body).overflow !== "hidden");
const focus = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.innerText?.slice(0, 30).replace(/\s+/g, " ") || document.activeElement?.className);
/** What moves inside the box now. */
const moving = (page) => page.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.closest?.(".giftbox") && a.playState === "running").length);

const parts = {
  async opens() {
    const o = await waiting({ scale: 1 });
    say((await words(o.page, ".giftbox h2")) === "A gift from Purify", "it comes over Today by itself, and says who gave it");
    say((await words(o.page, ".giftbox-foot")) === "Open your gift" && (await o.page.locator(".giftbox button").count()) === 2, "one button, and the way out");
    await o.page.waitForTimeout(700);
    await shot(o.page, "tied");
    await button(o.page).tap();
    await phase(o.page, "open");
    await o.page.waitForTimeout(300);
    const said = await words(o.page);
    for (const w of ["A gift from Purify", "3 months of Purify Plus", "Until March 26, 2027", "Thank you for your help. God bless you.", "Nothing is charged for it, now or later.", "Continue"]) say(said.replace(/\u00a0/g, " ").includes(w), `the card says "${w}"`);
    say(o.seen.claims.length === 1, "it was asked for once");
    say((await focus(o.page)).startsWith("A gift from Purify"), "a screen reader is on the card");
    await shot(o.page, "open");
    await button(o.page).tap();
    say((await gone(o.page)) && (await free(o.page)), "Continue puts it away, and the page is free again");
    await go(o.page, "/bible/");
    await o.page.waitForTimeout(3500);
    say(!(await box(o.page)) && o.seen.asked === 1, "it does not come again");
    say(!o.page.faults.length, `no fault on the page ${o.page.faults.join(" ")}`);
    await o.ctx.close();
  },
  async left() {
    const o = await waiting({ scale: 1 });
    await o.page.waitForTimeout(600);
    await o.page.getByRole("button", { name: "Close" }).tap();
    say((await gone(o.page)) && (await free(o.page)) && !o.seen.claims.length, "the cross puts it away, unopened and not asked for");
    await o.page.goto("https://localhost/", { waitUntil: "load" });
    await phase(o.page, "sealed", 25_000);
    say(true, "the next time the app opens it is there again");
    await o.page.keyboard.press("Escape");
    say((await gone(o.page)) && !o.seen.claims.length, "Escape puts it away too");
    await o.ctx.close();
  },
  async hurried() {
    const o = await waiting({ scale: 1 });
    await o.page.waitForTimeout(600);
    // A tap on the box itself, then the second tap of a double tap, then one more.
    await o.page.locator(".giftbox-lid-top").tap({ position: { x: 60, y: 60 } });
    await phase(o.page, "untied");
    const t0 = Date.now();
    await o.page.touchscreen.tap(195, 420);
    say((await at(o.page)) === "untied", "the box itself opens it, and a double tap does not skip the opening");
    await o.page.waitForTimeout(Math.max(0, 430 - (Date.now() - t0)));
    await o.page.touchscreen.tap(195, 420);
    await phase(o.page, "open", 400).then(() => say(true, `a tap on the way goes straight to the card (${Date.now() - t0} ms)`), async () => say(false, `a tap on the way did not hurry it: ${await at(o.page)}`));
    say(o.seen.claims.length === 1, "it was asked for once");
    await o.ctx.close();
    // The same place tapped again as Continue comes there, and once more at once.
    const h = await waiting({ scale: 1 });
    await h.page.waitForTimeout(600);
    const b = await button(h.page).boundingBox();
    const again = () => h.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await again();
    await h.page.waitForFunction(() => Number(getComputedStyle(document.querySelector(".giftbox-next") ?? document.head).opacity) > 0.3 && document.querySelector(".giftbox-next"), null, { polling: "raf" });
    say((await at(h.page)) === "lifting", "Continue comes before all is still");
    await again();
    await phase(h.page, "open", 200);
    await again();
    await h.page.waitForTimeout(450);
    say((await box(h.page)) === 1 && (await at(h.page)) === "open", "a tap on it as it comes brings the card, and two do not put it away unread");
    await again();
    say(await gone(h.page), "then it goes on");
    await h.ctx.close();
  },
  async slow() {
    const o = await waiting({ scale: 1, claim: { after: 2500, ok: true } });
    await o.page.waitForTimeout(600);
    await button(o.page).tap();
    await o.page.waitForTimeout(1600);
    say((await at(o.page)) === "untied" && /Opening your gift/.test(await words(o.page, ".giftbox-foot")), `a slow answer: the lid waits, and it says "${await words(o.page, ".giftbox-wait")}"`);
    say((await o.page.getByText(/^Until/).evaluate((e) => getComputedStyle(e).visibility)) === "hidden", "no day stands on the card before it is known");
    await shot(o.page, "slow");
    await o.page.keyboard.press("Escape");
    say(await box(o.page), "Escape on the way does nothing");
    await phase(o.page, "open");
    say((await words(o.page)).replace(/\u00a0/g, " ").includes("Until March 26, 2027"), "then it opens");
    await o.ctx.close();
  },
  async failed() {
    const claim = { after: 60, ok: false };
    const o = await waiting({ scale: 1, claim });
    await o.page.waitForTimeout(600);
    await button(o.page).tap();
    await o.page.getByRole("alert").filter({ hasText: "again" }).waitFor({ timeout: 5000 });
    await o.page.waitForTimeout(400);
    say((await at(o.page)) === "sealed" && (await button(o.page).isEnabled()), `no answer: the cord is on it again, and it says "${await words(o.page, '.giftbox [role="alert"]')}"`);
    say(await o.page.getByRole("button", { name: "Close" }).isVisible(), "and the way out is there again");
    await shot(o.page, "failed");
    claim.ok = true;
    await button(o.page).tap();
    await phase(o.page, "open");
    say(o.seen.claims.length === 2, "the second try opens it");
    await o.ctx.close();
  },
  async silent() {
    const o = await waiting({ scale: 1, claim: { after: 3_600_000, ok: true } });
    await o.page.waitForTimeout(600);
    await button(o.page).tap();
    await o.page.waitForTimeout(1000);
    await o.page.clock.runFor(21_000);
    await o.page.waitForTimeout(300);
    say((await at(o.page)) === "sealed" && (await o.page.locator('.giftbox [role="alert"]').count()) === 1, "a network that never answers: after 20 seconds the box is tied again, and says to try again");
    await o.ctx.close();
  },
  async keyboard() {
    const o = await waiting({ scale: 1, width: 1280, height: 800, touch: false });
    await o.page.waitForTimeout(600);
    const stops = [];
    for (let i = 0; i < 3; i++) {
      await o.page.keyboard.press("Tab");
      stops.push(await focus(o.page));
    }
    say(new Set(stops).size === 2 && stops[0] === stops[2], `Tab stays in it: ${stops.join(", ")}`);
    await button(o.page).focus();
    // Whoever stands on the button stays inside the box all the way: a frame outside it, and Tab would go to the page behind.
    await o.page.evaluate(() => {
      window.__out = 0;
      const see = () => {
        if (!document.activeElement?.closest(".giftbox")) window.__out++;
        if (document.querySelector(".giftbox")?.dataset.phase !== "open") requestAnimationFrame(see);
      };
      see();
    });
    await o.page.keyboard.press("Enter");
    await phase(o.page, "open");
    say((await o.page.evaluate(() => window.__out)) === 0, "the keyboard is inside the box all the while");
    await o.page.keyboard.press("Tab");
    say((await focus(o.page)) === "Continue", "Enter opens it, and Tab then goes to Continue");
    // Not at once: a tap or a key in the first moments never puts it away unread.
    await o.page.waitForTimeout(400);
    await o.page.keyboard.press("Enter");
    say((await gone(o.page)) && (await free(o.page)), "Enter puts it away");
    await o.ctx.close();
    const claim = { after: 60, ok: false };
    const f = await waiting({ scale: 1, width: 1280, height: 800, touch: false, claim });
    await f.page.waitForTimeout(600);
    await button(f.page).focus();
    await f.page.keyboard.press("Enter");
    await f.page.locator('.giftbox [role="alert"]').waitFor();
    say((await focus(f.page)) === "Open your gift", "it did not open: the keyboard is still on the button");
    claim.ok = true;
    await f.page.keyboard.press("Enter");
    await phase(f.page, "open");
    say(f.seen.claims.length === 2, "and Enter tries again");
    await f.ctx.close();
  },
  async still() {
    const o = await waiting({ scale: 1, motion: "reduce", claim: { after: 700, ok: true } });
    say((await moving(o.page)) === 0, "less motion asked for: it does not arrive in steps");
    await button(o.page).tap();
    await o.page.waitForTimeout(250);
    say((await at(o.page)) === "sealed" && (await moving(o.page)) === 0, "nothing is untied and nothing lifts while it is asked for");
    await phase(o.page, "open");
    say((await moving(o.page)) === 0, "the open box takes its place at once");
    await o.ctx.close();
  },
  /** The printed card's page: the tap there opens the box, which opens by itself. */
  async printed() {
    const o = await printed({ scale: 1 });
    await o.page.waitForTimeout(700);
    const first = o.page.getByRole("button", { name: "Open your gift" });
    await shot(o.page, "printed");
    await first.tap();
    await phase(o.page, "sealed");
    const t0 = Date.now();
    say(await o.page.locator(".giftbox-open").evaluate((b) => b.getAttribute("aria-disabled") === "true" && getComputedStyle(b).opacity === "0"), "the printed card: no second button to press");
    await phase(o.page, "open");
    say(o.seen.redeemed === 1 && o.seen.claims.length === 1, `it opens by itself (${((Date.now() - t0) / 1000).toFixed(1)} s from its arrival)`);
    say(/A gift from Maria/.test(await words(o.page)) && /1.year of Purify.Plus/.test(await words(o.page)), "and says who gave it");
    // From here to Today: the box stays until Today is there. (While the app's own page switch plays, a point answers <body>.)
    await o.page.evaluate(() => {
      window.__over = [];
      const see = () => {
        const g = document.querySelector(".giftbox");
        for (const [x, y] of g ? [[195, 20], [195, 420], [60, innerHeight - 20], [330, innerHeight - 20]] : []) {
          const e = document.elementFromPoint(x, y);
          if (e && e !== document.body && e !== document.documentElement && !g.contains(e)) window.__over.push([x, y, e.className]);
        }
        requestAnimationFrame(see);
      };
      see();
    });
    await o.page.waitForTimeout(400);
    await button(o.page).tap();
    await o.page.waitForFunction(() => location.pathname === "/", null, { timeout: 10_000 });
    say(await gone(o.page), "Continue goes on to Today");
    const over = await o.page.evaluate(() => window.__over);
    say(!over.length, `nothing stood over it on the way ${JSON.stringify(over.slice(0, 3))}`);
    await o.page.waitForTimeout(3500);
    say(!(await box(o.page)) && (await free(o.page)), "and Today is free, with no second box");
    await shot(o.page, "printed-after");
    await o.ctx.close();
  },
  /** In real time, on this processor and on one slowed four times. Every other part may share the machine; this may not. */
  async real() {
    for (const slow of [1, 4]) {
      const o = await waiting({});
      await o.page.waitForTimeout(900);
      const cdp = await o.ctx.newCDPSession(o.page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
      await o.page.evaluate(() => {
        window.__at = [];
        const tick = (t) => {
          window.__at.push([t, document.querySelector(".giftbox").dataset.phase]);
          requestAnimationFrame(tick);
        };
        document.querySelector(".giftbox-open").addEventListener("click", () => requestAnimationFrame(tick), { capture: true, once: true });
      });
      await button(o.page).tap();
      await phase(o.page, "open");
      await o.page.waitForTimeout(100);
      const seen = await o.page.evaluate(() => window.__at);
      const took = seen.find(([, p]) => p === "open")[0] - seen[0][0];
      const gaps = seen.slice(1).map(([t], i) => t - seen[i][0]);
      say(took < 1700 && Math.max(...gaps) < 60, `${slow === 1 ? "this processor" : "four times slower"}: from the tap to rest ${Math.round(took)} ms, ${seen.length} frames, the longest ${Math.round(Math.max(...gaps))} ms, ${gaps.filter((g) => g > 25).length} late`);
      await o.ctx.close();
    }
  },
};

try {
  const list = process.argv[2] ? process.argv[2].split(",") : Object.keys(parts).filter((n) => n !== "real");
  const queue = [...list];
  await Promise.all(
    [0, 1, 2].map(async () => {
      while (queue.length) {
        const n = queue.shift();
        await parts[n]().catch((e) => say(false, `${n}: ${String(e).slice(0, 300)}`));
      }
    }),
  );
} finally {
  await browser.close();
}
console.log(`\n${results.filter(Boolean).length} of ${results.length}`);
process.exit(results.every(Boolean) ? 0 : 1);
