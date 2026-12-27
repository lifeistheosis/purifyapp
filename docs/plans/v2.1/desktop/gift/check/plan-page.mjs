// What a member reads on their own plan page (/plan) with a longer Plus under a shorter Pro: while Pro runs, once their
// old Plus is turned off, on the day Pro is over, and when RevenueCat was silent on that day. Their real page, in a real
// browser, over the row that the real webhook wrote. Pictures go to SHOTS.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> plan-page --built
import { open, shut } from "./browser.mjs";
import { check, end, faults, happens, later, mood, note, person, rows, tell, wait } from "./lib.mjs";

await faults([]); const DAY = 864e5, iso = (d) => new Date(Date.now() + d * DAY).toISOString(), day = (d) => new Date(Date.now() + d * DAY);
const G = "PLAY_STORE", W = "RC_BILLING", A = "APP_STORE"; const say = async (p, type, d, how) => tell(await happens(p, type, iso(d), how)), row = async (p) => (await rows(`select plus_until, plus_source, pro_until, auto_renew from public.entitlements where user_id = '${p.id}'`))[0];
const long = (d) => day(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });
const page = async (p, name, width = 390) => { const o = await open({ p, gifts: [], width, at: "/plan", scale: 2 }); await o.page.waitForTimeout(2500); const words = (await o.page.locator("main").innerText()).replace(/\s+/g, " ").trim(); await o.shot(name); await o.done(); return words; };

for (const [n, plusIn, proIn] of [["google-web", G, W], ["web-apple", W, A]]) {
  const p = await person("Anna Example"); await say(p, "INITIAL_PURCHASE", 300, { shop: plusIn }); await say(p, "INITIAL_PURCHASE", 30, { shop: proIn, pro: true }); await wait(900);
  note(`${n}: ${JSON.stringify(await row(p))}`); const a = await page(p, `plan-${n}-1-pro-runs`); note(a.slice(0, 420)); check(a.includes("Pro") && a.includes(long(30)) && !a.includes(long(300)), `${n}: while Pro runs the page names Pro and its own day, ${long(30)}`);
  await say(p, "CANCELLATION", 300, { shop: plusIn, known: { renewing: false }, more: { cancel_reason: "UNSUBSCRIBE" } }); await wait(300);
  note(`${n}, their old Plus turned off: ${JSON.stringify(await row(p))}`); const b = await page(p, `plan-${n}-2-plus-off`); note(b.slice(0, 420)); check(b.includes("Pro") && b.includes(long(30)), `${n}: once their old Plus is turned off it names the same day`);
  await later(31); if (n === "web-apple") await mood(p, "503"); await say(p, "EXPIRATION", -0.01, { shop: proIn, pro: true, known: { renewing: false } }); await wait(1500);
  note(`${n}, Pro is over: ${JSON.stringify(await row(p))}`); const c = await page(p, `plan-${n}-3-pro-over`); note(c.slice(0, 420)); check(c.includes("Plus") && c.includes(long(269)), `${n}: when Pro is over${n === "web-apple" ? ", and RevenueCat says nothing," : ""} it names Plus and its last day, ${long(269)}`);
}
await shut(); end();
