// A new reader who is still being asked the first questions, with a gift waiting: the box never comes over them, and comes
// after. The welcome there was, and the first steps that take its place for a part of new readers, when the tree has them.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> new-reader
import fs from "node:fs";
import { check, claimedAt, end, note, person, wait } from "./lib.mjs";
import { TREE, open, shut } from "./browser.mjs";
const until = async (f, ms = 8000) => { const t = Date.now() + ms; while (Date.now() < t) { if (await f().catch(() => false)) return true; await wait(80); } return false; };
const STEPS = fs.existsSync(`${TREE}/lib/onboarding/firstSteps.ts`);
const say = JSON.parse(fs.readFileSync(`${TREE}/lib/i18n/messages/en.json`, "utf8")); const TITLES = [say["onboard.returning.title"], say["onboard.welcome.eyebrow"]]; // how the welcome there was names itself
// Seen on every change of the page: the box and the questions at the same moment, for one change even.
const WATCH = (titles) => { window.__both = 0; window.__box = 0; const up = (q) => [...document.querySelectorAll(q)].some((e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.02 && b.width > 0 && b.height > 0; });
  window.__asks = () => up("[data-first-steps]") || titles.some((t) => up(`[role="dialog"][aria-label="${t}"]`));
  const look = () => { const b = up(".giftbox"); if (b) window.__box++; if (b && window.__asks()) window.__both++; }; new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true }); setInterval(look, 80); };
/** `seed`: the device's own draw. walk2 meets the first steps, walk0 the welcome there was (lib/onboarding/firstSteps.ts). */
const begin = async (width, seed, at = "/", age = 60_000) => open({ width, at, clean: true, p: await person("New Example", { created_at: new Date(Date.now() - age).toISOString() }), routes: async (page) => { await page.addInitScript(WATCH, TITLES); await page.addInitScript((s) => { localStorage.setItem("purify:ab.seed", s); localStorage.setItem("purify:whatsNewSeen", "99"); }, seed); } });
const seen = (o) => o.page.evaluate(() => ({ both: window.__both, box: window.__box, asks: window.__asks(), at: location.pathname, step: document.querySelector("[data-first-steps]")?.getAttribute("data-first-steps") ?? null }));
const step = async (o, name) => { await o.page.locator(`[data-first-steps="${name}"]`).waitFor({ timeout: 45_000 }).catch(async () => { await o.shot("new-reader-stopped"); throw new Error(`"${name}" did not come; on the screen: ${JSON.stringify(await seen(o))}`); }); };
const tap = async (o, name) => { await o.tap(o.page.locator("[data-first-steps]").getByRole("button", { name, exact: typeof name === "string" }).first()); await o.page.waitForTimeout(250); };
async function all(o, where) { // the box looks every 0.6 s, from 2 s after the page: so each question stands for more than that
  const s = await seen(o); await o.page.waitForTimeout(2800); const t = await seen(o); return t.box === 0 && t.asks ? null : `on ${where} (${s.step}): ${JSON.stringify(t)}`;
}
const WAYS = {};
if (STEPS) for (const width of [1440, 390]) WAYS[`steps-${width}`] = async () => {
  const o = await begin(width, "walk2"); await step(o, "background"); const wrong = []; const w = async (x) => { const e = await all(o, x); if (e) wrong.push(e); };
  await w("where they come from"); await tap(o, "Catholic"); await tap(o, "Continue"); await step(o, "church"); await w("their church"); await o.tap(o.page.locator('[data-church-answer="not-yet"]')); await tap(o, "Continue"); await step(o, "intent"); await w("what they look for"); await tap(o, "The Gospels"); await tap(o, /^Continue with/); await step(o, "week"); await w("their week"); await o.shot(`new-reader-${width}`);
  await tap(o, "Begin"); await until(async () => !(await seen(o)).asks, 25_000); const after = await seen(o); await o.page.waitForTimeout(3000); const soon = await seen(o);
  check(!wrong.length && !soon.box && !soon.both && !(await claimedAt(o.ids[0])), `${width}, the first steps with a gift waiting: the box stays away on all four${wrong.length ? `; BUT ${wrong.join("; ")}` : ""}, and for the first seconds after them (${after.at})`);
  await o.page.waitForTimeout(58_500); await o.page.evaluate(() => window.next.router.push("/discover")); const came = await until(async () => (await seen(o)).box > 0, 25_000); const s = await seen(o); check(came && !s.both && !o.faults.length, `${width}: a minute later, on the next page (${s.at}), the box comes; together with a question: ${s.both ? "YES" : "never"}${o.faults.length ? `; ${o.faults.join(" ")}` : ""}`); await o.done();
};
for (const [who, age] of [["a new account", 60_000], ["an account from before these questions", 60 * 86_400_000]]) WAYS[`welcome-${age}`] = async () => { const o = await begin(390, "walk0", "/", age); const up = await until(async () => (await seen(o)).asks, 20_000); await o.page.waitForTimeout(6000); const s = await seen(o); await o.shot(`new-reader-welcome-${age}`); check(up && s.asks && !s.box, `390, the welcome there was, ${who}, with a gift waiting: ${up ? "it is up" : "IT DID NOT COME"}, the box ${s.box ? "CAME" : "stays away"}`); await o.done(); };
for (const [name, seed] of [["the welcome there was", "walk0"], ...(STEPS ? [["the first steps", "walk2"]] : [])]) WAYS[`home-under-it-${seed}`] = async () => { // the box came on another page, and the page under it turns to the front page, where they would be asked
  const o = await begin(390, seed, "/discover"); await o.sealed(); await o.page.evaluate(() => window.next.router.push("/")); await until(async () => (await seen(o)).at === "/", 25_000); await o.page.waitForTimeout(6000); const s = await seen(o); await o.shot(`new-reader-under-${seed}`);
  const top = await o.page.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return e?.closest(".giftbox") ? "the box" : e?.closest("[data-first-steps]") ? "the first steps" : (e?.closest('[role="dialog"]')?.getAttribute("aria-label") ?? e?.tagName); }); note(`the box is up on Discover and the page under it becomes the front page, where ${name} would ask: on top ${top}; both at once: ${s.both ? "yes" : "never"}`); await o.done(); };
const only = process.argv[2]?.split(","); const rest = Object.keys(WAYS).filter((n) => !only || only.some((x) => n.includes(x))); const run = async (n) => { try { await WAYS[n](); } catch (e) { check(false, `${n}: ${String(e).split("\n")[0].slice(0, 260)}`); } };
await Promise.all([0, 1, 2].map(async () => { while (rest.length) await run(rest.shift()); })); await shut(); end();
