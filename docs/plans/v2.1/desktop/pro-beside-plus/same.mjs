// The write of a RevenueCat event, the live way and the new way, on twins: one made-up member twice, in every state a
// row, a free week and Plus for life can be in, and the same events one behind the other. A real Postgres with every
// migration, through the same door the website uses. The two must leave the same row and the same free week each time.
//   node run.mjs <the tree with the new write> same      (OLD=<a tree with the live one>, N=how many twins)
import { createRequire } from "node:module";
import { check, end, note, person, rows, sql } from "./lib.mjs";

const { TREE, OLD, N = "1200", SEED = "20261227" } = process.env;
const { createClient } = createRequire(`${TREE}/package.json`)("@supabase/supabase-js");
const admin = createClient(`http://127.0.0.1:${process.env.BENCH_PORT ?? 54321}`, "rehearsal", { auth: { persistSession: false } });
const { grantColumns, writeGrant } = await import(`${TREE}/lib/billing/webhookGrant.ts`);
const { resolveWebhookGrant } = await import(`${OLD}/lib/billing/webhookGrant.ts`);

let s = Number(SEED); const r = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const one = (list) => list[Math.floor(r() * list.length)]; const odds = (p) => r() < p; const between = (a, b) => a + r() * (b - a);
const DAY = 864e5; const at = (d) => (d === null ? null : d === "life" ? "2999-12-31T00:00:00.000Z" : new Date(Date.now() + d * DAY).toISOString());
/** A day long past, just past, in the hour that counts as over, or ahead. Never within minutes of the line between them. */
const day = (none = 0) => (odds(none) ? null : one([() => between(-400, -2), () => between(-0.9, -0.05), () => between(0.005, 0.03), () => between(0.06, 0.9), () => between(1, 45), () => between(200, 400)])());

// ── The live way: the route on main, letter for letter (app/api/billing/revenuecat/route.ts, 46d83cb2c) ──
async function liveWay(appUserId, { isPro, until: plusUntil, source }) {
  const { data: existing, error: unread } = await admin.from("entitlements").select("is_supporter, pro_until").eq("user_id", appUserId).maybeSingle();
  if (unread) throw new Error(unread.message);
  const isSupporter = existing?.is_supporter === true;
  const grant = resolveWebhookGrant({ isPro, plusUntil, existing });
  const { error } = await admin.rpc("upsert_entitlement", { p_user_id: appUserId, p_is_supporter: isSupporter, p_plus_until: grant.plusUntil, p_plus_source: source, p_pro_until: grant.proUntil });
  if (error) throw new Error(error.message);
  return existing?.pro_until ?? null;
}
async function newWay(appUserId, e) { const w = await writeGrant(admin, appUserId, grantColumns(e)); if (w.error !== null) throw new Error(w.error); return w.proUntil; }

const lit = (v) => (v === null || v === undefined ? "null" : typeof v === "boolean" || typeof v === "number" ? String(v) : `'${v}'`);
const OFFERS = ["christmas-2026", "easter-2027"];
function state() {
  const row = odds(0.15) ? null : { is_supporter: odds(0.2), plus_until: at(odds(0.1) ? "life" : day(0.1)), plus_source: one([null, "google", "apple", "stripe", "gift", "comp", "lifetime", "test"]), pro_until: at(day(0.4)), auto_renew: one([null, true, false]), billing_issue_at: odds(0.2) ? at(-1) : null, pro_period: one([null, "monthly", "yearly"]) };
  const weeks = odds(0.4) ? [] : OFFERS.filter(() => odds(0.7)).map((offer) => {
    const kind = one(["kept", "kept", "kept", "running", "added"]); const begun = kind !== "kept" || odds(0.35); const ends = begun ? at(one([-3, -0.2, 0.5, 3, 6.5])) : null;
    const w = { offer, kind, days: 7, starts_at: begun ? at(-7) : null, ends_at: ends, had_row: row !== null, prior_plus_until: row?.plus_until ?? null, prior_plus_source: row?.plus_source ?? null, prior_auto_renew: row?.auto_renew ?? null, settled_at: kind === "added" || odds(0.2) ? at(-0.1) : null };
    // The row as a week that runs has left it.
    if (row && begun && odds(0.6)) Object.assign(row, { plus_until: ends, plus_source: "comp", auto_renew: null });
    return w;
  });
  const life = odds(0.25) ? { refunded_at: odds(0.25) ? at(-1) : null } : null;
  return { row, weeks, life };
}
/** Laid down as it is, with no guard woken. */
async function lay(id, { row, weeks, life }, k) {
  const put = (table, o) => `insert into public.${table} (${Object.keys(o).join(",")}) values (${Object.values(o).map(lit).join(",")});`;
  await sql(`begin; set local session_replication_role = replica; ${row ? put("entitlements", { user_id: id, ...row }) : ""} ${weeks.map((w) => put("plus_weeks", { user_id: id, ...w })).join(" ")} ${life ? put("plus_lifetime", { user_id: id, paid_cents: 1, stripe_session_id: `cs_${k}_${id}`, ...life }) : ""} commit;`);
}
const event = () => ({ isPro: odds(0.4), until: at(day()), source: one(["apple", "google", "stripe", "comp", "test", "unknown"]) });

const COLS = "is_supporter, plus_until, plus_source, pro_until, auto_renew, billing_issue_at, pro_period";
const look = async (id) => ({ row: (await rows(`select ${COLS} from public.entitlements where user_id = '${id}'`))[0] ?? null, weeks: await rows(`select offer, kind, starts_at, ends_at, settled_at, had_row, prior_plus_until, prior_plus_source from public.plus_weeks where user_id = '${id}' order by offer`) });
/** The same, but for the seconds between one write and its twin's. */
const same = (a, b) => (a === null || b === null || typeof a !== "object" ? (typeof a === "string" && typeof b === "string" && /^\d{4}-\d\d-\d\dT/.test(a) ? Math.abs(Date.parse(a) - Date.parse(b)) < 20_000 : a === b) : Object.keys({ ...a, ...b }).every((k) => same(a[k], b[k])));

let events = 0, corner = 0, begun = 0, forLife = 0, made = 0; const differ = []; const twins = [];
const jobs = Array.from({ length: Number(N) }, (_, k) => ({ k, state: state(), events: Array.from({ length: 1 + Math.floor(r() * 4) }, event) }));
await Promise.all(Array.from({ length: 10 }, async () => {
  while (jobs.length) {
    const j = jobs.shift(); const [a, b] = await Promise.all([person("Reader Example"), person("Reader Example")]); await Promise.all([lay(a.id, j.state, `a${j.k}`), lay(b.id, j.state, `b${j.k}`)]);
    if (!j.state.row) made += 1;
    let before = await look(b.id);
    for (const [i, e] of j.events.entries()) {
      const [seen, back] = await Promise.all([liveWay(a.id, e), newWay(b.id, e)]); events += 1;
      let [was, now] = await Promise.all([look(a.id), look(b.id)]);
      if (!same(was, now)) {
        // The one corner: a free week takes over a row that was marked a comp already. The live write goes through the week's guard twice, and the second time it no longer looks like a takeover, so "renews" stays as it was. The new write goes through once, and the guard clears it, as its own line says. No day differs.
        const parts = Object.keys(was.row ?? {}).filter((c) => !same(was.row[c], now.row?.[c]));
        const week = now.weeks.some((w) => w.kind !== "added" && !w.settled_at && w.ends_at && same(w.ends_at, now.row?.plus_until));
        if (same(was.weeks, now.weeks) && parts.join() === "auto_renew" && now.row.auto_renew === null && before.row?.plus_source === "comp" && now.row.plus_source === "comp" && week) { corner += 1; await sql(`begin; set local session_replication_role = replica; update public.entitlements set auto_renew = null where user_id = '${a.id}'; commit;`); now = await look(b.id); }
        else { differ.push({ k: j.k, i, e, state: j.state, before, was, now, parts }); break; }
      }
      before = now;
      // What the route asks of the answer: Pro's day, when the event is about Plus.
      if (!e.isPro && !same(seen, back)) { differ.push({ k: j.k, i, e, state: j.state, was: seen, now: back }); break; }
      if (now.weeks.some((w) => w.starts_at && !j.state.weeks.find((x) => x.offer === w.offer)?.starts_at)) begun += 1;
      if (now.row?.plus_until?.startsWith("2999")) forLife += 1;
    }
    twins.push([a.id, b.id]);
  }
}));
check(!differ.length, `${N} members and their twins, ${events} events: ${differ.length ? `${differ.length} differ` : "the live write and the new one leave the same days, the same source, the same free week and the same answer, every time"}`);
note(`in ${corner} writes a free week took over a row that was marked a comp already: there the new write also clears "renews", as the week's own rule says, and the live one leaves it`);
note(`among them ${made} who had no row, ${begun} writes after which a waiting week had begun, ${forLife} on a row for life`);
for (const d of differ.slice(0, 4)) console.log(JSON.stringify(d, null, 1));
await sql(`select public.end_plus_weeks('christmas-2026')`); await sql(`select public.end_plus_weeks('easter-2027')`);
let after = 0; await Promise.all(Array.from({ length: 10 }, async () => { while (twins.length) { const [a, b] = twins.shift(); const [was, now] = await Promise.all([look(a), look(b)]); if (!same(was, now)) after += 1; } }));
check(!after, `and when the free weeks end, ${after ? `${after} of the twins part` : "each row is put back alike"}`);
end();
