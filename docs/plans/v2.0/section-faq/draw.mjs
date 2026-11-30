// The section "i" and its pop-up, drawn on the native export for his yes
// (docs/plans/v2.0/section-faq.md, part 3; his "Yes to all recommended",
// 2026-11-30, and the drawings priced there at about $10 to $15).
//
// Nothing here is built. On each of the eleven sections' own screens, the
// proposed button is placed where part 3 puts it, as a copy of the control
// beside it (the same classes, so the same size, ink and target), holding
// the Info glyph's own drawing (components/ui/icons/Info.tsx, 20 px). The
// pop-up is components/ui/Sheet.tsx's own markup, its classes copied, over
// the Calendar, with the Calendar's questions: two already on /faq, in their
// own words (faq.calendar.q, faq.fasting.q and ui.trustYourPriestTheFasting),
// and one from the plan. Each placed screen is held to checkMock.
//
//   npm run build:android (or an export that has these sections), then:
//   node docs/plans/v2.0/section-faq/draw.mjs <folder for the stills>
import fs from "node:fs";
import path from "node:path";

import { checkMock, openPhone, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { go } from "../../../../scripts/lib/shell-server.mjs";

const OUT = path.resolve(process.argv[2] ?? "section-faq-stills");
fs.mkdirSync(OUT, { recursive: true });

/** The eleven sections of part 1, in its order, each with the words its button says. */
const SECTIONS = [
  { id: "prayers", path: "/prayers", about: "Prayers" },
  { id: "saints", path: "/saints", about: "the Saints" },
  { id: "calendar", path: "/calendar", about: "the Calendar" },
  { id: "bible", path: "/bible", about: "the Bible" },
  { id: "councils", path: "/councils", about: "the Councils" },
  { id: "theology", path: "/theology", about: "Theology" },
  { id: "history", path: "/history", about: "History" },
  { id: "chants", path: "/chants", about: "Chants" },
  { id: "catechism", path: "/catechism", about: "Today's Catechism" },
  { id: "community", path: "/community", about: "Community" },
  { id: "shop", path: "/shop", about: "the Shop" },
];

/** Places the button where part 3 says, and answers where that was: the bar, a tab's header, or the back bar. */
function placeInfo(about) {
  const INFO =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.2"/><path d="M12 7.6v.1" stroke-width="2.4"/></svg>';
  const make = (className) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `About ${about}`);
    b.setAttribute("data-proposed", "info");
    b.className = className;
    b.innerHTML = INFO;
    return b;
  };
  const shown = (el) => el && el.getBoundingClientRect().width > 0;
  // The back bar outlives a page: one section's button would still be in it on the next.
  for (const old of document.querySelectorAll('[data-proposed="info"]')) old.remove();
  // The shared top bar: at the end of its trailing cluster, after search.
  const bar = [...document.querySelectorAll("[data-mobile-topbar]:not([data-plates])")].find(shown);
  if (bar) {
    const search = bar.querySelector("[data-search-place]") ?? bar.querySelector('button[aria-label*="earch"]');
    const cluster = search?.parentElement ?? bar.lastElementChild;
    cluster.append(make(search?.className ?? "h-11 w-11 inline-flex shrink-0 items-center justify-center rounded-pill text-paper/70"));
    return "bar";
  }
  // A tab's own header: beside its title, its right-hand row left as it is.
  const title = [...document.querySelectorAll("h1.title-in")].find(shown);
  if (title) {
    title.style.flex = "0 1 auto";
    const b = make("h-11 w-11 inline-flex shrink-0 items-center justify-center rounded-pill text-paper/80");
    // The glyph about ten pixels from the title's last letter: the target's own room is twelve on each side.
    b.style.marginInlineStart = "-6px";
    title.after(b);
    const room = document.createElement("span");
    room.style.flex = "1 1 0%";
    b.after(room);
    return "tab";
  }
  // The plain back bar: at its trailing end.
  const back = [...document.querySelectorAll(".topbar-safe.sticky")].find(shown);
  if (back) {
    const chevron = back.querySelector("button, a");
    back.append(make(`${chevron?.className ?? "tap-press hit-44 inline-flex h-10 w-10 items-center justify-center rounded-pill text-paper/80"} ms-auto`));
    return "back";
  }
  return "none";
}

/** The Calendar's pop-up, as components/ui/Sheet.tsx draws a sheet, its second question open. */
function openSheet() {
  const CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6.5" y1="6.5" x2="17.5" y2="17.5"/><line x1="17.5" y1="6.5" x2="6.5" y2="17.5"/></svg>';
  const DOWN = (open) =>
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-paper/60"${open ? ' style="transform: rotate(180deg)"' : ""}><path d="M6 9l6 6 6-6"/></svg>`;
  const RIGHT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-paper/60 rtl:-scale-x-100"><path d="M9 5 L16 12 L9 19"/></svg>';
  const Q = "flex w-full min-h-11 items-center justify-between gap-3 py-3.5 text-start font-sans text-ui font-semibold text-paper";
  const row = (q, open, a) =>
    `<div${open === null ? "" : ""}><button type="button" aria-expanded="${open}" class="${Q}"><span>${q}</span>${DOWN(open)}</button>${open ? `<p class="pb-3.5 font-sans text-ui leading-relaxed text-paper/75">${a}</p>` : ""}</div>`;
  const sheet = document.createElement("div");
  sheet.className = "fixed inset-0 z-[60]";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", "About the Calendar");
  sheet.setAttribute("data-proposed", "sheet");
  sheet.innerHTML = `
    <button type="button" tabindex="-1" aria-label="Close" class="absolute inset-0 bg-night/60"></button>
    <div class="contents">
      <div data-sheet-panel class="absolute inset-x-0 bottom-0 flex flex-col rounded-t-3xl border-t border-paper/15 bg-night shadow-[0_-12px_36px_rgba(0,0,0,0.55)] will-change-transform max-h-[85dvh]" style="padding-bottom: env(safe-area-inset-bottom, 0px)">
        <div class="cursor-grab touch-none select-none active:cursor-grabbing">
          <div class="flex justify-center pb-1.5 pt-2.5"><span aria-hidden="true" class="block h-1.5 w-11 rounded-full bg-paper/25"></span></div>
          <div class="flex items-center justify-between gap-3 px-4 pb-2">
            <p class="min-w-0 truncate font-sans text-ui font-semibold text-paper">About the Calendar</p>
            <button type="button" aria-label="Close" class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill text-paper/65 hover:text-paper">${CLOSE}</button>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto overflow-x-clip overscroll-contain scrollbar-panel px-4 pb-5">
          ${row("Which calendar do you follow? Can I switch?", false)}
          <div class="border-t border-paper/10">${row("The fasting rule on the calendar looks different from what my priest says.", true, document.body.dataset.fastAnswer)}</div>
          <div class="border-t border-paper/10">${row("Why do the saints of the day differ between Churches?", false)}</div>
          <a href="/faq" class="border-t border-paper/10 ${Q}"><span>All questions</span>${RIGHT}</a>
        </div>
      </div>
    </div>`;
  document.body.append(sheet);
}

const FAST_ANSWER =
  "Trust your priest. The fasting rules we surface are a simplified reading of common Greek-tradition Orthodox practice, useful for daily orientation but not a substitute for spiritual direction. Local custom varies, parish dispensations vary, and the Triodion and Pentecostarion carry exceptions that a one-line badge cannot capture. Your spiritual father knows your circumstances; we do not.";

// ONLY=prayers,bible draws those alone (results.json is then theirs alone).
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
const { browser, page } = await openPhone({ scale: 2 });
const results = [];
try {
  for (const s of SECTIONS.filter((x) => !ONLY || ONLY.has(x.id))) {
    await go(page, s.path);
    await page.waitForTimeout(1800);
    const where = await page.evaluate(placeInfo, s.about);
    await page.waitForTimeout(300);
    const box = await page.locator('[data-proposed="info"]').first().boundingBox();
    const check = await checkMock(page, '[data-proposed="info"]');
    const ok = printMockCheck(check, `${s.path} (${where})`);
    results.push({ id: s.id, where, ok, box });
    await page.screenshot({ path: path.join(OUT, `${s.id}.png`), clip: { x: 0, y: 0, width: 390, height: 190 } });
    if (s.id === "calendar") {
      await page.evaluate((a) => {
        document.body.dataset.fastAnswer = a;
      }, FAST_ANSWER);
      await page.evaluate(openSheet);
      await page.waitForTimeout(400);
      const sheetOk = printMockCheck(await checkMock(page, '[data-proposed="sheet"]'), "/calendar, the pop-up");
      results.push({ id: "calendar-sheet", where: "sheet", ok: sheetOk });
      await page.screenshot({ path: path.join(OUT, "calendar-sheet.png") });
      await page.evaluate(() => document.querySelector('[data-proposed="sheet"]')?.remove());
    }
  }
} finally {
  await browser.close();
}
fs.writeFileSync(path.join(OUT, ONLY ? `results-${[...ONLY].join("-")}.json` : "results.json"), JSON.stringify(results, null, 1));
console.log(results.map((r) => `${r.id}: ${r.where} ${r.ok ? "ok" : "FAILS"}${r.box ? ` (${Math.round(r.box.width)}x${Math.round(r.box.height)} at ${Math.round(r.box.x)},${Math.round(r.box.y)})` : ""}`).join("\n"));
