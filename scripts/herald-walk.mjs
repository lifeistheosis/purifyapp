// Walks an update's own news on the native export (the Herald, docs/HERALD.md): on one phone that had the version
// before it, nothing the evening before its day, and all of it on the day, by itself. Run after scripts/native-build.mjs
// and before out/ is removed:
//   node scripts/herald-walk.mjs [out dir]
//
// The gate's own walk (scripts/export-walk.mjs) marks every update as already seen, so that no pop-up stands in its way,
// and until 2.1 nothing looked at what a reader who updates is shown. What to expect is read from the version's own list
// (data/library/new.json), so this file is the same for every update. The bundle is answered as the phones answer it,
// with no network. It exits 1 if a check fails; screenshots go to .release-logs/herald/.

import fs from "node:fs";
import path from "node:path";

import { chromium } from "playwright";

import { NATIVE_UA, go, serveLikeTheShell } from "./lib/shell-server.mjs";

const OUT = path.resolve(process.argv[2] ?? "out");
const SHOTS = path.resolve(".release-logs/herald");
fs.mkdirSync(SHOTS, { recursive: true });
const { release, opens, since, rows, sections } = JSON.parse(fs.readFileSync("data/library/new.json", "utf8"));
const HOUR = 3_600_000;
const stops = rows.slice(0, 5);

let failed = 0;
const must = (yes, says) => {
  if (!yes) failed += 1;
  console.log(`  ${yes ? "ok  " : "FAIL"}  ${says}`);
};

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});

/** The app started on the phone, `ms` from the update's opening, with what the phone kept from the time before. */
async function open(ms, kept) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark", userAgent: NATIVE_UA });
  await serveLikeTheShell(ctx, OUT);
  await ctx.addInitScript((values) => {
    if (sessionStorage.getItem("herald-walk")) return;
    sessionStorage.setItem("herald-walk", "1");
    for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  }, kept);
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date(Date.parse(opens) + ms) });
  await go(page, "/");
  return { ctx, page };
}
const keptOn = (page) => page.evaluate(() => ({ ...localStorage }));
const settle = (page, ms = 1200) => page.waitForTimeout(ms);
/** What of the update the screen shows now. */
const shown = (page) =>
  page.evaluate(() => {
    const visible = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
    const bell = [...document.querySelectorAll('[data-tour="bell"]')].find(visible);
    return {
      doors: Object.fromEntries([...document.querySelectorAll("[data-new-count]")].filter(visible).map((e) => [e.dataset.newCount, e.textContent.trim()])),
      outlines: document.querySelectorAll("[data-new-edge]").length,
      tour: Boolean(document.querySelector("[data-tour-offer]")),
      bell: bell ? bell.innerText.trim() : null,
    };
  });
const heading = (page) => page.locator("#whats-new-title").innerText({ timeout: 8000 }).catch(() => "");

// A reader who had the version before, saw its tour and read its notes.
const updater = { "purify:onboarded": "99", "purify:tour": JSON.stringify({ [since.version]: "finished" }), "purify:whatsNewSeen": since.version };
const full = Object.entries(sections).find(([, things]) => things.length > 3)?.[0] ?? Object.entries(sections).find(([, things]) => things.length)?.[0];

console.log(`Purify ${release}, opening ${opens}\n\n1. The evening before, on a phone that already carries it`);
let kept;
{
  const { ctx, page } = await open(-3 * HOUR, updater);
  await settle(page, 6000);
  must(!(await shown(page)).tour, "no tour opens");
  await go(page, "/discover");
  await settle(page);
  const discover = await shown(page);
  must(Object.keys(discover.doors).length === 0, `no number stands on a door (${JSON.stringify(discover.doors)})`);
  must(!/\d/.test(discover.bell ?? ""), "the bell counts nothing");
  await go(page, `/${full}`);
  await settle(page);
  must((await shown(page)).outlines === 0, `nothing is outlined on /${full}, which this reader has now opened a day early`);
  kept = await keptOn(page);
  must(kept["purify:whatsNewSeen"] === since.version, `and the phone still says ${since.version} was the last it was told of`);
  await ctx.close();
}

console.log("\n2. The day: the tour opens by itself");
{
  const { ctx, page } = await open(HOUR, kept);
  const offer = page.locator("[data-tour-offer]");
  await offer.waitFor({ timeout: 15_000 }).catch(() => {});
  const came = (await offer.count()) === 1;
  must(came, "its first page is there without a tap");
  if (came) {
    await settle(page, 3500);
    must((await offer.innerText()).includes(release), `and names ${release}`);
    await page.screenshot({ path: path.join(SHOTS, "0.png") });
    await offer.locator(".tour-primary").tap({ timeout: 5000 }).catch(() => {});
  }
  let last = "";
  for (const [i, row] of came ? stops.entries() : []) {
    await page
      .waitForFunction((was) => { const r = document.querySelector("[data-tour-root]"); return r && !r.hasAttribute("data-tour-moving") && r.dataset.tourStop && r.dataset.tourStop !== was; }, last, { timeout: 25_000 })
      .catch(() => {});
    await settle(page, 700);
    const at = await page.evaluate(() => {
      const root = document.querySelector("[data-tour-root]");
      const box = (k) => parseFloat(getComputedStyle(root).getPropertyValue(`--tour-${k}`));
      const words = document.querySelector(".tour-foot-body")?.getBoundingClientRect();
      return root ? { stop: root.dataset.tourStop ?? "", path: location.pathname, top: box("y"), bottom: box("y") + box("h"), width: box("w"), wordsTop: words?.top ?? 0, wordsBottom: words?.bottom ?? 0 } : null;
    });
    last = at?.stop ?? last;
    must(at?.stop === row.href && at.path.replace(/\/$/, "") === row.href, `stop ${i + 1} of ${stops.length} stands on ${row.href}`);
    must(Boolean(at) && at.width > 8 && (at.bottom <= at.wordsTop + 1 || at.top >= at.wordsBottom - 1), "it lights what is new, and its words do not cover it");
    await page.screenshot({ path: path.join(SHOTS, `${i + 1}.png`) });
    await page.locator(".tour-ctl .tour-primary").tap({ timeout: 5000 }).catch(() => {});
  }
  if (came) {
    await page.waitForFunction(() => document.querySelector("[data-tour-root]")?.dataset.tourRoot === "end", null, { timeout: 15_000 }).catch(() => {});
    await settle(page, 1500);
    await page.locator('[data-tour-root="end"] button').last().tap({ timeout: 5000 }).catch(() => {});
    await settle(page, 1800);
    must((await page.locator("[data-tour-root]").count()) === 0 && new URL(page.url()).pathname === "/", "Done closes it where it began");
  }

  console.log("\n3. The marks, the bell and the notes");
  await go(page, "/discover");
  await settle(page);
  const { doors } = await shown(page);
  // The tour has been through the doors it stopped behind (Find a parish), so their numbers are gone; every other stands.
  const been = new Set(stops.map((r) => r.href));
  const want = Object.fromEntries(Object.entries(sections).filter(([k, v]) => v.length && !["prayers", "settings"].includes(k) && !been.has(`/${k}`)).map(([k, v]) => [k, String(v.length)]));
  must(JSON.stringify(Object.entries(doors).sort()) === JSON.stringify(Object.entries(want).sort()), `each door counts what is new behind it (${JSON.stringify(doors)}, wanted ${JSON.stringify(want)})`);
  await go(page, `/${full}`);
  await settle(page);
  must((await shown(page)).outlines > 0, `the new ones are outlined on /${full}`);
  // A prayer that joined the book stands in a chapter: shut, the chapter counts it, and open, its row is outlined.
  const joined = (sections.prayers ?? []).filter((href) => !been.has(href) && !rows.some((r) => r.href === href));
  if (joined.length) {
    await go(page, "/prayers");
    await settle(page);
    const counted = page.locator('[data-chapter-at]:has([data-new-count="prayers"])');
    const n = (await counted.locator('[data-new-count="prayers"]').allInnerTexts()).reduce((sum, text) => sum + Number(text), 0);
    const chapters = await counted.evaluateAll((all) => all.map((b) => b.dataset.chapterAt));
    // One chapter stands open when the page is: what is new in it is outlined and not counted.
    const open = await page.locator('.book-fold[data-open] [data-new-edge]').count();
    must(n + open === joined.length, `the prayer book counts its new prayers on their shut chapter (${n}${open ? ` and ${open} outlined` : ""}, wanted ${joined.length})`);
    for (const at of chapters) {
      await page.locator(`[data-chapter-at="${at}"]`).tap({ timeout: 5000 }).catch(() => {});
      await settle(page);
      const edges = await page.locator('.book-fold[data-open] a:has([data-new-edge])').evaluateAll((all) => all.map((a) => new URL(a.href).pathname.replace(/\/$/, "")));
      must(edges.length > 0 && edges.every((href) => joined.includes(href)), `and outlines them when it is opened (${edges.join(", ")})`);
      must((await page.locator(`[data-chapter-at="${at}"] [data-new-count]`).count()) === 0, "its number gone, since it is open");
    }
    await page.screenshot({ path: path.join(SHOTS, "prayers.png") });
  }
  await go(page, "/whats-new");
  await settle(page);
  must((await heading(page)).includes(release), `What's new is ${release}'s (${await heading(page)})`);
  must((await page.locator("[data-tour-replay]").count()) === 1, "and the tour can be taken again there");
  kept = await keptOn(page);
  must(kept["purify:whatsNewSeen"] === release, `the phone has been told of ${release}`);
  await ctx.close();
}

console.log("\n4. The next open: told once");
{
  const { ctx, page } = await open(26 * HOUR, kept);
  await settle(page, 6000);
  const now = await shown(page);
  must(!now.tour, "the tour does not come back");
  must(!/\d/.test(now.bell ?? ""), "and the bell is out");
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} FAILED` : "\nThe Herald walks clean.");
process.exit(failed ? 1 : 0);
