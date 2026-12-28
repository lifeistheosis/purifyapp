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
    await offer.locator(".tour-see").tap({ timeout: 5000 }).catch(() => {});
  }
  // The pages the tour goes to: a new thing's own, or the one its door stands on (lib/whatsNew/tour.ts, DOORS).
  const been = new Set();
  let last = "";
  for (const [i, row] of came ? stops.entries() : []) {
    await page
      .waitForFunction((was) => { const r = document.querySelector("[data-tour-root]"); return r && !r.hasAttribute("data-tour-moving") && r.dataset.tourStop && r.dataset.tourStop !== was; }, last, { timeout: 25_000 })
      .catch(() => {});
    await settle(page, 700);
    const at = await page.evaluate((href) => {
      const root = document.querySelector("[data-tour-root]");
      if (!root) return null;
      const css = getComputedStyle(root);
      const line = Object.fromEntries(["x", "y", "w", "h"].map((k) => [k, parseFloat(css.getPropertyValue(`--tour-${k}`)) || 0]));
      const visible = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
      const thing = [...document.querySelectorAll(`[data-tour="${href}"]`)].find(visible);
      const box = thing?.getBoundingClientRect();
      const link = thing?.closest("a") ?? thing?.querySelector("a");
      return {
        stop: root.dataset.tourStop ?? "",
        path: location.pathname.replace(/(.)\/$/, "$1"),
        leads: link ? new URL(link.href).pathname.replace(/(.)\/$/, "$1") : "",
        count: document.querySelector(".tour-count")?.textContent.trim() ?? "",
        // Eight pixels: words with no edge of their own are outlined that far outside them.
        round: Boolean(box) && root.hasAttribute("data-ring") && line.w > 8 && line.h > 8 && line.x >= box.left - 9 && line.y >= box.top - 9 && line.x + line.w <= box.right + 9 && line.y + line.h <= box.bottom + 9,
        foot: line.y + line.h,
        middle: { x: line.x + line.w / 2, y: line.y + line.h / 2 },
        bar: document.querySelector("[data-tour-bar]")?.getBoundingClientRect().top ?? 0,
      };
    }, row.href);
    last = at?.stop ?? last;
    if (at) been.add(at.path);
    must(at?.stop === row.href && (at.path === row.href || at.leads === row.href), `stop ${i + 1} of ${stops.length} shows ${row.href}, on ${at?.path}`);
    must(Boolean(at) && at.round && at.foot <= at.bar, "it outlines what is new, clear of the bar");
    must(Boolean(at) && at.count.includes(String(i + 1)) && at.count.includes(String(stops.length)), `and the bar says where it stands (${at?.count})`);
    await page.screenshot({ path: path.join(SHOTS, `${i + 1}.png`) });
    if (at && i === 0) {
      await page.touchscreen.tap(at.middle.x, at.middle.y);
      await settle(page, 700);
      const after = await page.evaluate(() => [document.querySelector("[data-tour-root]")?.dataset.tourStop, location.pathname.replace(/(.)\/$/, "$1")]);
      must(after[0] === at.stop && after[1] === at.path, "a tap on the page changes nothing");
    }
    await page.locator("[data-tour-bar] .tour-next").tap({ timeout: 5000 }).catch(() => {});
  }
  if (came) {
    await page.waitForFunction(() => !document.querySelector("[data-tour-root]"), null, { timeout: 15_000 }).catch(() => {});
    await settle(page, 1800);
    must((await page.locator("[data-tour-root]").count()) === 0 && new URL(page.url()).pathname === "/", "Done, on the last, goes back to where it began");
    // Back under the finger, not only on the page: what a tap on a tab would land on is that tab.
    const tabs = await page.evaluate(() => {
      const links = [...document.querySelectorAll("[data-tab-bar] a")].filter((e) => e.getClientRects().length > 0);
      return links.length > 3 && links.every((a) => { const r = a.getBoundingClientRect(); return a.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
    });
    must(tabs, "and the tabs are back in the bar's place");
  }

  console.log("\n3. The marks, the bell and the notes");
  await go(page, "/discover");
  await settle(page);
  const { doors } = await shown(page);
  // A door the tour has been through has no number left; every other stands.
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

console.log("\n5. The tour's bar at the phone's larger letters, in every language");
{
  const LETTERS = [1, 1.15, 1.3, 1.5];
  const WIDTHS = [320, 360, 390];
  const langs = fs.readdirSync("lib/i18n/messages").map((f) => f.replace(".json", ""));
  const wrong = [];
  let looked = 0;
  // Each word whole in its button, each button whole on the screen and 44 to a finger, and none over another.
  const faults = () => {
    const row = document.querySelector("[data-tour-row]");
    const words = document.createRange();
    const wordOf = (e) => (words.selectNodeContents(e), words.getBoundingClientRect());
    const parts = [...row.querySelectorAll("button, .tour-count")].map((e) => {
      const button = e.tagName === "BUTTON";
      const r = button ? e.getBoundingClientRect() : wordOf(e);
      const finger = Math.max(r.width, parseFloat(getComputedStyle(e, "::after").width) || 0);
      const cut = button && [...e.querySelectorAll("span")].map(wordOf).some((w) => w.left < r.left - 0.05 || w.right > r.right + 0.05);
      return { says: e.innerText.trim(), left: r.left, right: r.right, small: button && (finger < 43.95 || r.height < 43.95), cut };
    }).sort((a, b) => a.left - b.left);
    const past = Math.max(-parts[0].left, parts.at(-1).right - innerWidth);
    return [
      past > 0.05 && `${past.toFixed(1)}px past the edge`,
      ...parts.map((p, i) => (p.small && `${p.says} is under 44`) || (p.cut && `${p.says} is cut`) || (i && p.left < parts[i - 1].right - 0.05 && `${p.says} is over ${parts[i - 1].says}`)),
    ].filter(Boolean);
  };
  const standing = (page, was) => page.waitForFunction((w) => { const r = document.querySelector("[data-tour-root]"); return r && !r.hasAttribute("data-tour-moving") && r.dataset.tourStop && r.dataset.tourStop !== w; }, was, { timeout: 25_000 });
  const walk = async (lang) => {
    const { ctx, page } = await open(HOUR, { ...updater, "CapacitorStorage.purify_locale": lang });
    try {
      await page.locator("[data-tour-offer]").waitFor({ timeout: 25_000 });
      await settle(page, 3200);
      await page.locator("[data-tour-offer] .tour-see").tap({ timeout: 5000 });
      await standing(page, "");
      const first = await page.evaluate(() => document.querySelector("[data-tour-root]").dataset.tourStop);
      // At the second stop, where Back stands too.
      await page.locator("[data-tour-bar] .tour-next").tap({ timeout: 5000 });
      await standing(page, first);
      for (const letters of LETTERS) {
        // The phone's setting, as the apps are told of it (lib/ui/phoneTextSize.ts).
        await page.evaluate((v) => { document.documentElement.style.setProperty("-webkit-text-size-adjust", `${v * 100}%`); window.dispatchEvent(new Event("purify:letters")); }, letters);
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 844 });
          await settle(page, 120);
          looked += 1;
          for (const says of await page.evaluate(faults)) wrong.push(`${lang}, letters ${letters}, ${width} wide: ${says}`);
          if (letters === 1.5 && width === 360) await page.screenshot({ path: path.join(SHOTS, `bar-${lang}.png`), clip: { x: 0, y: 764, width, height: 80 } });
        }
      }
    } catch (e) {
      wrong.push(`${lang}: the tour did not come to its second stop (${String(e).slice(0, 80)})`);
    }
    await ctx.close();
  };
  const left = [...langs];
  await Promise.all([1, 2, 3].map(async () => { while (left.length) await walk(left.shift()); }));
  for (const says of wrong) console.log(`        ${says}`);
  must(looked === langs.length * LETTERS.length * WIDTHS.length && wrong.length === 0, `it is whole on the screen, ${looked} times over: ${langs.length} languages, letters ${LETTERS.join(", ")}, ${WIDTHS.join(", ")} wide`);
}

await browser.close();
console.log(failed ? `\n${failed} FAILED` : "\nThe Herald walks clean.");
process.exit(failed ? 1 : 0);
