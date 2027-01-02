// Made-up members for the checks, each wearing something else, and the sheet they open in. Given to the design's checks
// by name (system/checks/screens.mjs): "own", "member", "member-2", "dressed", "dressed-2", and the editor, "edit" and its parts.
import fs from "node:fs";

import { community, DAY, NOW } from "../../feed/checks/sample.mjs";
import { PROFILE, sleep, still, TREE } from "../../../system/checks/lib.mjs";

const PLAIN = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
const at = (id) => ({ id, since: "2026-12-01T00:00:00Z" });
const post = (i, title, excerpt, likes, replies) => ({ id: `51a2d1e5-0000-4000-8000-0000000002${String(i).padStart(2, "0")}`, kind: "discussion", title, excerpt, quoteSource: null, createdAt: `2026-12-${String(30 - i * 2).padStart(2, "0")}T12:00:00Z`, likes, replies });

/** One member, whole: words, a saint, a verse, badges and posts. `o.cosmetics` is what they wear. */
export const member = (o = {}) => ({
  handle: "anastasia", name: "Anastasia", avatar: null, verified: false, tier: null, joinedAt: "2026-05-14T00:00:00Z",
  bio: "Mother of three, baker of too much bread. I read the Psalms before the house wakes.", status: "Learning the Hours, one at a time",
  patronSaint: { slug: "anastasia-the-pharmakolytria", name: "St. Anastasia the Deliverer from Potions" }, favoriteVerse: { ref: "psalms/26/1", label: "Psalm 26:1", href: "/bible/psalms/26/" },
  badges: [at("plus"), at("first_share"), at("streak_7"), at("early_reader")],
  posts: [post(1, "Which akathist first?", "A friend asked me where to begin. What would you say?", 3, 4), post(2, null, "Thank you all for the prayers. He is home.", 21, 6), post(3, "A small corner for icons", "We have one shelf by the window. How did you begin yours?", 9, 11)],
  parish: null, private: false, postsHidden: false, nameDay: null, nowReading: null, clergy: null, links: [], ...o, cosmetics: { ...PLAIN, ...(o.cosmetics ?? {}) },
});
/** What a member may wear at once: a feast's cloth, a theme, the laurel, a name's color, gold dust and the northern lights. */
export const DRESSED = { bannerColor: "#7d1d27", themePrimary: "#1f3a6b", themeAccent: "#0b1424", decoration: "laurel", effect: "gold-dust", nameColor: "gold", bannerMotion: "aurora" };
export const relation = (o = {}) => ({ relation: { mine: false, following: false, followsYou: false, mutuals: [], greeted: false, canGift: false, muted: false, ...o } });
/** The answers of a Community whose Anastasia is this member. */
export const answers = (o) => ({ ...community(NOW), "/api/community/profile": { profile: member(o) }, "/api/community/relation": relation() });

/** A true tap on their name over their post, then the sheet at rest; `down` scrolls it. */
const opened = (down = 0) => async (page) => {
  await page.locator('article button:has-text("Anastasia")').first().tap(); await sleep(1900); await still(page);
  if (down) { await page.evaluate((y) => { const s = [...document.querySelectorAll("[role=dialog] *")].find((e) => e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)); if (s) s.scrollTop = y; }, down); await sleep(700); }
};
const sheet = (o) => ({ day: DAY, answers: answers(o), wait: 3200 });
/** The day on which these posts were written. */
export const sheetDay = DAY;

/** The editor after these taps, in turn: a tool's id, a tile's place in its set (from 0), or a part's id after "#". */
const edited = (...taps) => async (page) => {
  for (const x of taps) {
    if (typeof x === "number") {
      // As a finger does it: the tile is brought into the room between the held card and the bar at the foot first.
      await page.locator(".pe-tile").nth(x).evaluate((e) => {
        const t = e.getBoundingClientRect(), from = document.querySelector(".pe-hold").getBoundingClientRect().bottom, to = innerHeight - 96;
        if (t.top < from || t.bottom > to) scrollBy({ top: t.top - from - 12, behavior: "instant" });
      });
      await page.locator(".pe-tile").nth(x).tap();
    }
    else if (x.startsWith("#")) await page.locator(`#pe-part-${x.slice(1)}`).tap();
    else if (x.startsWith("@")) await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), Number(x.slice(1)));
    else await page.locator(`[data-tool="${x}"]`).tap();
    await sleep(700);
  }
  await sleep(500); await still(page);
};
const EDIT = "/account/profile/edit/";
/** A picture handed in as a phone hands one in, and being placed: the nth of the editor's two (the face, the banner), from the front page's own. */
const placing = (nth, name) => async (page) => {
  await page.locator("main input[type=file]").nth(nth).setInputFiles({ name: "mine.webp", mimeType: "image/webp", buffer: fs.readFileSync(`${TREE}/public/front/${name}`) });
  await page.waitForSelector("[data-crop-frame] img"); await sleep(1400); await still(page);
};
/** The editor's words, and one of its three lists open over them. */
const listed = (what) => async (page) => {
  await edited("#words")(page);
  await page.locator(what).first().evaluate((e) => { e.scrollIntoView({ block: "center", behavior: "instant" }); e.click(); });
  await sleep(1400); await still(page);
};
export const PROFILES = [
  { id: "own", name: "Your own profile", to: "/account/profile/" },
  { id: "own-2", name: "Your own profile, further", to: "/account/profile/", act: async (page) => { await page.evaluate(() => scrollTo({ top: 760, behavior: "instant" })); await sleep(500); } },
  { id: "member", name: "A member's profile", to: "/community/", o: sheet({}), act: opened(), sel: "[role=dialog]" },
  { id: "member-2", name: "A member's profile, further", to: "/community/", o: sheet({}), act: opened(760), sel: "[role=dialog]" },
  { id: "dressed", name: "A member with everything on", to: "/community/", o: sheet({ cosmetics: DRESSED }), act: opened(), sel: "[role=dialog]" },
  { id: "dressed-2", name: "A member with everything on, further", to: "/community/", o: sheet({ cosmetics: DRESSED }), act: opened(760), sel: "[role=dialog]" },
  { id: "edit", name: "The editor: a banner", to: EDIT, act: edited(6) },
  { id: "edit-theme", name: "The editor: a theme tried on", to: EDIT, act: edited("theme", 7) },
  { id: "edit-frame", name: "The editor without Plus: a frame tried on", to: EDIT, o: { plus: false, answers: { "/api/profile/me": { state: "ok", ok: true, profile: { ...PROFILE, subscribed: false, tier: null } } } }, act: edited("frame", 3) },
  { id: "edit-effect", name: "The editor: an effect", to: EDIT, act: edited("effect", 1) },
  { id: "edit-name", name: "The editor: a name's color", to: EDIT, act: edited("name", 1) },
  { id: "edit-badges", name: "The editor: the badges", to: EDIT, act: edited("badges", 1) },
  { id: "edit-words", name: "The editor: the words", to: EDIT, act: edited("#words") },
  { id: "edit-words-2", name: "The editor: what you keep close, and links", to: EDIT, act: edited("#words", "@640") },
  { id: "edit-share", name: "The editor: privacy", to: EDIT, act: edited("#share") },
  { id: "edit-photo", name: "A photo being placed", to: EDIT, act: placing(0, "church.v1.webp"), sel: "[role=dialog]" },
  { id: "edit-banner", name: "A banner being placed", to: EDIT, act: placing(1, "church-wide.v1.webp"), sel: "[role=dialog]" },
  { id: "edit-books", name: "The favorite verse's book", to: EDIT, act: listed("[data-book-choose]"), sel: "[role=dialog]" },
  { id: "edit-network", name: "A link's network", to: EDIT, o: { answers: { "/api/profile/me": { state: "ok", ok: true, profile: { ...PROFILE, socialLinks: [{ k: "youtube", v: "maria" }] } } } }, act: listed("[data-platform-choose]"), sel: "[role=dialog]" },
  { id: "edit-patron", name: "The patron saint", to: EDIT, act: listed("[data-patron-choose]"), sel: "[role=dialog]" },
];
