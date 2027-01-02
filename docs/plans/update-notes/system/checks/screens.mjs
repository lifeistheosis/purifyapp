// The main screens of the walk. Each: a name, an address, what the walk does there first, and the part that is measured.
import { sleep, still } from "./lib.mjs";
import { community, DAY, ID, NOW } from "../../community/feed/checks/sample.mjs";
import { PROFILES } from "../../community/profiles/checks/sample.mjs";
import { ID as ASKED, praying } from "../../community/pray/checks/sample.mjs";
const to = (y) => async (page) => { await page.evaluate((y) => scrollTo({ top: y < 0 ? document.documentElement.scrollHeight : y, behavior: "instant" }), y); await sleep(500); };
/** A true tap on the first visible control whose name matches. */
export const tapName = (re) => async (page) => {
  const m = await page.evaluate((re) => { const R = new RegExp(re, "i"); const e = [...document.querySelectorAll("button, a, [role=button], [role=tab]")].filter((e) => e.getClientRects().length && !e.closest("[inert], [aria-hidden=true]") && (R.test(e.getAttribute("aria-label") ?? "\u0000") || R.test(e.textContent.trim()))).sort((x, y) => x.textContent.length - y.textContent.length)[0]; if (!e) return null; let q = e.getBoundingClientRect(); if (q.top + q.height / 2 > innerHeight - 100 && getComputedStyle(e.closest("nav") ?? e).position !== "fixed") { const at = scrollY; e.scrollIntoView({ block: "center" }); q = e.getBoundingClientRect(); if (getComputedStyle(e).position === "fixed") scrollTo(0, at); } return [q.left + q.width / 2, q.top + q.height / 2]; }, re);
  if (!m) throw new Error(`nothing says ${re}`);
  await page.touchscreen.tap(m[0], m[1]); await sleep(1300);
};
export const SCREENS = [
  { id: "today", name: "Today", to: "/", o: { wait: 5200 } },
  { id: "today-2", name: "Today, its cards", to: "/", o: { wait: 5200 }, act: to(900) },
  { id: "chapter", name: "A chapter (John 1)", to: "/bible/john/1/" },
  { id: "discover", name: "Discover", to: "/discover/" },
  { id: "discover-2", name: "Discover, its end", to: "/discover/", act: to(-1) },
  { id: "prayers", name: "Prayers", to: "/prayers/" },
  { id: "prayers-2", name: "Prayers, further", to: "/prayers/", act: to(800) },
  { id: "you", name: "You", to: "/account/" },
  { id: "you-2", name: "You, further", to: "/account/", act: to(760) },
  { id: "settings", name: "Settings", to: "/settings/" },
  { id: "mode", name: "Settings, Reading mode", to: "/settings/reading-mode/" },
  { id: "community", name: "Community", to: "/community/" },
  { id: "sheet", name: "An open sheet (the chapter's settings)", to: "/bible/john/1/", act: async (page) => { await tapName("^more actions$")(page).catch(() => tapName("reader settings")(page)); await still(page); } },
];
/** Words that stand over a picture or its shadow, where the quiet was found too pale look by look before the one design. Named, never part of "all". */
export const OVER = [
  { id: "web", name: "A saint's web", to: "/saints/amphilochius-of-iconium/web/", o: { wait: 5200 } },
  { id: "chant", name: "A chant's head", to: "/chants/agni-parthene/" },
  { id: "council", name: "A council's head", to: "/councils/chalcedon/" },
  { id: "shelf", name: "A council's shelf", to: "/councils/chalcedon/", act: async (page) => { await page.evaluate(() => document.querySelector("[data-council-shelf], .council-shelf, [id*=shelf]")?.scrollIntoView({ block: "center" })); await sleep(900); } },
  { id: "plus", name: "The Plus page", to: "/premium/" },
  { id: "plus-2", name: "The Plus page, its plans", to: "/premium/", act: async (page) => { await page.evaluate(() => document.querySelector("[data-plan-card=pro]")?.scrollIntoView({ block: "start" })); await sleep(900); } },
  { id: "search", name: "Search, its doors", to: "/", act: async (page) => { await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.getClientRects().length && /^search/i.test(b.getAttribute("aria-label") ?? ""))?.click()); await sleep(1500); } },
];
/** Community with a full feed of made-up posts (community/feed/checks/sample.mjs): the page, and one post on its own. */
const full = { day: DAY, answers: community(NOW), wait: 3200 };
export const COMMUNITY = [
  { id: "feed", name: "Talk together, a full feed", to: "/community/", o: full },
  { id: "feed-2", name: "Talk together, further", to: "/community/", o: full, act: to(1100) },
  { id: "post", name: "A post and its replies", to: `/community/?post=${ID.long}`, o: full },
  { id: "question", name: "A question a priest answered", to: `/community/?post=${ID.question}`, o: full },
  { id: "feast", name: "The saint of the day's post", to: `/community/?post=${ID.feast}`, o: full },
];
/** Pray together with made-up people asked for (community/pray/checks/sample.mjs): the board, one person's page and its end, and asking. */
const asked = { day: DAY, answers: { ...community(NOW), ...praying().answers }, wait: 2600 };
const person = (id) => `/campaigns/detail/?id=${ASKED[id]}`;
const press = (selector, ms = 900) => async (page) => { await page.locator(selector).first().click({ timeout: 4000 }); await sleep(ms); };
export const PRAY = [
  { id: "pray", name: "Pray together", to: "/community/#pray", o: asked },
  { id: "pray-2", name: "Pray together, those asked for", to: "/community/#pray", o: asked, act: to(560) },
  { id: "person", name: "One person asked for", to: person("maria"), o: asked },
  { id: "reposed", name: "One of the reposed", to: person("nicholas"), o: asked },
  { id: "amen", name: "After Amen", to: person("maria"), o: asked, act: press("[data-amen]", 1500) },
  { id: "person-menu", name: "One's own, its menu", to: person("own"), o: asked, act: press("button[aria-haspopup=dialog][aria-label]") },
  { id: "nine", name: "Tonight's prayer", to: "/campaigns/nine/", o: asked },
  { id: "ask", name: "Ask for prayers", to: "/campaigns/new/", o: asked },
  { id: "ask-2", name: "Ask for prayers, its end", to: "/campaigns/new/", o: asked, act: to(-1) },
];
/** The screens a command names: "all", the names above, or any address of the app ("/bible/psalms/50/"), so each chat runs the checks on its own page. */
export const pick = (which = "all") => which === "all" ? SCREENS : which.split(",").map((w) => { const s = [...SCREENS, ...OVER, ...COMMUNITY, ...PRAY, ...PROFILES].find((s) => s.id === w) ?? (w.startsWith("/") ? { id: w.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home", name: w, to: w } : null); if (!s) throw new Error(`no screen is called ${w}: an address begins with /`); return s; });
/** The app's pages, for the counts that read the whole of it. */
export const PAGES = ["/", "/discover/", "/bible/", "/bible/john/1/", "/bible/psalms/50/", "/prayers/", "/prayers/morning/", "/prayers/personal/", "/prayers/prayer-rope/", "/prayers/akathists/", "/prayers/hours/", "/prayers/learning/", "/prayers/today/", "/account/", "/account/profile/", "/account/profile/edit/", "/settings/", "/settings/reading-mode/", "/settings/calendar/", "/settings/language/", "/settings/space/", "/settings/prayers/", "/settings/about/", "/settings/account/", "/settings/data/", "/settings/storage/", "/whats-new/", "/saints/", "/saints/apostle-jude/", "/saints/mary-of-egypt/", "/calendar/", "/fasting/", "/councils/", "/councils/chalcedon/", "/history/", "/theology/", "/theology/creed/", "/heresies/", "/heresies/arianism/", "/chants/", "/chants/agni-parthene/", "/premium/", "/plans/", "/plans/nativity/", "/reading/", "/reading/books/", "/saved/", "/florilegium/", "/journal/", "/community/", "/walkthroughs/job/", "/start/", "/signin/", "/dictionary/", "/catechism/", "/apologetics/", "/topics/", "/fathers-on/", "/who-said-it/", "/gift/", "/support/", "/faq/"];
