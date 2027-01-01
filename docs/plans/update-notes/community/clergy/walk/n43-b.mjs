// The form from the first tap to the end, at his phone's size, each step with what is seen and what is not.
import { launch, open, go, touch, keyboard, state, SHOTS, KB, W, H } from "./n43-lib.mjs"; import { sql, ID } from "./lib.mjs";
const LET = +(process.env.LET ?? 1), LANG = process.env.LANG_ ?? "en", TAG = process.env.TAG ?? "his", R = process.env.R ?? "catherine";
sql(`delete from clergy_verifications where user_id='${ID(R)}'; delete from rate_limits`);
const b = await launch(); const { page, cdp } = await open(b, { reader: R, letters: LET, lang: LANG });
const say = (n, o) => console.log(n.padEnd(40), typeof o === "string" ? o : JSON.stringify(o)); const shot = (n) => page.screenshot({ path: `${SHOTS}/${TAG}-${n}.png` });
const brief = async (n) => { const s = await state(page); if (!s) return say(n, "no sheet"); const room = s.body[1] - s.body[0]; say(n, `window ${s.innerHeight}, sheet from ${s.panel[0]}, room to read ${room}, scroll ${s.scroll} of ${s.scrollMax}; ${s.fields.map((f, i) => `${["church", "parish", "proof"][i]} ${f.at[0]}-${f.at[1]}${f.on ? "*" : ""} ${f.at[1] <= s.body[1] && f.at[0] >= s.body[0] ? "whole" : f.at[0] < s.body[1] && f.at[1] > s.body[0] ? "CUT" : "out of sight"}`).join(", ")}; send ${s.send.off ? "dim" : "lit"}`); return s; };
const field = (i) => page.locator('[role="dialog"] input, [role="dialog"] textarea').nth(i);
const tapAt = async (x, y) => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] }); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await page.waitForTimeout(350); };
const tapSeen = async (i) => { const s = await state(page), f = s.fields[i]; const y = (Math.max(f.at[0], s.body[0]) + Math.min(f.at[1], s.body[1])) / 2; if (f.at[0] > s.body[1] - 6) return false; await tapAt(W / 2, y); return true; };
const swipe = async (dy) => { const y0 = 420, n = 10; await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: W / 2, y: y0 }] }); for (let i = 1; i <= n; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: W / 2, y: y0 + (dy * i) / n }] }); await page.waitForTimeout(16); } await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await page.waitForTimeout(700); };
await go(page, "/account/profile/edit/"); await page.waitForTimeout(4200);
say("where the card stands", await page.evaluate(() => { const c = document.querySelector("#clergy"); const t = c.getBoundingClientRect().top + scrollY; return `${Math.round(t)} px down a page of ${document.documentElement.scrollHeight}: ${(t / innerHeight).toFixed(1)} screens`; }));
await touch(page, cdp, "#clergy button"); await page.waitForTimeout(900); await brief("open");
await tapSeen(0); await keyboard(page, true); await brief("church tapped"); await shot("2-church");
await page.keyboard.type("Antiochian Archdiocese", { delay: 10 }); await page.keyboard.press("Enter"); await page.waitForTimeout(250); await brief("Enter");
say("parish can be tapped", String(await tapSeen(1))); await brief("parish tapped"); await shot("3-parish");
await page.keyboard.type("St George, Somewhere", { delay: 10 }); await page.keyboard.press("Enter"); await page.waitForTimeout(250);
say("proof can be tapped without scrolling", String(await tapSeen(2))); await brief("after");
if (!(await state(page)).fields[2].on) { await swipe(-220); await brief("after a swipe"); await tapSeen(2); await page.waitForTimeout(400); }
await brief("proof tapped"); await shot("4-proof");
await page.keyboard.type("The diocese lists me on its page of clergy, and the parish office answers in the mornings. My bishop can say so too, and so can the dean of our deanery, who knows me since the seminary.", { delay: 4 }); await page.waitForTimeout(300);
say("the proof's box", await page.evaluate(() => { const t = document.querySelector('[role="dialog"] textarea'); return `${t.clientHeight} px for ${t.scrollHeight} px of words`; })); await brief("proof typed"); await shot("5-typed");
await page.evaluate(() => document.activeElement?.blur()); await keyboard(page, false); await brief("keyboard away"); await shot("6-away");
await page.locator('[role="dialog"] button:has-text("Send request"), [role="dialog"] .bg-paper.rounded-pill').last().click(); await page.waitForTimeout(1600);
say("after Send: sheet", (await state(page)) ? "open" : "gone"); say("the card says", (await page.locator("#clergy").innerText()).replace(/\n+/g, " | ").slice(0, 260)); await shot("7-sent");
await touch(page, cdp, "#clergy button"); await page.waitForTimeout(900); say("opened again", await page.evaluate(() => JSON.stringify([...document.querySelectorAll('[role="dialog"] input,[role="dialog"] textarea')].map((x) => x.value)))); await brief("opened again"); await shot("8-again");
say("kept", sql(`select status||' | '||rank||' | '||jurisdiction||' | '||parish||' | '||length(evidence)||' letters of proof' from clergy_verifications where user_id='${ID(R)}'`));
sql(`delete from clergy_verifications where user_id='${ID(R)}'`); await b.close();
