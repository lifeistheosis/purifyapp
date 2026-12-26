// Made-up answers for every read the admin's phone frame and Traffic make, so the page can be drawn whole on a dev
// machine. NOTHING HERE WAS EVER COUNTED: the figures are patterns (1,234 today, 123,456 in all), the readers are
// invented and stand in capitals and other large cities. The repository is public, so no real count goes in.
//
//   answer(url, { state }) gives { status, body }, or null for an address the page should not have asked.
//   state: "" (all answered), "unread" (every read of Traffic's fails), "empty" (no one here, no visits),
//          "waiting" (one ticket is open and one service does not answer, so the strip above every page speaks).

const DAY = 86_400_000;
const MIN = 60_000;
/** One moment for every picture, so before and after are the same minute of the same day. */
export const NOW = Date.parse("2026-12-25T18:20:00Z");

// ── The days ─────────────────────────────────────────────────────────────────────────────────────────────────────
const TODAY = { visitors: 1234, views: 5678, signups: 21, byNow: 1111, yesterday: 1567 };
const iso = (t) => new Date(t).toISOString().slice(0, 10);
/** A week's rhythm on a slow rise, with a small wobble: a shape, not a record. */
function days(count, end = NOW) {
  const out = [];
  for (let i = count - 1; i >= 0; i--) {
    const at = end - i * DAY;
    const week = [230, 60, 0, 25, 70, 40, 130][new Date(at).getUTCDay()];
    const wobble = ((i * 7919) % 97) - 48;
    const visitors = Math.max(40, Math.round(1330 - i * 4.4 + week + wobble));
    out.push({ date: iso(at), visitors, views: visitors * 4 + ((i * 31) % 200), signups: 12 + ((i * 13) % 17) });
  }
  return out;
}
function points(count, latest) {
  const all = days(count + (latest === "complete" ? 1 : 0));
  const last = all.at(-1);
  Object.assign(last, { visitors: TODAY.visitors, views: TODAY.views, signups: TODAY.signups });
  all.at(-2).visitors = TODAY.yesterday;
  return latest === "complete" ? all.slice(0, -1) : all;
}

// ── Where from, by country ───────────────────────────────────────────────────────────────────────────────────────
const COUNTRIES = [
  ["US", "United States", 480, ["Texas", "California", "Florida"]],
  ["GB", "United Kingdom", 122, ["England", "Scotland", "Wales"]],
  ["CA", "Canada", 98, ["Ontario", "Alberta", "Quebec"]],
  ["RO", "Romania", 90, ["Bucuresti", "Iasi", "Cluj"]],
  ["GR", "Greece", 76, ["Attica", "Central Macedonia", "Crete"]],
  ["AU", "Australia", 62, ["Victoria", "New South Wales", "Queensland"]],
  ["DE", "Germany", 48, ["Berlin", "Bavaria", "Hesse"]],
  ["RS", "Serbia", 44, ["Belgrade", "Vojvodina", "Nisava"]],
  ["BR", "Brazil", 32, ["Sao Paulo", "Parana", "Rio de Janeiro"]],
  ["KE", "Kenya", 28, ["Nairobi", "Mombasa", "Kisumu"]],
  ["GE", "Georgia", 24, ["Tbilisi", "Adjara", "Imereti"]],
  ["UA", "Ukraine", 22, ["Kyiv City", "Lviv", "Odesa"]],
  ["ET", "Ethiopia", 18, ["Addis Ababa", "Oromia", "Amhara"]],
  ["LB", "Lebanon", 14, ["Beyrouth", "Mount Lebanon", "North"]],
  ["EG", "Egypt", 14, ["Cairo", "Alexandria", "Giza"]],
  ["PH", "Philippines", 12, ["Metro Manila", "Cebu", "Davao"]],
  ["IN", "India", 10, ["Kerala", "Delhi", "Karnataka"]],
  ["BG", "Bulgaria", 8, ["Sofia-Capital", "Plovdiv", "Varna"]],
  ["SE", "Sweden", 6, ["Stockholm", "Skane", "Uppsala"]],
  ["MX", "Mexico", 6, ["Mexico City", "Jalisco", "Puebla"]],
  ["ZA", "South Africa", 5, ["Gauteng", "Western Cape", "KwaZulu-Natal"]],
  ["JP", "Japan", 4, ["Tokyo", "Osaka", "Hokkaido"]],
  ["FR", "France", 4, ["Ile-de-France", "Occitanie", "Brittany"]],
  ["NZ", "New Zealand", 3, ["Auckland", "Wellington", "Otago"]],
];
const STATES = [
  ["Texas", 62, ["Houston", "Dallas", "Austin"]],
  ["California", 58, ["Los Angeles", "San Diego", "San Francisco"]],
  ["Florida", 42, ["Miami", "Tampa", "Orlando"]],
  ["New York", 40, ["New York", "Buffalo", "Rochester"]],
  ["Ohio", 32, ["Columbus", "Cleveland", "Cincinnati"]],
  ["Pennsylvania", 30, ["Philadelphia", "Pittsburgh", "Allentown"]],
  ["Illinois", 28, ["Chicago", "Aurora", "Naperville"]],
  ["Washington", 24, ["Seattle", "Spokane", "Tacoma"]],
  ["Georgia", 22, ["Atlanta", "Savannah", "Augusta"]],
  ["North Carolina", 20, ["Charlotte", "Raleigh", "Durham"]],
  ["Arizona", 18, ["Phoenix", "Tucson", "Mesa"]],
  ["Colorado", 16, ["Denver", "Boulder", "Aurora"]],
  ["Michigan", 14, ["Detroit", "Grand Rapids", "Lansing"]],
  ["Alaska", 8, ["Anchorage", "Juneau", "Fairbanks"]],
];
const split = (n, names, shares) => names.map((name, i) => ({ name, count: Math.max(1, Math.round(n * shares[i])) }));
const place = (key, name, visits, places) => ({
  key,
  name,
  visits,
  places: split(visits, places, [0.4, 0.2, 0.1]),
  from: split(visits, ["Google", "Opened the app", "Direct"], [0.38, 0.36, 0.17]),
  on: split(visits, ["Website, phone", "Android app", "Website, computer"], [0.36, 0.28, 0.2]),
});
/**
 * A period's visits are the sum of its days, as on the live site (both count the same rows), so the map, the sources
 * and the chart agree here too.
 */
const inAll = (range) => points(120, "now").slice(-({ "1d": 1, "7d": 7, "30d": 30 }[range] ?? 1)).reduce((a, p) => a + p.visitors, 0);
/** Counts grown to a period, the largest taking what rounding leaves, so they add up to `whole`. */
function grow(counts, whole) {
  const sum = counts.reduce((a, n) => a + n, 0);
  const out = counts.map((n) => Math.round((n / sum) * whole));
  out[0] += whole - out.reduce((a, n) => a + n, 0);
  return out;
}

// ── How they came, and what they read on ─────────────────────────────────────────────────────────────────────────
const CAME = [
  ["search", "Search", 331],
  ["direct", "Direct", 223],
  ["social", "Social", 101],
  ["site", "Other sites", 36],
  ["email", "Email", 22],
  ["assistant", "AI assistants", 7],
];
const READ_ON = [
  ["web-phone", "Website, phone", 432],
  ["android-app", "Android app", 346],
  ["web-computer", "Website, computer", 263],
  ["ios-app", "iPhone app", 148],
  ["web-tablet", "Website, tablet", 25],
  ["desktop-app", "Windows app", 20],
  ["unknown", "Unknown", 0],
];
const PLACES = [
  ["Google", "search", 280],
  ["Instagram", "social", 60],
  ["Bing", "search", 30],
  ["YouTube", "social", 24],
  ["DuckDuckGo", "search", 21],
  ["Gmail", "email", 16],
  ["Reddit", "social", 12],
  ["ChatGPT", "assistant", 7],
];

// ── Who is here now: invented, each in a large city ──────────────────────────────────────────────────────────────
const HERE = [
  ["chicago", "Chicago", "Illinois", "United States", "US", 41.88, -87.63, "/prayers/personal/morning", "Your rule · Morning", 3, "Opened the app", "direct", "Android app", "android-app"],
  ["houston", "Houston", "Texas", "United States", "US", 29.76, -95.37, "/bible/john/3", "John 3", 6, "Google", "search", "Website, phone", "web-phone"],
  ["newyork", "New York", "New York", "United States", "US", 40.71, -74.01, "/saints", "Saints", 2, "Instagram", "social", "Website, phone", "web-phone"],
  ["losangeles", "Los Angeles", "California", "United States", "US", 34.05, -118.24, "/", "The front page", 1, "Direct", "direct", "Website, computer", "web-computer"],
  ["toronto", "Toronto", "Ontario", "Canada", "CA", 43.65, -79.38, "/bible/john/1", "John 1", 12, "Google", "search", "Website, computer", "web-computer"],
  ["london", "London", "England", "United Kingdom", "GB", 51.51, -0.13, "/prayers", "Prayers", 4, "Opened the app", "direct", "iPhone app", "ios-app"],
  ["athens", "Athens", "Attica", "Greece", "GR", 37.98, 23.73, "/saints/basil-the-great", "St. Basil the Great", 9, "Google", "search", "Website, phone", "web-phone"],
  ["bucharest", "Bucharest", "Bucuresti", "Romania", "RO", 44.43, 26.1, "/prayers/personal/evening", "Your rule · Evening", 5, "Opened the app", "direct", "Android app", "android-app"],
  ["belgrade", "Belgrade", "Belgrade", "Serbia", "RS", 44.79, 20.45, "/bible/psalms/50", "Psalm 50", 7, "Opened the app", "direct", "Android app", "android-app"],
  ["berlin", "Berlin", "Berlin", "Germany", "DE", 52.52, 13.41, "/councils", "Councils", 11, "Direct", "direct", "Website, computer", "web-computer"],
  ["melbourne", "Melbourne", "Victoria", "Australia", "AU", -37.81, 144.96, "/", "The front page", 1, "Opened the app", "direct", "iPhone app", "ios-app"],
  ["nairobi", "Nairobi", "Nairobi", "Kenya", "KE", -1.29, 36.82, "/prayers/personal/morning", "Your rule · Morning", 8, "Opened the app", "direct", "Android app", "android-app"],
];
const at = (minAgo) => new Date(NOW - minAgo * MIN).toISOString();
const sessions = () =>
  HERE.map(([id, city, region, country, countryCode, lat, lng, path, title, since, from, fromKind, on, onKind], i) => ({
    id, city, region, country, countryCode, lat, lng, path, title, from, fromKind, on, onKind,
    firstSeen: at(since),
    lastSeen: at(0.1 + (i % 5) * 0.2),
    trail: [{ path: "/", at: at(since), title: "The front page" }, ...(path === "/" ? [] : [{ path, at: at(since / 2), title }])],
  }));

// ── The rest of the panel: quiet, so nothing but Traffic is on the picture ───────────────────────────────────────
const probe = (service, status = "ok") => ({ service, status, detail: status === "ok" ? "" : "no answer in 10 seconds", latencyMs: 40 });

export function answer(url, { state = "" } = {}) {
  const u = new URL(url);
  const q = u.searchParams;
  const ok = (body) => ({ status: 200, body });
  const down = { status: 502, body: { error: "Could not be read." } };
  const traffic = /^\/api\/admin\/(stats|traffic|totals|sources|audience|traffic\/map)$/.test(u.pathname);
  if (traffic && state === "unread") return down;
  const none = state === "empty";
  switch (u.pathname) {
    case "/api/admin/stats": {
      const here = none ? [] : sessions();
      if (q.get("part") === "live") return ok({ liveCount: here.length, sessions: here, generatedAt: at(0) });
      return ok({
        liveCount: here.length,
        sessions: here,
        today: none ? { visitors: 0, views: 0, signups: 0, visitorsYesterdayByNow: 0 } : { visitors: TODAY.visitors, views: TODAY.views, signups: TODAY.signups, visitorsYesterdayByNow: TODAY.byNow },
        generatedAt: at(0),
      });
    }
    case "/api/admin/traffic": {
      const range = q.get("range") ?? "30d";
      const latest = q.get("latest") === "complete" ? "complete" : "now";
      const n = range === "all" ? 200 : Number.parseInt(range, 10) || 30;
      const p = points(n, latest);
      return ok({ range, days: n, latest, points: none ? p.map((d) => ({ ...d, visitors: 0, views: 0, signups: 0 })) : p, generatedAt: at(0) });
    }
    case "/api/admin/totals":
      return ok({ lifetimeVisitors: 123456, lifetimePageviews: 654321, lifetimeSignups: 4321, oldestSessionAt: "2026-01-01T00:00:00Z" });
    case "/api/admin/sources": {
      const whole = none ? 0 : inAll(q.get("range"));
      const tally = (rows, of) => {
        const n = grow(rows.map((r) => r[2]), of);
        return rows.map(([key, label], i) => ({ key, label, count: n[i] }));
      };
      const platforms = tally(READ_ON, whole);
      const apps = platforms.filter((p) => p.key.endsWith("-app")).reduce((a, p) => a + p.count, 0);
      const web = whole - apps;
      const websiteSources = tally(CAME, web);
      const k = whole / TODAY.visitors;
      return ok({
        range: q.get("range"),
        total: apps + web,
        websiteSources,
        sources: websiteSources.map((s) => (s.key === "direct" ? { ...s, count: s.count + apps } : s)),
        places: PLACES.map(([key, kind, count]) => ({ key, label: key, kind, count: Math.round(count * k) })).filter((p) => p.count > 0),
        platforms,
        appSessions: apps,
        websiteSessions: web,
        partial: null,
        generatedAt: at(0),
      });
    }
    case "/api/admin/traffic/map": {
      const whole = none ? 0 : inAll(q.get("range"));
      // A few visits have no country, as on the live site.
      const unplaced = Math.round(whole * 0.003);
      const each = grow(COUNTRIES.map((c) => c[2]), whole - unplaced);
      const inside = q.get("in");
      const states = none ? [] : grow(STATES.map((s) => s[1]), Math.round(each[0] * 0.86));
      const countries = none ? [] : COUNTRIES.map(([key, name, , places], i) => place(key, name, each[i], places));
      // The states said on the country's card are the ones its own map counts.
      if (countries.length) countries[0].places = STATES.slice(0, 3).map(([name], i) => ({ name, count: states[i] }));
      return ok({
        range: q.get("range"),
        total: whole,
        countries,
        unplaced,
        in: inside,
        regions: inside === "US" ? STATES.map(([name, , places], i) => place(name, name, states[i], places)).filter(() => !none) : inside ? [] : null,
        regionsUnplaced: inside === "US" && !none ? each[0] - states.reduce((a, n) => a + n, 0) : inside ? 0 : null,
        partial: null,
        generatedAt: at(0),
      });
    }
    case "/api/admin/audience": {
      const whole = none ? 0 : inAll("30d");
      const part = (rows) => (none ? [] : rows.map(([name, k]) => [name, Math.round(whole * k)]));
      return ok({
        windowDays: 30,
        total: whole,
        countries: [],
        languages: part([["en", 0.71], ["ro", 0.07], ["el", 0.06], ["sr", 0.04], ["es", 0.03], ["pt", 0.03], ["de", 0.02], ["ru", 0.02]]).map(([code, count]) => ({ code, count })),
        browsers: part([["Chrome", 0.52], ["Safari", 0.31], ["Samsung Internet", 0.07], ["Firefox", 0.05], ["Edge", 0.05]]).map(([name, count]) => ({ name, count })),
        devices: { mobile: Math.round(whole * 0.77), desktop: Math.round(whole * 0.23), unknown: 0 },
        regions: part([["Texas", 0.043], ["California", 0.04], ["England", 0.039], ["Ontario", 0.032], ["Bucuresti", 0.029], ["Florida", 0.028], ["New York", 0.027], ["Attica", 0.025], ["Ohio", 0.022], ["Victoria", 0.02]]).map(([region, count], i) => ({ region, country: ["US", "US", "GB", "CA", "RO", "US", "US", "GR", "US", "AU"][i], count })),
        partial: null,
        generatedAt: at(0),
      });
    }
    case "/api/admin/onboarding": {
      const back = (share, of) => ({ count: Math.round(of * share), of, byBackground: { orthodox: 60, none: 20 }, byDoor: {}, byRoad: { practicing: 40, protestant: 20, catholic: 12 }, byIntent: { prayer: 44, fathers: 20, gospels: 16 }, ofBy: { road: { practicing: 150, protestant: 80, catholic: 50, seeker: 12 }, intent: { prayer: 140, fathers: 70, gospels: 60 } } });
      return ok({
        absent: false, truncated: false, days: 30, steps: {}, began: 600, skippedAt: { intent: 40, account: 30, background: 20 }, skipped: 90, finished: 480,
        answers: { background: { orthodox: 210, protestant: 96, none: 80, catholic: 64, "prefer-not": 30 }, level: {}, role: {}, intent: { prayer: 260, fathers: 190, gospels: 170, saints: 150, beliefs: 120, history: 90, feasts: 80, liturgy: 70 } },
        picks: { first: { prayer: 160, fathers: 90, gospels: 80, saints: 60 }, places: {} },
        finishedBy: { background: {}, level: {}, intent: { prayer: 160, fathers: 90, gospels: 80, saints: 60 }, platform: {}, door: { "tiktok-bio": 24 }, route: {}, account: {}, road: { practicing: 180, protestant: 90, none: 80, catholic: 60, seeker: 40 } },
        dayOne: {}, returned: { 2: back(0.4, 420), 7: back(0.3, 400), 30: back(0.2, 300) },
        weeks: ["2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"].map((week, i) => ({ week, finished: [84, 96, 108, 120, 72][i], byBackground: {} })),
        sentences: [],
      });
    }
    case "/api/admin/ab":
      return ok({ absent: false, tests: [] });
    case "/api/admin/screens": {
      const screens = [["today", 3200, 900, 40], ["bible-chapter", 2400, 700, 180], ["saint", 1200, 400, 90], ["prayers", 1000, 150, 30], ["chants", 600, 120, 60]].map(([screen, views, exits, medianSeconds]) => ({ screen, views, exits, wentOn: views - exits, medianSeconds, next: [{ screen: "today", count: Math.round(views * 0.3) }] }));
      const place = { views: { views: 8400, visits: 2270, exits: 2270, open: 12, medianSeconds: 60, screens }, events: { closes: 900, closedOn: [{ screen: "today", count: 400 }, { screen: "bible-chapter", count: 300 }, { screen: "saint", count: 200 }], spans: { "under-10s": 200, "10s-1m": 400, "1m-5m": 200, "over-5m": 100 }, firstOpens: 500, cameBack: { 1: { count: 200, of: 480 }, 7: { count: 120, of: 400 }, 30: { count: 50, of: 250 } } } };
      return ok({ absent: false, days: 30, countedAt: at(4), pageviews: { rows: 8400, cutAt: null }, events: { absent: false, rows: 1200, truncated: false }, where: { all: place, apps: place, web: place } });
    }
    case "/api/admin/engagement": {
      const page = (path, views, visitors) => ({ path, views, visitors, viewsPerVisitor: Math.round((views / visitors) * 10) / 10 });
      const pages = [page("/", 3200, 2400), page("/bible/john/1", 900, 600), page("/saints", 800, 500), page("/prayers", 700, 350), page("/saints/basil-the-great", 300, 200)];
      return ok({ range: q.get("range"), days: 30, totals: { totalViews: 8400, visitors: 2800, avgPagesPerVisitor: 3, returningSessions: 700, returnRate: 25 }, sections: [["home", 3200, 2400], ["bible", 2400, 900], ["saints", 1600, 700], ["prayers", 1200, 400]].map(([section, views, visitors]) => ({ section, views, visitors, viewsPerVisitor: Math.round((views / visitors) * 10) / 10 })), topPages: pages, revisited: pages.slice(1), partial: null });
    }
    case "/api/admin/in-use":
      return ok({
        absent: false, truncated: false, days: 30,
        bibles: [{ translation: "kjv", downloads: 60 }, { translation: "web", downloads: 40 }],
        plans: [{ plan: "psalter", begun: 48, finished: 6 }, { plan: "gospels", begun: 36, finished: 9 }, { plan: "nativity", begun: 24, finished: 12 }],
        journal: { written: 90, shared: 6 },
        versions: [{ version: "2.0", deviceDays: 1800, share: 0.75 }, { version: "1.9", deviceDays: 480, share: 0.2 }, { version: "1.8", deviceDays: 120, share: 0.05 }],
      });
    case "/api/admin/overview":
      return ok({ ordersPending: 0, ordersPendingStale: 0, ordersPendingUnchecked: 0, pendingNewestStaleAt: null, lastWebhookAt: at(30), lastWebhookLogReadable: true, lastWebhookLogMissing: false, lastReconcileAt: null, revenueTodayCents: 0, revenueSeries: [], revenueSource: "stripe", storePlus: null, ordersDegraded: false, paidPlus: 0, paidPro: 0 });
    case "/api/admin/health":
      return ok({ probes: [q.get("scope") === "outbound" ? probe("API.Bible (licensed Scripture)", state === "waiting" ? "fail" : "ok") : probe("Supabase Postgres")], generatedAt: at(0) });
    case "/api/admin/support":
      return ok({ open: state === "waiting" ? 1 : 0 });
    case "/api/admin/verification":
      return ok({ requests: [] });
    case "/api/admin/community":
      return ok({ recipes: 0, reports: 0, held: 0, waiting: 0 });
    case "/api/admin/planner/due":
      return ok({ overdue: 0, today: 0 });
    case "/api/admin/api-limits":
      return ok({ monthlyCalls: 1, mau: { ceiling: 1 } });
    case "/api/admin/timeline":
      return ok({ now: at(0), from: at(7 * 24 * 60), more: false, line: state === "news" ? { at: at(60), basis: "use" } : null, events: state === "news" ? [9, 18, 27].map((m) => ({ id: `sample-${m}`, at: at(m), kind: "readers", title: "A new reader", detail: "", tab: "users" })) : [], readers: { times: [] }, unread: [], full: [] });
    case "/api/admin/usage":
      return ok({ ok: true });
    default:
      return null;
  }
}
