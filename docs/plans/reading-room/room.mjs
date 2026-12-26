// The room (his note 18): the app's own page, with the book a reader stopped in on its stage, five shelves, and the rest
// as quiet lines at the foot. Its covers, its rows and its pictures are the page's own; only their order, the stage's
// words, the Fathers' faces and the lines at the foot are drawn. Drawn by mock.mjs beside this file.
import { SITE, T, app, cover, face, icon, join, open, put, sharp } from "./kit.mjs";
import { ADDRESS, COVER, KEY, begun, doneAt, leftAt } from "./book.mjs";

/** The third day of Christmas: a season's own shelf is there, and 2026's calendar is still open. */
const DAY = new Date("2026-12-27T09:41:00");
const AT = 5;

// ── The stage: the cover, how far he is, and one tap back to the line ──────
const stage = (t) => `<h2 id="featured-title" lang="en" dir="ltr" class="sr-only text-balance font-sans! text-title font-semibold leading-[1.1] tracking-[-0.015em] text-paper md:not-sr-only"><a href="${ADDRESS}#s${AT}">${COVER.title}</a></h2>
  <p lang="en" class="hidden font-sans text-ui text-paper/75 md:mt-2 md:block">${COVER.author}</p>
  <span aria-hidden class="block h-[3px] w-[200px] overflow-hidden rounded-full bg-paper/15 md:mt-5 md:w-[280px]"><span class="block h-full rounded-full bg-paper/80" style="width:${(doneAt(AT) * 100).toFixed(1)}%"></span></span>
  <p class="mt-2.5 font-sans text-caption text-paper/70">${t("reading.part.chapter", { n: AT })} · ${t("bible.minLeft", { min: leftAt(AT) })}</p>
  <div class="mt-5 flex items-center gap-2.5">
    <a href="${ADDRESS}#s${AT}" class="tap-press inline-flex h-12 min-w-[148px] items-center justify-center rounded-pill bg-paper px-8 font-sans text-ui font-semibold text-night">${t("common.continue")}</a>
    <button type="button" class="tap-press inline-flex h-12 items-center justify-center gap-2 rounded-pill border border-paper/25 px-5 font-sans text-ui font-semibold text-paper">${icon("Headphones", 18)}${t("readAloud.listen")}</button>
  </div>`;

// ── The Fathers, by how many of their works are here ───────────────────────
const room = app.buildRoom(false);
const FATHERS = Object.entries(room.cards.reduce((by, c) => (c.authorSlug && c.byline === "by" ? { ...by, [c.authorSlug]: [...(by[c.authorSlug] ?? []), c] } : by), {}))
  .sort((a, b) => b[1].length - a[1].length).slice(0, 10).map(([slug, all]) => ({ slug, name: app.medallionName(all[0].author) }));
const father = ({ slug, name }) => `<li class="w-[80px] md:w-[104px]"><a href="/saints/${slug}" class="tap-press flex flex-col items-center gap-2">
  <span dir="ltr" class="theology-face relative size-[80px] overflow-hidden rounded-full bg-night-soft md:size-[104px]">${face(slug)}</span>
  <span lang="en" dir="ltr" class="-mx-1.5 line-clamp-2 w-[92px] text-balance text-center font-sans text-caption font-medium leading-[1.25] text-paper/75 md:w-[116px]">${name}</span></a></li>`;

// ── The lines at the foot: each opens a page of its own ────────────────────
const line = ({ href, name, say }) => `<li><a href="${href}" class="press-card flex items-center gap-4 py-3.5"><span class="min-w-0 flex-1"><span class="block font-sans text-ui font-semibold text-paper">${name}</span>
  <span class="mt-0.5 line-clamp-2 font-sans text-detail leading-[1.5] text-paper/60">${say}</span></span>${icon("ChevronRight", 16, "shrink-0 text-paper/40 rtl:-scale-x-100")}</a></li>`;
const DOT = "&nbsp;· "; // the dot stays with the name before it, so no line begins with one
const lines = (t) => [
  { href: "/reading/books", name: t("reading.books.title"), say: t("reading.books.hint") },
  { href: "/reading/themes", name: t("reading.work.themes"), say: ["passions", "virtues", "life"].map((k) => t(`reading.row.${k}`)).join(DOT) },
  { href: "/reading/traditions", name: t("chants.byTradition"), say: ["greek", "latin", "egypt", "antioch", "syriac", "russian", "desert"].map((k) => t(`reading.tradition.${k}`)).join(DOT) },
  { href: "/councils", name: t("reading.surface.councils"), say: t("reading.surface.councilsBlurb") },
  { href: "/topics", name: t("reading.surface.topics"), say: t("reading.surface.topicsBlurb") },
  { href: "/reading/paths", name: t("paths.title"), say: t("paths.blurb") },
  { href: "/fathers-on", name: t("struggles.title"), say: t("struggles.blurb") },
  { href: "/saints/gregory-palamas/essence-and-energies", name: t("reading.surface.collections"), say: t("reading.surface.collectionsBlurb") },
].map(line).join("");

/** The stage as components/reading/room.module.css has it (.heroShade), without its pool of light behind the cover: the
 *  picture sinks into the page above and below, on every palette, and on a computer at its sides too, so it is no box. */
const STAGE = `[data-room="stage"] [data-stage-part="backdrop"] > div{background:linear-gradient(to bottom,var(--color-night) 0%,color-mix(in srgb,var(--color-night) 45%,transparent) 14%,color-mix(in srgb,var(--color-night) 30%,transparent) 50%,var(--color-night) 92%)}
html[data-reading-mode="parchment"] [data-room="stage"] [data-stage-part="backdrop"] > div{background:linear-gradient(to bottom,var(--color-night) 0%,transparent 16%,transparent 50%,var(--color-night) 92%)}
@media (max-width:767px){[data-room="stage"] > [data-stage-part] + div{min-height:448px}}
@media (min-width:768px){[data-room="stage"] [data-stage-part="backdrop"]{mask-image:linear-gradient(to right,transparent,#000 16%,#000 78%,transparent)}}`;

const drawRoom = ({ words, book, art, at, fathers, title, foot, ears, today }) => {
  const home = document.querySelector("[data-reading-home]"), rows = Object.fromEntries([...home.querySelectorAll("[data-reading-row]")].map((r) => [r.dataset.readingRow, r]));
  // The stage: his book's cover and picture, and no pool of light behind it.
  const st = home.querySelector("[data-featured]");
  st.setAttribute("data-drawn", "");
  st.setAttribute("data-room", "stage");
  const img = st.querySelector('[data-stage-part="backdrop"] img');
  img.parentElement.querySelector("source")?.remove();
  img.src = art;
  img.style.objectPosition = `50% ${at}%`;
  const was = st.querySelector("[data-cover]"), box = document.createElement("div");
  box.innerHTML = book;
  box.firstElementChild.classList.add(...[...was.classList].filter((c) => /posterShadow/.test(c)));
  was.replaceWith(box.firstElementChild);
  st.querySelector('[data-stage-part="words"]').innerHTML = words;
  // Five shelves, in this order; the day's own book leads its season.
  const own = rows.season.querySelector(`a[href*="${today}"]`).closest("li");
  own.parentElement.prepend(own);
  rows.short.querySelectorAll("li a > span:last-child").forEach((m) => { m.innerHTML = `${ears}${m.textContent}`; });
  const f = rows.short.cloneNode(true);
  f.setAttribute("data-reading-row", "fathers");
  f.setAttribute("data-room", "fathers");
  f.setAttribute("data-drawn", "");
  f.querySelector("h2").textContent = title;
  f.querySelector("h2").id = "row-fathers";
  f.setAttribute("aria-labelledby", "row-fathers");
  f.querySelector("ul").setAttribute("aria-label", title);
  f.querySelector("ul").innerHTML = fathers;
  f.querySelector("ul").classList.add("gap-3.5!", "md:gap-7!");
  const library = home.querySelector('[aria-labelledby="row-library"]');
  library.setAttribute("data-room", "foot");
  library.querySelector("ul").innerHTML = foot;
  const keep = [rows.short, rows.season, rows.feelings, rows.begin, f];
  for (const r of Object.values(rows)) if (!keep.includes(r)) r.remove();
  for (const r of keep) library.before(r);
  home.parentElement.querySelectorAll("h1, h2").forEach((h) => h.classList.add("font-sans!"));
};
export async function reading({ drawn, whole, ...o }) {
  const r = await open("/reading", { day: DAY, set: begun(DAY), ready: '[data-reading-row="continue"]', ...o });
  if (drawn) {
    const t = T(r.l);
    const arg = {
      words: stage(t), book: cover({ ...COVER, size: "hero", className: "w-[200px] md:w-[220px]" }), art: `${SITE}${COVER.iconUrl}`, at: COVER.focusY,
      fathers: FATHERS.map(father).join(""), title: t("footer.theFathers"), foot: lines(t),
      ears: icon("Headphones", 12, "me-1 inline-block align-[-1.5px]"), today: "ephraim-the-syrian/hymns-on-the-nativity",
    };
    await put(r, `${Object.values(arg).join("")}<i class="font-sans! gap-3.5! md:gap-7!"></i>`, drawRoom, arg);
    await r.page.addStyleTag({ content: STAGE });
  }
  // Every row's covers come as the row does: down the page once, then back to its head.
  if (whole) {
    const end = await r.page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < end; y += 600) { await r.page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y); await r.page.waitForTimeout(110); }
    await r.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  }
  await r.page.waitForTimeout(700);
  return r;
}
/** The whole page, cut into columns of the same height, so a long page can be seen at once. */
async function columns(drawn, tall = 1500) {
  const r = await reading({ drawn, whole: true, scale: 1 });
  const h = await r.page.evaluate(() => document.documentElement.scrollHeight), all = [];
  // The tab bar floats over the page; put away here, so the whole page can be read.
  await r.page.evaluate(() => { for (const e of document.querySelectorAll("nav, div")) if (getComputedStyle(e).position === "fixed" && e.getBoundingClientRect().top > innerHeight / 2) e.style.visibility = "hidden"; });
  for (let y = 0; y < h; y += tall) all.push(await r.page.screenshot({ fullPage: true, clip: { x: 0, y, width: 390, height: Math.min(tall, h - y) } }));
  await r.ctx.close();
  console.log(`${drawn ? "drawn" : "today"}: ${h}px long`);
  return all;
}
const GROUND = "#3a3a3e";
/** Today at the left, drawn at the right, at one size. */
async function whole(to) {
  const [today, drawn] = await Promise.all([columns(false), columns(true)]);
  const between = await sharp({ create: { width: 72, height: 8, channels: 3, background: GROUND } }).png().toBuffer();
  await join([...today, between, ...drawn], to, { across: true, gap: 24, ground: GROUND, quality: 88 });
}

export const SHOTS = {
  "room-before": () => reading({}),
  "room-after": () => reading({ drawn: true }),
  "room-ar": () => reading({ drawn: true, l: "ar" }),
  "room-1440-before": () => reading({ w: 1440, h: 900 }),
  "room-1440-after": () => reading({ drawn: true, w: 1440, h: 900 }),
};
export const JOINED = { "room-whole": whole };
const PARTS = ['[data-room="stage"]', '[data-reading-row="short"] li a > span:last-child', '[data-room="fathers"]', '[data-room="foot"]'];
export const CHECKS = {
  "room at 390 in English": { make: () => reading({ drawn: true, whole: true, scale: 1 }), at: PARTS },
  "room at 360 in Arabic": { make: () => reading({ drawn: true, whole: true, scale: 1, l: "ar", w: 360, h: 740 }), at: PARTS },
  "room at 412 in English": { make: () => reading({ drawn: true, whole: true, scale: 1, w: 412, h: 915 }), at: PARTS },
  "room at 1440 in English": { make: () => reading({ drawn: true, whole: true, scale: 1, w: 1440, h: 900 }), at: PARTS },
};
export { KEY };
