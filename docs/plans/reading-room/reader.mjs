// One reader for every book (his note 18, and his words on "reading you can touch"): a Father's book on a phone and on a
// computer, the words that open a card, the switch that turns their lines off, and the Bible in the same frame. Each is
// the app's own page with only what is proposed put in it. The words on every card come from the app's own files.
// Drawn by mock.mjs beside this file.
import { HEAD, SITE, T, app, cover, icon, join, json, open, put } from "./kit.mjs";
import { ADDRESS, COVER, TEXT, doneAt, leftAt, said } from "./book.mjs";

// ── The words that open a card, each where the text says plainly whom or what it means ─────────────────────────
// Chapter: [the words as they stand in the text, the card].
const MARKS = {
  5: [["the divine Antony", "person"], ["monastic", "monastic"]],
  12: [["the book of the Acts", "verse"]],
  13: [["Substance", "word"]],
  14: [["the holy Synod of Nicæa", "event"]],
  15: [["Alexandria", "place"]],
};
const TO = { person: "/saints/anthony-the-great", monastic: "/dictionary/monastic", verse: "/bible/acts/17#v21", word: "/dictionary/ousia", event: "/history/first-council-of-nicaea", place: "/history" };
/** A fine dotted line at a word's first mention; the one whose card is open has a plain line, and nothing behind it. */
const mark = (n, lit) => said(n).map((p) => (MARKS[n] ?? []).reduce((s, [w, kind]) => {
  if (!s.includes(w)) return s;
  // A link to the thing itself, so it breaks across lines as the text does and works before the page wakes.
  return s.replace(w, `<a href="${TO[kind]}" data-word="${kind}" data-mock-allow="target" data-mock-why="a word in its own line of the text" class="underline decoration-1 underline-offset-[5px] ${kind === lit ? "text-paper decoration-paper" : "decoration-dotted decoration-paper/50"}">${w}</a>`);
}, p));

// ── The five cards ─────────────────────────────────────────────────────────
const year = (s) => s.replace(/ \(.*/, "");
const en = (s) => `<bdi lang="en">${s}</bdi>`;
function person(slug, t) {
  const s = app.getSaint(slug);
  const face = (cls, up) => `<img src="${SITE}/covers/authors/${slug}.v1.jpg" alt="" class="${cls} object-cover" style="object-position:50% ${app.SAINT_FACES[slug] - up}%">`;
  return {
    top: face("h-[248px] w-full", 6), beside: face("h-[92px] w-[74px] shrink-0 rounded-[12px]", 0),
    name: s.name, facts: `${t("saints.born")} ${en(year(s.born))} · ${t("saints.reposed")} ${en(year(s.reposed))}`, say: s.shortBio,
    doors: [{ say: t("saints.readHisLife"), href: `/saints/${slug}` }],
  };
}
/** A word the Church uses in her own way: what she means by it, from the app's own dictionary, and where to read more. */
function word(id, name) {
  const d = app.DICTIONARY.find((x) => x.id === id);
  return { name, facts: `${en(d.term)} · <bdi lang="grc">${d.greek}</bdi>`, say: d.definition, doors: [{ say: d.see[0].label, href: d.see[0].href, lang: "en" }] };
}
/** A verse the text quotes: the verse itself, in the reading letter, and its chapter. */
function verse(book, name, chapter, n, t) {
  const v = json(`data/bible/${book}/${chapter}.json`).verses.find((x) => x.n === n);
  return { name: `${name} ${chapter}:${n}`, facts: en("King James Version"), say: v.text, type: "font-serif text-body leading-[1.6]", doors: [{ say: t("today.verse.openChapter"), href: `/bible/${book}/${chapter}#v${n}` }] };
}
/** An event or a council: its picture, the year and the place, what happened. */
function happened(slug, t) {
  const e = app.eventBySlug(slug), p = app.eventPicture(e, true);
  const pic = (cls) => `<img src="${p.src}" alt="" class="${cls} object-cover" style="object-position:50% 42%">`;
  return { top: pic("h-[220px] w-full"), over: pic("h-[172px] w-full rounded-[14px]"), name: e.title, facts: `${en(e.displayDate)} · ${en(e.region)}`, say: e.preview, doors: [{ say: t("study.history.readFullAccount"), href: `/history/${slug}` }] };
}
/** A place: where it is, on the app's own map of the Church's history, and what happened there, each opening its story. */
function place(name, region, t) {
  const here = Object.entries(app.EVENT_PLACES).filter(([, p]) => p.place === name);
  const { lat, lon } = here[0][1];
  return {
    top: map(name, [lat, lon], { w: 320, h: 236, top: 58, right: false }), over: `<div class="overflow-hidden rounded-[14px]">${map(name, [lat, lon], { w: 350, h: 176, top: 24, right: true })}</div>`,
    name, facts: en(region), label: t("study.history.whatHappened"),
    doors: here.map(([slug]) => app.eventBySlug(slug)).sort((a, b) => a.yearStart - b.yearStart).map((e) => ({ say: e.title, small: e.displayDate, href: `/history/${e.slug}`, lang: "en" })),
  };
}
/** Three cities everyone knows, to find a place by, and the place itself; the whole view fits its box at any size. */
function map(name, at, { w, h, top, right }) {
  const dot = { Rome: app.project(41.9, 12.5), Constantinople: app.project(41.008, 28.978), Jerusalem: app.project(31.778, 35.235), [name]: app.project(...at) };
  const xs = Object.values(dot).map((p) => p.x), ys = Object.values(dot).map((p) => p.y);
  const [l, r, up, down] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((w - 84) / (r - l), (h - top - 24) / (down - up)); // screen px to one unit of the map
  const x0 = l - (w - (r - l) * s) / 2 / s, y0 = up - top / s;
  const label = (n, dx, dy, anchor) => { const p = dot[n], lit = n === name; return `<text x="${p.x + dx / s}" y="${p.y + dy / s}" text-anchor="${anchor}" fill="#fff" fill-opacity="${lit ? 1 : 0.66}" font-size="${(lit ? 16 : 12.5) / s}" font-weight="${lit ? 600 : 500}" style="font-family:var(--font-sans)">${n}</text>`; };
  const point = (n) => { const p = dot[n]; return n === name ? `<circle cx="${p.x}" cy="${p.y}" r="${4.5 / s}" fill="#fff"/><circle cx="${p.x}" cy="${p.y}" r="${8.5 / s}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${1 / s}"/>` : `<circle cx="${p.x}" cy="${p.y}" r="${2.5 / s}" fill="#fff" fill-opacity=".6"/>`; };
  return `<svg dir="ltr" viewBox="${x0} ${y0} ${w / s} ${h / s}" preserveAspectRatio="xMidYMid slice" style="height:${h}px" class="dark-island block w-full" aria-hidden="true" data-mock-allow="palette" data-mock-why="the app's own map, dark on every palette"><rect x="${x0 - w}" y="${y0 - h}" width="${(w / s) * 3}" height="${(h / s) * 3}" fill="#0d0d0e"/><path d="${app.outline.land}" fill="#26262a" stroke="#4b4b51" stroke-width=".8" vector-effect="non-scaling-stroke"/>${Object.keys(dot).map(point).join("")}${label("Rome", 8, 4, "start")}${right ? label("Constantinople", 8, 4, "start") : label("Constantinople", -8, 4, "end")}${label("Jerusalem", 0, -9, "middle")}${label(name, -15, 1, "end")}</svg>`;
}
const CARDS = {
  person: (t) => person("anthony-the-great", t),
  place: (t) => place("Alexandria", "Egypt", t),
  word: () => word("ousia", "Substance"),
  verse: (t) => verse("acts", "Acts", 17, 21, t),
  event: (t) => happened("first-council-of-nicaea", t),
};

// ── One card, whatever it is about: its picture, its name, one line of facts, what it is, and the way on ───────
const door = (d) => `<a href="${d.href}" class="tap-press flex min-h-12 items-center justify-between gap-3 border-t border-paper/10 px-5 py-2.5 text-start font-sans text-detail font-semibold leading-snug text-paper"><span class="min-w-0"><span ${d.lang ? `lang="${d.lang}"` : ""} class="block">${d.say}</span>${d.small ? `<span lang="en" class="mt-0.5 block font-normal text-caption text-paper/60">${d.small}</span>` : ""}</span>${icon("ChevronRight", 16, "shrink-0 text-paper/55 rtl:-scale-x-100")}</a>`;
const doors = (c) => (c.label ? `<p class="px-5 pb-2 font-sans text-caption font-semibold text-paper/60">${c.label}</p>` : "") + c.doors.map(door).join("");
/** On a computer it stands at the right of the text. */
function card(kind, t) {
  const c = CARDS[kind](t);
  return `<article data-card class="theology-tray relative overflow-hidden rounded-[22px] text-start">
    <button type="button" aria-label="${t("common.close")}" class="hit-44 absolute end-3 top-3 z-10 flex size-8 items-center justify-center rounded-full ${c.top ? "bg-night/70 text-paper" : "text-paper/60"}">${icon("Close", 13)}</button>
    ${c.top ?? ""}<div class="px-5 pb-4 pt-4">
      <p role="heading" aria-level="2" class="${c.top ? "" : "pe-9 "}text-balance font-sans text-title-sm font-semibold leading-tight text-paper">${en(c.name)}</p>
      <p class="mt-1 font-sans text-caption text-paper/60">${c.facts}</p>
      ${c.say ? `<p lang="en" dir="ltr" class="mt-3 ${c.type ?? "font-sans text-ui leading-[1.55]"} text-paper/80">${c.say}</p>` : ""}
    </div>${doors(c)}</article>`;
}
/** On a phone it rises from the foot, as a Greek word's does in the Bible (components/bible/WordStudySheet.tsx): nothing
 *  dims, and the text still moves under the finger. */
function sheet(kind, t) {
  const c = CARDS[kind](t);
  return `<div data-card role="dialog" aria-label="${c.name}" class="fixed inset-x-0 bottom-0 z-[60] flex flex-col rounded-t-3xl border-t border-paper/15 bg-night-soft text-start shadow-[0_-12px_36px_rgba(0,0,0,0.55)]">
    <div class="flex justify-center pb-1 pt-2.5"><span aria-hidden class="block h-1.5 w-11 rounded-full bg-paper/25"></span></div>
    <button type="button" aria-label="${t("common.close")}" class="absolute end-2 top-1.5 inline-flex size-11 items-center justify-center rounded-full text-paper/60">${icon("Close", 14)}</button>
    ${c.over ? `<div class="px-5 pt-8">${c.over}</div>` : ""}<div class="flex items-center gap-4 px-5 ${c.over ? "pt-4" : c.beside ? "pt-3.5" : "pt-2"}">${c.beside ?? ""}
      <div class="min-w-0 flex-1 ${c.beside ? "pt-2" : c.over ? "" : "pe-8"}"><p role="heading" aria-level="2" class="text-balance font-sans text-[20px] font-semibold leading-tight text-paper">${en(c.name)}</p>
        <p class="mt-1 font-sans text-caption leading-[1.5] text-paper/60">${c.facts}</p></div></div>
    ${c.say ? `<p lang="en" dir="ltr" class="px-5 pb-4 pt-3.5 ${c.type ?? "font-sans text-ui leading-[1.55]"} text-paper/80">${c.say}</p>` : `<div class="h-4"></div>`}${doors(c)}<div class="h-3"></div></div>`;
}

// ── On a phone ─────────────────────────────────────────────────────────────
const RULE = `<span aria-hidden class="mx-auto mt-4 block h-px w-7 bg-paper/25"></span>`;
const drawPhone = ({ head, text, rise }) => {
  const section = document.querySelector("[data-work-reader] section[data-chapter]");
  const h = section.querySelector("[data-work-head]");
  h.setAttribute("data-drawn", "");
  h.innerHTML = head;
  h.nextElementSibling.querySelector(":scope > p").remove();
  section.querySelectorAll("[data-mk-text]").forEach((p, i) => { p.setAttribute("data-drawn", ""); p.innerHTML = text[i]; });
  if (!rise) return;
  const at = document.createElement("div");
  at.setAttribute("data-drawn", "");
  at.innerHTML = rise;
  document.body.append(at);
};
export async function phone({ drawn, n = 5, lit = "person", ...o }) {
  const r = await open(`${ADDRESS}#s${n}`, { ready: `[data-chapter="${n}"]`, ...o });
  if (!drawn) return r;
  const t = T(r.l);
  const head = `<p lang="en" dir="ltr" class="mx-auto max-w-[34ch] text-balance font-sans text-caption leading-[1.5] text-paper/60">${TEXT.title}</p>
    <h1 class="mt-1 ${HEAD} text-[34px]">${t("reading.part.chapter", { n })}<span aria-hidden class="ms-1.5 inline-flex align-[-1px] text-paper/50">${icon("ChevronDown", 20)}</span></h1>${RULE}`;
  const text = mark(n, lit), rise = lit ? sheet(lit, t) : "";
  await put(r, head + text.join("") + rise, drawPhone, { head, text, rise });
  // The word stands clear above its card, as the app brings a tapped verse into view.
  if (lit) await r.page.evaluate(() => {
    const w = [...document.querySelectorAll("[data-word]")].find((x) => !x.className.includes("decoration-dotted")).getBoundingClientRect();
    const under = w.bottom + 64 - document.querySelector("[data-card]").getBoundingClientRect().top;
    if (under > 0) scrollBy({ top: under, behavior: "instant" });
  });
  await r.page.waitForTimeout(500);
  return r;
}

// ── On a computer: the book at the left, the text alone in the middle, the card at the right ──────────────────
const tool = (name, say) => `<button type="button" aria-label="${say}" title="${say}" class="hit-44 flex size-10 items-center justify-center rounded-full text-paper/70 hover:bg-paper/[0.06] hover:text-paper">${name === "Aa" ? `<span aria-hidden class="font-sans text-[16px] font-semibold leading-none">Aa</span>` : icon(name, 18)}</button>`;
const listen = (t, cls = "") => `<button type="button" class="flex min-h-11 w-full items-center justify-center gap-2 rounded-pill border border-paper/20 font-sans text-detail font-semibold text-paper hover:border-paper/40 ${cls}">${icon("Headphones", 17)}${t("readAloud.listen")}</button>`;
const tools = (t) => `<div class="mt-2 flex items-center justify-between">${tool("Aa", t("bible.readerSettings"))}${tool("Bookmark", t("common.save"))}${tool("Share", t("common.share"))}${tool("Volume", t("ambience.title"))}${tool("Expand", t("bible.focusReading"))}</div>`;
function left(n, t) {
  const chapters = TEXT.sections.map((s) => `<a href="#s${s.n}"${s.n === n ? ' aria-current="page"' : ""} data-mock-allow="target" data-mock-why="the Bible's own chapter list, for a pointer: 29 by 44" class="flex min-h-11 items-center justify-center rounded-[8px] font-sans text-detail ${s.n === n ? "bg-paper font-semibold text-night" : "text-paper/65 hover:bg-paper/5 hover:text-paper"}">${s.n}</a>`).join("");
  return `<aside data-mock-allow="stripe" data-mock-why="the line between the computer's chapter list and the page, as the Bible has it" class="w-[240px] shrink-0 self-stretch border-e border-white/8">
    <div class="sticky top-[72px] max-h-[calc(100dvh-72px)] overflow-y-auto px-5 py-8 scrollbar-thin">
      <a href="/reading" class="hit-44 inline-flex items-center gap-1 font-sans text-caption text-paper/60 hover:text-paper">${icon("ChevronLeft", 14, "shrink-0 rtl:-scale-x-100")}${t("nav.reading")}</a>
      <div class="mx-auto mt-3 w-[116px]">${cover({ ...COVER, size: "row", className: "w-full md:w-full" })}
        <span aria-hidden class="mt-2.5 block h-[3px] overflow-hidden rounded-full bg-paper/12"><span class="block h-full rounded-full bg-paper/80" style="width:${(doneAt(n) * 100).toFixed(1)}%"></span></span>
        <p class="mt-1.5 text-center font-sans text-caption text-paper/60">${t("bible.minLeft", { min: leftAt(n) })}</p></div>
      ${listen(t, "mt-4")}${tools(t)}
      <p class="mb-2 mt-5 font-sans text-caption font-semibold text-paper/60">${t("bible.chaptersLabel")}</p>
      <div class="grid grid-cols-6 gap-1">${chapters}</div>
    </div></aside>`;
}
const frame = (l, r) => `${l}<section class="min-w-0 flex-1 px-5 pb-16 md:px-10 md:pt-16"><div class="mx-auto w-full max-w-[1200px]"><div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-10">
  <div data-text class="mx-auto w-full min-w-0 max-w-[680px] xl:max-w-[clamp(680px,calc(465px+17.1vw),794px)]"></div>
  <aside class="hidden lg:block"><div class="sticky top-[88px]">${r}</div></aside></div></div></section>`;
/** What stands in the middle is the app's own text, on its own page. */
const drawComputer = ({ html, head, text }) => {
  const reader = document.querySelector("[data-work-reader]");
  const section = reader.querySelector("section[data-chapter]");
  const page = reader.closest("section.bg-night");
  section.querySelector("[data-work-head]").innerHTML = head;
  section.querySelector("[data-work-head] + div > p").remove();
  section.querySelectorAll("[data-mk-text]").forEach((p, i) => { p.innerHTML = text[i]; });
  const f = document.createElement("div");
  f.setAttribute("data-drawn", "");
  f.className = "flex bg-night";
  f.innerHTML = html;
  page.replaceWith(f);
  f.querySelector("[data-text]").append(section);
  if (reader.querySelector("footer")) f.querySelector("[data-text]").append(reader.querySelector("footer"));
  f.querySelector("[data-text]").className += ` ${reader.className.replace("pb-24", "")}`;
};
const COMPUTER = { w: 1440, h: 900 };
export async function computer({ drawn, n = 5, lit = "person", ...o }) {
  const r = await open(`${ADDRESS}#s${n}`, { ...COMPUTER, ready: `[data-chapter="${n}"]`, ...o });
  if (!drawn) return r;
  const t = T(r.l);
  const head = `<h1 class="sr-only">${TEXT.title}</h1><p role="heading" aria-level="2" class="${HEAD} text-[40px]">${t("reading.part.chapter", { n })}</p>${RULE}`;
  const html = frame(left(n, t), lit ? card(lit, t) : ""), text = mark(n, lit);
  await put(r, html + head + text.join(""), drawComputer, { html, head, text });
  return r;
}

/** The Bible in the same frame: its own page, its tools and its search moved to the left, the Fathers where they stand. */
const drawBible = ({ html }) => {
  const column = document.querySelector("aside > div"), tools = document.querySelector("[data-reader-toolbar]");
  const top = tools.parentElement, door = top.querySelector('[data-search-door="bible"]');
  const inter = [...tools.querySelectorAll("button")].find((b) => /Interlinear/i.test(b.textContent)), bible = tools.querySelector("[data-wheel-picker]").parentElement;
  const box = document.createElement("div");
  box.setAttribute("data-drawn", "");
  box.innerHTML = html;
  const book = column.querySelector("h2");
  book.parentElement.after(box);
  box.querySelector("[data-bible]").append(bible, inter);
  box.querySelector("[data-search]").append(door);
  top.remove();
  for (const title of [book, document.querySelector("#chapter-title h1")]) title.classList.add("font-sans!");
};
export async function bible({ drawn, ...o }) {
  const r = await open("/bible/john/1", { ...COMPUTER, ready: "#v51", ...o });
  if (!drawn) return r;
  const t = T(r.l);
  await put(r, `${listen(t)}${tools(t)}<div data-bible class="mt-1 flex items-center justify-between"></div><div data-search class="mb-6 mt-3"></div><i class="font-sans!"></i>`, drawBible, {});
  return r;
}

/** The page at rest, then the five cards on a phone, each risen under the words that open it: one picture. */
export async function cards(to) {
  const parts = await Promise.all([[5, null], [5, "person"], [15, "place"], [13, "word"], [12, "verse"], [14, "event"]].map(async ([n, lit]) => {
    const r = await phone({ drawn: true, n, lit });
    const shot = await r.page.screenshot({ clip: { x: 0, y: 234, width: 390, height: 610 } });
    await r.ctx.close();
    return shot;
  }));
  await join(parts, to, { across: true, gap: 28, per: 3 });
}

export const SHOTS = {
  "reader-before": () => phone({}),
  "reader-after": () => phone({ drawn: true }),
  "reader-ar": () => phone({ drawn: true, l: "ar" }),
  "reader-1440-before": () => computer({}),
  "reader-1440-after": () => computer({ drawn: true }),
  "bible-1440-before": () => bible({}),
  "bible-1440-after": () => bible({ drawn: true }),
};
const PHONE = ["[data-work-reader] section[data-chapter]", "[data-card]"];
export const CHECKS = {
  "reader, a phone at 390, English": { make: () => phone({ drawn: true, scale: 1 }), at: PHONE },
  "reader, a small phone at 360, Arabic": { make: () => phone({ drawn: true, scale: 1, l: "ar", w: 360, h: 740 }), at: PHONE },
  "reader, a large phone at 412, a place": { make: () => phone({ drawn: true, scale: 1, n: 15, lit: "place", w: 412, h: 915 }), at: PHONE },
  "reader, a small phone at 360, a place, Arabic": { make: () => phone({ drawn: true, scale: 1, n: 15, lit: "place", l: "ar", w: 360, h: 740 }), at: ["[data-card]"] },
  "reader, a phone at 390, a word": { make: () => phone({ drawn: true, scale: 1, n: 13, lit: "word" }), at: ["[data-card]"] },
  "reader, a phone at 390, a verse": { make: () => phone({ drawn: true, scale: 1, n: 12, lit: "verse" }), at: ["[data-card]"] },
  "reader, a phone at 390, a council": { make: () => phone({ drawn: true, scale: 1, n: 14, lit: "event" }), at: ["[data-card]"] },
  "reader, a computer at 1440, English": { make: () => computer({ drawn: true, scale: 1 }), at: ["[data-drawn]"] },
  "reader, a computer at 1440, a place, Arabic": { make: () => computer({ drawn: true, scale: 1, n: 15, lit: "place", l: "ar" }), at: ["[data-drawn]"] },
  "bible, a computer at 1440, English": { make: () => bible({ drawn: true, scale: 1 }), at: ["[data-drawn]"] },
  "bible, a computer at 1440, Arabic": { make: () => bible({ drawn: true, scale: 1, l: "ar" }), at: ["[data-drawn]"] },
};
export const JOINED = { cards };
