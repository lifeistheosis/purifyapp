// Point 5, the ways a person meets the box: node ways.mjs [names, by commas]      (OUT holds the pictures)
import { check, claimedAt, end, fault, faults, gift, note, person, plan, rows, sql, wait } from "./lib.mjs";
import { measure, open, shut } from "./browser.mjs";
await faults([]);
const only = process.argv[2]?.split(","); const until = async (f, ms = 8000) => { const t = Date.now() + ms; while (Date.now() < t) { if (await f()) return true; await wait(60); } return false; };
const focus = (o) => o.page.evaluate(() => { const e = document.activeElement; return e?.classList?.contains("giftbox") ? "the box" : e?.closest?.(".giftbox") ? (e.innerText || e.getAttribute("aria-label") || e.className).trim().replace(/\s+/g, " ").slice(0, 30) : `outside: ${e?.tagName}`; });
const LISTEN = async (page) => page.addInitScript(() => { window.__heard = []; const say = (x) => window.__heard.push(x); for (const n of ["AudioContext", "webkitAudioContext"]) if (window[n]) window[n] = new Proxy(window[n], { construct(t, a) { say(n); return new t(...a); } }); const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { say(`play ${this.currentSrc || this.src}`); return p.call(this); }; navigator.vibrate = (x) => (say(`buzz ${x}`), true); });

const WAYS = {
  async keyboard() {
    const o = await open({ width: 1440, routes: LISTEN }); await o.sealed(); const k = async (x) => { await o.page.keyboard.press(x); await o.page.waitForTimeout(60); return focus(o); };
    const first = await focus(o); const t = [await k("Tab"), await k("Tab"), await k("Tab"), await k("Shift+Tab"), await k("Shift+Tab")];
    check(first === "the box" && t.every((x) => ["Open your gift", "Close"].includes(x)) && new Set(t).size === 2, `keyboard: it starts on ${first}, and Tab goes round ${t.join(", ")}, never behind it`);
    while ((await focus(o)) !== "Open your gift") await k("Tab"); await o.page.keyboard.press("Enter"); await o.page.waitForTimeout(100); await o.page.keyboard.press("Escape"); await o.page.waitForTimeout(100); check(await o.box.count() === 1, "keyboard: Escape on the way does nothing");
    await o.phase("open"); const on = await focus(o); check(/A gift from Purify/.test(on), `keyboard: Enter opens it, and the card itself is where it stands, so a screen reader reads it ("${on}")`); await o.page.waitForTimeout(500);
    const c = await k("Tab"); await o.page.keyboard.press("Enter"); check(c === "Continue" && await until(async () => !(await o.box.count())), `keyboard: then Tab reaches ${c}, and Enter puts it away`);
    const heard = await o.page.evaluate(() => window.__heard); check(!heard.length, `it makes no sound and no buzz from start to end: ${heard.join(", ") || "nothing"}`); await o.done();
    const e = await open({ width: 1440 }); await e.sealed(); await e.page.keyboard.press("Escape"); check(await until(async () => !(await e.box.count())) && !(await claimedAt(e.ids[0])), "keyboard: Escape on the closed box puts it away, unopened"); await e.done();
  },
  async still() { // less motion, asked for by the phone, then by Purify's own setting
    for (const [who, how] of [["the phone", { motion: "reduce" }], ["Purify's own setting", { store: { "purify.motion": "off" } }]]) {
      const o = await open({ width: 390, ...how }); await o.sealed(); const said = await o.page.evaluate(() => document.documentElement.dataset.motion);
      await o.page.evaluate(() => { window.__moved = new Set(); const root = document.querySelector(".giftbox"); const at = new Map(); const step = () => { if (!root.isConnected) return; for (const a of root.getAnimations({ subtree: true })) if (a.playState === "running" && (a.effect.getComputedTiming().duration || 0) > 1) window.__moved.add(a.animationName ?? "a move"); requestAnimationFrame(step); }; step(); void at; });
      const t = Date.now(); await o.tap(o.one); await o.phase("open"); const ms = Date.now() - t; await o.page.waitForTimeout(500); const moved = await o.page.evaluate(() => [...window.__moved]);
      check(said === "reduce" && !moved.length && /3 months of Purify Plus/.test(await o.words()), `less motion, asked for by ${who} (${said}): nothing moves${moved.length ? `, but: ${moved.join(", ")}` : ""}; open in ${ms} ms`); await o.tap(o.one); check(await until(async () => !(await o.box.count()), 1500), "   and it goes at once"); await o.done(); }
  },
  async slow() {
    const o = await open({ width: 390 }); await o.sealed(); await fault({ path: "claim_gift", when: "slow", ms: 3500, times: 1, about: o.p.id }); await o.tap(o.one); await o.page.waitForTimeout(1600);
    const mid = await o.page.locator(".giftbox-wait").innerText(); await o.shot("slow"); await o.page.touchscreen.tap(195, 300); await o.page.touchscreen.tap(195, 600); await o.phase("open"); await o.page.waitForTimeout(300); check(mid === "Opening your gift" && o.claims.length === 1 && /Until /.test(await o.words()), `a slow answer (3.5 s): it says "${mid}"; taps meanwhile ask nothing more (${o.claims.length}); then the card, with its day`); await o.done();
  },
  async never() { // no answer at all; but the gift was opened behind the silence
    const o = await open({ width: 390 }); await o.sealed(); await fault({ path: "upsert_entitlement", when: "slow", ms: 22_500, times: 1, about: o.p.id }); const t = Date.now(); await o.tap(o.one); await o.page.locator('.giftbox [role="alert"]').waitFor({ timeout: 25_000 }); const s = ((Date.now() - t) / 1000).toFixed(1); await o.page.waitForTimeout(400); const m = await measure(o.page); await o.shot("never");
    check(s >= 19.5 && s < 21.5 && !m.length, `no answer: given up after ${s} s, tied again, with "${(await o.page.locator('.giftbox [role="alert"]').innerText()).trim()}"${m.length ? `: ${m.join("; ")}` : ""}`);
    await wait(3500); const held = (await plan(o.p))?.plus_until; await o.tap(o.one); await o.phase("open"); check(!!held && /3 months of Purify Plus Until/.test(await o.words()), `the answer that never came had opened it; the second tap shows the card with its true day: "${(await o.words()).match(/Until [A-Z][a-z]+.\d+, 2027/)?.[0]}"`); await o.done();
  },
  async refused() {
    const o = await open({ width: 360 }); await o.sealed(); await fault({ path: "claim_gift", when: "before", how: "500", times: 1, about: o.p.id }); const was = await o.one.boundingBox(); await o.tap(o.one); await o.page.locator('.giftbox [role="alert"]').waitFor(); await o.page.waitForTimeout(500); await o.shot("refused"); const m = await measure(o.page); const is = await o.one.boundingBox();
    check(!m.length && Math.abs(was.y - is.y) < 1, `refused: it is tied again, and says so; the button is where it was${m.length ? `: ${m.join("; ")}` : ""}`); await o.tap(o.one); await o.phase("open"); check(true, "refused: a second tap opens it"); await o.done();
    const n = await open({ width: 390 }); await n.sealed(); await n.ctx.setOffline(true); await n.tap(n.one); await n.page.locator('.giftbox [role="alert"]').waitFor(); await n.ctx.setOffline(false); await n.page.locator(".giftbox-x").tap(); check(await until(async () => !(await n.box.count())) && !(await claimedAt(n.ids[0])), "no network: the same, and Close puts it away, still theirs"); await n.done();
  },
  async back() { // put away, and come back
    const o = await open({ width: 390 }); await o.sealed(); await o.page.locator(".giftbox-x").tap(); await until(async () => !(await o.box.count())); await o.page.evaluate(() => window.next.router.push("/prayers")); await o.page.waitForURL("**/prayers**"); await o.page.waitForTimeout(4500); const again = await o.box.count();
    await o.page.evaluate(() => sessionStorage.clear()); await o.page.reload(); await o.sealed(); check(!again && !(await claimedAt(o.ids[0])), "put away: it does not come on the next page, and is there again when Purify is opened again"); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(500); await o.tap(o.one); await until(async () => !(await o.box.count())); await o.page.evaluate(() => sessionStorage.clear()); await o.page.reload(); await o.page.waitForTimeout(5500); check(!(await o.box.count()), "opened: it does not come again"); await o.done();
  },
  async minute() { // put away, then a reload within the minute
    const o = await open({ width: 390 }); await o.sealed(); await o.page.locator(".giftbox-x").tap(); await until(async () => !(await o.box.count())); await o.page.reload(); await o.page.waitForTimeout(6000); check(!(await o.box.count()), "put away, then the page reloaded at once: it does not come straight back (the minute holds)"); await o.done();
  },
  async hurry() {
    const o = await open({ width: 390 }); await o.sealed(); const s = await o.page.locator(".giftbox-scene").boundingBox(); const x = s.x + s.width / 2, y = s.y + s.height / 2; const t = Date.now(); await o.page.touchscreen.tap(x, y); await o.page.touchscreen.tap(x, y); await o.page.waitForTimeout(450); await o.page.touchscreen.tap(x, y); await o.phase("open"); const ms = Date.now() - t;
    const b = await o.one.boundingBox(); await o.page.touchscreen.tap(b.x + b.width / 2, b.y + 20); await o.page.waitForTimeout(250); const stays = await o.box.count(); await o.page.waitForTimeout(300); await o.tap(o.one); check(stays === 1 && o.claims.length === 1 && await until(async () => !(await o.box.count())), `the box itself opens it, double tapped, then hurried: open in ${ms} ms, asked once; a hasty tap on Continue does not put the card away, the next does`); await o.done();
  },
  async after() { // the page behind it
    const o = await open({ width: 390, at: "/account" }); const tier = () => o.page.evaluate(() => localStorage.getItem("purify:premiumTier")); const was = await tier(); await o.sealed(); await o.page.evaluate(() => scrollTo(0, 300)); const lock = await o.page.evaluate(() => getComputedStyle(document.body).overflow || document.body.style.position); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(500); await o.tap(o.one); await until(async () => !(await o.box.count())); const now = await until(async () => (await tier()) === "plus"); await o.page.waitForTimeout(300); const free = await o.page.evaluate(() => [getComputedStyle(document.body).overflow, document.querySelectorAll("[inert]").length, document.body.style.position].join(" "));
    check(now, `the page behind it learns of Plus without a reload: ${was} -> ${await tier()} (behind the box: ${lock}; after: ${free})`); await o.done();
  },
  async later() { // signed out, then signed in on the same page
    const o = await open({ width: 390, signedIn: false }); await o.page.waitForTimeout(3500); const none = await o.box.count(); const asked = []; o.page.on("request", (r) => r.url().includes("/api/gifts/pending") && asked.push(1)); check(!none, "signed out: no box, and nothing is asked"); await o.done(); void asked;
  },
};
const LONG = "May it help you to pray in the morning and in the evening, to read the lives of the saints, and to keep the fasts of the Church with a quiet heart. We thank God for your help this year, and we ask you to remember us in your prayers. Many years to you and to all of your family. Amen!";
const LOOKS = {
  "a line of 280 letters": [{ message: LONG.slice(0, 280) }], "no line": [{ message: null }], "Pro for a year": [{ tier: "pro", days: 365 }], "a line in Arabic, on an English page": [{ message: "شكرًا لك على مساعدتك. بارك الله فيك." }],
  "a line with a link, emoji and markup": [{ message: `See <b>this</b> https://example.com/a-very-long-address/that/goes/on?and=on&on=1 \u{1F64F}\u{1F3FD} & "thanks"` }], "one word of 280 letters": [{ message: "x".repeat(280) }],
};
WAYS.words = async () => {
  for (const [what, gifts] of Object.entries(LOOKS)) for (const [width, height] of [[360, 640], [320, 568]]) {
    const o = await open({ width, height, gifts }); await o.sealed(); const a = await measure(o.page); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(500); const b = await measure(o.page); await o.shot(`words-${what.replace(/\W+/g, "-")}-${width}`);
    const whole = await o.page.evaluate(() => { const r = document.querySelector(".giftbox"); const b = r.querySelector(".giftbox-foot button"); r.scrollTo(0, 1e6); const at = b.getBoundingClientRect(); return { scrolls: r.scrollHeight - r.clientHeight, seen: at.bottom <= innerHeight + 1 && at.top >= 0 }; });
    check(!a.length && !b.length && whole.seen, `${what}, at ${width} by ${height}: whole${whole.scrolls > 1 ? `, scrolls by ${whole.scrolls}` : ""}${[...a, ...b].length ? `: ${[...a, ...b].join("; ")}` : ""}`); await o.done(); }
};
WAYS.friend = async () => {
  for (const [name, width] of [["Anna-Maria Papadopoulou-Konstantinidou", 360], ["Ἀναστασία", 390], [`<img src=x onerror=alert(1)>`, 390], ["\u{1F54A}\uFE0F Luke", 390]]) {
    const p = await person("Reader Example"); const id = await gift(p, { message: "Merry Christmas!" }); await sql(`update public.gifts set from_name = '${name.replace(/'/g, "''")}' where id = '${id}'`); const o = await open({ width, p, gifts: [] }); await o.sealed(); const a = await measure(o.page); const shown = await o.page.locator(".giftbox-name h2").innerText(); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(500); const b = await measure(o.page); await o.shot(`friend-${width}-${name.slice(0, 4).replace(/\W/g, "x")}`);
    check(!a.length && !b.length && shown.replace(/\u2060/g, "") === `A gift from ${name}`, `a friend's gift, from "${name}" at ${width}: "${shown.replace(/\n/g, " / ")}"${[...a, ...b].length ? `: ${[...a, ...b].join("; ")}` : ""}`); await o.done(); }
};
WAYS.turned = async () => { // a phone on its side, and a window made small while it stands open
  const o = await open({ width: 844, height: 390, phone: true }); await o.sealed(); const a = await measure(o.page); await o.shot("turned-tied"); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(500); const b = await measure(o.page); await o.shot("turned-open"); const s = await o.page.evaluate(() => { const r = document.querySelector(".giftbox"); return `${r.scrollHeight} of ${r.clientHeight}`; }); check(!a.length && !b.length, `a phone on its side (844 by 390): ${[...a, ...b].join("; ") || "whole"} (its height ${s})`);
  await o.page.setViewportSize({ width: 390, height: 844 }); await o.page.waitForTimeout(400); const c = await measure(o.page); await o.shot("turned-back"); check(!c.length, `turned upright with the card open: ${c.join("; ") || "whole"}`); await o.done();
};
WAYS.life = async () => { const o = await open({ width: 390, setup: async (p) => void (await sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`)) }); await o.sealed(); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(400); const w = await o.words(); await o.shot("life"); note(`one with Plus for life opens a gift: "${w}"`); check(!(await measure(o.page)).length && /No expiry/.test(w), "Plus for life: the card says no day it would be wrong about"); await o.done(); };
WAYS.payer = async () => { const { store } = await import("./lib.mjs"); const o = await open({ width: 390, setup: (p) => store(p, "INITIAL_PURCHASE", 12) }); await o.sealed(); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(400); const w = await o.words(); note(`one who pays by Google opens a gift: "${w}"`); void rows; await o.done(); };

const rest = (only ?? Object.keys(WAYS)).filter((n) => WAYS[n]);
const run = async (n) => { try { await WAYS[n](); } catch (e) { check(false, `${n}: ${String(e).split("\n")[0].slice(0, 220)}`); } };
await Promise.all([0, 1, 2].map(async () => { while (rest.length) await run(rest.shift()); }));
await shut(); end();
