// Points 3 and 4, at the website's own doors: one tap, one gift, one email; and the email itself, caught whole.
//
//   node once.mjs taps | mail | words
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { SITE, call, check, claim, clearMails, end, faults, gift, mailMode, mails, note, person, plan, rows, say, session, sql, store, wait } from "./lib.mjs";

const part = process.argv[2] ?? "taps"; const OUT = process.env.MAILS ?? `${process.env.TMPDIR ?? "/tmp"}/gift-check-mails`; fs.mkdirSync(OUT, { recursive: true });
await faults([]); await mailMode("ok"); await clearMails();
const owner = await person("Owner Example", { email: "owner@example.com" }), second = await person("Second Example", { email: "second@example.com" });
const his = await session(owner), hers = await session(second);
const send = (p, o = {}, as = his) => call("/api/admin/gifts", { body: { email: p.email, tier: "plus", days: 90, message: null, letter: true, giftId: randomUUID(), ...o }, as });
const look = (p, o = {}, as = his) => call("/api/admin/gifts/letter", { body: { email: p.email, tier: "plus", days: 90, message: null, ...o }, as });
const have = async (p) => ({ gifts: Number(await sql(`select count(*) from public.gifts where user_id = '${p.id}'`)), mails: (await mails()).filter((m) => [m.body.to].flat().includes(p.email) && /^A gift for you/.test(m.body.subject)).length });
const both = (h) => `${h.gifts} and ${h.mails}`;

if (part === "taps") {
  { const p = await person(); const id = randomUUID(); const r = await Promise.all(Array.from({ length: 8 }, () => send(p, { giftId: id }))); check(both(await have(p)) === "1 and 1", `the same tap eight times at the same instant: gifts and emails ${both(await have(p))}; answers ${r.map((x) => `${x.status} ${x.json?.letter ?? x.json?.error}`).join(", ")}`); }
  { const p = await person(); const id = randomUUID(); await send(p, { giftId: id }); const r = await send(p, { giftId: id }); check(both(await have(p)) === "1 and 1" && r.json.letter === "duplicate", `the first answer lost, tapped again: ${both(await have(p))}, told "${r.json.letter}"`); }
  { const p = await person(); await faults([{ method: "POST", path: "^/rest/v1/gifts$", when: "after", how: "drop", times: 1 }]); const id = randomUUID(); const a = await send(p, { giftId: id }); await faults([]); const b = await send(p, { giftId: id }); check(both(await have(p)) === "1 and 1" && b.status === 200, `the gift is written but the database's answer is lost: first ${a.status} "${a.json?.error}" (${a.json?.letter}), again ${b.status} "${b.json?.letter}": ${both(await have(p))}`); }
  { const p = await person(); await faults([{ method: "POST", path: "^/rest/v1/email_sends$", when: "before", how: "500", times: 1 }]); const id = randomUUID(); const a = await send(p, { giftId: id }); await faults([]); const b = await send(p, { giftId: id }); check(both(await have(p)) === "1 and 1", `the email's log cannot be written: told "${a.json?.letter}", nothing left; the same gift again: "${b.json?.letter}": ${both(await have(p))}`); }
  { const p = await person(); await mailMode("refuse"); const id = randomUUID(); const a = await send(p, { giftId: id }); await mailMode("ok"); const b = await send(p, { giftId: id }); const m = (await mails()).filter((x) => [x.body.to].flat().includes(p.email)); check((await have(p)).gifts === 1 && m.filter((x) => x.mode === "ok").length === 1, `the mail service refuses it: told "${a.json?.letter}"; the same gift again: "${b.json?.letter}": gifts ${(await have(p)).gifts}, emails that left ${m.filter((x) => x.mode === "ok").length}`); }
  { const p = await person(); await mailMode("drop"); const id = randomUUID(); const a = await send(p, { giftId: id }); await mailMode("ok"); const m = (await mails()).filter((x) => [x.body.to].flat().includes(p.email)); note(`the mail service takes it and its answer is lost: told "${a.json?.letter}" after ${m.length} tries under ${new Set(m.map((x) => x.key)).size} key; he is told the email did not go, though it may have`); }
  { const p = await person(); const id = randomUUID(); await send(p, { giftId: id }); await sql(`update public.email_sends set status = 'pending', sent_at = null where dedupe_key = 'gift_given:${id}'`); const b = await send(p, { giftId: id }); note(`the server stopped between "about to send" and "sent" (a deploy), and he taps again: told "${b.json?.letter}", which the step says as "the email went"`); }
  { const p = await person(); const r = await Promise.all([send(p), send(p, {}, hers)]); check((await have(p)).gifts === 2 && r.every((x) => x.status === 200), `two admins send to one reader at the same instant: gifts and emails ${both(await have(p))}, each their own (${r.map((x) => x.json.letter).join(", ")})`); }
  { const p = await person(); await send(p); await send(p); note(`the page reloaded half way, and the gift sent again from the beginning (a new name for it): gifts and emails ${both(await have(p))}`); }
  { const p = await person(); const id = randomUUID(); await send(p, { giftId: id, days: 90 }); const b = await send(p, { giftId: id, days: 365, tier: "pro", message: "another" }); const g = await rows(`select tier, days, message from public.gifts where user_id = '${p.id}'`); check(g.length === 1 && g[0].days === 90 && (await have(p)).mails === 1, `an older gift's own key sent again with other fields: still ${g.length} gift, ${g[0].days} days of ${g[0].tier}, no second email; but it answers ${JSON.stringify({ tier: b.json.tier, days: b.json.days, letter: b.json.letter })}`); }
  { const p = await person(); const id = await gift(p, { days: 30 }); await claim(p, id); const b = await send(p, { giftId: id, days: 365 }); const m = (await mails()).filter((x) => [x.body.to].flat().includes(p.email)); note(`the key of a gift already OPENED that never had an email, sent with "letter" and 365 days: ${b.status} "${b.json?.letter}", ${m.length} email "${m[0]?.body.subject ?? ""}" for a gift of 30 days that is open`); }
  { const p = await person(), q = await person(); const id = randomUUID(); await send(p, { giftId: id }); const b = await send(q, { giftId: id }); check(b.status === 500 && both(await have(q)) === "0 and 0", `another reader's gift's key: ${b.status} "${b.json?.error}", ${both(await have(q))}`); }
  { // more than one gift waiting: which comes, and does the second come after
    const p = await person(); const a = await gift(p, { days: 30 }); await sql(`update public.gifts set created_at = created_at - interval '1 hour' where id = '${a}'`); const b = await gift(p, { days: 90 }); const as = await session(p);
    const one = (await call("/api/gifts/pending", { method: "GET", as })).json?.gift; await claim(p, a); const two = (await call("/api/gifts/pending", { method: "GET", as })).json?.gift; await claim(p, b); const three = (await call("/api/gifts/pending", { method: "GET", as })).json?.gift;
    check(one?.id === a && two?.id === b && !three, `two gifts wait: the older comes first, then the other, then none; they hold ${say(await plan(p))}`);
  }
}

if (part === "mail") {
  const p = await person("Anna Example");
  const a = await look(p); check(a.status === 200 && !!a.json.html && both(await have(p)) === "0 and 0" && (await mails()).length === 0, `looking at it: ${a.status}, no gift, no email`);
  const b = await look(p, { toMe: true, to: p.email, email_to: p.email }, hers); const m = await mails();
  check(b.status === 200 && m.length === 1 && [m[0].body.to].flat().join() === "second@example.com" && m[0].body.subject.startsWith("[Test] ") && !m[0].body.cc && !m[0].body.bcc && (await have(p)).gifts === 0, `"Send it to me first", tapped by the second admin: one email, to ${[m[0].body.to].flat().join()} alone, "${m[0].body.subject}", no gift`);
  check(!JSON.stringify(m[0].body).includes(p.email) && !JSON.stringify(m[0].body).includes("Anna"), "nothing of the reader's stands in that test");
  await clearMails();
  const s = await send(p, { message: "Thank you for your help." }); const [t] = await mails();
  check(s.json.letter === "sent" && [t.body.to].flat().join() === p.email && t.body.subject === "A gift for you: three months of Plus" && (await mails()).length === 1, `"Yes, send it": one email, to the reader, from ${t.body.from}, answers to ${t.body.reply_to ?? t.body.replyTo}`);
  const seen = await look(p, { message: "Thank you for your help." });
  const strip = (h) => h.replace(/href="[^"]*"/g, "href"); check(strip(seen.json.html) === strip(t.body.html), "what he saw is what left, but for the links' tags and the reader's own unsubscribe link");
  fs.writeFileSync(`${OUT}/sent.html`, t.body.html); fs.writeFileSync(`${OUT}/sent.txt`, t.body.text ?? "");
  const links = [...t.body.html.matchAll(/href="([^"]+)"/g)].map((x) => x[1]); note(`its links: ${[...new Set(links)].join("  ")}`); note(`its headers: ${JSON.stringify(t.body.headers ?? null)}`);
  const unsub = links.find((l) => /unsubscribe/i.test(l)); check(/token|u=|t=/.test(unsub ?? "") && !links.some((l) => /\{\{|%UNSUB|slot/i.test(l)), `its way to unsubscribe is the reader's own: ${unsub?.replace(/([?&]\w+=)[^&]{8,}/g, "$1<token>")}`);
  { const u = new URL(unsub.replace(/&amp;/g, "&")); const r = await fetch(`${SITE}${u.pathname}${u.search}`); const h = await r.text(); check(r.status === 200, `that page opens: ${r.status}, "${(h.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1] ?? "").replace(/<[^>]+>/g, "").slice(0, 80)}"`); }
  // Who gets none.
  await clearMails();
  const WHO = {
    "pays by Google": async (q) => store(q, "INITIAL_PURCHASE", 12), "pays by Apple": async (q) => store(q, "INITIAL_PURCHASE", 12, { shop: "APP_STORE" }), "pays by the website": async (q) => store(q, "INITIAL_PURCHASE", 12, { shop: "RC_BILLING" }), "is in a trial": async (q) => store(q, "INITIAL_PURCHASE", 5, { period: "TRIAL" }),
    "pays, renewal turned off": async (q) => { await store(q, "INITIAL_PURCHASE", 12); await store(q, "CANCELLATION", 12); }, "pays for Pro": async (q) => store(q, "INITIAL_PURCHASE", 12, { pro: true }), "has Plus for life": async (q) => sql(`select * from public.grant_plus_lifetime('${q.id}', 'cs_${q.id}', 'pi_${q.id}', 100, null, null)`),
    "pays, and has opened a gift since": async (q) => { await store(q, "INITIAL_PURCHASE", 12); await claim(q, await gift(q)); },
  };
  for (const [who, make] of Object.entries(WHO)) { const q = await person(); await make(q); const l = await look(q); const r = await send(q); check(l.json.html === null && r.json.letter === "none" && (await have(q)).mails === 0 && (await have(q)).gifts === (who.includes("opened a gift") ? 2 : 1), `one who ${who}: he is told "${l.json.why}"; sent anyway, gifts and emails ${both(await have(q))}`); }
  const GETS = {
    "whose plan ended yesterday": async (q) => { await store(q, "INITIAL_PURCHASE", -1); await store(q, "EXPIRATION", -1); }, "with an earlier gift": async (q) => claim(q, await gift(q, { days: 20 })),
    "whose paid plan ended long ago and who was then given Plus, their old plan's \"renews\" still set": async (q) => { await store(q, "INITIAL_PURCHASE", -40); await sql(`select public.upsert_entitlement('${q.id}', false, now() + interval '40 days', 'comp', null)`); },
  };
  for (const [who, make] of Object.entries(GETS)) { const q = await person(); await make(q); const l = await look(q); note(`one ${who} (${say(await plan(q))}): ${l.json.html ? "gets the email" : `gets none, "${l.json.why}"`}`); }
  // An address that bounces, one that called us spam, one that asked for no email.
  const cols = await rows("select table_name, string_agg(column_name, ',' order by ordinal_position) as c from information_schema.columns where table_schema = 'public' and (table_name like '%email%' or table_name like '%suppress%') group by 1"); note(`the email tables: ${cols.map((c) => `${c.table_name}(${c.c})`).join("; ")}`);
}

if (part === "words") {
  const p = await person("<b>Anna</b> & \"Example\"");
  const LINES = {
    "markup": `<script>alert(1)</script> <img src=x onerror=alert(1)> <b>bold</b> & "quotes"`,
    "a link": "Read https://example.com/a?b=1&c=2 and www.example.org or mailto:x@example.com",
    "an emoji": "God bless you \u{1F64F}\u{1F3FD} \u2764\uFE0F \u{1F1EC}\u{1F1F7}",
    "Arabic": "شكرًا لك على مساعدتك. بارك الله فيك.",
    "a mail header": "Hello\r\nBcc: someone@example.com\r\n\r\nX",
    "only spaces": "     ",
    "one long word": "x".repeat(280),
    "280 letters": "God bless you and keep you, and make His face to shine upon you. ".repeat(5).slice(0, 280).trim(),
    "a template's own signs": "{{unsubscribe}} %UNSUBSCRIBE_URL% ${process.env.X} {name} $& $1",
  };
  for (const [what, message] of Object.entries(LINES)) {
    const r = await send(p, { message }); const m = (await mails()).pop()?.body; const file = what.replace(/\W+/g, "-");
    if (!m) { check(false, `${what}: ${r.status} ${r.text.slice(0, 100)}`); continue; }
    fs.writeFileSync(`${OUT}/line-${file}.html`, m.html);
    const raw = /<script|<img src=x|onerror=alert\(1\)>|<b>bold/.test(m.html);
    const g = (await rows(`select message from public.gifts where user_id = '${p.id}' order by created_at desc limit 1`))[0];
    check(r.json.letter === "sent" && !raw && !m.html.includes("<b>Anna") && !m.subject.includes("\n"), `his line with ${what}: it left as words (${m.html.length} letters of markup); kept as ${JSON.stringify(g.message)?.slice(0, 60)}`);
    await clearMails();
  }
  const five = await send(p, { message: "a".repeat(500) }); check(five.status === 400 && (await mails()).length === 0, `his line of five hundred letters: ${five.status} "${five.json?.error}", no gift and no email`);
  for (const days of [1, 7, 30, 45, 60, 90, 180, 365, 730, 3650]) { const l = await look(p, { days }); note(`${days} days: "${l.json.subject}"`); }
  const words = (await send(p, {})).json; const m = (await mails()).pop().body; note(`${words.letter}; the text part, whole:\n${m.text}`);
}
await wait(200);
end();
