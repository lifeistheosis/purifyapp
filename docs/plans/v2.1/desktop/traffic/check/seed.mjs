// Made-up visits, page views and accounts for Traffic, written into the bench's own database before the website reads
// it, with what each visit was kept beside it (schema truth), so that every figure can be counted here by plain SQL,
// without one line of the website's own counting. No figure here was ever Purify's: the rule that makes them is below.
import { rows, sql } from "../../gift/check/lib.mjs";

const lit = (v) => (v === null || v === undefined ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const table = (name, cols, list) => `create table truth.${name} (k int generated always as identity primary key, ${cols}); insert into truth.${name} (${cols.split(",").map((c) => c.trim().split(" ")[0]).join(",")}) values ${list.map((r) => `(${r.map(lit).join(",")})`).join(",")};`;
const many = (list) => list.flatMap(([times, ...r]) => Array.from({ length: times }, () => r));

// Where: how often, the code, the country, the region, the city and where that is. Two have no land on the map (Singapore, Malta), one was not told.
const WHERE = many([
  [9, "US", "United States", "California", "Los Angeles", 34.05, -118.24], [4, "US", "United States", "California", "San Diego", 32.71, -117.16], [8, "US", "United States", "Texas", "Houston", 29.76, -95.37], [6, "US", "United States", "New York", "New York", 40.71, -74.01],
  [5, "US", "United States", "Florida", "Miami", 25.76, -80.19], [4, "US", "United States", "Ohio", "Cleveland", 41.5, -81.69], [3, "US", "United States", "Illinois", "Chicago", 41.88, -87.63], [3, "US", "United States", "Pennsylvania", "Pittsburgh", 40.44, -79.99],
  [2, "US", "United States", "Alaska", "Anchorage", 61.22, -149.9], [2, "US", "United States", "Hawaii", "Honolulu", 21.31, -157.86], [2, "US", "United States", "Washington", "Seattle", 47.61, -122.33], [1, "US", "United States", null, null, null, null],
  [8, "GB", "United Kingdom", "England", "London", 51.51, -0.13], [2, "GB", "United Kingdom", "Scotland", "Glasgow", 55.86, -4.25], [7, "GR", "Greece", "Attica", "Athens", 37.98, 23.73], [3, "GR", "Greece", "Crete", "Heraklion", 35.34, 25.13],
  [6, "RO", "Romania", "București", "Bucharest", 44.43, 26.1], [2, "RO", "Romania", "Iași", "Iași", 47.16, 27.6], [6, "CA", "Canada", "Ontario", "Toronto", 43.65, -79.38], [3, "CA", "Canada", "Quebec", "Montréal", 45.5, -73.57],
  [5, "AU", "Australia", "Victoria", "Melbourne", -37.81, 144.96], [4, "RS", "Serbia", "Belgrade", "Belgrade", 44.79, 20.45], [4, "DE", "Germany", "Bavaria", "Munich", 48.14, 11.58], [3, "ET", "Ethiopia", "Addis Ababa", "Addis Ababa", 9.03, 38.74],
  [3, "EG", "Egypt", "Cairo", "Cairo", 30.04, 31.24], [2, "LB", "Lebanon", "Beyrouth", "Beirut", 33.89, 35.5], [2, "SG", "Singapore", "Singapore", "Singapore", 1.35, 103.82], [2, "MT", "Malta", "Valletta", "Valletta", 35.9, 14.51], [1, "CY", "Cyprus", "Nicosia", "Nicosia", 35.17, 33.36], [2, null, null, null, null, null, null],
]);
// How they came, to the website: what the browser said, what its own name adds, and what that is.
const CAME = many([
  [30, null, "", "direct", null], [22, "https://www.google.com/", "", "search", "Google"], [3, "https://www.google.co.uk/", "", "search", "Google"], [5, "https://www.bing.com/", "", "search", "Bing"], [3, "https://duckduckgo.com/", "", "search", "DuckDuckGo"], [1, "https://search.brave.com/", "", "search", "Brave Search"], [1, "https://yandex.ru/", "", "search", "Yandex"],
  [9, null, " Instagram 300.0.0", "social", "Instagram"], [7, "https://www.tiktok.com/", "", "social", "TikTok"], [3, "https://www.youtube.com/", "", "social", "YouTube"], [2, "purify-link://tiktok-bio", "", "social", "TikTok: bio"], [2, "https://t.co/", "", "social", "X"],
  [3, "https://mail.google.com/", "", "email", "Gmail"], [2, "purify-link://email-release-2.1", "", "email", "Our email: release-2.1"], [2, "https://chatgpt.com/", "", "assistant", "ChatGPT"], [1, "https://claude.ai/", "", "assistant", "Claude"], [2, "https://orthodoxwiki.org/", "", "site", "orthodoxwiki.org"], [1, "https://www.example.org/", "", "site", "example.org"], [1, "https://accounts.google.com/", "", "direct", null],
]);
// What on: the browser's own name, what that is, and whether it is one of the apps.
const ON = many([
  [14, "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 PurifyNative", "android-app", true], [9, "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 PurifyNative", "ios-app", true], [1, "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 PurifyDesktop", "desktop-app", true],
  [16, "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1", "web-phone", false], [12, "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36", "web-phone", false], [3, "Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/604.1", "web-tablet", false],
  [13, "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", "web-computer", false], [4, "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.5; rv:132.0) Gecko/20100101 Firefox/132.0", "web-computer", false], [1, null, "unknown", false],
]);
const LANG = many([[30, "en"], [7, "en"], [6, "el"], [5, "ro"], [4, "sr"], [3, "ar"], [3, "de"], [2, "am"], [2, "ru"], [2, "fr"], [1, "uk"], [1, "es"], [2, null]]);
const PAGES = ["/", "/bible/john/3", "/prayers", "/saints", "/discover", "/calendar", "/bible/psalms/50", "/library", "/prayers/jesus-prayer", "/saints/saint-nicholas-of-myra"];

/** How many days back the first visit was: longer than 180, so that All time is drawn by week. */
export const FIRST = 220;
/**
 * `heavy`: 45,000 more visits in the last 30 days, past what the map's answer reads. `late`: the hour of the day the made-up night
 * has come to is the machine's own. `app`: how many app visits began from a link in our email (2.1 opens those links in the app).
 */
export async function seed({ heavy = false, app = 30, live = true } = {}) {
  await sql(`create schema truth; ${table("whr", "code text, country text, region text, city text, lat double precision, lng double precision", WHERE)}`);
  await sql(`${table("came", "referrer text, mark text, kind text, name text", CAME)} ${table("lang", "header text", LANG)} ${table("page", "path text", PAGES.map((p) => [p]))}`);
  await sql(table("onn", "ua text, platform text, app boolean", ON));
  // One number from a visit's own, the same on every machine; and how many visits each day had: a week's rhythm on a slow rise, one day of 1,340.
  await sql(`create function truth.h(a bigint, salt text) returns int language sql immutable as $f$ select (('x' || substr(md5(a::text || salt), 1, 7))::bit(28)::int) $f$;
    create table truth.dy as select d as ago, (date_trunc('day', now()) - make_interval(days => d)) as at, case when d = 41 then 1340 when d = 0 then 97 else 38 + (case when d < 30 then 180 when d < 90 then 60 else 0 end) + truth.h(d, 'n') % 41 end as visits from generate_series(0, ${FIRST}) d;
    create table truth.visit (id bigint generated always as identity primary key, sid text generated always as ('made-up-' || lpad(n::text, 7, '0')) stored, n bigint, at timestamptz, w int, c int, o int, l int, views int, app_mail boolean default false);`);
  // Over the whole of a day that is over; of today, over the part of it that has gone by. Yesterday nobody came in the 90 minutes after this time of day, so that "yesterday by now" is one number for the whole of the run.
  await sql(`insert into truth.visit (n, at, w, c, o, l, views)
    select n, case when ago = 0 then at + (now() - at - interval '3 minutes') * (truth.h(n, 't') % 100000 / 100000.0)
                   when ago = 1 and at + make_interval(secs => truth.h(n, 't') % 86400) between now() - interval '1 day 2 minutes' and now() - interval '22 hours 30 minutes' then at + interval '1 second' * (truth.h(n, 'u') % 60)
                   else at + make_interval(secs => truth.h(n, 't') % 86400) end,
      1 + truth.h(n, 'w') % ${WHERE.length}, 1 + truth.h(n, 'c') % ${CAME.length}, 1 + truth.h(n, 'o') % ${ON.length}, 1 + truth.h(n, 'l') % ${LANG.length}, 1 + truth.h(n, 'v') % 4
    from (select ago, at, row_number() over (order by ago, i) as n from truth.dy, generate_series(1, visits) i) x`);
  if (heavy) await sql(`insert into truth.visit (n, at, w, c, o, l, views) select n, date_trunc('day', now()) - interval '1 day' - make_interval(secs => truth.h(n, 't') % (86400 * 28)), 1 + truth.h(n, 'w') % ${WHERE.length}, 1 + truth.h(n, 'c') % ${CAME.length}, 1 + truth.h(n, 'o') % ${ON.length}, 1 + truth.h(n, 'l') % ${LANG.length}, 0 from generate_series(5000001, 5045000) n`);
  // An app is opened, not found: its visits say nothing of where from, but for those that began from a link in our own email.
  await sql(`update truth.visit v set c = (select min(k) from truth.came where kind = 'direct') from truth.onn o where o.k = v.o and (o.app or o.ua is null);
    update truth.visit set c = (select min(k) from truth.came where referrer = 'purify-link://email-release-2.1'), app_mail = true where id in (select v.id from truth.visit v join truth.onn o on o.k = v.o where o.app and v.at > now() - interval '6 days' order by v.at desc offset 12 limit ${app});`);
  await sql(`insert into public.analytics_sessions (session_id, first_seen, last_seen, country, country_code, region, city, lat, lng, referrer, user_agent, accept_language, pageviews)
    select v.sid, v.at, v.at + interval '20 seconds', w.country, w.code, w.region, w.city, w.lat, w.lng, c.referrer, o.ua || c.mark, l.header, v.views from truth.visit v join truth.whr w on w.k = v.w join truth.came c on c.k = v.c join truth.onn o on o.k = v.o join truth.lang l on l.k = v.l;
    insert into public.analytics_pageviews (session_id, path, ts) select v.sid, p.path, v.at + make_interval(secs => 15 * (i - 1)) from truth.visit v, generate_series(1, v.views) i join truth.page p on p.k = 1 + (i * 7 + 3) % ${PAGES.length} where v.at + make_interval(secs => 15 * (i - 1)) < now();`);
  // Accounts: none on about half of the last 30 days, so that a usual day is half an account; more before.
  await sql(`create table truth.joined as select gen_random_uuid() as id, at + make_interval(secs => truth.h(ago * 100 + i, 'j') % (case when ago = 0 then greatest(1, extract(epoch from now() - at)::int - 60) else 86400 end)) as at from truth.dy, generate_series(1, case when ago < 30 then (case when ago % 2 = 0 then 0 else 1 + ago % 4 end) when ago < 90 then 1 + truth.h(ago, 's') % 5 else truth.h(ago, 's') % 2 end) i;
    set session_replication_role = replica; insert into auth.users (id, email, created_at) select id, 'made-up-' || id || '@example.com', at from truth.joined; insert into public.profiles (id, display_name, joined_at) select id, 'Reader Example', at from truth.joined on conflict (id) do update set joined_at = excluded.joined_at; set session_replication_role = default;`);
  if (live) await liveOnes();
  await sql("analyze");
}

/** The readers on the site now, by name: where, how long, what on, how they came and the pages they opened. Their last sign of life is hours ahead, so that they are here for the whole run. */
export const HERE = [
  ["la-1", "US", "United States", "California", "Los Angeles", 34.05, -118.24, 3, "ios-app", null, ["/", "/bible/john/3"]],
  ["la-2", "US", "United States", "California", "San Diego", 32.71, -117.16, 41, "web-phone", "https://www.google.com/", ["/saints/saint-nicholas-of-myra"]],
  ["la-3", "US", "United States", "California", "Sacramento", 38.58, -121.49, 75, "android-app", null, ["/prayers", "/prayers/jesus-prayer", "/calendar"]],
  ["la-4", "US", "United States", "California", "Fresno", 36.74, -119.79, 130, "web-computer", null, ["/library"]],
  ["tx-1", "US", "United States", "Texas", "Houston", 29.76, -95.37, 9, "android-app", "purify-link://email-release-2.1", ["/whats-new"]],
  ["ak-1", "US", "United States", "Alaska", "Anchorage", 61.22, -149.9, 22, "web-phone", "https://www.tiktok.com/", ["/discover"]],
  ["gr-1", "GR", "Greece", "Attica", "Athens", 37.98, 23.73, 6, "web-phone", "https://www.bing.com/", ["/calendar", "/bible/psalms/50"]],
  ["ro-1", "RO", "Romania", "Iași", "Iași", 47.16, 27.6, 55, "android-app", null, ["/bible/john/3"]],
  ["sg-1", "SG", "Singapore", "Singapore", "Singapore", 1.35, 103.82, 12, "web-computer", "https://chatgpt.com/", ["/saints"]],
  ["mt-1", "MT", "Malta", "Valletta", "Valletta", 35.9, 14.51, 18, "web-phone", null, ["/prayers"]],
  ["nz-1", "NZ", "New Zealand", "Auckland", "Auckland", -36.85, 174.76, 27, "ios-app", null, ["/calendar"]],
  ["none-1", null, null, null, null, null, null, 2, "web-computer", null, ["/"]],
  ["old-1", "GB", "United Kingdom", "England", "London", 51.51, -0.13, 1700, "ios-app", null, ["/bible/john/3"]],
];
async function liveOnes() {
  const ua = Object.fromEntries((await rows("select distinct on (platform) platform, ua from truth.onn order by platform, k")).map((r) => [r.platform, r.ua]));
  for (const [id, code, country, region, city, lat, lng, mins, on, ref, pages] of HERE) {
    await sql(`insert into public.analytics_sessions (session_id, first_seen, last_seen, country, country_code, region, city, lat, lng, referrer, user_agent, accept_language, pageviews) values ('live-${id}', now() - interval '${mins} minutes', now() + interval '6 hours', ${[country, code, region, city, lat, lng, ref, ua[on]].map(lit).join(",")}, 'en', ${pages.length});
      insert into public.analytics_pageviews (session_id, path, ts) values ${pages.map((p, i) => `('live-${id}', ${lit(p)}, now() - interval '${mins} minutes' + interval '${i * 20} seconds')`).join(",")}`);
  }
}

// ── The truth, by plain SQL over the rows themselves ─────────────────────────────────────────────
/** From the first moment of the first of so many days, today among them; "all": from the first visit. */
const since = (days) => (days === "all" ? "'2000-01-01'::timestamptz" : `date_trunc('day', now()) - interval '${days - 1} days'`);
export const daysTold = (days) => rows(`select to_char(d, 'YYYY-MM-DD') as date, (select count(*) from public.analytics_sessions where first_seen >= d and first_seen < d + interval '1 day') as visitors, (select count(*) from public.analytics_pageviews where ts >= d and ts < d + interval '1 day') as views, (select count(*) from public.profiles where joined_at >= d and joined_at < d + interval '1 day') as signups
  from generate_series(${days === "all" ? "(select date_trunc('day', min(first_seen)) from public.analytics_sessions)" : since(days)}, date_trunc('day', now()), interval '1 day') d order by d`);
export const topTold = async () => (await rows(`select (select count(*) from public.analytics_sessions where last_seen > now() - interval '90 seconds') as here, (select count(*) from public.analytics_sessions where first_seen >= date_trunc('day', now())) as today, (select count(*) from public.analytics_sessions where first_seen >= date_trunc('day', now()) - interval '1 day' and first_seen < now() - interval '1 day') as by_now, (select count(*) from public.analytics_sessions) as visitors, (select count(*) from public.analytics_pageviews) as views, (select count(*) from public.profiles) as accounts, (select to_char(min(first_seen), 'YYYY-MM-DD') from public.analytics_sessions) as first`))[0];
export const countriesTold = (days, code) => rows(`select ${code ? "region" : "country_code"} as key, min(${code ? "region" : "country"}) as name, count(*) as n from public.analytics_sessions where first_seen >= ${since(days)} and ${code ? `country_code = '${code}' and region is not null` : "country_code is not null"} group by 1 order by 3 desc, 2`);
const SEEN = `(select v.at, c.kind, c.name, o.platform, o.app from truth.visit v join truth.came c on c.k = v.c join truth.onn o on o.k = v.o union all select first_seen, x.kind, x.name, x.platform, x.app from public.analytics_sessions s join truth.live x on x.id = s.session_id)`;
/** What the live ones are, for the counts by kind; written once the readers are there. */
export async function tellLive() {
  await sql(`create table truth.live (id text, kind text, name text, platform text, app boolean); insert into truth.live values ${HERE.map(([id, , , , , , , , on, ref]) => { const c = CAME.find((x) => x[0] === ref && (ref || !x[1])) ?? [null, "", "direct", null]; return `('live-${id}', '${c[2]}', ${lit(c[3])}, '${on}', ${/app$/.test(on)})`; }).join(",")}`);
}
export const kindsTold = async (days) => ({
  total: Number((await rows(`select count(*) as n from ${SEEN} x where at >= ${since(days)}`))[0].n), apps: Number((await rows(`select count(*) as n from ${SEEN} x where at >= ${since(days)} and app`))[0].n),
  web: Object.fromEntries((await rows(`select kind, count(*) as n from ${SEEN} x where at >= ${since(days)} and not app group by 1`)).map((r) => [r.kind, Number(r.n)])),
  names: (await rows(`select kind, name, count(*) as n, count(*) filter (where not app) as web from ${SEEN} x where at >= ${since(days)} and name is not null group by 1, 2 order by 3 desc, 2`)).map((r) => ({ ...r, n: Number(r.n), web: Number(r.web) })),
  platforms: Object.fromEntries((await rows(`select platform, count(*) as n from ${SEEN} x where at >= ${since(days)} group by 1`)).map((r) => [r.platform, Number(r.n)])),
});
