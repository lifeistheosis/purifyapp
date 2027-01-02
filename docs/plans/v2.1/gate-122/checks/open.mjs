// open.mjs : how a reader opens each thing that is pulled, by touch. OPEN[name].open(a) leaves it open and at rest.
import { sleep } from "./lib.mjs";
export const tapOn = async (a, sel, { nth = 0, wait = 900, text = null, dx = 0.5, dy = 0.5, any = false } = {}) => {
  let l = a.page.locator(sel); if (!any) l = l.filter({ visible: true }); if (text) l = l.filter({ hasText: text }); l = nth === -1 ? l.last() : l.nth(nth);
  // Brought to the middle where it would lie under a bar, as a reader does.
  await l.evaluate((e) => { const r = e.getBoundingClientRect(), y = (r.top + r.bottom) / 2; if (y < 100 || y > innerHeight - 130) if (!e.closest("[role=dialog]") || r.bottom > innerHeight || r.top < 0) e.scrollIntoView({ block: "center", behavior: "instant" }); }, null, { timeout: 6000 }).catch(() => {}); await sleep(200);
  const q = await l.boundingBox({ timeout: 6000 }); if (!q) throw new Error(`nothing to tap: ${sel} ${text ?? ""}`);
  await a.t.down(q.x + q.width * dx, q.y + q.height * dy); await sleep(60); await a.t.up(0); await sleep(wait); return q;
};
const name = (s) => `button[aria-label="${s}"]`;
const dlg = "[role=dialog] ";
const JOHN = "/bible/john/1/", CYP = "/saints/cyprian-of-carthage/on-the-mortality/";
/** Two words of a work's first paragraph chosen by a held thumb. */
const words = async (a) => { const q = await a.page.evaluate(() => { const e = document.querySelector("[data-mk]"); scrollBy({ top: e.getBoundingClientRect().top - 260, behavior: "instant" }); const r = document.createRange(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n = w.nextNode(); while (n && n.data.trim().length < 20) n = w.nextNode(); r.setStart(n, 4); r.setEnd(n, 9); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); await sleep(500); await a.t.down(q.x, q.y); await a.t.hold(700); await a.t.up(0); await sleep(900); };
export const OPEN = {
  bell: { page: "/today/", open: (a) => tapOn(a, name("Notifications")) },
  chapters: { page: JOHN, open: (a) => tapOn(a, 'button[aria-label^="Pick a chapter"]') },
  translation: { page: JOHN, open: (a) => tapOn(a, 'button[aria-label^="Switch translation"]') },
  more: { page: JOHN, open: (a) => tapOn(a, name("More actions")) },
  settings: { page: JOHN, open: async (a) => { await tapOn(a, name("More actions")); await tapOn(a, dlg + "button", { text: /Reader settings/ }); } },
  commentary: { page: JOHN, open: (a) => tapOn(a, name("Open commentary on verse 1"), { wait: 1400 }) },
  word: { page: JOHN, how: { store: { "purify:interlinear": "1" } }, open: (a) => tapOn(a, "main [data-verse] button, main button[data-word], main button", { text: /^[\u0370-\u03ff\u1f00-\u1fff,.·;]+$/, wait: 1400 }) },
  profile: { page: "/community/", how: { reader: "plus" }, open: (a) => tapOn(a, "main button", { text: /^Catherine$/, wait: 2200 }) },
  ownprofile: { page: "/community/", how: { reader: "plus" }, open: (a) => tapOn(a, name("Your profile"), { wait: 2200 }) },
  aboutcommunity: { page: "/community/", how: { reader: "plus" }, open: (a) => tapOn(a, name("About Community")) },
  supporter: { page: "/community/", how: { reader: "plus" }, open: (a) => tapOn(a, name("Supporter")) },
  plus: { page: "/discover/", open: (a) => tapOn(a, name("Plus"), { wait: 1500 }) },
  arrange: { page: "/discover/", open: async (a) => { if (!(await a.page.locator("[data-door-list]").count())) { await tapOn(a, "[data-arrange-open]", { wait: 1200 }); } await tapOn(a, "main button[aria-haspopup=dialog]", { text: /^Arrange sections$/, wait: 900 }); } },
  practise: { page: "/account/", how: { reader: "plus" }, open: (a) => tapOn(a, "button", { text: /Learn by heart/ }) },
  practisefree: { page: "/account/", how: { reader: "catherine" }, open: (a) => tapOn(a, "button", { text: /Learn by heart/ }) },
  write: { page: "/journal/write/", how: { reader: "plus" }, open: (a) => tapOn(a, name("Add to the page")) },
  crop: { page: "/account/profile/edit/", how: { reader: "plus" }, open: async (a) => { const p = a.page.waitForEvent("filechooser", { timeout: 6000 }); await tapOn(a, name("Change your photo"), { wait: 100 }); await (await p).setFiles("/home/user/122/photo.jpg"); await sleep(1800); } },
  patron: { page: "/account/profile/edit/", how: { reader: "plus" }, open: async (a) => { await tapOn(a, "#pe-part-words"); await tapOn(a, "button", { text: /^No patron saint chosen$/ }); } },
  filters: { page: "/shop/category/all/", open: (a) => tapOn(a, "button", { text: /Filter/ }) },
  aboutshop: { page: "/shop/", open: (a) => tapOn(a, name("About the Shop")) },
  aboutprayers: { page: "/prayers/", open: (a) => tapOn(a, name("About Prayers")) },
  contents: { page: CYP, open: (a) => tapOn(a, 'button[aria-label^="Pick a chapter"]') },
  aboutbook: { page: CYP, open: (a) => tapOn(a, name("About this book")) },
  workmore: { page: CYP, open: (a) => tapOn(a, name("More actions")) },
  versemore: { page: "/today/", open: (a) => tapOn(a, name("More actions")) },
  share: { page: "/today/", open: (a) => tapOn(a, name("Share"), { wait: 2200 }) },
  ambience: { page: JOHN, open: (a) => tapOn(a, name("Ambience")) },
  // The further kinds, all by the one hook: a question over a card, a sheet over the player, a peek, the page to write a note in, the study of a verse.
  rope: { page: "/prayers/prayer-rope/", open: (a) => tapOn(a, "button", { text: /^Your rope$/ }) },
  language: { page: "/settings/", open: async (a) => { if (!(await a.page.locator("[data-language-picker]").filter({ visible: true }).count())) await tapOn(a, "main button, main a", { text: /^Language/, wait: 1200 }); await tapOn(a, "[data-language-picker]", { wait: 1200 }); } },
  study: { page: JOHN, open: async (a) => { if (!(await a.page.locator("[role=menuitem]").count())) await holdOn(a, "#v3", 0); await tapOn(a, "[role=menuitem]", { text: /^Study/, wait: 1100 }); } },
  block: { page: "/community/", how: { reader: "plus" }, open: async (a) => { if (!(await a.page.locator("[data-profile-card]").count())) await OPEN.profile.open(a); await tapOn(a, dlg + 'button[aria-haspopup="menu"], ' + dlg + 'button[aria-label="More options"], ' + dlg + 'button[aria-label="More"]', { wait: 500 }); await tapOn(a, dlg + "button, [role=menuitem]", { text: /^Block/, wait: 900 }); } },
  peek: { page: "/history/", open: (a) => tapOn(a, "main [data-event-row], main li a[href^='/history/'], main li button", { nth: 2, wait: 1100 }) },
  addrule: { page: "/prayers/personal/", open: (a) => tapOn(a, "main button", { text: /^Add prayers one by one/ }) },
  note: { page: CYP, open: async (a) => { await words(a); await tapOn(a, '[aria-label="Tools for the words you chose"] button', { nth: -1, wait: 1300 }); } },
  names: { page: CYP, open: async (a) => { await words(a); await tapOn(a, '[aria-label="Tools for the words you chose"] button', { text: /Name colors/, wait: 1300 }); } },
  sleep: { page: "/chants/", open: async (a) => { await playing(a); await tapOn(a, name("Sleep timer"), { nth: -1, wait: 1100 }); } },
  playermore: { page: "/chants/", open: async (a) => { await playing(a); await tapOn(a, "[data-now-playing] " + name("More actions"), { wait: 1100 }); } },
};
/** A thumb held on a line of words until it answers. */
export async function holdOn(a, sel, nth = 0) {
  const l = a.page.locator(sel).filter({ visible: true }).filter({ hasText: /\w{3}/ }).nth(nth); await l.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await sleep(350); const q = await l.boundingBox();
  await a.t.down(q.x + Math.min(120, q.width / 2), q.y + Math.min(q.height / 2, 20)); await a.t.hold(800); await a.t.up(0); await sleep(800);
}
/** The big player up, with the first chant in it. */
async function playing(a) {
  const up = () => a.page.locator("[data-now-playing][role=dialog]").count(); if (await up()) return;
  if (!(await a.page.locator("[data-now-playing-bar], .now-playing-lift button").filter({ visible: true }).count())) await tapOn(a, "main button", { text: /^Play$/, wait: 2600 });
  if (await up()) return;
  await tapOn(a, 'button[aria-label^="Now playing"], .now-playing-lift button[aria-label], .now-playing-lift button', { wait: 1500 });
}
