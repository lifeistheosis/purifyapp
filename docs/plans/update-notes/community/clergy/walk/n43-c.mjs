// What goes wrong, and what the form says then. PART=1: refusals, leaving, coming back. PART=2: a small phone, Arabic, the keyboard's frames, keys.
import { launch, open, go, touch, keyboard, state, SHOTS, W, H } from "./n43-lib.mjs"; import { sql, ID } from "./lib.mjs";
const PART = process.env.PART ?? "1", R = process.env.R ?? "plus", LANG = process.env.LANG_ ?? "en", TAG = process.env.TAG ?? `c${PART}`;
sql(`delete from clergy_verifications where user_id='${ID(R)}'; delete from rate_limits`);
const say = (n, o) => console.log(n.padEnd(44), typeof o === "string" ? o : JSON.stringify(o));
const b = await launch(); let refuse = null;
const answers = PART === "1" ? { "/api/profile/clergy": (q) => (q.method() === "POST" && refuse ? refuse : undefined) } : {};
const { page, cdp } = await open(b, { reader: R, lang: LANG, answers });
const shot = (n) => page.screenshot({ path: `${SHOTS}/${TAG}-${n}.png` });
const dlg = '[role="dialog"]', field = (i) => page.locator(`${dlg} input, ${dlg} textarea`).nth(i), send = () => page.locator(`${dlg} button.bg-paper`).last();
const openIt = async () => { await touch(page, cdp, "#clergy button"); await page.waitForTimeout(800); };
await go(page, "/account/profile/edit/"); await page.waitForTimeout(4000); await openIt();
if (PART === "1") {
  say("lit before anything is chosen", await page.locator(`${dlg} [aria-checked="true"]`).innerText());
  await field(0).fill("Antiochian Archdiocese"); await field(1).fill("St George"); say("without the proof, Send is", (await send().isDisabled()) ? "dim" : "lit"); say("a word on why it is dim", await page.evaluate(() => { const d = document.querySelector('[role="dialog"]'); return /need|required|fill|missing/i.test(d.innerText) ? "yes" : "none"; }));
  await field(2).fill("Ask Fr N."); say(`nine letters of proof, Send is`, (await send().isDisabled()) ? "dim" : "lit"); await field(2).fill("The diocese lists me on its page.");
  for (const [n, r] of [["no network", { __status: 503, error: "x" }], ["asked a sixth time in a day (429)", { __status: 429, error: "You have asked a few times today. The team will be in touch." }], ["a listed word (400)", { __status: 400, error: "Some words here aren't allowed.", code: "filtered" }]]) { refuse = r; await send().click(); await page.waitForTimeout(700); say(n, (await page.locator(`${dlg} .text-rose-300`).innerText().catch(() => "says nothing"))); if (n.startsWith("no")) await shot("refused"); }
  say("the refusal is said to a screen reader", await page.evaluate(() => { const e = document.querySelector('[role="dialog"] .text-rose-300'); return e ? String(Boolean(e.closest('[role="alert"],[aria-live]'))) : "no refusal"; }));
  await page.goBack().catch(() => {}); await page.waitForTimeout(700);
  refuse = null; await go(page, "/account/"); await page.waitForTimeout(1500); await go(page, "/account/profile/edit/"); await page.waitForTimeout(3500); await openIt();
  say("left the page before sending, and came back", await page.evaluate(() => JSON.stringify([...document.querySelectorAll('[role="dialog"] input,[role="dialog"] textarea')].map((x) => x.value))));
  await field(0).fill("Antiochian Archdiocese"); await field(1).fill("St George"); await field(2).fill("The diocese lists me on its page."); await send().click(); await page.waitForTimeout(1500);
  await go(page, "/account/"); await page.waitForTimeout(1200); await go(page, "/account/profile/edit/"); await page.waitForTimeout(3500); await openIt();
  say("sent, and opened again another day", await page.evaluate(() => JSON.stringify([...document.querySelectorAll('[role="dialog"] input,[role="dialog"] textarea')].map((x) => x.value)))); say("then Send is", (await send().isDisabled()) ? "dim" : "lit"); await shot("another-day");
  const before = sql(`select parish from clergy_verifications where user_id='${ID(R)}'`); await field(1).fill("St Elias"); await field(2).fill("Another line of proof."); await send().click(); await page.waitForTimeout(1200); say("the second request writes over the first", `${before} -> ${sql(`select parish||' | '||evidence from clergy_verifications where user_id='${ID(R)}'`)}`);
} else {
  // Keys and names, for a screen reader and for a keyboard.
  say("the rank list", await page.evaluate(() => JSON.stringify([...document.querySelectorAll('[role="dialog"] [role="radio"]')].map((x) => `${x.textContent}:tab ${x.tabIndex}`)))); await page.locator(`${dlg} [role="radio"]`).nth(1).focus(); await page.keyboard.press("ArrowDown"); await page.waitForTimeout(150); say("arrow down in the rank list chooses", await page.locator(`${dlg} [aria-checked="true"]`).innerText());
  const box = await field(0).boundingBox(); await page.evaluate(() => { window.__f = []; const d = document.querySelector('[role="dialog"]'), p = d.querySelector(".overflow-y-auto").parentElement, i = d.querySelector("input"); let t0 = 0; const tick = (t) => { t0 ||= t; window.__f.push([Math.round(t - t0), Math.round(p.getBoundingClientRect().top), Math.round(i.getBoundingClientRect().top), innerHeight]); if (t - t0 < 1500) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + 60, y: box.y + 20 }] }); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await keyboard(page, true); await page.waitForTimeout(700);
  const f = await page.evaluate(() => window.__f); say("frames while the keyboard comes", `${f.length}; the sheet's edge ${[...new Set(f.map((x) => x[1]))].join(",")}; the field's top ${[...new Set(f.map((x) => x[2]))].join(",")}; windows ${[...new Set(f.map((x) => x[3]))].length}`); await shot("church");
  const s = await state(page); say("seen with the keyboard up", `room ${s.body[1] - s.body[0]}; ${s.fields.map((x, i) => `${["church", "parish", "proof"][i]} ${x.at[1] <= s.body[1] ? "whole" : x.at[0] < s.body[1] ? "CUT" : "out of sight"}`).join(", ")}`);
}
sql(`delete from clergy_verifications where user_id='${ID(R)}'`); await b.close();
