// Point 1: nobody gets Plus who should not. The claim and the admin's routes, tried from every side.
import { randomUUID } from "node:crypto";
import { call, check, claim, claimedAt, clearMails, end, gift, mails, note, person, plan, revoke, rows, say, session, sql, faults } from "./lib.mjs";

await faults([]);
const anna = await person("Anna Example"), luke = await person("Luke Example");
const near = (iso, days) => Math.abs((Date.parse(iso) - Date.now()) / 86_400_000 - days) < 0.02;

// ── The claim ────────────────────────────────────────────────────────────
{
  const g = await gift(anna);
  const out = await call("/api/gifts/claim", { body: { giftId: g } });
  check(out.status === 401 && !(await claimedAt(g)) && (await plan(anna)) === null, `no sign-in: ${out.status}, the gift still waits, nothing written`);
  const dead = await session(anna, { exp: Math.floor(Date.now() / 1000) - 60, sid: "gone-1" }); await revoke("gone-1");
  const a = await call("/api/gifts/claim", { body: { giftId: g }, bearer: dead });
  check(a.status === 401 && !(await claimedAt(g)), `a bearer that has run out: ${a.status}`);
  const b = await call("/api/gifts/claim", { body: { giftId: g }, as: dead });
  check(b.status === 401 && !(await claimedAt(g)), `a cookie that has run out and cannot be renewed: ${b.status}`);
  const other = await claim(luke, g);
  check(!(await claimedAt(g)) && (await plan(luke)) === null && (await plan(anna)) === null, `another reader's gift id: answers ${other.status} ${JSON.stringify(other.json)}, and nobody got a day`);
  const made = await claim(luke, randomUUID());
  check(made.status === 200 && (await plan(luke)) === null, `an id that is no gift: ${made.status} ${JSON.stringify(made.json)}, no day`);
  const longer = await call("/api/gifts/claim", { body: { giftId: g, days: 3650, tier: "pro", userId: luke.id, user_id: luke.id, plusUntil: "2999-12-31T00:00:00Z" }, as: await session(anna) });
  const e = await plan(anna);
  check(longer.status === 200 && near(e.plus_until, 90) && e.pro_until === null && (await plan(luke)) === null, `a changed length, tier and name in the body: they get the gift's own 90 days of Plus (${say(e)})`);
  const again = await claim(anna, g);
  check(again.status === 200 && again.json.alreadyClaimed === true && (await plan(anna)).plus_until === e.plus_until, `the same gift again: ${JSON.stringify(again.json)}, not a day more`);
}
{ // many at once, each from its own place, so the limit does not stand in the way
  const p = await person("Peter Example"); const g = await gift(p); const s = await session(p);
  const r = await Promise.all(Array.from({ length: 12 }, () => call("/api/gifts/claim", { body: { giftId: g }, as: s })));
  const e = await plan(p); const paid = r.filter((x) => x.json?.ok && !x.json.alreadyClaimed).length;
  check(paid === 1 && near(e.plus_until, 90), `twelve at the same instant: ${paid} paid, ${r.filter((x) => x.json?.alreadyClaimed).length} told it was opened, ${r.filter((x) => x.status !== 200).length} refused; they hold ${say(e)}`);
  const days = [...new Set(r.filter((x) => x.json?.alreadyClaimed).map((x) => (x.json.plusUntil ? "the right day" : "no day")))];
  note(`what the losers of that race were told: ${days.join(", ")} (${r.filter((x) => x.json?.alreadyClaimed && !x.json.plusUntil).length} of ${r.filter((x) => x.json?.alreadyClaimed).length} without a day)`);
}
{ // two gifts of one reader, opened at the same instant on two devices
  let lost = 0; const T = 12;
  for (let i = 0; i < T; i++) {
    const p = await person("Mary Example"); const a = await gift(p, { days: 30 }), b = await gift(p, { days: 30 }); const s = await session(p);
    await Promise.all([call("/api/gifts/claim", { body: { giftId: a }, as: s }), call("/api/gifts/claim", { body: { giftId: b }, as: s })]);
    if (!near((await plan(p)).plus_until, 60)) lost++;
  }
  check(lost === 0, `two different gifts of one reader opened at the same instant: both counted in ${T - lost} of ${T} tries${lost ? `, and in ${lost} one gift's 30 days were lost` : ""}`);
}
{ // the apps in the stores
  for (const origin of ["https://localhost", "capacitor://localhost"]) {
    const p = await person("John Example"); const g = await gift(p); const s = await session(p);
    const pre = await call("/api/gifts/claim", { method: "OPTIONS", origin, headers: { "access-control-request-method": "POST", "access-control-request-headers": "authorization,content-type" } });
    const r = await call("/api/gifts/claim", { body: { giftId: g }, bearer: s, origin });
    check(pre.status === 204 && pre.headers.get("access-control-allow-origin") === origin && r.status === 200 && r.headers.get("access-control-allow-origin") === origin && near((await plan(p)).plus_until, 90), `from ${origin}, with a bearer: asked first ${pre.status}, then ${r.status}, 90 days`);
    const q = await gift(p); const n = await call("/api/gifts/claim", { body: { giftId: q }, origin });
    check(n.status === 401 && !(await claimedAt(q)), `from ${origin}, signed out: ${n.status}`);
  }
  const p = await person("Mark Example"); const g = await gift(p);
  const evil = await call("/api/gifts/claim", { method: "OPTIONS", origin: "https://evil.example", headers: { "access-control-request-method": "POST" } });
  check(evil.headers.get("access-control-allow-origin") === null, `from another website: no leave is given (${evil.status}, allow-origin ${evil.headers.get("access-control-allow-origin")})`);
  const junk = [await call("/api/gifts/claim", { raw: "{", as: await session(p) }), await call("/api/gifts/claim", { body: { giftId: "1 or 1=1" }, as: await session(p) }), await call("/api/gifts/claim", { body: null, as: await session(p) }), await call("/api/gifts/claim", { method: "GET", as: await session(p) })];
  check(junk.map((x) => x.status).join() === "400,400,400,405" && !(await claimedAt(g)), `a broken body, a false id, an empty one, a GET: ${junk.map((x) => x.status).join(", ")}`);
}
{ // the reader's own key straight at the tables, past our routes
  const p = await person("Paul Example"); const g = await gift(p); const s = await session(p);
  const direct = async (method, path, body) => { const r = await fetch(`http://127.0.0.1:${process.env.BENCH_PORT ?? 54321}${path}`, { method, headers: { authorization: `Bearer ${s.access_token}`, apikey: "dummy", "content-type": "application/json", prefer: "return=representation" }, body: body && JSON.stringify(body) }); return `${r.status} ${(await r.text()).slice(0, 90)}`; };
  const tries = {
    "make a gift for themselves": await direct("POST", "/rest/v1/gifts", { user_id: p.id, tier: "pro", days: 3650 }),
    "make their gift longer": await direct("PATCH", `/rest/v1/gifts?id=eq.${g}`, { days: 3650 }),
    "open it by the function": await direct("POST", "/rest/v1/rpc/claim_gift", { p_gift_id: g, p_user_id: p.id }),
    "write their own plan": await direct("POST", "/rest/v1/rpc/upsert_entitlement", { p_user_id: p.id, p_is_supporter: true, p_plus_until: "2999-01-01", p_plus_source: "x", p_pro_until: "2999-01-01" }),
    "write the row itself": await direct("POST", "/rest/v1/entitlements", { user_id: p.id, plus_until: "2999-01-01" }),
    "read another's gifts": await direct("GET", `/rest/v1/gifts?user_id=eq.${anna.id}&select=id`),
  };
  const kept = (await rows(`select tier, days, claimed_at from public.gifts where user_id = '${p.id}'`));
  check(kept.length === 1 && kept[0].days === 90 && !kept[0].claimed_at && (await plan(p)) === null && tries["read another's gifts"].startsWith("200 []"), `with their own key, straight at the database: ${Object.entries(tries).map(([k, v]) => `${k} -> ${v}`).join("; ")}`);
}
{ // the limit
  const p = await person("Limit Example"); const g = await gift(p); const s = await session(p); const from = "10.77.0.1"; const st = [];
  for (let i = 0; i < 32; i++) st.push((await call("/api/gifts/claim", { body: { giftId: randomUUID() }, as: s, from })).status);
  const stop = await call("/api/gifts/claim", { body: { giftId: g }, as: s, from });
  check(st.slice(0, 30).every((x) => x === 200) && stop.status === 429 && !(await claimedAt(g)), `the limit: 30 are let through in ten minutes from one place, then ${stop.status} "${stop.json?.error}", and the gift still waits`);
}

// ── The admin's routes ───────────────────────────────────────────────────
const owner = await person("Owner Example", { email: "owner@example.com" });
const second = await person("Second Example", { email: "second@example.com", factors: [{ id: "f", status: "verified", factor_type: "totp" }] });
const target = await person("Target Example");
await clearMails();
const ask = (as, more = {}) => ({ body: { email: target.email, tier: "plus", days: 90, message: null, letter: true, giftId: randomUUID(), ...more }, as });
const count = async () => Number(await sql(`select count(*) from public.gifts where user_id = '${target.id}'`));
const doors = [["the gift", "/api/admin/gifts"], ["the letter", "/api/admin/gifts/letter"]];
const mod = await person("Moderator Example"), team = await person("Team Example");
for (const [p, badge] of [[mod, "moderator"], [team, "team"]]) await sql(`insert into public.user_badges (user_id, badge) values ('${p.id}', '${badge}') on conflict do nothing`);
const people = {
  "nobody signed in": undefined,
  "a reader": await session(anna),
  "a moderator of the Community": await session(mod),
  "one with the team's badge": await session(team),
  "a reader who writes admin in their own cookie": await (async () => { const s = await session(anna); return { ...s, user: { ...s.user, email: "owner@example.com", app_metadata: { role: "admin" } } }; })(),
  "the owner, signed out everywhere, the token still in time": await (async () => { await revoke("gone-2"); return session(owner, { sid: "gone-2" }); })(),
  "the owner, the token run out and the way to renew it gone": await (async () => { await revoke("gone-3"); return session(owner, { sid: "gone-3", exp: Math.floor(Date.now() / 1000) - 60 }); })(),
  "an admin with a code app who has not typed the code": await session(second, { aal: "aal1" }),
};
for (const [who, as] of Object.entries(people)) for (const [what, path] of doors) {
  const r = await call(path, ask(as)); check(r.status === 403 && (await count()) === 0, `${what}, by ${who}: ${r.status}`);
}
const list = await call("/api/admin/gifts", { method: "GET", as: people["a reader"] }); check(list.status === 403, `the list of gifts, by a reader: ${list.status}`);
const bearer = await call("/api/admin/gifts", { ...ask(undefined), bearer: await session(owner) }); check(bearer.status === 403 && (await count()) === 0, `the owner's token as a bearer, as an app would send it: ${bearer.status} (the admin's routes take the website's cookie alone)`);
check((await mails()).length === 0, "after all of these: no email was handed to the mail service");
const ok = await call("/api/admin/gifts", ask(await session(second, { aal: "aal2" }))); check(ok.status === 200 && (await count()) === 1, `an admin with the code typed: ${ok.status} ${JSON.stringify(ok.json).replace(target.email, "<their address>")}`);
const bad = [];
for (const b of [{ days: 0 }, { days: -5 }, { days: 3651 }, { days: 1.5 }, { days: "90" }, { tier: "life" }, { email: "nobody" }, { message: "x".repeat(281) }, { giftId: "x" }]) bad.push((await call("/api/admin/gifts", ask(await session(owner), b))).status);
check(bad.every((x) => x === 400) && (await count()) === 1, `a false length, tier, address, a line too long, a false id: ${bad.join(", ")}`);
const none = await call("/api/admin/gifts", ask(await session(owner), { email: "no-such-reader@example.com" })); check(none.status === 404, `an address with no account: ${none.status} "${none.json?.error}"`);
end();
