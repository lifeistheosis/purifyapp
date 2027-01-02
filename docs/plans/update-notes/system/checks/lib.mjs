// The app's own export, opened as his phone opens it: 434 by 964 at 2.8125, a status bar of 46 and a gesture bar of 24,
// as one made-up reader, in one look, on one day. Nothing is sent anywhere: the accounts' address is answered here with
// made-up rows, Purify's own public pages (today's readings, the saints of the day) are read with GET, and everything else is refused.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

// APP_TREE: the repository with its node_modules. APP_OUT: the export to open. PICS: where pictures go.
export const TREE = process.env.APP_TREE ?? new URL("../../../../../", import.meta.url).pathname.replace(/\/$/, "");
export const OUT = process.env.APP_OUT ?? `${TREE}/out`;
export const PICS = process.env.PICS ?? path.join(os.tmpdir(), "purify-system");
fs.mkdirSync(PICS, { recursive: true });
export const { chromium } = createRequire(`${TREE}/package.json`)("playwright");
export const { go, ORIGIN, NATIVE_UA, serveLikeTheShell } = await import(`${TREE}/scripts/lib/shell-server.mjs`);
export const { mainWeb } = await import(`${TREE}/scripts/lib/main-web.mjs`);
export const HIS = { w: 434, h: 964, top: 46, foot: 24, scale: 2.8125 };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// A large picture is painted in the frame that shows it, never a frame later, or a screenshot can be taken without it.
export const launch = () => chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--hide-scrollbars", "--disable-checker-imaging"] });

const UID = "00000000-0000-4000-8000-000000000031";
const NAME = "Catherine";
const PICTURE = "/art/parish.v2.webp";
const USER = {
  id: UID, email: "reader@example.com", aud: "authenticated", role: "authenticated",
  app_metadata: { provider: "google", providers: ["google"] }, identities: [{ provider: "google" }],
  user_metadata: { display_name: NAME }, created_at: "2026-03-02T09:00:00Z", last_sign_in_at: "2026-12-29T21:10:00Z",
};
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
const TOKEN = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: UID, aud: "authenticated", role: "authenticated", exp: 1_900_000_000, email: USER.email })}.drawing`;
const SESSION = { access_token: TOKEN, refresh_token: "drawing", token_type: "bearer", expires_in: 3600, expires_at: 1_900_000_000, user: USER };
const PLAIN = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
const at = (id) => ({ id, at: "2026-12-01T00:00:00Z" });
export const PROFILE = {
  handle: "catherine", name: NAME, avatar: PICTURE, verified: false, tier: "plus", joinedAt: "2026-03-02T00:00:00Z",
  bio: null, status: "Reading St. John's Gospel, slowly.", patronSaint: { slug: "catherine-of-alexandria", name: "St. Catherine of Alexandria" },
  favoriteVerse: { ref: "john/1/5", label: "John 1:5", href: "/bible/john/1/" }, cosmetics: PLAIN,
  badges: [at("early_reader"), at("first_share"), at("streak_7")], posts: [], parish: null, private: false, postsHidden: false, nameDay: null, nowReading: null, clergy: null, links: [],
  saved: PLAIN, subscribed: true, handleChangedAt: null,
  settings: { parish: null, private: false, hidePosts: false, hideJoined: false, showNowReading: false, calendar: "new", pushCommunity: false, showStreak: false },
  nextNameDay: { today: false, date: "2027-11-25" }, allBadges: [at("early_reader"), at("first_share"), at("streak_7")], hiddenBadges: [], socialLinks: [],
  clergyRequest: { status: "none", rank: null, jurisdiction: null, parish: null, note: null },
};

/** Community, in plain sample words by made-up readers. */
const POSTS = [
  ["Anastasia", "discussion", "Which akathist first?", "A friend asked me where to begin. What would you say?", 4, 3, 2],
  ["Basil", "discussion", "The Hours at work", "Does anyone keep the sixth hour on a lunch break?", 7, 5, 5],
  ["Nina", "prayer_request", null, "Please pray for my grandmother, who goes into the hospital on Monday.", 2, 0, 9],
  ["Philip", "discussion", null, "My first week here. Glad to have found it.", 3, 6, 20],
  ["Thekla", "discussion", "On keeping quiet", "I sat with one psalm this morning and left the rest for tomorrow.", 1, 4, 28],
];
const posts = (now) => POSTS.map(([name, kind, title, body, replies, likes, hours], i) => ({
  id: `51a2d1e5-0000-4000-8000-00000000000${i + 1}`, kind, title, body, quote_text: null, quote_source: null, quote_href: null,
  author_name: name, author_avatar: null, author_verified: false, author_mark: null, author_handle: name.toLowerCase(), author_decoration: null, author_name_color: null, author_clergy: null,
  reply_count: replies, like_count: likes, dislike_count: 0, created_at: new Date(now - hours * 3_600_000).toISOString(), pinned_at: null, category: null, chapter_ref: null, feast_slug: null,
  amen_count: kind === "prayer_request" ? 6 : 0, praying_count: kind === "prayer_request" ? 6 : 0, glory_count: 0, mine: false, viewer_vote: 0, image_url: null, edited_at: null,
}));

/** What the device keeps of a reader of some months. */
function life(now, tz = 5) {
  const back = (d) => now - d * 86_400_000; const iso = (d) => new Date(back(d)).toISOString(); const key = (d) => new Date(back(d) - tz * 3_600_000).toISOString().slice(0, 10);
  return {
    "purify:church": "oca",
    "purify.myPicture": JSON.stringify({ uid: UID, name: NAME, picture: PICTURE }),
    "purify.myCard": JSON.stringify({ uid: UID, card: PROFILE, at: now }),
    "purify.myBadges": JSON.stringify({ uid: UID, ids: PROFILE.badges.map((x) => x.id), at: now }),
    "purify.prayers.morning.dates": JSON.stringify([4, 3, 2, 1].map(key)),
    "purify.prayers.recents": JSON.stringify([{ id: "morning", title: "Morning Prayers", href: "/prayers/morning", at: back(1) }]),
    "purify:bible:last": JSON.stringify({ book: "john", bookName: "John", chapter: 6, verse: 27, totalVerses: 71, ts: back(0.5) }),
    "purify:reading-history": JSON.stringify([{ kind: "work", href: "/saints/athanasius-the-great/on-the-incarnation", label: "On the Incarnation", saintSlug: "athanasius-the-great", at: back(1) }]),
    "purify:reading-progress": JSON.stringify({ "athanasius-the-great/on-the-incarnation": { n: 1, i: 0, of: 1, f: 0.42, at: back(1) } }),
    "purify:bookmarks": JSON.stringify([
      { id: "d1", addedAt: back(3), label: "John 1:5", kind: "bible-verse", book: "john", bookName: "John", chapter: 1, verse: 5 },
      { id: "d2", addedAt: back(1), label: "Matthew 11:28", kind: "bible-verse", book: "matthew", bookName: "Matthew", chapter: 11, verse: 28 },
      { id: "d3", addedAt: back(4), label: "St. Mary of Egypt", kind: "saint", saintSlug: "mary-of-egypt", saintName: "St. Mary of Egypt" },
    ]),
    "purify:journal": JSON.stringify([{ id: "j1", kind: "reflection", body: "A quiet morning.", createdAt: iso(1), updatedAt: iso(1) }]),
  };
}

const SEEN = { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": JSON.stringify({ "2.0": "finished", "2.1": "finished" }), "purify.motion.notice": "1" };

export function supabaseRef(dir = `${OUT}/_next/static/chunks`) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { const r = supabaseRef(p); if (r) return r; }
    else if (f.name.endsWith(".js")) { const m = /https:\/\/([a-z0-9]{20})\.supabase\.co/.exec(fs.readFileSync(p, "utf8")); if (m) return m[1]; }
  }
  return null;
}
let REF;

/** The made-up reader in a browser context that already has the app in it: the answers, what the device keeps, the look.
 *  openApp below uses it, and scripts/slow-phone.mjs does by `--with checks/reader.mjs`. Answers what the app asked for. */
export async function asReader(ctx, now, o = {}) {
  const { look = null, reader = "1", lang = "en", store = {}, plus = true, reduce = false, answers = {} } = o;
  const asked = [];
  const cors = (q) => ({ "access-control-allow-origin": ORIGIN, "access-control-allow-credentials": "true", "access-control-allow-headers": q.headers()["access-control-request-headers"] ?? "*", "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS", "access-control-expose-headers": "*" });
  const json = (route, body, status = 200) => route.fulfill({ status, headers: cors(route.request()), contentType: "application/json", body: JSON.stringify(body) });
  const strip = [6, 5, 4, 3, 2, 1, 0].map((d) => ({ date: new Date(now - d * 86_400_000).toISOString().slice(0, 10), state: d === 5 ? "missed" : d === 0 ? "today" : "kept" }));
  const own = {
    "/api/profile/me": { state: "ok", ok: true, profile: PROFILE },
    "/api/streak": { state: "ok", current: 4, best: 23, keptToday: false, lastKept: strip[5].date, saved: false, strip, today: strip[6].date },
    "/api/profile/patron-saint": { slug: PROFILE.patronSaint.slug },
    "/api/community/posts": { posts: posts(now), nextCursor: null, hasMore: false },
    "/api/me/entitlement": plus ? { plus: true, pro: false, until: "2027-07-01T00:00:00Z" } : { plus: false, pro: false, until: null },
    ...answers,
  };
  const web = async (route) => {
    const q = route.request(), u = new URL(q.url());
    asked.push(`web ${q.method()} ${u.pathname}${u.search}`.slice(0, 200));
    if (q.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors(q) });
    const key = u.pathname.replace(/\/$/, "");
    if (own[key] !== undefined) {
      // An answer may read what was asked (?post=…), may take its time, and may refuse it: { __status: 409, … }, or 0 for a line that is down.
      const said = await (typeof own[key] === "function" ? own[key](u, q) : own[key]);
      if (said?.__status === undefined) return json(route, said);
      const { __status, ...body } = said;
      return __status === 0 ? route.abort("internetdisconnected") : json(route, body, __status);
    }
    if (q.method() !== "GET") return json(route, { ok: true });
    // A scene of the saints' stories is in the drawing's tree, and not yet on the website.
    const scene = key.startsWith("/covers/scenes/") && path.join(TREE, "public", path.normalize(key));
    if (scene && fs.existsSync(scene)) return route.fulfill({ status: 200, headers: cors(q), contentType: key.endsWith(".avif") ? "image/avif" : "image/jpeg", body: fs.readFileSync(scene) });
    // A chant's recording, its timings and the list of what may play: the website streams the tree's own files.
    const sung = key === "/audio/chants/live.json" ? "data/chants-live.json" : key.startsWith("/chant-timing/") ? `public/audio/chants${path.normalize(key.slice(13))}` : key.startsWith("/audio/chants/") ? `public${path.normalize(key)}` : null;
    if (sung && fs.existsSync(path.join(TREE, sung))) {
      const body = fs.readFileSync(path.join(TREE, sung)), ask = /^bytes=(\d+)-(\d*)$/.exec(q.headers().range ?? "");
      const headers = { ...cors(q), "cross-origin-resource-policy": "cross-origin", "accept-ranges": "bytes" }, contentType = sung.endsWith(".mp3") ? "audio/mpeg" : "application/json";
      if (!ask) return route.fulfill({ status: 200, headers, contentType, body });
      const to = Math.min(ask[2] ? Number(ask[2]) : body.length - 1, body.length - 1);
      return route.fulfill({ status: 206, headers: { ...headers, "content-range": `bytes ${ask[1]}-${to}/${body.length}` }, contentType, body: body.subarray(Number(ask[1]), to + 1) });
    }
    // A reader's own rows, or other readers' words, are never read from the live site.
    if (/^\/api\/(?!liturgical|today|feast|calendar|readings|saint|shop\/catalog|bible|search|daily|church)/.test(u.pathname)) return json(route, {}, 404);
    return mainWeb(route);
  };
  await ctx.route(/^https:\/\/(www\.)?purifyapp\.(net|onrender\.com)\//, web);
  await ctx.route(/^https:\/\/[a-z0-9]+\.supabase\.co\//, (route) => {
    const q = route.request(), u = new URL(q.url());
    asked.push(`door ${q.method()} ${u.pathname}${u.search}`.slice(0, 200));
    if (q.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors(q) });
    if (u.pathname === "/auth/v1/user") return json(route, USER);
    if (u.pathname === "/auth/v1/token") return json(route, SESSION);
    const one = (q.headers().accept ?? "").includes("vnd.pgrst.object");
    const rows = {
      "/rest/v1/profiles": [{ id: UID, display_name: NAME, avatar_url: PICTURE, has_password: true, handle: "catherine" }],
      "/rest/v1/entitlements": !plus ? [] : [{ user_id: UID, is_supporter: false, plus_until: "2027-07-01T00:00:00Z", plus_source: "stripe", pro_until: null, auto_renew: true }],
    }[u.pathname] ?? [];
    if (one) return rows[0] ? json(route, rows[0]) : json(route, { code: "PGRST116", message: "no rows", details: "", hint: null }, 406);
    return json(route, rows);
  });
  REF ??= supabaseRef();
  const jar = reader ? JSON.stringify([{ name: `sb-${REF}-auth-token`, value: `base64-${Buffer.from(JSON.stringify(SESSION)).toString("base64url")}` }]) : null;
  const kept = { ...SEEN, ...(reader ? life(now) : {}), ...(jar ? { "purify.supabase.auth": jar } : {}), ...(look ? { "purify.reader.theme": look } : {}), ...(reduce ? { "purify.motion": "off" } : {}), ...(lang !== "en" ? { "CapacitorStorage.purify_locale": lang, purify_locale: lang, "purify:locale": lang } : {}), ...store };
  await ctx.addInitScript(({ kept, lang }) => {
    try { if (localStorage.getItem("__laid") === null) { localStorage.setItem("__laid", "1"); for (const [k, v] of Object.entries(kept)) localStorage.setItem(k, v); } } catch {}
    if (lang !== "en") document.cookie = `purify_locale=${lang}; path=/`;
    window.androidBridge = { postMessage() {} };
    window.Capacitor = { ...(window.Capacitor ?? {}), getPlatform: () => "android", isNativePlatform: () => true };
  }, { kept, lang });
  return asked;
}

// The oldest iPhone that draws the app is one on iOS 15.4 to 15.8: a 6s, a 7, a first SE. Below it no style is read at all,
// since Tailwind keeps them in @layer. What these phones do not know is made an unknown word in each sheet as it is served,
// so a rule fails here as it fails there. Their pictures (no AVIF) are not imitated.
const onIos15 = (css) => css.replaceAll("color-mix(", "no-mix(").replace(/(\d)(cqw|cqh|cqi|cqb|cqmin|cqmax|lh)\b/g, "$1none").replaceAll("@container", "@no-container").replace(/([;{]overflow(?:-[xy])?:)\s*clip/g, "$1no-clip").replaceAll("animation-timeline", "no-timeline").replace(/safe center/g, "no-safe");

/** One page of the app. look: the registry's id ("dark", "parchment", "rose" ...). Signed in unless reader is null; with Plus unless plus is false. ios15: as such an iPhone reads the sheets. */
export async function openApp(b, to, o = {}) {
  const { day = "2026-12-30", time = "09:20", w = HIS.w, h = HIS.h, top = HIS.top, foot = HIS.foot, scale = HIS.scale, lang = "en", wait = 2600, letters = null } = o; // 2600 ms: before that the opening picture can still lie over the page, as a grey veil
  const now = Date.parse(`${day}T${time}:00-05:00`);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: true, hasTouch: true, userAgent: NATIVE_UA, colorScheme: "dark", locale: lang === "en" ? "en-US" : lang, timezoneId: "America/New_York", serviceWorkers: "block" });
  const said = [];
  await serveLikeTheShell(ctx, OUT, {});
  const asked = await asReader(ctx, now, o);
  if (o.before) await o.before(ctx); // what else stands in this phone before the app opens: its store (own/checks/phone-store.mjs)
  const page = await ctx.newPage();
  if (o.ios15) await page.route((u) => u.origin === ORIGIN && u.pathname.endsWith(".css"), (r) => r.fulfill({ status: 200, contentType: "text/css", body: onIos15(fs.readFileSync(path.join(OUT, path.normalize(new URL(r.request().url()).pathname)), "utf8")) }));
  page.on("pageerror", (e) => said.push(`THROWN ${String(e.stack ?? e).slice(0, 300)}`));
  page.on("console", (m) => { if (m.type() === "error") said.push(m.text().slice(0, 200)); });
  await page.clock.setFixedTime(new Date(now));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  // letters: 1.35 is a phone whose letters are set a third larger. The app scales its own letters this way (lib/ui/phoneTextSize.ts), and Capacitor does on Android.
  if (letters) await ctx.addInitScript((v) => { const set = () => { const h = document.documentElement?.style; h?.setProperty("-webkit-text-size-adjust", `${v * 100}%`); h?.setProperty("--letters", String(v)); }; set(); document.addEventListener("DOMContentLoaded", () => { set(); window.dispatchEvent(new Event("purify:letters")); }); }, letters);
  if (o.before) await o.before(ctx, page); // what a check lays down before the page's own code runs
  if (o.cold) await page.goto(ORIGIN + to, { waitUntil: "load" }); // opened on this page itself, with nothing of the app behind it
  else await go(page, to);
  await page.waitForTimeout(wait);
  await still(page);
  return { ctx, page, cdp, asked, said };
}

/** The pictures on the screen are in, and the first movement is over. */
export async function still(page) {
  await page.evaluate(() => {
    const seen = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight && r.bottom > 0 && (i.complete || i.loading !== "lazy"); });
    return Promise.race([Promise.all(seen.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 2500))]);
  });
  await page.waitForTimeout(350);
}

export async function shot(page, name, opt = {}) { const f = `${PICS}/${name}.png`; await page.screenshot({ path: f, ...opt }); return f; }

/** Several pictures on one sheet, each with its name over it. */
export async function sheet(b, files, to, { cols = 4, w = 434, cap = 964, scale = 1, bg = "#777" } = {}) {
  const ctx = await b.newContext({ viewport: { width: cols * (w + 14) + 14, height: 800 }, deviceScaleFactor: scale });
  const p = await ctx.newPage();
  const type = (f) => (/\.jpe?g$/.test(f) ? "jpeg" : /\.webp$/.test(f) ? "webp" : "png");
  await p.setContent(`<body style="margin:14px;background:${bg};font:15px sans-serif;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:14px;align-items:start">${files.map(([n, f]) => `<div><div style="background:#fff;padding:2px 6px">${n}</div><img style="display:block;width:${w}px;max-height:${cap}px;object-fit:cover;object-position:top" src="data:image/${type(f)};base64,${fs.readFileSync(f).toString("base64")}"></div>`).join("")}</body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: to, fullPage: true });
  await ctx.close();
}
