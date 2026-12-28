// One made-up reader, signed in, with a few weeks of life in Purify: for a drawing of a screen that is the reader's own.
//
//   READER=1 node docs/plans/v2.1/suggestions/notes/shoot.mjs ...      the pictures as that reader sees them
//   READER=new, READER=plus                                           the same reader on their first day, and as a member of Plus
//   node docs/plans/v2.1/suggestions/notes/reader.mjs 3199             their account's answers, for the copy's server:
//                                                                     start it with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199
//
// Nobody real: the name, the address and every number here are made up, and nothing leaves the machine.
import http from "node:http";

const UID = "00000000-0000-4000-8000-000000000031";
const NAME = "Catherine";
const USER = {
  id: UID,
  email: "reader@example.com",
  aud: "authenticated",
  role: "authenticated",
  app_metadata: { provider: "google", providers: ["google"] },
  identities: [{ provider: "google" }],
  user_metadata: { display_name: NAME },
  created_at: "2026-03-02T09:00:00Z",
  last_sign_in_at: "2027-01-24T21:10:00Z",
};
/** Her picture is one of the app's own drawings: a church under the moon. */
const PICTURE = "/art/parish.v2.webp";
const PLAIN = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
const at = (id) => ({ id, at: "2026-12-01T00:00:00Z" });
export const PROFILE = {
  handle: "catherine", name: NAME, avatar: PICTURE, verified: false, tier: null, joinedAt: "2026-03-02T00:00:00Z",
  bio: null, status: "Reading St. John's Gospel, slowly.", patronSaint: { slug: "catherine-of-alexandria", name: "St. Catherine of Alexandria" },
  favoriteVerse: { ref: "john/1/5", label: "John 1:5", href: "/bible/john/1/" }, cosmetics: PLAIN,
  badges: [at("early_reader"), at("first_share"), at("streak_7")], posts: [], parish: null, private: false, postsHidden: false, nameDay: null, nowReading: null, clergy: null, links: [],
  saved: PLAIN, subscribed: false, handleChangedAt: null,
  settings: { parish: null, private: false, hidePosts: false, hideJoined: false, showNowReading: false, calendar: "new", pushCommunity: false, showStreak: false },
  nextNameDay: "2027-11-25", allBadges: [at("early_reader"), at("first_share"), at("streak_7")], hiddenBadges: [], socialLinks: [],
  clergyRequest: { status: "none", rank: null, jurisdiction: null, parish: null, note: null },
};

/** Their first day: a name, and nothing kept yet. */
const FIRST_DAY = { ...PROFILE, handle: null, avatar: null, status: null, patronSaint: null, favoriteVerse: null, badges: [], allBadges: [], nextNameDay: null };
/** A member of Plus who has dressed the card: the Theotokos' blue, a halo, candlelight and a gilded name. */
const DRESSED = { ...PLAIN, themePrimary: "#1f3a6b", themeAccent: "#0b1424", decoration: "halo", effect: "candlelight", nameColor: "gilded" };
const MEMBER = { ...PROFILE, tier: "plus", subscribed: true, cosmetics: DRESSED, saved: DRESSED };
const READERS = { new: FIRST_DAY, plus: MEMBER };
const SESSION = { access_token: "drawing", refresh_token: "drawing", token_type: "bearer", expires_in: 3600, expires_at: 1_900_000_000, user: USER };

/** Signs the made-up reader in to one browser context, on one day, with what their device keeps. */
export async function signIn(ctx, port, day, kind = "1") {
  const session = SESSION;
  const profile = READERS[kind] ?? PROFILE;
  const first = kind === "new";
  await ctx.addCookies([{ name: "sb-127-auth-token", value: encodeURIComponent(JSON.stringify(session)), url: `http://localhost:${port}` }]);
  const noon = Date.parse(`${day}T12:00:00-05:00`);
  const back = (days) => noon - days * 86_400_000;
  const key = (days) => new Date(back(days)).toISOString().slice(0, 10);
  const strip = [6, 5, 4, 3, 2, 1, 0].map((d) => ({ date: key(d), state: d === 5 ? "missed" : "kept" }));
  const kept = {
    "purify:church": "oca",
    "purify.myPicture": JSON.stringify({ uid: UID, name: NAME, picture: profile.avatar }),
    "purify.myCard": JSON.stringify({ uid: UID, card: profile, at: back(0) }),
    "purify.myBadges": JSON.stringify({ uid: UID, ids: profile.badges.map((b) => b.id), at: back(0) }),
    "purify.prayers.morning.dates": JSON.stringify([4, 3, 2, 1, 0].map(key)),
    "purify.prayers.recents": JSON.stringify([{ id: "morning", title: "Morning Prayers", href: "/prayers/morning", at: back(0.1) }]),
    "purify:bible:last": JSON.stringify({ book: "john", bookName: "John", chapter: 6, verse: 27, totalVerses: 71, ts: back(0.05) }),
    "purify:reading-history": JSON.stringify([
      { kind: "work", href: "/saints/athanasius-the-great/on-the-incarnation", label: "On the Incarnation", saintSlug: "athanasius-the-great", at: back(1) },
      { kind: "work", href: "/saints/john-chrysostom/on-the-priesthood", label: "On the Priesthood", saintSlug: "john-chrysostom", at: back(9) },
    ]),
    "purify:reading-progress": JSON.stringify({
      "athanasius-the-great/on-the-incarnation": { n: 1, i: 0, of: 1, f: 0.42, at: back(1) },
      "john-chrysostom/on-the-priesthood": { n: 6, i: 5, of: 6, f: 1, done: true, at: back(9) },
    }),
    "purify:read-to-end": JSON.stringify({ councils: [], works: ["john-chrysostom/on-the-priesthood"] }),
    "purify:bookmarks": JSON.stringify([
      { id: "d1", addedAt: back(3), label: "John 1:5", kind: "bible-verse", book: "john", bookName: "John", chapter: 1, verse: 5 },
      { id: "d2", addedAt: back(1), label: "Matthew 11:28", kind: "bible-verse", book: "matthew", bookName: "Matthew", chapter: 11, verse: 28 },
      { id: "d3", addedAt: back(4), label: "St. Mary of Egypt", kind: "saint", saintSlug: "mary-of-egypt", saintName: "St. Mary of Egypt" },
      { id: "d4", addedAt: back(6), label: "On the Priesthood, Book III", kind: "writing-section", saintSlug: "john-chrysostom", saintName: "St. John Chrysostom", workSlug: "on-the-priesthood", workTitle: "On the Priesthood", sectionN: 3 },
    ]),
    "purify:bible:psalms:50:12": JSON.stringify({ highlighted: true, color: "blue", at: new Date(back(2)).toISOString(), hlAt: new Date(back(2)).toISOString() }),
    "purify:journal": JSON.stringify([
      { id: "j1", kind: "reflection", body: "A quiet morning.", createdAt: new Date(back(1)).toISOString(), updatedAt: new Date(back(1)).toISOString() },
      { id: "j2", kind: "prayer", body: "For my father.", createdAt: new Date(back(5)).toISOString(), updatedAt: new Date(back(5)).toISOString() },
    ]),
  };
  const device = first ? Object.fromEntries(Object.entries(kept).filter(([k]) => k.startsWith("purify.my"))) : kept;
  await ctx.addInitScript((rows) => {
    for (const [k, v] of Object.entries(rows)) localStorage.setItem(k, v);
  }, device);
  const json = (route, body, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  await ctx.route("**/api/profile/me*", (r) => json(r, { state: "ok", ok: true, profile }));
  await ctx.route("**/api/streak*", (r) => json(r, first
    ? { state: "ok", current: 0, best: 0, keptToday: false, lastKept: null, saved: false, strip: strip.map((d) => ({ ...d, state: "missed" })), today: key(0) }
    : { state: "ok", current: 5, best: 23, keptToday: true, lastKept: key(0), saved: false, strip, today: key(0) }));
  // Their row, as the page itself asks for it: a first day has no picture yet.
  if (first) {
    await ctx.route("**/rest/v1/profiles*", (r) => {
      const row = { id: UID, display_name: NAME, avatar_url: null, has_password: true };
      return json(r, (r.request().headers().accept ?? "").includes("vnd.pgrst.object") ? row : [row]);
    });
  }
  await ctx.route("**/api/profile/patron-saint*", (r) => json(r, { slug: profile.patronSaint?.slug ?? null }));
}

if (process.argv[1]?.endsWith("reader.mjs")) {
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "content-type": "application/json" };
  const say = (res, code, body) => {
    res.writeHead(code, cors);
    res.end(body === undefined ? undefined : JSON.stringify(body));
  };
  http
    .createServer((req, res) => {
      if (req.method === "OPTIONS") return say(res, 204);
      const { pathname } = new URL(req.url, "http://localhost");
      if (pathname === "/auth/v1/user") return say(res, 200, USER);
      if (pathname === "/auth/v1/token") return say(res, 200, SESSION);
      const one = (req.headers.accept ?? "").includes("vnd.pgrst.object");
      const row = { id: UID, display_name: NAME, avatar_url: PICTURE, has_password: true };
      if (pathname === "/rest/v1/profiles") return say(res, 200, one ? row : [row]);
      if (one) return say(res, 406, { code: "PGRST116", message: "no rows", details: "", hint: null });
      say(res, 200, []);
    })
    .listen(Number(process.argv[2] ?? 3199), "127.0.0.1");
}
