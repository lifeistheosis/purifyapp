// Row 18 once more, on the tree with the mended digest (5cd50e29a): the two counts of the built site beside my own SQL.
// It takes nothing away: my made-up letters are moved a year back at the end, my made-up weeks are settled.
import { execFileSync } from "node:child_process";

const PG = ["-h", "127.0.0.1", "-p", "54332", "-U", "postgres", "-d", "postgres", "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1"];
const sql = (q) => execFileSync("psql", PG, { input: q, encoding: "utf8" }).trim();
const TOKEN = process.env.OWNER_DIGEST_TOKEN, DOOR = "http://127.0.0.1:3199", RUN = Date.now();
const ask = async (port) => { const r = await fetch(`http://127.0.0.1:${port}/api/owner/digest`, { headers: { authorization: `Bearer ${TOKEN}` } }); return { status: r.status, body: await r.json() }; };
const mode = (m) => fetch(`${DOOR}/__mode`, { method: "POST", body: JSON.stringify(m ?? {}) });
const log = async (clear) => (await fetch(`${DOOR}/__log${clear ? "?clear=1" : ""}`)).json();
const KINDS = ["plus_ending", "plus_ended", "winback"], STAT = ["sent", "pending", "skipped", "failed"];
// A letter that went out counts on the day it went out; any other on the day it was tried.
const truth = (at) => ({
  letters1: JSON.parse(sql(`select json_object_agg(k, o) from (select k, json_object_agg(s, (select count(*) from email_sends e where e.kind = k and e.status = s and (case when s = 'sent' then e.sent_at else e.created_at end) >= '${at}'::timestamptz - interval '24 hours')) o from unnest(array['${KINDS.join("','")}']) k, unnest(array['${STAT.join("','")}']) s group by k) t`)),
  weeksOver: Number(sql(`select count(*) from plus_weeks where kind = 'running' and settled_at is null and ends_at < '${at}'`)),
});
const same = (a, b) => KINDS.every((k) => STAT.every((s) => a?.[k]?.[s] === b[k][s]));
let bad = 0;
const say = (ok, t, more = "") => { if (!ok) bad++; console.log(`${ok ? "yes" : "NO "}  ${t}${more ? `  ${more}` : ""}`); };
const age = () => sql(`update email_sends set created_at = created_at - interval '400 days', sent_at = sent_at - interval '400 days' where dedupe_key like 'row18:%' and created_at > now() - interval '30 days'; update plus_weeks set settled_at = now() where offer like 'row18-%' and settled_at is null`);

age(); await mode(null);
const first = await ask(3105);
say(first.status === 200, "answers before anything is there", JSON.stringify({ l: first.body.letters1, w: first.body.weeksOver }).slice(0, 220));
sql(`insert into email_sends (email, kind, dedupe_key, subject, status, created_at, sent_at)
 select 'x@lab.test', k, 'row18:${RUN}:'||n, 's', s, c, case when s = 'sent' then c + random() * interval '30 hours' end from (select n, (array['plus_ending','plus_ended','winback','payment_failed','welcome','free_week_on','keep_plus'])[1+floor(random()*7)::int] k, (array['sent','pending','skipped','failed'])[1+floor(random()*4)::int] s, now() - interval '30 hours' - random() * interval '3 days' + random() * interval '30 hours' c from generate_series(1, 4000) n) t;
 insert into email_sends (email, kind, dedupe_key, subject, status, created_at, sent_at) select 'x@lab.test', 'plus_ended', 'row18:${RUN}:edge'||g, 's', 'sent', now() - interval '60 hours', now() - interval '24 hours' + g * interval '20 seconds' from generate_series(-20, 20) g;
 insert into auth.users (id, email, created_at, raw_app_meta_data, raw_user_meta_data) select gen_random_uuid(), 'row18-${RUN}-'||n||'@lab.test', now(), '{}', '{}' from generate_series(1, 300) n;
 insert into plus_weeks (offer, user_id, kind, days, starts_at, ends_at, had_row, settled_at) select 'row18-${RUN}', id, k, 7, case when k <> 'kept' then now() - interval '8 days' end, case when k <> 'kept' then now() + (random() * 4 - 2) * interval '1 day' end, true, case when random() < .5 then now() end from (select id, (array['running','kept','added'])[1+floor(random()*3)::int] k from auth.users where email like 'row18-${RUN}-%') t;`);
await log(true);
for (let i = 0; i < 4; i++) {
  const d = await ask(3105), t = truth(d.body.generatedAt);
  say(d.status === 200 && same(d.body.letters1, t.letters1) && d.body.weeksOver === t.weeksOver, `the two counts are the database's own, ${i + 1}`, i ? "" : `${JSON.stringify(t.letters1.plus_ended)} ended, ${t.weeksOver} weeks over`);
}
const wrote = (await log(false)).filter((x) => !/rate|ratelimit/i.test(x.path));
say(wrote.length === 0, "nothing is written but the limiter's own count", JSON.stringify(wrote.map((x) => `${x.method} ${x.path}`)).slice(0, 200));
await mode({ match: "^(GET|POST|PATCH|PUT|DELETE) /rest/v1/(email_sends|plus_weeks)", status: 500 });
{ const d = await ask(3105), t = truth(d.body.generatedAt); say(same(d.body.letters1, t.letters1) && d.body.weeksOver === t.weeksOver, "head requests alone: with every other kind of request on the two tables refused, the same counts"); }
await mode(null);
const rest = (b) => { const { letters1, weeksOver, letters, generatedAt, ...x } = b; return JSON.stringify(x); };
const whole = (await ask(3105)).body;
for (const [what, m, l, w] of [
  ["the log of letters cannot be read (500)", { match: "HEAD /rest/v1/email_sends", status: 500 }, false, true],
  ["the weeks cannot be read (500)", { match: "HEAD /rest/v1/plus_weeks", status: 500 }, true, false],
  ["the weeks cannot be read (403)", { match: "HEAD /rest/v1/plus_weeks", status: 403 }, true, false],
  ["the weeks are not there (404)", { match: "HEAD /rest/v1/plus_weeks", status: 404 }, true, false],
  ["the line drops on the weeks", { match: "HEAD /rest/v1/plus_weeks", drop: true }, true, false],
  ["one status alone fails", { match: "HEAD /rest/v1/email_sends.*winback.*failed", status: 503 }, false, true],
]) {
  await mode(m); const d = await ask(3105); await mode(null);
  say(d.status === 200 && (l ? !!d.body.letters1 : d.body.letters1 === null) && (w ? typeof d.body.weeksOver === "number" : d.body.weeksOver === null) && rest(d.body) === rest(whole), `${what}: said to be not read, and the rest the same`, `${d.status} letters1 ${d.body.letters1 === null ? "null" : "there"}, weeksOver ${d.body.weeksOver}`);
}
sql(`alter table plus_weeks rename to plus_weeks_gone; notify pgrst, 'reload schema'`); await new Promise((r) => setTimeout(r, 2500));
{ const d = await ask(3105); say(d.status === 200 && d.body.weeksOver === null, "the table of weeks is not there: null, never 0", `${d.status} weeksOver ${d.body.weeksOver}`); }
sql(`alter table plus_weeks_gone rename to plus_weeks; notify pgrst, 'reload schema'`); await new Promise((r) => setTimeout(r, 2500));
{ const d = await ask(3105), t = truth(d.body.generatedAt); say(d.body.weeksOver === t.weeksOver, "and back again, the count is back"); }
age();
sql(`insert into email_sends (email, kind, dedupe_key, subject, status, created_at, sent_at) values ('x@lab.test', 'plus_ended', 'row18:${RUN}:again', 's', 'sent', now() - interval '25 hours', now() - interval '1 hour')`);
{ const d = await ask(3105), t = truth(d.body.generatedAt); say(d.body.letters1.plus_ended.sent === t.letters1.plus_ended.sent && t.letters1.plus_ended.sent >= 1, "a letter first tried yesterday and sent an hour ago is in the last day's letters", `says ${d.body.letters1.plus_ended.sent}`); }
const [a, b] = [(await ask(3104)).body, (await ask(3105)).body];
const drop = ({ letters1, weeksOver, generatedAt, ...x }) => JSON.stringify(x);
say(drop(a) === drop(b), "everything else of the digest is what the live code says", `keys more: ${Object.keys(b).filter((k) => !(k in a)).join(", ")}`);
say(!/@|lab\.test|[0-9a-f]{8}-[0-9a-f]{4}/.test(JSON.stringify(b)), "no address, no id in the answer");
for (const [what, h] of [["no token", {}], ["a wrong token", { authorization: "Bearer made-up-wrong" }]]) { const r = await fetch("http://127.0.0.1:3105/api/owner/digest", { headers: h }); say(r.status === 403 || r.status === 401, `${what}: refused`, `${r.status} ${(await r.text()).slice(0, 80)}`); }
age(); await mode(null);
console.log(bad ? `${bad} no` : "all yes");
