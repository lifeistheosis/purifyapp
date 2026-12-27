// The older form, with an address nobody has: what he reads, whether it fits, and that nothing was made or sent.
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> nobody --built
import { call, check, end, mails, person, session, sql, wait } from "./lib.mjs"; import { EVERY, checkMock, open, shut } from "./browser.mjs";
const SAYS = "No Purify account uses that email yet. Ask them to sign in once, then send the gift.", owner = await person("Owner Example", { email: "owner@example.com" }), as = await session(owner);
const made = async () => Number(await sql("select count(*) from public.gifts")); const gifts = await made(), sent = (await mails()).length;
for (const [door, path] of [["the older form's first question", "/api/admin/gifts/letter"], ["the gift's own door", "/api/admin/gifts"]]) for (const letter of [false, true]) { const r = await call(path, { body: { email: "nobody@example.com", tier: "plus", days: 90, letter }, as }); check(r.status === 404 && r.json?.error === SAYS, `${door}${letter ? ", with its email" : ""}: ${r.status}, "${r.json?.error}"`); }
for (const width of [390, 1440]) {
  const o = await open({ width, p: owner, gifts: [], at: "/admin" }), q = o.page; await q.waitForSelector("[data-adm-view]"); await wait(1500); await q.evaluate(() => { location.hash = "tab=subscriptions"; });
  const form = q.locator("form").filter({ has: q.getByRole("button", { name: /^(Send gift|Send it anyway)$/ }) }); await form.waitFor({ timeout: 60_000 }); await wait(800);
  await form.locator("input[type=email]").fill("nobody@example.com"); await form.getByRole("button", { name: /^Send/ }).click(); const said = q.getByText("No Purify account uses that email yet.").locator("visible=true").first(); await said.waitFor({ timeout: 15_000 });
  const words = (await said.innerText()).trim(), box = await said.boundingBox(); await said.scrollIntoViewIfNeeded(); await o.shot(`nobody-${width}`);
  check(words === SAYS && box.x >= 0 && box.x + box.width <= width && (await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), `on the older form at ${width} he reads "${words}", inside the screen`);
  await form.evaluate((f) => { f.parentElement.id = "older-form"; }); const t = await checkMock(q, "#older-form", { pixels: true, palettes: EVERY }); const bad = [...t.failures.filter((f) => f.check !== "palette" && !(f.check === "target" && width === 1440)).map((f) => `${f.check} ${f.what} ${f.detail}`), ...t.unmeasured]; check(!bad.length, `the design rules at ${width}, with pixels${bad.length ? `: ${bad.join("; ").slice(0, 500)}` : ""}`); await o.done();
}
check((await made()) === gifts && (await mails()).length === sent, "no gift was made and no email went"); await shut(); end();
