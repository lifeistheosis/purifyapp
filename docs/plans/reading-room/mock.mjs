#!/usr/bin/env node
// The Reading Room and its one reader (his note 18). UNFINISHED: README.md beside this file says what is drawn, what is
// not, and what is wrong in it. Each picture is a real page of the app's own export with only what is proposed put in
// it, by kit.mjs beside this file.
//
//   node scripts/gate/export.mjs --allow-dirty, then: node docs/plans/reading-room/mock.mjs [--only cards,phone,reader]
//
// writes img/<name>.jpg. Still to write: --check, which holds each drawing to checkMock with pixels on every palette and
// look, on phones of 360, 390 and 412, in Arabic and on a computer (docs/plans/chapter-end/mock.mjs is the pattern).
import { app, cover, icon, json, open, put, shoot, browser, words, SITE } from "./kit.mjs";

const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const wanted = (name) => !only || only.some((o) => name.startsWith(o));

// ── The book: St Gregory on St Athanasius ──────────────────────────────────
const BOOK = { saint: "gregory-theologian", slug: "on-the-great-athanasius" };
const ADDRESS = `/saints/${BOOK.saint}/${BOOK.slug}`;
const TEXT = json(`data/saints/${BOOK.saint}/${BOOK.slug}.json`);
const count = (s) => s.paragraphs.join(" ").trim().split(/\s+/).length;
/** Minutes left from the start of a chapter, at the app's own 180 words a minute. */
const leftAt = (n) => Math.round(TEXT.sections.filter((s) => s.n >= n).reduce((a, s) => a + count(s), 0) / 180);
const doneAt = (n) => TEXT.sections.filter((s) => s.n < n).reduce((a, s) => a + count(s), 0) / TEXT.sections.reduce((a, s) => a + count(s), 0);
const COVER = { title: TEXT.title, author: "St. Gregory the Theologian", iconUrl: `/covers/authors/${BOOK.saint}.v1.jpg`, focusY: app.SAINT_FACES[BOOK.saint] };

// ── The words that open a card, each where the text says plainly whom or what it means ─────────────────────────
// Chapter: [the words as they stand in the text, the card].
const MARKS = {
  5: [["the divine Antony", "person"], ["monastic", "monastic"]],
  12: [["the book of the Acts", "verse"]],
  13: [["Substance", "word"]],
  14: [["the holy Synod of Nicæa", "event"]],
  15: [["Alexandria", "place"]],
};
const T = (l) => { const w = words(l); return (k, r = {}) => Object.entries(r).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), w[k] ?? words("en")[k] ?? k); };

// ── The card ───────────────────────────────────────────────────────────────
const door = (say, href) => `<a href="${href}" class="tap-press flex min-h-12 items-center justify-between gap-3 border-t border-paper/10 px-5 font-sans text-detail font-semibold text-paper">${say}${icon("ChevronRight", 16, "shrink-0 text-paper/55 rtl:-scale-x-100")}</a>`;
const shut = (t) => `<button type="button" aria-label="${t("common.close")}" class="hit-44 absolute end-3 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-night/70 text-paper hover:bg-night">${icon("Close", 13)}</button>`;

function person(slug, t) {
  const s = app.getSaint(slug);
  return {
    picture: `<img src="${SITE}/covers/authors/${slug}.v1.jpg" alt="" class="h-[248px] w-full object-cover" style="object-position:50% ${app.SAINT_FACES[slug] - 6}%">`,
    name: s.name,
    facts: [`${t("saints.born")} ${s.born.replace(/ \(.*/, "")}`, `${t("saints.reposed")} ${s.reposed.replace(/ \(.*/, "")}`].join(" · "),
    face: `<img src="${SITE}/covers/authors/${slug}.v1.jpg" alt="" class="h-[92px] w-[74px] shrink-0 rounded-[12px] object-cover" style="object-position:50% ${app.SAINT_FACES[slug]}%">`,
    say: s.shortBio,
    door: door(t("saints.readHisLife"), `/saints/${slug}`),
  };
}
/** A place on the app's own map of the Church's history: its mark lit, and three cities everyone knows, to find it by. */
function place(name, lat, lon, t) {
  const at = (la, lo) => app.project(la, lo);
  const view = [3236, 452, 560, 350];
  const spot = (n, la, lo, lit, dx = 12, dy = 6, end = false) => { const p = at(la, lo); return `${lit ? `<circle cx="${p.x}" cy="${p.y}" r="26" fill="url(#place-glow)"/>` : ""}<circle cx="${p.x}" cy="${p.y}" r="${lit ? 7 : 4}" fill="#fff" opacity="${lit ? 1 : 0.5}"/><text x="${p.x + dx}" y="${p.y + dy}" ${end ? 'text-anchor="end"' : ""} fill="#fff" fill-opacity="${lit ? 1 : 0.62}" font-size="${lit ? 26 : 21}" font-weight="${lit ? 600 : 500}" style="font-family:var(--font-sans)">${n}</text>`; };
  const map = (cls) => `<svg viewBox="${view.join(" ")}" preserveAspectRatio="xMidYMid slice" class="dark-island block w-full ${cls}" aria-hidden="true"><defs><radialGradient id="place-glow"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect x="${view[0]}" y="${view[1]}" width="${view[2]}" height="${view[3]}" fill="#0d0d0e"/><path d="${app.outline.land}" fill="#242428" stroke="#47474c" stroke-width=".8" vector-effect="non-scaling-stroke"/>${spot("Rome", 41.9, 12.5, false)}${spot("Constantinople", 41.008, 28.978, false, 12, -6)}${spot("Jerusalem", 31.778, 35.235, false, 12, 20)}${spot(name, lat, lon, true, -14, -10, true)}</svg>`;
  return { picture: map("h-[196px]"), wide: `<div class="mx-5 mt-9 overflow-hidden rounded-[14px]">${map("h-[168px]")}</div>`, name, facts: "Egypt", door: door(t("history.map.title"), "/history") };
}
/** A hard or an old word: what the Church means by it, from the app's own dictionary, and where to read more. */
function word(id, said) {
  const d = app.DICTIONARY.find((x) => x.id === id);
  return { name: said, facts: `${d.term} · <span lang="grc">${d.greek}</span>`, say: d.definition, door: door(d.see[0].label, d.see[0].href) };
}
/** A verse the text quotes: the verse itself, in the reading letter, and its chapter. */
function verse(book, name, chapter, n, t) {
  const v = json(`data/bible/${book}/${chapter}.json`).verses.find((x) => x.n === n);
  return { name: `${name} ${chapter}:${n}`, facts: "King James Version", say: v.text, type: "font-serif text-body leading-[1.6]", door: door(t("today.verse.openChapter"), `/bible/${book}/${chapter}#v${n}`) };
}
/** An event or a council: its picture, the year and the place, what happened. */
function happened(slug, t) {
  const e = app.eventBySlug(slug), p = app.eventPicture(e, true);
  return { picture: `<img src="${p.src}" alt="" class="h-[220px] w-full object-cover" style="object-position:50% 42%">`, wide: `<img src="${p.src}" alt="" class="mx-5 mt-9 h-[168px] rounded-[14px] object-cover" style="object-position:50% 42%">`, name: e.title, facts: `${e.displayDate} · ${e.region}`, say: e.preview, door: door(t("study.history.readFullAccount"), `/history/${slug}`) };
}
const CARDS = {
  person: (t) => person("anthony-the-great", t),
  place: (t) => place("Alexandria", 31.2, 29.918, t),
  word: () => word("ousia", "Substance"),
  verse: (t) => verse("acts", "Acts", 17, 21, t),
  event: (t) => happened("first-council-of-nicaea", t),
};

/** One card, whatever it is about: its picture where it has one, its name, one line of facts, what it is, and one door. */
function card(kind, t) {
  const c = CARDS[kind](t);
  return `<article data-card class="theology-tray relative overflow-hidden rounded-[22px] text-start">${shut(t)}
    ${c.picture ?? ""}
    <div class="px-5 pb-4 pt-4">
      <p role="heading" aria-level="2" lang="en" dir="ltr" class="font-sans text-title-sm font-semibold leading-tight text-paper">${c.name}</p>
      <p lang="en" dir="ltr" class="mt-1 font-sans text-caption text-paper/60">${c.facts}</p>
      ${c.say ? `<p lang="en" dir="ltr" class="mt-3 ${c.type ?? "font-sans text-ui leading-[1.55]"} text-paper/80">${c.say}</p>` : ""}${c.more ?? ""}
    </div>${c.door}</article>`;
}

// ── The left column: the book, how far, Listen, the chapters ──────────────────
function contents(n, t) {
  const tool = (name, say) => `<button type="button" aria-label="${say}" title="${say}" class="hit-44 flex size-10 items-center justify-center rounded-full text-paper/70 hover:bg-paper/[0.06] hover:text-paper">${name === "Aa" ? `<span aria-hidden class="font-sans text-[16px] font-semibold leading-none">Aa</span>` : icon(name, 18)}</button>`;
  const chapters = TEXT.sections.map((s) => `<a href="#s${s.n}"${s.n === n ? ' aria-current="page"' : ""} class="flex min-h-11 items-center justify-center rounded-[8px] font-sans text-detail ${s.n === n ? "bg-paper font-semibold text-night" : "text-paper/65 hover:bg-paper/5 hover:text-paper"}">${s.n}</a>`).join("");
  return `<aside data-mock-allow="stripe" data-mock-why="the line between the computer's chapter list and the page" class="w-[240px] shrink-0 self-stretch border-r border-white/8">
    <div class="sticky top-[72px] max-h-[calc(100dvh-72px)] overflow-y-auto px-5 py-8 scrollbar-thin">
      <a href="/reading" class="inline-flex items-center gap-1 font-sans text-caption text-paper/60 hover:text-paper">${icon("ChevronLeft", 14, "shrink-0 rtl:-scale-x-100")}${t("nav.reading")}</a>
      <div class="mx-auto mt-3 w-[116px]">${cover({ ...COVER, size: "row", className: "w-full md:w-full" })}
        <span aria-hidden class="mt-2.5 block h-[3px] overflow-hidden rounded-full bg-paper/12"><span class="block h-full rounded-full bg-paper/80" style="width:${(doneAt(n) * 100).toFixed(1)}%"></span></span>
        <p class="mt-1.5 text-center font-sans text-caption text-paper/60">${t("bible.minLeft", { min: leftAt(n) })}</p></div>
      <button type="button" class="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-pill border border-paper/20 font-sans text-detail font-semibold text-paper hover:border-paper/40">${icon("Headphones", 17)}${t("readAloud.listen")}</button>
      <div class="mt-2 flex items-center justify-between">${tool("Aa", t("bible.readerSettings"))}${tool("Bookmark", t("common.save"))}${tool("Share", t("common.share"))}${tool("Volume", t("ambience.title"))}${tool("Expand", t("bible.focusReading"))}</div>
      <p class="mb-2 mt-5 font-sans text-caption font-semibold text-paper/60">${t("bible.chaptersLabel")}</p>
      <div class="grid grid-cols-6 gap-1">${chapters}</div>
    </div></aside>`;
}

/** The text with its words marked: the first mention of each, the one that is open lit. */
const mark = (text, marks, lit) => marks.reduce((s, [w, kind]) => s.replace(w, `<button type="button" data-mark${kind === lit ? "-lit" : ""} data-mock-allow="target" data-mock-why="a word in its own line of the text" class="${kind === lit ? "-mx-[3px] rounded-[5px] bg-paper/[0.14] px-[3px] text-paper underline decoration-paper/80" : "underline decoration-dotted decoration-paper/45"} decoration-1 underline-offset-[5px]">${w}</button>`), text);

const HEAD = "font-sans! font-semibold leading-tight tracking-[-0.02em] text-paper";
/** The page as it is, in three columns: what stands in the middle is the app's own text. */
const threeColumns = ({ html, head, text }) => {
  const reader = document.querySelector("[data-work-reader]");
  const section = reader.querySelector("section[data-chapter]");
  const page = reader.closest("section.bg-night");
  section.querySelector("[data-work-head]").innerHTML = head;
  section.querySelector("[data-work-head] + div > p").remove();
  section.querySelector("[data-mk-text]").innerHTML = text;
  const frame = document.createElement("div");
  frame.setAttribute("data-drawn", "");
  frame.className = "flex bg-night";
  frame.innerHTML = html;
  page.replaceWith(frame);
  frame.querySelector("[data-text]").append(section);
  if (reader.querySelector("footer")) frame.querySelector("[data-text]").append(reader.querySelector("footer"));
  frame.querySelector("[data-text]").className += ` ${reader.className.replace("pb-24", "")}`;
};
const frame = (left, right) => `${left}<section class="min-w-0 flex-1 px-5 pb-16 md:px-10 md:pt-16"><div class="mx-auto w-full max-w-[1200px]"><div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-10">
  <div data-text class="mx-auto w-full min-w-0 max-w-[680px] xl:max-w-[clamp(680px,calc(465px+17.1vw),794px)]"></div>
  <aside class="hidden lg:block"><div class="sticky top-[88px]">${right}</div></aside></div></div></section>`;

async function reader1440({ drawn, n = 5, lit = "person" }) {
  const r = await open(`${ADDRESS}#s${n}`, { w: 1440, h: 900, ready: `[data-chapter="${n}"]` });
  if (!drawn) return r;
  const t = T(r.l);
  const said = TEXT.sections.find((s) => s.n === n).paragraphs[0].replace(/^\d+\.\s*/, "");
  const head = `<h1 class="sr-only">${TEXT.title}</h1><p role="heading" aria-level="2" class="${HEAD} text-[40px]">${t("bible.chapterN", { n })}</p><span aria-hidden class="mx-auto mt-5 block h-px w-7 bg-paper/25"></span>`;
  const html = frame(contents(n, t), lit ? card(lit, t) : "");
  await put(r, html + head + mark(said, MARKS[n], lit), threeColumns, { html, head, text: mark(said, MARKS[n], lit) });
  return r;
}

/** On a phone the same card rises from the foot, as a Greek word's does: nothing dims, and the text still moves under the finger. */
function sheet(kind, t) {
  const c = CARDS[kind](t);
  return `<div data-card role="dialog" class="fixed inset-x-0 bottom-0 z-[60] flex flex-col rounded-t-3xl border-t border-paper/15 bg-night-soft text-start shadow-[0_-12px_36px_rgba(0,0,0,0.55)]">
    <div class="flex justify-center pb-1 pt-2.5"><span aria-hidden class="block h-1.5 w-11 rounded-full bg-paper/25"></span></div>
    <button type="button" aria-label="${t("common.close")}" class="absolute end-2 top-1.5 inline-flex size-11 items-center justify-center rounded-full text-paper/60">${icon("Close", 14)}</button>
    ${c.wide ?? ""}<div class="flex items-center gap-4 px-5 ${c.face ? "pt-3.5" : "pt-2"}">${c.face ?? ""}
      <div class="min-w-0 flex-1 ${c.face ? "pt-2" : "pe-8"}"><p role="heading" aria-level="2" lang="en" dir="ltr" class="font-sans text-[20px] font-semibold leading-tight text-paper">${c.name}</p>
        <p lang="en" dir="ltr" class="mt-1 font-sans text-caption leading-[1.5] text-paper/60">${c.facts}</p></div></div>
    <p lang="en" dir="ltr" class="px-5 pb-4 pt-3.5 ${c.type ?? "font-sans text-ui leading-[1.55]"} text-paper/80">${c.say}</p>${c.door}
    <div class="h-3"></div></div>`;
}
const onPhone = ({ head, text, rise }) => {
  const section = document.querySelector("[data-work-reader] section[data-chapter]");
  const h = section.querySelector("[data-work-head]");
  h.setAttribute("data-drawn", "");
  h.innerHTML = head;
  h.nextElementSibling.querySelector(":scope > p").remove();
  const p = section.querySelector("[data-mk-text]");
  p.setAttribute("data-drawn", "");
  p.innerHTML = text;
  if (!rise) return;
  const at = document.createElement("div");
  at.setAttribute("data-drawn", "");
  at.innerHTML = rise;
  document.body.append(at);
};
async function reader390({ drawn, n = 5, lit = "person", ...o }) {
  const r = await open(`${ADDRESS}#s${n}`, { ready: `[data-chapter="${n}"]`, ...o });
  if (!drawn) return r;
  const t = T(r.l);
  const said = TEXT.sections.find((s) => s.n === n).paragraphs[0].replace(/^\d+\.\s*/, "");
  const head = `<p lang="en" dir="ltr" class="mx-auto max-w-[34ch] text-balance font-sans text-caption leading-[1.5] text-paper/60">${TEXT.title}</p>
    <h1 class="mt-1 ${HEAD} text-[34px]">${t("bible.chapterN", { n })}<span aria-hidden class="ms-1.5 inline-flex align-[-1px] text-paper/50">${icon("ChevronDown", 20)}</span></h1>
    <span aria-hidden class="mx-auto mt-4 block h-px w-7 bg-paper/25"></span>`;
  const text = mark(said, MARKS[n], lit), rise = lit ? sheet(lit, t) : "";
  await put(r, head + text + rise, onPhone, { head, text, rise });
  return r;
}

// ── The five cards on one board, each under the words of the book that open it ───────────────────────────────
const LINES = {
  person: [5, "as he himself wrote the life of the divine Antony, and set forth"],
  event: [14, "first in the holy Synod of Nicæa, the gathering of the three hundred and eighteen chosen men"],
  place: [15, "who, living at Alexandria at the time for the sake of culture"],
  word: [13, "nor dividing the Substance among the Three Persons"],
  verse: [12, "as the book of the Acts says of the Athenians, we spend our time in nothing else"],
};
async function board() {
  const r = await open(ADDRESS, { w: 820, h: 900, ready: "[data-chapter]" });
  const t = T("en");
  const one = (kind) => {
    const [n, line] = LINES[kind];
    if (!TEXT.sections.find((s) => s.n === n).paragraphs.join(" ").includes(line)) throw new Error(`not the book's words: ${line}`);
    return `<div><p lang="en" dir="ltr" class="mb-4 font-serif text-body leading-[1.6] text-paper/80">… ${mark(line, MARKS[n].filter(([, k]) => k === kind), kind)} …</p>${card(kind, t)}</div>`;
  };
  const html = `<div data-drawn class="grid grid-cols-2 items-start gap-x-9 bg-night px-9 py-9"><div class="space-y-10">${one("person")}${one("event")}</div><div class="space-y-10">${one("place")}${one("word")}${one("verse")}</div></div>`;
  await put(r, html, ({ html }) => { document.body.innerHTML = html; document.body.style.minHeight = "0"; }, { html });
  return r;
}

const SHOTS = {
  cards: board,
  "phone-before": () => reader390({}),
  "phone-after": () => reader390({ drawn: true }),
  "reader-1440-before": () => reader1440({}),
  "reader-1440-after": () => reader1440({ drawn: true }),
};
await Promise.all(Object.entries(SHOTS).filter(([k]) => wanted(k)).map(async ([name, make]) => {
  const r = await make();
  await shoot(r, name, name === "cards" ? { clip: await r.page.evaluate(() => { const b = document.querySelector("[data-drawn]").getBoundingClientRect(); return { x: 0, y: 0, width: b.width, height: b.height }; }), fullPage: true } : {});
  await r.ctx.close();
}));
await browser.close();
