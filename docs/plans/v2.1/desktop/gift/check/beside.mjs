// Point 5, beside the other windows: never two at once, seen on every change of the page, not only when I look.
//   node beside.mjs [names, by commas]
import { check, claimedAt, end, note, sql, wait } from "./lib.mjs";
import { open, shut } from "./browser.mjs";
const only = process.argv[2]?.split(",");
const until = async (f, ms = 8000) => { const t = Date.now() + ms; while (Date.now() < t) { if (await f()) return true; await wait(80); } return false; };
// Every change of the page: which windows stand on it now. Two at once, for one change even, is kept.
const WATCH = () => { window.__came = []; window.__two = []; const name = (e) => { const w = `${e.getAttribute("aria-label") ?? ""} ${e.innerText ?? ""}`.replace(/\s+/g, " ").trim(); return e.closest("[data-tour-offer], [data-tour-root]") ? "the tour" : e.classList.contains("giftbox") ? "the gift" : /We got you this time/.test(w) ? "a saved day" : /Welcome, Father/.test(w) ? "a priest's welcome" : /free Plus ends/.test(w) ? "Keep Plus" : `"${w.slice(0, 40)}"`; };
  window.__up = () => { const out = new Set(); for (const e of document.querySelectorAll('[data-tour-offer], [data-tour-root], [role="dialog"], [role="alertdialog"], .giftbox')) { const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) < 0.02 || !b.width || !b.height || b.top >= innerHeight || b.bottom <= 0) continue; out.add(name(e)); } return [...out]; };
  const look = () => { const now = window.__up(); if (now.length > 1 && !window.__two.includes(now.join(" + "))) window.__two.push(now.join(" + ")); for (const n of now) if (window.__came.at(-1) !== n) window.__came.push(n); };
  new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "data-phase", "data-open", "data-state", "hidden"] }); setInterval(look, 60); };
const stubs = (due) => async (page, ctx) => { let saved = due.includes("saved"); await page.addInitScript(WATCH);
  await ctx.route((u) => u.pathname === "/api/streak" || u.pathname === "/api/community/notifications", (r) => { const at = new URL(r.request().url()).pathname; const ok = (b) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(b) }).catch(() => {}); if (at === "/api/streak") { if (r.request().method() === "POST") saved = false; return ok({ state: "ok", current: 5, best: 9, keptToday: false, lastKept: "2026-12-30", saved, strip: [], today: "2027-01-01" }); } return ok({ notifications: [], unread: 0, clergy: due.includes("clergy") ? { rank: "priest", parish: "St. Nicholas Church", jurisdiction: "Antiochian Archdiocese", at: "2026-12-31T20:00:00Z", welcomed: false } : null }); });
  await page.clock.install({ time: new Date("2027-01-01T15:00:00Z") }); };
const setup = (due) => (due.includes("keep") ? (p) => sql(`insert into public.entitlements (user_id, plus_until, plus_source) values ('${p.id}', '2027-01-02T04:59:00Z', 'comp') on conflict (user_id) do update set plus_until = excluded.plus_until, plus_source = 'comp', pro_until = null`) : undefined);
const page = (due, more = {}) => open({ offset: 40 * 86400, routes: stubs(due), setup: setup(due), seen: due.includes("tour") ? "2.0" : "99", store: due.includes("keep") ? { "purify:premiumTier": "plus" } : {}, ...more });
const AWAY = { "the tour": /skip|not now/i, "a priest's welcome": /^close$/i, "a saved day": /keep going/i, "Keep Plus": /not now/i, "the gift": /^close$/i };
const goTo = async (o, to) => { await o.page.evaluate((h) => window.next.router.push(h), to); await o.page.waitForURL((u) => u.pathname === to, { timeout: 15_000 }); };
const state = (o) => o.page.evaluate(() => ({ up: window.__up(), came: window.__came, two: window.__two }));

const WAYS = {};
for (const width of [390, 1440]) for (const [name, due, want] of [["all five", ["tour", "clergy", "saved", "keep"], ["the tour", "a priest's welcome", "a saved day", "Keep Plus", "the gift"]], ["Keep Plus", ["keep"], ["Keep Plus", "the gift"]], ["a priest's welcome", ["clergy"], ["a priest's welcome", "the gift"]], ["the tour", ["tour"], ["the tour", "the gift"]], ["a saved day", ["saved"], ["a saved day", "the gift"]]])
  WAYS[`${width}-${name.replace(/\W+/g, "-")}`] = async () => {
    const o = await page(due, { width, at: due.includes("tour") ? "/" : "/discover" }); const rest = ["/discover", width < 1000 ? "/account" : "/prayers/today"]; const came = []; let wrong = ""; let k = 0;
    for (let i = 0; i < want.length; i++) {
      if (!(await until(async () => (await state(o)).up.length > 0, i ? 9000 : 16_000))) { await o.page.clock.runFor(61_000); await goTo(o, rest[k++ % 2]); if (!(await until(async () => (await state(o)).up.length > 0, 9000))) { wrong ||= `nothing came after ${came.at(-1) ?? "the start"}`; break; } }
      await o.page.waitForTimeout(900); const now = (await state(o)).up; came.push(now.join(" + ")); if (now[0] === "the gift" || i === want.length - 1) break;
      await o.page.getByRole("button", { name: AWAY[now[0]] }).last().click({ timeout: 5000 }); await o.page.waitForTimeout(500); await goTo(o, rest[k++ % 2]); await o.page.waitForTimeout(3200); const early = (await state(o)).up; if (early.length) { wrong ||= `${early.join(" + ")} came within the minute`; break; }
      await o.page.clock.runFor(61_000); await goTo(o, rest[k++ % 2]);
    }
    const s = await state(o); check(!wrong && !s.two.length && came.join() === want.join() && !o.faults.length, `${width}, ${name} and the gift, due the same day: ${came.join(", then ")}${s.two.length ? `; TOGETHER: ${s.two.join("; ")}` : ""}${wrong ? `; ${wrong}` : ""}${o.faults.length ? `; ${o.faults.join(" ")}` : ""}`); await o.done();
  };
WAYS.held = async () => { // a reader has something open as the box would come
  for (const [what, width, opens, shuts] of [["the search (Ctrl+K)", 1440, (o) => o.page.keyboard.press("Control+k"), (o) => o.page.keyboard.press("Escape")], ["a sheet from the page", 390, async (o) => { await o.page.getByRole("button", { name: /menu|search/i }).locator("visible=true").first().tap({ timeout: 4000 }); }, (o) => o.page.keyboard.press("Escape")]]) {
    const o = await page([], { width }); await o.page.waitForTimeout(700); await opens(o); await o.page.waitForTimeout(400); const had = (await state(o)).up; await o.page.waitForTimeout(4500); const s = await state(o); await o.shot(`held-${width}`);
    if (!had.length) { note(`${what} at ${width}: nothing of its own opened (${JSON.stringify(s.up)}), so nothing is shown by it`); await o.done(); continue; }
    await shuts(o); const then = await until(async () => (await state(o)).up.includes("the gift"), 9000); check(!s.up.includes("the gift") && then && !(await state(o)).two.length, `${what} is open as the box would come (${had.join(", ")}): it waits, and comes when that is closed`); await o.done(); }
};
WAYS.keys = async () => { // with the box up on a computer: keys that belong to the page behind it
  const o = await page([], { width: 1440, at: "/bible/john/3" }); await o.sealed(); const at = o.page.url(); await o.page.keyboard.press("Control+k"); await o.page.waitForTimeout(500); const a = await state(o); await o.shot("keys-search"); await o.page.keyboard.press("Escape"); await o.page.waitForTimeout(400); const still = (await state(o)).up;
  check(!a.up.some((x) => x !== "the gift"), `the box is up and Ctrl+K is pressed: ${a.up.join(" + ")}; then Escape: ${still.join(" + ") || "nothing"}`);
  const p = await page([], { width: 1440, at: "/bible/john/3" }); await p.sealed(); await p.page.keyboard.press("ArrowRight"); await p.page.keyboard.press("/"); await p.page.waitForTimeout(1500); check(p.page.url() === at && (await state(p)).up.join() === "the gift", `the box is up over a chapter, and an arrow and "/" are pressed: the page behind is still ${new URL(p.page.url()).pathname}, on the screen: ${(await state(p)).up.join(" + ")}`); await o.done(); await p.done();
};
WAYS.others = async () => { // do the site's other windows let the same keys through?
  const o = await page(["clergy"], { width: 1440, at: "/bible/john/3", gifts: [] }); await until(async () => (await state(o)).up.includes("a priest's welcome"), 12_000); await o.page.waitForTimeout(700); await o.page.keyboard.press("ArrowRight"); await o.page.waitForTimeout(1500); const at = new URL(o.page.url()).pathname; const u = (await state(o)).up; await o.page.keyboard.press("Control+k"); await o.page.waitForTimeout(500); note(`the same keys with a priest's welcome up over a chapter: an arrow: the page behind is ${at} (${u.join(" + ")}); Ctrl+K: ${(await state(o)).up.join(" + ")}`); await o.done();
};
WAYS.backwards = async () => { // the browser's Back, and an address changed, with the box up
  const o = await page([], { width: 390, at: "/discover" }); await o.sealed(); await goTo(o, "/account").catch(() => {}); await o.page.waitForTimeout(900); const s = await state(o); note(`the page changes under the box: on ${new URL(o.page.url()).pathname}, ${s.up.join(" + ") || "nothing"} on the screen`); await o.page.goBack().catch(() => {}); await o.page.waitForTimeout(1200); const b = await state(o); note(`then the browser's Back: on ${new URL(o.page.url()).pathname}, ${b.up.join(" + ") || "nothing"} on the screen; opened: ${Boolean(await claimedAt(o.ids[0]))}`); check(!b.two.length && !o.faults.length, "neither breaks it"); await o.done();
};
WAYS.where = async () => { // pages where it may not come, then one where it may
  const o = await page([], { width: 390, at: "/prayers/morning" }); await o.page.waitForTimeout(5000); const a = (await state(o)).up; await goTo(o, "/signin").catch(() => {}); await o.page.waitForTimeout(3500); const at = new URL(o.page.url()).pathname; const b = (await state(o)).up; await goTo(o, "/discover").catch(() => {}); const c = await until(async () => (await state(o)).up.includes("the gift"), 9000); check(!a.includes("the gift") && c, `over a prayer no box comes (${a.join() || "nothing"} on the screen); on ${at}: ${b.join() || "nothing"}; then on Discover the box comes`); await o.done();
};
WAYS.reload = async () => { const o = await page([], { width: 390 }); await o.sealed(); await o.page.reload(); const c = await until(async () => (await state(o)).up.includes("the gift"), 12_000); check(c, "the page reloaded with the box up and untouched: it is there again"); await o.done(); };
WAYS.questions = async () => { // a new reader: the welcome questions first
  const o = await page([], { width: 390, at: "/", store: { "purify:onboarded": "0" } }); await o.page.waitForTimeout(6500); const s = await state(o); await o.shot("questions"); note(`a new reader with a gift, on the front page: on the screen ${s.up.join(" + ") || "no window"}; came: ${s.came.join(", then ") || "none"}`); check(!s.two.length, `never two at once${s.two.length ? `: ${s.two.join("; ")}` : ""}`); await o.done();
};
const rest = Object.keys(WAYS).filter((n) => !only || only.some((x) => n.includes(x))); const run = async (n) => { try { await WAYS[n](); } catch (e) { check(false, `${n}: ${String(e).split("\n")[0].slice(0, 260)}`); } };
await Promise.all([0, 1, 2, 3].map(async () => { while (rest.length) await run(rest.shift()); })); await shut(); end();
