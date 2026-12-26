// Made-up searches, so the page can be drawn whole on a dev machine. NOTHING HERE WAS EVER READ FROM A STORE: the apps
// are letters, and every place, rating and share is a pattern. The repository is public, so no real app's name and no
// real share of readers goes in. The page's figures are then worked out by the page's own arithmetic
// (lib/admin/leaderboard.ts), so they agree with one another as the real ones will.
//
//   answer(url, { state, body, acts }) gives { status, body }, or null for an address the page should not have asked.
//   `acts` is one visit's own list: what he changed in it, so that a change stays when the page reads again.
//   state: ""        a month on record, on a Saturday
//          "monday"  the Monday after, with its round to do
//          "first"   the record's first day, a third of it in
//          "young"   five days on record, and no Monday yet
//          "stale"   Apple has not answered for three days
//          "long"    names as long as the stores allow
//          "nothing" the tables stand and nothing is in them yet
//          "unread"  the page's own read fails

import { READ, dayBefore, leaderboardOf, searches, storeLink } from "../../../../lib/admin/leaderboard.ts";

/** 14:20 in New York on Saturday, December 26, 2026, for every picture; the Monday after at 9:05. */
export const NOW = Date.parse("2026-12-26T19:20:00Z");
export const MONDAY = Date.parse("2026-12-28T14:05:00Z");
const TODAY = "2026-12-26";
const OURS = ["1000000001", "org.example.ours"];

/** Always the same number for the same words: a pattern, not a record. */
function r(...words) {
  let h = 2166136261;
  for (const c of words.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 13), 1540483477);
  return ((h ^ (h >>> 15)) >>> 0) / 2 ** 32;
}

export const LANGUAGES = [
  {
    id: "en",
    name: "English",
    words: ["orthodox", "orthodox christian", "orthodox bible", "orthodox prayer", "orthodox calendar", "orthodox saints", "orthodox fasting", "orthodox chant", "jesus prayer", "church fathers"],
    countries: [["us", "United States", 50], ["gb", "United Kingdom", 10], ["ca", "Canada", 10], ["au", "Australia", 5]],
  },
  { id: "el", name: "Greek", words: ["orthodox", "ορθόδοξη προσευχή", "ορθόδοξο ημερολόγιο", "ορθοδοξία"], countries: [["gr", "Greece", 5], ["cy", "Cyprus", 1]] },
  { id: "ro", name: "Romanian", words: ["orthodox", "rugaciuni ortodoxe", "calendar ortodox", "acatiste"], countries: [["ro", "Romania", 10]] },
  { id: "sr", name: "Serbian", words: ["orthodox", "pravoslavni kalendar", "crkveni kalendar", "molitvenik"], countries: [["rs", "Serbia", 5]] },
  { id: "bg", name: "Bulgarian", words: ["orthodox", "православен календар", "православие", "молитви"], countries: [["bg", "Bulgaria", 2]] },
  { id: "ka", name: "Georgian", words: ["orthodox", "ლოცვები", "საეკლესიო კალენდარი", "ბიბლია"], countries: [["ge", "Georgia", 2]] },
].map((l) => ({ ...l, countries: l.countries.map(([code, name, weight]) => ({ code, name, weight })) }));

// ── The apps ─────────────────────────────────────────────────────────────

const NICHE = 95;
const GENERAL = 70;
/** The app that came this week. */
const NEW = 41;
const letters = (n) => (n < 26 ? "" : String.fromCharCode(64 + Math.floor(n / 26))) + String.fromCharCode(65 + (n % 26));
const LONG = ["Calendar, prayers and readings", "Icons, fasts, saints each day", "Prayer book for home and road"];
const updated = (i) => dayBefore(TODAY, i === 5 ? 3 : 9 + Math.floor(r("updated", i) * 200));

function appsOf(state) {
  const app = (id, store, more) => ({ id, store, storeId: null, name: "", orthodox: true, listed: null, sameAs: null, version: null, updatedOn: null, stars: null, downloads: null, firstSeen: "2026-11-26", ...more });
  const name = (i) => (state === "long" ? LONG[i % 3] : `App ${letters(i)}`);
  const apps = [app(1, "apple", { storeId: OURS[0], name: "Purify", version: "2.0", updatedOn: "2026-12-22", stars: 5 })];
  for (let i = 0; i < NICHE; i += 1)
    apps.push(app(2 + i, "apple", { storeId: String(2_000_000_000 + i), name: name(i), version: `${1 + (i % 6)}.${Math.floor(r("v", i) * 9)}`, updatedOn: updated(i), stars: Math.round((4.2 + r("stars", i) * 0.8) * 10) / 10, listed: i === 30 || i === 47 ? false : null, firstSeen: i === NEW ? "2026-12-22" : "2026-11-26" }));
  for (let i = 0; i < GENERAL; i += 1) apps.push(app(200 + i, "apple", { storeId: String(3_000_000_000 + i), name: `General ${i}`, orthodox: false }));
  // Google Play: ours, about two in three of the niche, and a few that are there alone.
  apps.push(app(300, "play", { storeId: OURS[1], name: "Purify", sameAs: 1, updatedOn: "2026-12-22", stars: 5, downloads: "1K+" }));
  for (let i = 0; i < NICHE; i += 1)
    if (r("play", i) < 0.66) apps.push(app(301 + i, "play", { storeId: `org.example.app${i}`, name: name(i), sameAs: 2 + i, updatedOn: updated(i), stars: Math.round((4.1 + r("pstars", i) * 0.8) * 10) / 10, downloads: ["1K+", "5K+", "10K+", "50K+", "100K+"][Math.floor(r("down", i) * 5)] }));
  for (let i = 0; i < 8; i += 1) apps.push(app(420 + i, "play", { storeId: `org.example.only${i}`, name: state === "long" ? LONG[i % 3] : `App P${i + 1}`, updatedOn: updated(i + 40), stars: 4.4, downloads: "5K+" }));
  return apps;
}

// ── The searches ─────────────────────────────────────────────────────────

/** Ours, by hand: where it stands now, a week ago and a month ago, so that the page has something to say. */
const OUR_PLACES = {
  "us|orthodox": [8, 12, 16], "us|orthodox christian": [9, 11, 15], "us|orthodox bible": [17, 18, 24], "us|orthodox prayer": [31, 29, 33], "us|orthodox calendar": [null, null, null],
  "us|orthodox saints": [6, 7, 9], "us|orthodox fasting": [8, 9, 12], "us|orthodox chant": [11, 13, 13], "us|jesus prayer": [20, 22, 27], "us|church fathers": [13, 16, 19],
  "ca|orthodox": [3, 3, 5], "ca|orthodox saints": [5, 8, 8], "gb|orthodox": [7, 7, 8], "gb|orthodox calendar": [17, 18, 30], "gr|orthodox": [27, 28, 27], "cy|orthodox": [30, 31, 30], "ro|orthodox": [22, 23, 25], "rs|orthodox": [22, 22, 23], "bg|orthodox": [32, 32, 33], "ge|orthodox": [15, 15, 14],
  "ro|calendar ortodox": [44, null, null],
};
function ourPlace(country, term, back) {
  const by = OUR_PLACES[`${country}|${term}`];
  if (!by) {
    // The other English words, near where they are in the United States; the other languages' own words, not found.
    if (!["gb", "ca", "au"].includes(country)) return null;
    const near = OUR_PLACES[`us|${term}`]?.[0];
    return near == null ? null : Math.min(READ, near + 2 + Math.round(r("near", country, term) * 9) + Math.floor(back / 9));
  }
  const [now, week, month] = by;
  if (back === 0) return now;
  if (back >= 7) return week === null || month === null ? month : Math.round(week + ((month - week) * (back - 7)) / 23);
  return week === null || now === null ? (back < 4 ? now : week) : Math.round(now + ((week - now) * back) / 7);
}

/** The first fifty of a search, `back` days ago: stronger apps higher, each with its own words and countries. */
function listed(store, country, term, back) {
  const all = [];
  const step = Math.floor(back / 7);
  for (let i = 0; i < NICHE; i += 1) {
    if (store === "play" && r("play", i) >= 0.66) continue;
    if (i === NEW && back > 4) continue;
    const drift = (r("slope", i) - 0.5) * 0.16 * (back / 30) + (i === 5 && back < 4 ? 0.05 : 0);
    const own = r(store, i, term) * 0.62 + r(store, i, country) * 0.3 + r(i, country, term, step) * 0.04 + r(i, country, term, back) * 0.012;
    all.push([(store === "play" ? 301 : 2) + i, 1.15 - (i / NICHE) * 1.05 + own + drift]);
  }
  if (store === "play") for (let i = 0; i < 8; i += 1) all.push([420 + i, 0.55 + r("only", i, term) * 0.6]);
  if (store === "apple") for (let i = 0; i < GENERAL; i += 1) all.push([200 + i, 0.25 + r(i, term) * (/bible|prayer|fathers|calendar/.test(term) ? 0.9 : 0.5)]);
  const list = all.sort((a, b) => b[1] - a[1]).map(([id]) => id);
  const at = store === "play" ? { orthodox: 5, "orthodox christian": 4, "orthodox saints": 7, "orthodox fasting": 9, "orthodox chant": 12, "church fathers": 20, "jesus prayer": 26 }[term] ?? null : ourPlace(country, term, back);
  if (at !== null) list.splice((store === "play" ? at + step : at) - 1, 0, store === "play" ? 300 : 1);
  return list.slice(0, READ);
}

const SHARE = { us: 1, gb: 0.2, ca: 0.15, au: 0.1, ro: 0.3, gr: 0.12, rs: 0.1, bg: 0.06, ge: 0.04, cy: 0.02 };
/** How many ratings an app has: many for the strong, few for the rest, a few more each day. */
function ratings(id, country, back) {
  if (id >= 300) return Math.round((id === 300 ? 61 : 40 + (id % 97) * 31) * (1 - back * 0.002));
  if (id === 1) return Math.round((44 - back * 0.6) * SHARE[country]) + 1;
  const i = id >= 200 ? 20 + (id % 70) : id - 2;
  const all = (9000 / (1 + i * 0.55)) * (0.5 + r("ratings", i));
  return Math.round(all * SHARE[country] * (1 - back * 0.0015 * r("grow", i)));
}

function looksOf(state, today) {
  const looks = [];
  const since = state === "first" ? 0 : state === "young" ? 5 : 31;
  const until = state === "stale" ? 3 : 0;
  // How many of the sixty-four are in by the hour of the picture, at about four an hour from midnight in New York.
  const [clock, read] = state === "monday" ? [MONDAY, 37] : [NOW, state === "first" ? 23 : 58];
  const all = searches("apple", LANGUAGES);
  for (let back = since; back >= until; back -= 1)
    all.forEach(({ country, term }, n) => {
      // Today is still being read: one search at each of the site's heartbeats.
      if (back === 0 && n >= read) return;
      const day = dayBefore(today, back);
      const apps = listed("apple", country.code, term, back);
      looks.push({ day, source: "apple", country: country.code, term, apps, ratings: apps.map((id) => ratings(id, country.code, back)), place: null, at: back === until && until === 0 ? new Date(clock - 12 * 60_000).toISOString() : `${day}T23:40:00Z` });
    });
  if (state === "first" || state === "young") return looks;
  for (const [n, day] of ["2026-12-21", "2026-12-14", "2026-12-07", "2026-11-30", "2026-11-23", "2026-11-16"].entries())
    LANGUAGES[0].words.forEach((term, w) => {
      const apps = listed("play", "us", term, n * 7);
      looks.push({ day, source: "play", country: "us", term, apps, ratings: apps.map((id) => ratings(id, "us", n * 7)), place: null, at: `${day}T15:00:00Z` });
      looks.push({ day, source: "google", country: "zz", term, apps: [], ratings: [], place: Math.round((11 + ((w * 7) % 10) * 3.4 + n * 0.7) * 10) / 10, at: `${day}T15:00:00Z` });
    });
  return looks;
}

const kept = new Map();
/** The page's answer, with whatever he changed in this visit. */
export function boardFor(state = "", acts = []) {
  const key = JSON.stringify([state, acts]);
  if (!kept.has(key)) {
    const today = state === "monday" ? "2026-12-28" : TODAY;
    const apps = appsOf(state);
    let languages = LANGUAGES;
    const looks = state === "nothing" ? [] : looksOf(state, today);
    for (const a of acts) {
      if (a.act === "off" || a.act === "back") for (const app of apps) if (String(app.id) === a.app || String(app.sameAs) === a.app) app.listed = a.act === "back";
      if (a.act === "words") languages = languages.map((l) => (l.id === a.language ? { ...l, words: a.words } : l));
      if (a.act === "monday") for (const [term, names] of Object.entries(a.monday.play)) looks.push({ day: a.monday.day, source: "play", country: "us", term, apps: names.map((_, i) => (i === 3 ? 300 : 301 + i)), ratings: [], place: null, at: `${a.monday.day}T14:00:00Z` });
    }
    kept.set(key, leaderboardOf({ apps, looks, languages, ours: OURS, today }));
  }
  return kept.get(key);
}

export function answer(url, { state = "", body = null, acts = [] } = {}) {
  const { pathname } = new URL(url);
  if (pathname !== "/api/admin/leaderboard") return null;
  if (state === "unread") return { status: 500, body: { error: "Not read" } };
  if (body?.act === "add" && !storeLink(body.link)) return { status: 400, body: { error: "That is not an app's link in either store." } };
  if (body) acts.push(body);
  return { status: 200, body: boardFor(state, acts) };
}
