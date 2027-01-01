// Sent, opened again another day, sent a second time; then the server's own refusals, as the form says them.
import { launch, open, go, touch, state, SHOTS } from "./n43-lib.mjs"; import { sql, ID, api } from "./lib.mjs";
const R = "plus"; sql(`delete from clergy_verifications where user_id='${ID(R)}'; delete from rate_limits; insert into community_filter_terms (term, scope, whole_word, created_by_email) values ('zzkword', 'text', true, 'owner@example.com') on conflict do nothing`);
const say = (n, o) => console.log(n.padEnd(44), typeof o === "string" ? o : JSON.stringify(o)); const b = await launch(); const { page, cdp } = await open(b, { reader: R });
const dlg = '[role="dialog"]', field = (i) => page.locator(`${dlg} input, ${dlg} textarea`).nth(i), send = () => page.locator(`${dlg} button.bg-paper`).last();
const openIt = async () => { await touch(page, cdp, "#clergy button"); await page.waitForTimeout(700); }; const values = () => page.evaluate(() => JSON.stringify([...document.querySelectorAll('[role="dialog"] input,[role="dialog"] textarea')].map((x) => x.value)));
const error = () => page.locator(`${dlg} .text-rose-300`).innerText({ timeout: 900 }).catch(() => "says nothing");
await go(page, "/account/profile/edit/"); await page.waitForTimeout(3600); await openIt();
await field(0).fill("Antiochian Archdiocese"); await field(1).fill("St George"); await field(2).fill("The diocese lists me on its page."); await send().click(); await page.waitForTimeout(1200);
await page.reload(); await page.waitForTimeout(5000); await openIt(); say("sent, then opened again another day", await values()); say("then Send is", (await send().isDisabled()) ? "dim" : "lit"); await page.screenshot({ path: `${SHOTS}/d-another-day.png` });
const kept = () => sql(`select parish||' | '||evidence from clergy_verifications where user_id='${ID(R)}'`); const before = kept();
await field(1).fill("St Elias"); await field(2).fill("Another line of proof."); await send().click(); await page.waitForTimeout(1000); say("the second request writes over the first", `${before} -> ${kept()}`);
await openIt(); await field(2).fill("Some zzkword and a page."); await send().click(); await page.waitForTimeout(900); say("a listed word", await error());
for (let i = 0; i < 4; i++) await api(R, "POST", "/api/profile/clergy", { rank: "priest", jurisdiction: "Antiochian Archdiocese", parish: "St Elias", evidence: "Another line of proof." });
await field(2).fill("Another line of proof, once more."); await send().click(); await page.waitForTimeout(900); say("a sixth time in one day", await error()); say("the server had said", (await api(R, "POST", "/api/profile/clergy", { rank: "priest", jurisdiction: "x y", evidence: "Another line of proof." })).body.error);
sql(`delete from clergy_verifications where user_id='${ID(R)}'; delete from community_filter_terms where term='zzkword'; delete from rate_limits`); await b.close();
