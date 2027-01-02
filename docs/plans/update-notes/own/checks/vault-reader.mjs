// A made-up reader for the users' Vault (N86), as the account and the phone hold them: how many days they were here, what they
// earned, read to the end and kept. Nothing of it is a real reader's.
//
//   openApp(b, "/vault/", vaultReader())                 ten months: days, badges, books, a plan, the walk, the two looks
//   openApp(b, "/vault/", vaultReader({ days: 1, new: true }))   the first day
//   openApp(b, "/vault/", vaultReader({ seen: 205 }))    was here before: seven stones go in
//
// The Vault asks the account for its days by themselves (prayer_completions), which the checks' made-up account answers with
// nothing: that one answer is given here.
import { PROFILE } from "../../system/checks/lib.mjs";
import { gatherings, journal } from "./samples.mjs";

const DAY = 86_400_000;
const key = (t) => new Date(t - 5 * 3_600_000).toISOString().slice(0, 10);

/** So many days, the last of them today, with the gaps a life has. */
function daysHere(n, now) {
  const out = [];
  let seed = 7;
  const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let d = 0; out.length < n; d += 1) if (d < 12 || roll() > 0.28) out.push(key(now - d * DAY));
  return out.reverse();
}

const BOOKS = ["athanasius-the-great/on-the-incarnation", "athanasius-the-great/life-of-antony", "basil-the-great/on-the-holy-spirit", "john-chrysostom/on-the-priesthood", "john-of-damascus/exact-exposition-of-the-orthodox-faith"];

/** Lines known by heart, verses marked and catechisms finished. */
function learnt(now) {
  const entries = Object.fromEntries(["john/1/5", "john/3/16", "psalms/50/10", "matthew/11/28", "psalms/22/1", "philippians/4/13", "john/14/6"].map((k, i) => [k, { box: i < 5 ? 6 : 3, due: key(now + (i + 2) * DAY), at: now - i * DAY }]));
  const marks = [["john", 1, 5], ["john", 14, 27], ["matthew", 5, 8], ["matthew", 11, 28], ["luke", 1, 46], ["romans", 8, 28], ["psalms", 22, 1], ["psalms", 102, 1], ["isaiah", 9, 6]];
  const attempts = Object.fromEntries([3, 10, 17, 24, 31, 38].map((d) => [`${key(now - d * DAY)}:new`, { answers: [0, 1, 2], score: 3, at: now - d * DAY }]));
  return {
    "purify:remember": JSON.stringify({ entries, texts: {}, items: {} }),
    ...Object.fromEntries(marks.map(([b, c, v], i) => [`purify:bible:${b}:${c}:${v}`, JSON.stringify({ highlighted: true, color: ["gold", "sky", "sage"][i % 3], hlAt: now - i * DAY })])),
    "purify:catechism:attempts": JSON.stringify(attempts),
  };
}

export function vaultReader({ days = 212, best = 57, day = "2027-01-02", time = "09:20", seen = null, books = 5, plans = true, walk = true, looks = true, councils = 19, badges = null, kept = true, figures = true, wait = 0, store = {}, ...rest } = {}) {
  const fresh = rest.new === true;
  const now = Date.parse(`${day}T${time}:00-05:00`);
  const here = daysHere(days, now);
  const since = (d) => `${key(now - d * DAY)}T17:00:00.000Z`;
  const held = badges ?? (fresh ? [] : [{ id: "early_reader", since: "2026-03-02T09:00:00.000Z" }, { id: "first_year", since: "2026-03-02T09:00:00.000Z" }, { id: "plus", since: since(60) }, { id: "psalter", since: since(9) }, { id: "gospels", since: since(41) }, { id: "first_share", since: since(120) }, { id: "streak_40", since: since(70) }]);
  const profile = { ...PROFILE, badges: held, allBadges: held };
  const rows = here.map((d) => ({ prayed_on: d, rule_id: "morning" }));
  const finished = fresh || !plans ? [] : [{ rule_id: "plan:psalter", prayed_on: key(now - 9 * DAY) }, { rule_id: "plan:gospels", prayed_on: key(now - 41 * DAY) }];
  const cors = (q) => ({ "access-control-allow-origin": q.headers().origin ?? "*", "access-control-allow-credentials": "true", "access-control-allow-headers": q.headers()["access-control-request-headers"] ?? "*", "access-control-allow-methods": "GET,HEAD,OPTIONS", "access-control-expose-headers": "*" });
  const read = Object.fromEntries(BOOKS.slice(0, books).map((b, i) => [b, { n: 9, i: 8, of: 9, f: 1, at: now - (3 + i * 23) * DAY }]));
  const progress = { ...read, "basil-the-great/hexaemeron": { n: 9, i: 3, of: 9, f: 0.4, at: now - DAY / 2 }, "augustine-of-hippo/confessions": { n: 13, i: 2, of: 13, f: 0.1, at: now - 30 * DAY } };
  const walked = Object.fromEntries(Array.from({ length: 42 }, (_, i) => [String(i + 1), now - (62 + (41 - i)) * DAY]));
  const life = fresh
    ? { "purify:bookmarks": "[]", "purify:journal": "[]", "purify:reading-history": "[]", "purify:reading-progress": "{}", "purify.prayers.morning.dates": JSON.stringify(here.slice(-1)) }
    : {
        "purify:read-to-end": JSON.stringify({ councils: [], works: BOOKS.slice(0, books).reverse() }),
        "purify:reading-progress": JSON.stringify(progress),
        "purify.prayers.morning.dates": JSON.stringify(here.slice(-29)),
        ...(walk ? { "purify:walk:job": JSON.stringify({ v: 1, done: walked, opened: [], ledger: {}, days: [], last: 42 }) } : {}),
        ...(looks ? { "purify.keepsake.christmas2026": "2026-12-25" } : {}),
        ...(kept ? { ...journal(now), "purify:florilegia": JSON.stringify(gatherings(now)) } : {}),
        ...(figures ? learnt(now) : {}),
      };
  return {
    day,
    time,
    ...rest,
    answers: {
      "/api/profile/me": { state: "ok", ok: true, profile },
      "/api/streak": { state: "ok", current: fresh ? days : 12, best: fresh ? days : best, keptToday: true, lastKept: key(now), saved: false, strip: [], today: key(now) },
      ...rest.answers,
    },
    store: { ...life, "purify.myCard": JSON.stringify({ uid: "00000000-0000-4000-8000-000000000031", card: profile, at: now }), ...(seen !== null ? { "purify:vault.laid": JSON.stringify({ of: "00000000-0000-4000-8000-000000000031", n: seen }) } : {}), ...store },
    before: async (ctx, page) => {
      if (!page)
        await ctx.route(/\/rest\/v1\/prayer_completions/, async (route) => {
          const q = route.request(), u = new URL(q.url());
          if (q.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors(q) });
          if (wait) await new Promise((r) => setTimeout(r, wait));
          const plan = u.searchParams.get("rule_id")?.startsWith("like.plan");
          const from = u.searchParams.get("prayed_on")?.replace(/^gte\./, "") ?? "", at = Number(u.searchParams.get("offset") ?? 0), n = Number(u.searchParams.get("limit") ?? 1000);
          const out = plan ? finished : rows.filter((r) => r.prayed_on >= from).slice(at, at + n);
          return route.fulfill({ status: 200, headers: cors(q), contentType: "application/json", body: JSON.stringify(out) });
        });
      await rest.before?.(ctx, page);
    },
  };
}
