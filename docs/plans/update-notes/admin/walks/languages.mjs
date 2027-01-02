// The newest lines in the other languages, seen where they are tightest: a phone 360 wide, each page opened as the line is
// met. The house's rules are run on each (checkMock: a word that is cut, a touch that is too small), and each page is a
// picture, a language beside another, for an eye that reads it.
//
//   APP_OUT=<the export> PICS=<a folder> node docs/plans/update-notes/admin/walks/languages.mjs [stops|all] [languages]
//
//   node ... languages.mjs today,flame de,el,ar        SIZE=320x640 node ... : the smallest phone
//
// A stop is a page and what is done on it first, by its shape and never by its words, since the words are what is read.
import path from "node:path";

import { PICS, TREE, launch, openApp, sheet, shot, sleep, still } from "../../system/checks/lib.mjs";
import { community, NOW } from "../../community/feed/checks/sample.mjs";
import { DAY, ID, praying } from "../../community/pray/checks/sample.mjs";
import { journal } from "../../own/checks/samples.mjs";
import { vaultReader } from "../../own/checks/vault-reader.mjs";
import { notificationAnswers, remindersOn, withThePhone } from "./phone-part.mjs";

const { checkMock, EVERY } = await import(`${TREE}/scripts/mock-check.mjs`);
const LONG = ["de", "el", "hu", "ru", "uk", "fil", "ka", "ne", "ar", "ur"];
/** SIZE=320x640 for the smallest phone there is. */
const [W, H] = (process.env.SIZE ?? "360x740").split("x").map(Number);

const tap = (sel) => async (page) => {
  await page.locator(sel).filter({ visible: true }).first().tap();
  await sleep(1400);
  await still(page);
};
const down = (sel) => async (page) => {
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: "start", behavior: "instant" }), sel);
  await sleep(600);
};
/** The same browser, whose phone answers for its notifications (phone-part.mjs): laid in last, after the app's own part. */
const onPhone = (browser, phone) => ({
  newContext: async (o) => {
    const ctx = await browser.newContext(o);
    const newPage = ctx.newPage.bind(ctx);
    ctx.newPage = async () => {
      await withThePhone(ctx, phone);
      return newPage();
    };
    return ctx;
  },
});
const BOOK = "/saints/thaddeus-of-edessa/the-abgar-documents/";
const LONG_BOOK = "/saints/john-chrysostom/homilies-on-matthew/";
const none = { "purify:florilegia": "[]" };
const kept = { "purify:florilegia": JSON.stringify([
  { id: "f1", title: "For Lent", createdAt: 1, updatedAt: 1, items: [] },
  { id: "f2", title: "On prayer", createdAt: 2, updatedAt: 2, items: [{ id: "i1", addedAt: 2, kind: "scripture", text: "And the light shineth in darkness; and the darkness comprehended it not.", reference: "John 1:5", book: "john", chapter: 1, verse: 5 }] },
]) };

/** Pray together, with its own walk's made-up people (../../community/pray/checks/sample.mjs). */
const pray = () => { const live = praying(); return { day: DAY, time: "09:20", wait: 2600, answers: { ...community(NOW), ...live.answers } }; };
const MARIA = `/campaigns/detail/?id=${ID.maria}`;
const foot = async (page) => { await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })); await sleep(900); await still(page); };

const STOPS = {
  today: { to: "/", o: { wait: 5200, time: "19:10" } },
  flame: { to: "/", o: { wait: 5200, time: "19:10" }, act: tap("[data-bar-streak]"), part: '[role="dialog"]' },
  "flame-2": { to: "/", o: { wait: 5200, time: "19:10" }, act: async (page) => { await tap("[data-bar-streak]")(page); await down("#streak-flames")(page); }, part: '[role="dialog"]' },
  // January 17: the saint of that day has a story, which opens over Today (../../system/checks/story.mjs).
  story: { to: "/", o: { wait: 2600, day: "2027-01-17", time: "09:20" }, act: tap(".tf-saint[data-story]"), part: ".story" },
  "story-end": { to: "/", o: { wait: 2600, day: "2027-01-17", time: "09:20" }, act: async (page) => { await tap(".tf-saint[data-story]")(page); for (let i = 0; i < 8; i += 1) { await page.keyboard.press("ArrowRight"); await sleep(900); } await still(page); }, part: ".story" },
  picker: { to: "/bible/psalms/50/", act: tap('button[aria-haspopup="dialog"].font-sans.text-ui'), part: '[role="dialog"]' },
  found: { to: "/bible/psalms/50/", act: async (page) => { await tap('button[aria-haspopup="dialog"].font-sans.text-ui')(page); await page.locator(".bp-find input").tap(); await page.locator(".bp-find input").fill("mercy"); await sleep(900); await still(page); }, part: '[role="dialog"]' },
  security: { to: "/account/security/" },
  data: { to: "/account/data/", act: async (page) => { await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })); await sleep(600); } },
  notifications: { to: "/account/notifications/", phone: { already: "granted" }, o: { store: remindersOn("07:00", "21:00"), answers: notificationAnswers() } },
  blocked: { to: "/account/notifications/", phone: { already: "denied", says: "denied" }, o: { answers: notificationAnswers() } },
  gather: { to: "/florilegium/", o: { store: none } },
  "gather-2": { to: "/florilegium/", o: { store: none }, act: async (page) => { await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })); await sleep(900); await still(page); } },
  gatherings: { to: "/florilegium/", o: { store: kept } },
  chants: { to: "/chants/" },
  "chants-2": { to: "/chants/", act: down("#chants-more") },
  "chants-list": { to: "/chants/", act: tap(".chants-language"), part: '[role="dialog"]' },
  library: { to: "/reading/" },
  "library-2": { to: "/reading/", act: async (page) => { await page.evaluate(() => scrollTo({ top: 760, behavior: "instant" })); await sleep(900); await still(page); } },
  book: { to: BOOK },
  contents: { to: BOOK, act: tap("[data-about-book]"), part: '[role="dialog"]' },
  // A chapter that is not there.
  "contents-none": { to: LONG_BOOK, act: async (page) => { await tap('.ui-row[aria-haspopup="dialog"], [data-title-contents]')(page); await page.locator('[role="dialog"] input').first().fill("zzzz"); await sleep(900); await still(page); }, part: '[role="dialog"]' },
  prayers: { to: "/prayers/", o: { time: "09:20" } },
  "prayers-2": { to: "/prayers/", o: { time: "09:20" }, act: async (page) => { await page.evaluate(() => scrollTo({ top: 620, behavior: "instant" })); await sleep(900); await still(page); } },
  // A prayer's page, where "About" stands with Save and Share.
  prayer: { to: "/prayers/lent-ephrem/" },
  editor: { to: "/account/profile/edit/", act: async (page) => { for (const at of ['[data-tool="theme"]', ".pe-tile:nth-of-type(7)"]) { await page.locator(at).first().evaluate((el) => el.click()); await sleep(1200); } await still(page); } },
  "editor-who": { to: "/account/profile/edit/", act: tap("#pe-part-share") },
  // The journal, filled with its own checks' made-up pages.
  journal: { to: "/journal/", o: { day: "2027-01-02", time: "09:20", store: journal() } },
  "journal-write": { to: "/journal/write/", o: { day: "2027-01-02", time: "09:20", store: journal() } },
  "journal-more": { to: "/journal/", o: { day: "2027-01-02", time: "09:20", store: journal() }, act: async (page) => { await tap("a[data-journal-entry]")(page); await tap("[data-journal-add]")(page); await page.evaluate(() => { const at = document.querySelector("[data-write-sheet-remove]"); at?.scrollIntoView({ block: "end" }); }); await sleep(600); await still(page); }, part: '[role="dialog"]' },
  pray: { to: "/community/#pray", o: pray },
  "pray-2": { to: "/community/#pray", o: pray, act: async (page) => { await page.locator("[data-people-all]").scrollIntoViewIfNeeded(); await tap("[data-people-all]")(page); } },
  "pray-one": { to: MARIA, o: pray },
  "pray-amen": { to: MARIA, o: pray, act: tap("[data-amen]") },
  "pray-menu": { to: MARIA, o: pray, act: tap("[data-mobile-topbar] button[aria-haspopup=dialog]"), part: '[role="dialog"]' },
  "pray-ask": { to: "/campaigns/new/", o: pray },
  "pray-ask-2": { to: "/campaigns/new/", o: pray, act: foot },
  "pray-nine": { to: "/campaigns/nine/", o: pray },
  vault: { to: "/vault/", o: () => vaultReader() },
  "vault-2": { to: "/vault/", o: () => vaultReader(), act: async (page) => { await page.evaluate(() => scrollTo({ top: 700, behavior: "instant" })); await sleep(900); await still(page); } },
  "vault-first": { to: "/vault/", o: () => vaultReader({ days: 1, new: true }) },
  reader: { to: "/bible/john/1/", o: { wait: 3000 } },
  "reader-sheet": { to: "/bible/john/1/", o: { wait: 3000 }, act: tap("button[aria-haspopup=dialog]"), part: '[role="dialog"]' },
  // The voices' sheet, from its row in the reader's own.
  voices: { to: "/bible/john/1/", o: { wait: 3000 }, act: async (page) => { await tap("button[aria-haspopup=dialog]")(page); await tap("[role=dialog] button.ui-row[aria-haspopup=dialog][data-rs-rest]")(page); }, part: '[role="dialog"]' },
  settings: { to: "/settings/", o: { wait: 2200 } },
  "settings-2": { to: "/settings/", o: { wait: 2200 }, act: foot },
  you: { to: "/account/", o: { wait: 2200 } },
  plus: { to: "/premium/", o: { wait: 2200 } },
  calendar: { to: "/calendar/", o: { wait: 2200 } },
  fasting: { to: "/fasting/", o: { wait: 2200 } },
  saints: { to: "/saints/", o: { wait: 2200 } },
  bible: { to: "/bible/", o: { wait: 2200 } },
  history: { to: "/history/", o: { wait: 2200 } },
  learn: { to: "/start/", o: { wait: 2200 } },
  shop: { to: "/shop/", o: { wait: 2200 } },
  support: { to: "/support/", o: { wait: 2200 } },
  "journal-remove": { to: "/journal/", o: { day: "2027-01-02", time: "09:20", store: journal() }, act: async (page) => { await tap("a[data-journal-entry]")(page); await tap("[data-journal-add]")(page); await page.locator("[data-write-sheet-remove]").first().evaluate((el) => el.click()); await sleep(1200); await still(page); }, part: '[role="alertdialog"], [role="dialog"]' },
};

const want = (process.argv[2] ?? "all") === "all" ? Object.keys(STOPS) : process.argv[2].split(",");
const langs = process.argv[3]?.split(",") ?? LONG;
const browser = await launch();
const found = new Map();

async function one(name, lang) {
  const { to, o: said = {}, act, part = "main", phone } = STOPS[name];
  const o = typeof said === "function" ? said() : said;
  const { ctx, page } = await openApp(phone ? onPhone(browser, phone) : browser, to, { w: W, h: H, top: 30, scale: 1, lang, ...o });
  try {
    if (act) await act(page);
    const file = await shot(page, `${name}-${lang}`);
    const result = await checkMock(page, (await page.locator(part).filter({ visible: true }).count()) ? part : "body", { palettes: EVERY.slice(0, 1) }).catch((e) => ({ failures: [{ check: "the check itself", what: "", detail: String(e.message).slice(0, 160) }] }));
    // "mirror" is the drawing's and not the words': a flame that moves while it is measured answers it wrongly.
    for (const f of result.failures.filter((x) => x.check !== "mirror")) {
      const key = `${name}: ${f.check}, ${f.what}: ${f.detail}`.slice(0, 300);
      found.set(key, [...(found.get(key) ?? []), lang]);
    }
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) found.set(`${name}: the page is ${wide} px wider than the phone`, [...(found.get(`${name}: the page is ${wide} px wider than the phone`) ?? []), lang]);
    return [lang, file];
  } catch (e) {
    found.set(`${name}: ${String(e.message).split("\n")[0].slice(0, 200)}`, [...(found.get(`${name}: ${String(e.message).split("\n")[0].slice(0, 200)}`) ?? []), lang]);
    return [lang, await shot(page, `${name}-${lang}`)];
  } finally {
    await ctx.close();
  }
}

for (const name of want) {
  const files = [];
  const queue = [...langs];
  await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) { const lang = queue.shift(); files.push(await one(name, lang)); } }));
  files.sort((a, b) => langs.indexOf(a[0]) - langs.indexOf(b[0]));
  await sheet(browser, files, path.join(PICS, `all-${name}.png`), { cols: 5, w: W, cap: H });
  console.log(`seen: ${name}`);
}
await browser.close();
console.log(found.size ? "\nWhat the rules found:" : "\nThe rules found nothing.");
for (const [what, where] of found) console.log(`${where.join(" ")}  ${what}`);
