// The section "i" on a computer, drawn for his yes (2.0; the phone's was his yes of 2026-11-30).
// On a computer the sections' own heads differ (centred, left, three columns, a picture beside), so
// the "i" stands where the phone's rule puts it, at the right end of the top row: here the site's
// own bar, first in its right-hand group, on the eleven sections' own pages only. Nothing is
// built: the button is placed as a copy of the bar's own links' ink on the top's one round button
// (components/nav/topPlate.ts), and the pop-up is components/ui/Sheet.tsx's own markup with its
// `desktop` classes (a centred panel). Each is held to checkMock.
//
//   with the website running on :3124:  node docs/plans/v2.0/section-faq/draw-desktop.mjs <folder>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "section-faq-desktop");

function placeInfo(about) {
  const INFO =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.2"/><path d="M12 7.6v.1" stroke-width="2.4"/></svg>';
  const group = [...document.querySelectorAll("header div.col-start-3")].find((e) => e.getBoundingClientRect().width > 0);
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label", `About ${about}`);
  b.setAttribute("data-proposed", "info");
  b.className = "h-11 w-11 inline-flex shrink-0 items-center justify-center rounded-pill text-paper/85 transition-colors hover:text-paper";
  b.innerHTML = INFO;
  group.prepend(b);
}

function openSheet() {
  const CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6.5" y1="6.5" x2="17.5" y2="17.5"/><line x1="17.5" y1="6.5" x2="6.5" y2="17.5"/></svg>';
  const DOWN = (open) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-paper/60"${open ? ' style="transform: rotate(180deg)"' : ""}><path d="M6 9l6 6 6-6"/></svg>`;
  const RIGHT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-paper/60 rtl:-scale-x-100"><path d="M9 5 L16 12 L9 19"/></svg>';
  const Q = "flex w-full min-h-11 items-center justify-between gap-3 py-3.5 text-start font-sans text-ui font-semibold text-paper";
  const qa = window.__qa;
  const rows = qa
    .map((r, i) => `<div class="${i ? "border-t border-paper/10" : ""}"><button type="button" aria-expanded="${i === 0}" class="${Q}"><span>${r.q}</span>${DOWN(i === 0)}</button>${i === 0 ? `<p class="pb-3.5 font-sans text-ui leading-relaxed text-paper/75">${r.a}</p>` : ""}</div>`)
    .join("");
  const sheet = document.createElement("div");
  sheet.className = "fixed inset-0 z-[60]";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-label", "About the Saints");
  sheet.setAttribute("data-proposed", "sheet");
  sheet.innerHTML = `
    <button type="button" tabindex="-1" aria-label="Close" class="absolute inset-0 bg-night/60"></button>
    <div class="contents">
      <div class="absolute inset-x-0 bottom-0 flex flex-col rounded-t-3xl border-t border-paper/15 bg-night shadow-[0_-12px_36px_rgba(0,0,0,0.55)] will-change-transform max-h-[85dvh] md:mx-auto md:max-w-[440px] md:bottom-6 md:rounded-3xl md:border">
        <div class="cursor-grab touch-none select-none">
          <div class="flex justify-center pb-1.5 pt-2.5"><span aria-hidden="true" class="block h-1.5 w-11 rounded-full bg-paper/25"></span></div>
          <div class="flex items-center justify-between gap-3 px-4 pb-2">
            <p class="min-w-0 truncate font-sans text-ui font-semibold text-paper">About the Saints</p>
            <button type="button" aria-label="Close" class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill text-paper/65 hover:text-paper">${CLOSE}</button>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto px-4 pb-5">${rows}<a href="/faq" class="border-t border-paper/10 ${Q}"><span>All questions</span>${RIGHT}</a></div>
      </div>
    </div>`;
  document.body.append(sheet);
}

// The Saints' own questions, in their own words (lib/faq/sectionFaq.ts, lib/i18n/messages/en.json).
const QA = [
  { q: "Where do the saints' lives come from?", a: "A saint's Life here is Purify's own short telling, written from books in the public domain, and the books it draws on are named with it. A saint's own writings are the saint's own words, never ours." },
  { q: "Can I ask for a saint?" },
  { q: "Who translates the Fathers' works?" },
  { q: "Why only the public domain?" },
  { q: "Do you hold the rights to an Orthodox work and want readers to have it?" },
];

// The cloud sessions carry their own Chromium (as scripts/mock-check.mjs, openPhone); elsewhere Playwright's.
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
try {
  for (const [route, about, id] of [["/saints", "the Saints", "saints"], ["/history", "History", "history"]]) {
    await page.goto("http://localhost:3124" + route, { waitUntil: "load", timeout: 120000 });
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.waitForTimeout(2500);
    await page.evaluate(placeInfo, about);
    await page.waitForTimeout(300);
    printMockCheck(await checkMock(page, '[data-proposed="info"]'), `${route} on a computer`);
    await page.screenshot({ path: path.join(OUT, `desk-${id}.png`), clip: { x: 0, y: 0, width: 1440, height: 380 } });
    if (id === "saints") {
      await page.evaluate((qa) => { window.__qa = qa; }, QA);
      await page.evaluate(openSheet);
      await page.waitForTimeout(400);
      printMockCheck(await checkMock(page, '[data-proposed="sheet"]'), "/saints, the pop-up on a computer");
      await page.screenshot({ path: path.join(OUT, "desk-saints-sheet.png") });
      await page.evaluate(() => document.querySelector('[data-proposed="sheet"]')?.remove());
    }
  }
} finally {
  await browser.close();
}
