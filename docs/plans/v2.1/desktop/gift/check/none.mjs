// Point 4: the readers who should get no email, the ones who asked for none, the ways a send can go wrong as he is told
// of it, and what the logs keep.
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { SITE, call, check, claim, clearMails, cookieOf, end, faults, gift, mailMode, mails, note, person, plan, rows, session, sql, store } from "./lib.mjs";
await faults([]); await mailMode("ok"); await clearMails();
const owner = await session(await person("Owner Example", { email: "owner@example.com" }));
const send = (p, o = {}) => call("/api/admin/gifts", { body: { email: p.email, tier: "plus", days: 90, message: null, letter: true, giftId: randomUUID(), ...o }, as: owner });
const to = async (p) => (await mails()).filter((m) => [m.body.to].flat().includes(p.email));
const gifts = async (p) => Number(await sql(`select count(*) from public.gifts where user_id = '${p.id}'`));

const CLOSED = { "bounced for good": "true, false, 0", "bounced softly three times": "false, false, 3", "bounced softly twice": "false, false, 2", "called an email of ours spam": "false, true, 0" };
for (const [what, v] of Object.entries(CLOSED)) {
  const p = await person(); await sql(`insert into public.email_suppressions (email, hard, complained, soft_bounces) values ('${p.email}', ${v})`);
  const r = await send(p); const n = (await to(p)).length; const goes = what === "bounced softly twice" || what.startsWith("called");
  const stands = (await gifts(p)) === 1;
  (what.startsWith("called") ? note : (w) => check((n === 1) === goes && stands, w))(`an address that ${what}: the service was handed ${n} email, he is told "${r.json.letter}"`);
}
const COLS = ["shop_offers", "product_updates", "community_digest", "release_news", "monthly_note", "first_week", "pick_up", "fasting_companion"];
{ const p = await person(); await sql(`insert into public.email_preferences (user_id, ${COLS.join(", ")}) values ('${p.id}', ${COLS.map(() => "false").join(", ")}) on conflict (user_id) do update set ${COLS.map((c) => `${c} = false`).join(", ")}`);
  const l = await call("/api/admin/gifts/letter", { body: { email: p.email, tier: "plus", days: 90, message: null }, as: owner }); const r = await send(p);
  note(`a reader who has turned every email off: he is shown ${l.json.html ? "the letter, with no word that they asked for none" : "no letter"} (${JSON.stringify(Object.keys(l.json))}); ${(await to(p)).length} email leaves ("${r.json.letter}")`); }
{ // the way to unsubscribe, taken from the email itself, to its end; then a second gift
  const p = await person(); await send(p, { days: 30 }); const m = (await to(p))[0].body; const u = m.html.match(/href="([^"]*unsubscribe[^"]*)"/)[1].replace(/&amp;/g, "&"); const token = new URL(u).searchParams.get("t");
  check(u.startsWith("https://purifyapp.net/email/unsubscribe?t="), `its way to unsubscribe: ${u.replace(token, "<theirs>")}`);
  const before = (await rows(`select * from public.email_preferences where user_id = '${p.id}'`))[0]; check(before?.unsubscribe_token === token, "the token in it is that reader's own");
  const door = fs.readFileSync(`${process.env.TREE}/components/email/UnsubscribeClient.tsx`, "utf8").match(/fetch\(\s*[`"']([^`"']+)/)?.[1] ?? fs.readFileSync(`${process.env.TREE}/components/email/UnsubscribeClient.tsx`, "utf8").match(/apiFetch\(\s*[`"']([^`"']+)/)?.[1]; note(`the page's button calls ${door}`);
  const off = await call("/api/email/unsubscribe", { body: { token, t: token } }); const after = (await rows(`select ${COLS.join(", ")} from public.email_preferences where user_id = '${p.id}'`))[0];
  check(off.status === 200 && Object.values(after).every((v) => v === false), `tapped: ${off.status}; every list is off: ${JSON.stringify(after)}`);
  const r = await send(p); note(`after that, a second gift: ${(await to(p)).length - 1} email more ("${r.json.letter}")`); }
{ // the links, followed by a signed-in reader
  const p = await person(); await send(p); const m = (await to(p))[0].body; const links = [...new Set([...m.html.matchAll(/href="([^"]+)"/g)].map((x) => x[1].replace(/&amp;/g, "&").replace(/(t=)[0-9a-f-]+/, "$1<token>")))]; note(`its links: ${links.join("  ")}`);
  const go = m.html.match(/href="([^"]*\/go\/account\/profile[^"]*)"/)[1].replace(/&amp;/g, "&"); const at = new URL(go); const c = { cookie: cookieOf(await session(p)) };
  const one = await fetch(`${SITE}${at.pathname}${at.search}`, { redirect: "manual", headers: c }); const where = one.headers.get("location"); const two = where ? await fetch(new URL(where, SITE), { redirect: "manual", headers: c }) : null;
  check([302, 307, 308].includes(one.status) && /\/account\/profile\?via=email-gift-given$/.test(where ?? "") && two?.status === 200, `the button: ${at.pathname} -> ${one.status} ${where} -> ${two?.status}`);
  const out = await fetch(`${SITE}${at.pathname}${at.search}`, { redirect: "manual" }); const o2 = await fetch(new URL(out.headers.get("location"), SITE), { redirect: "manual" }); note(`the same, signed out: ${out.status} ${out.headers.get("location")} -> ${o2.status} ${o2.headers.get("location") ?? ""}`); }
for (const [mode, words] of [["refuse", "refuses the address"], ["quota", "has no more left for today"], ["500", "is down"]]) { const p = await person(); await mailMode(mode); const t = Date.now(); const r = await send(p); await mailMode("ok"); check(r.status === 200 && r.json.letter === "failed" && (await gifts(p)) === 1, `the mail service ${words}: the gift stands, he is told "${r.json.letter}" after ${((Date.now() - t) / 1000).toFixed(1)} s`); }
{ // an account closed between the card and the tap
  const p = await person(); const r = await call("/api/admin/gifts", { body: { email: "gone-" + p.email, tier: "plus", days: 90, letter: true, giftId: randomUUID() }, as: owner }); check(r.status === 404 && !(await mails()).some((m) => JSON.stringify(m.body.to).includes("gone-")), `an address with no account any more: ${r.status}, no email`); }
{ // the plan cannot be read as he sends
  const p = await person(); await faults([{ method: "GET", path: "^/rest/v1/entitlements$", when: "before", how: "500", times: 9 }]); const r = await send(p); await faults([]); check(r.status === 503 && (await gifts(p)) === 0 && (await to(p)).length === 0, `their plan cannot be read as he taps: ${r.status} "${r.json.error}", no gift and no email`); }
void claim; void gift; void plan; void store;
end();
