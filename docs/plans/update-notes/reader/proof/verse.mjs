// The verse of the day read alone (N50): its own small player in the card on Today (components/today/VerseVoice.tsx).
//
//   READER_OUT=<export> node verse.mjs               by a finger: a verse from the tap to its end, a pause, a chant under it,
//                                                    leaving Today and coming back while it reads, no connection, motion off
//   READER_OUT=<export> node verse.mjs --every       the card in all 21 languages, 320 to 434 wide and on the phone's side, with the
//                                                    usual letters, a third larger and twice as large, on the longest verse there is
//   READER_OUT=<export> node verse.mjs --looks       the card at rest and half read in every look, on a phone and a tablet
//
// Each under a minute and a half.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bring, browser, phone, ROOT, shot, tap } from "../phone.mjs";

const args = process.argv.slice(2);
const ALL = fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const words = (l) => JSON.parse(fs.readFileSync(path.join(ROOT, `lib/i18n/messages/${l}.json`), "utf8"));
const SOUNDS = JSON.parse(fs.readFileSync(path.join(ROOT, "data/today/verse-sound.json"), "utf8")).sounds;
const PICKS = JSON.parse(fs.readFileSync(path.join(ROOT, "data/today/verse-picks.json"), "utf8"));
const DAYS = Object.entries(PICKS.picks).filter(([d]) => /^2027-01-/.test(d));
/** The day whose verse is the longest to read aloud. */
const secondsOf = ([, p]) => { const name = Object.keys(SOUNDS).find((k) => k.startsWith(`${p.book}-${p.chapter}-${p.verse}-`)); return name ? SOUNDS[name].s : 0; };
const LONG = [...DAYS].sort((a, b) => secondsOf(b) - secondsOf(a))[0][0];
const pics = process.env.PICS;

/** The phone's own day: everything else of its clock goes on. */
const on = (day) => `{ const D = Date, by = new D("${day}T12:00:00").getTime() - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + by); } static now() { return D.now() + by; } }; }`;
/** The app opened on a day, once its launch screen has left. */
async function today(day, o = {}) {
  const p = await phone(o.at ?? "/", { scale: 1, ready: o.at ? undefined : ".vod-voice", ...o, init: on(day) });
  await p.page.waitForFunction(() => !document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(".dark-island:has([data-launch-stage])"), null, { timeout: 15000 });
  return p;
}

let wrong = 0, asked = 0;
const must = (ok, what) => { asked++; if (!ok) wrong++; console.log(`${ok ? "ok   " : "WRONG"} ${what}`); };
const state = (p) => p.page.evaluate(() => {
  const v = document.querySelector(".vod-voice"), a = window.__player, all = [...document.querySelectorAll(".vod-word")], bar = document.querySelector("[data-mini-player]");
  const seen = (e) => { if (!e) return false; const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.height > 0 && b.top < innerHeight && c.visibility !== "hidden" && Number(c.opacity) > 0.05; };
  return { phase: v?.dataset.phase, name: v?.getAttribute("aria-label"), said: all.filter((w) => !w.hasAttribute("data-waits")).length, of: all.length, src: a?.src?.replace(/^https?:\/\/[^/]+/, "") ?? "", at: a?.currentTime ?? 0, playing: !!a && !a.paused && !a.ended, bar: seen(bar) ? bar.innerText.replace(/\s+/g, " ").trim().slice(0, 80) : "", told: document.querySelector(".vod-done")?.innerText ?? "" };
});
const until = (p, f, arg, ms = 20000) => p.page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true).catch(() => false);
const PHASE = (x) => document.querySelector(".vod-voice")?.dataset.phase === x;

/** From a tap to the last word, and what the eye and the ear got on the way. SLOW=6: the processor six times slower. */
async function oneVerse() {
  const p = await today("2027-01-02"), t = words("en"), slow = Number(process.env.SLOW ?? 1);
  if (slow > 1) await p.cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
  await bring(p, ".vod", 300);
  const rest = await state(p);
  must(rest.phase === "rest" && rest.name === t["readAloud.listen"] && rest.said === rest.of && rest.of > 5, `at rest every one of its ${rest.of} words is there to be read, and the button says ${rest.name}`);
  const row = await p.page.evaluate(() => [...document.querySelectorAll(".vod-acts button")].map((b) => { const r = b.getBoundingClientRect(); return [b.getAttribute("aria-label"), Math.round(r.width), Math.round(r.height), Math.round(r.top)]; }));
  must(row.length === 4 && row.every(([, w, h, y]) => w >= 44 && h >= 44 && y === row[0][3]), `four buttons in one line, each at least 44: ${row.map(([n, w, h]) => `${n} ${w}x${h}`).join(", ")}`);
  const before = await p.page.evaluate(() => document.querySelector(".vod").getBoundingClientRect().height);
  // What the voice says and what the page shows, frame by frame.
  await p.page.evaluate(() => {
    window.__seen = [];
    const from = { t: null };
    document.querySelector(".vod-voice").addEventListener("pointerdown", () => { from.t = performance.now(); }, { once: true });
    const on = () => { const a = window.__player; if (a && from.t !== null) window.__seen.push([performance.now() - from.t, a.currentTime, [...document.querySelectorAll(".vod-word")].filter((w) => !w.hasAttribute("data-waits")).length, document.querySelector(".vod-voice").dataset.phase]); requestAnimationFrame(on); };
    on();
  });
  await tap(p, ".vod-voice", { after: 900 });
  const going = await state(p);
  must(going.phase === "reading" && going.name === t["readAloud.pause"] && going.src.startsWith("/audio/listen/verse/matthew-3-2-"), `a tap reads its own recording (${going.src}), and the button says ${going.name}`);
  must(!going.bar, `and the small player at the foot steps aside for it${going.bar ? ` (it says "${going.bar}")` : ""}`);
  if (pics) await shot(p, path.join(pics, "verse-reading.jpg"));
  await tap(p, ".vod-voice", { after: 500 });
  const stood = await state(p); await p.page.waitForTimeout(600); const still = await state(p);
  must(stood.phase === "paused" && !stood.playing && Math.abs(stood.at - still.at) < 0.01 && still.said === stood.said, `a second tap pauses it, and it stands at ${stood.at.toFixed(2)} s with ${stood.said} words said`);
  await tap(p, ".vod-voice", { after: 200 });
  must((await state(p)).phase === "reading", "a third goes on from there");
  must(await until(p, PHASE, "done"), "its last word is said: the end is a moment of its own");
  if (pics) await shot(p, path.join(pics, "verse-done.jpg"));
  must(await until(p, PHASE, "rest"), "and then it is at rest");
  await p.page.waitForTimeout(400);
  const end = await state(p), after = await p.page.evaluate(() => document.querySelector(".vod").getBoundingClientRect().height);
  must(!end.playing && !end.bar && end.said === end.of, `nothing of it stays behind: no bar at the foot, every word ink${end.bar ? ` (it says "${end.bar}")` : ""}`);
  must(before === after, `and the card never moved (${before} tall before, ${after} after)`);
  const seen = await p.page.evaluate(() => window.__seen), first = seen.find(([, at]) => at > 0), at = SOUNDS[Object.keys(SOUNDS).find((k) => k.startsWith("matthew-3-2-"))].at;
  must(first && first[0] < (slow > 1 ? 1000 : 400), `the voice came ${first ? Math.round(first[0]) : "never"} ms after the finger`);
  const off = seen.filter(([, s, said, phase]) => phase === "reading" && s > 0 && s < at.at(-1) / 100).map(([, s, said]) => Math.abs(at.slice(0, -1).filter((x) => x / 100 <= s).length - said));
  must(off.length > 60 && Math.max(...off) <= (slow > 1 ? 2 : 1), `each word lights as it is said: in ${off.length} frames never more than ${Math.max(...off)} word from the voice, and ${off.filter((x) => x === 0).length} times exact`);
  must(!p.errors.length, `no error on the page${p.errors.length ? `: ${p.errors[0]}` : ""}`);
  await p.ctx.close();
}

/** A chant is on, or waits, when the verse is asked for: it is given back where it was. */
async function underIt(waits) {
  const p = await today("2027-01-02", { at: "/chants/prayer-rope-anthem/", answers: { "/audio/chants/live.json": { v: 1, live: ["prayer-rope-anthem/en"], pulled: [] } } });
  await tap(p, p.page.getByRole("button", { name: /^play/i }).first(), { after: 2600 });
  if (waits) await p.page.evaluate(() => window.__player.pause());
  await tap(p, "[data-tab-bar] a[href='/']", { after: 1800 });
  await p.page.waitForSelector(".vod-voice"); await bring(p, ".vod", 300);
  const was = await state(p);
  await tap(p, ".vod-voice", { after: 900 });
  const now = await state(p);
  must(was.bar && was.src.includes("chants") && now.src.includes("/listen/verse/") && !now.bar, `a chant that ${waits ? "waits" : "plays"} (${was.at.toFixed(1)} s, "${was.bar.slice(0, 30)}") makes room for the verse`);
  await until(p, PHASE, "done"); await until(p, PHASE, "rest"); await p.page.waitForTimeout(700);
  const back = await state(p);
  must(back.src === was.src && back.playing === !waits && Math.abs(back.at - was.at) < 3 && !!back.bar, `and is there again after it, ${back.playing ? "playing" : "waiting"} at ${back.at.toFixed(1)} s, with its bar`);
  await p.ctx.close();
}

/** The reader goes on to another page while it reads, comes back, and lets it end elsewhere. */
async function away() {
  const p = await today(LONG);
  await bring(p, ".vod", 300);
  await tap(p, ".vod-voice", { after: 700 });
  const from = await state(p);
  await tap(p, "[data-tab-bar] a[href='/prayers/']", { after: 1300 });
  const gone = await state(p);
  must(gone.playing && gone.src === from.src && gone.at > from.at + 1 && gone.bar.length > 0, `on Prayers it reads on (${gone.at.toFixed(1)} s), in the small player: "${gone.bar}"`);
  if (pics) await shot(p, path.join(pics, "verse-away.jpg"));
  await tap(p, "[data-tab-bar] a[href='/']", { after: 1500 });
  const home = await state(p);
  must(home.phase === "reading" && home.playing && !home.bar, `back on Today the card has it again (${home.phase}, ${home.said} of ${home.of} words)`);
  await tap(p, "[data-tab-bar] a[href='/prayers/']", { after: 800 });
  must(await until(p, () => !window.__player.src || window.__player.paused), "it ends there by itself");
  await p.page.waitForTimeout(1500);
  const over = await state(p);
  must(!over.bar, `and its bar goes with it${over.bar ? ` (it says "${over.bar}")` : ""}`);
  // Paused, then left: it is put away, no bar for a verse that waits.
  await tap(p, "[data-tab-bar] a[href='/']", { after: 1500 }); await bring(p, ".vod", 300);
  await tap(p, ".vod-voice", { after: 900 }); await tap(p, ".vod-voice", { after: 300 });
  await tap(p, "[data-tab-bar] a[href='/prayers/']", { after: 1300 });
  const left = await state(p);
  must(!left.bar && !left.playing, `paused and left, it is put away${left.bar ? ` (the bar says "${left.bar}")` : ""}`);
  await p.ctx.close();
}

/** No connection, and the recording not kept. */
async function noConnection() {
  const p = await today("2027-01-02"), t = words("en");
  await p.ctx.route("**/audio/**", (r) => r.abort());
  await bring(p, ".vod", 300);
  await tap(p, ".vod-voice", { after: 1200 });
  const s = await state(p);
  must(s.phase === "rest" && s.told === t["chants.needsConnection"] && !s.bar, `with no connection it says so, "${s.told}", and stays at rest`);
  await p.ctx.close();
}

/** The website's list of days is older than the app and knows of no recordings: the card keeps its own voice (found by the checker on Android 130). */
async function olderSite() {
  const day = "2027-01-02", verse = DAYS.find(([d]) => d === day)[1];
  // As the live website answers, its day without a sound, and marked so that it is seen to have taken the card.
  const entry = { label: "Matthew 3:2 as sent", text: "Repent ye: for the kingdom of heaven is at hand.", href: `/bible/${verse.book}/${verse.chapter}#v${verse.verse}`, source: "gospel", book: verse.book, bookName: "Matthew", chapter: verse.chapter, verse: verse.verse };
  const p = await today(day, { answers: { "/api/packs": { format: 1, release: "9.9", made: `${day}T23:00:00.000Z`, packs: { "verse-of-day": { schema: 1, days: { [day]: entry } } } } } });
  const came = await until(p, () => /as sent/.test(document.querySelector(".vod").innerText), null, 15000);
  await p.page.waitForTimeout(600);
  await bring(p, ".vod", 300);
  const long = await p.page.evaluate(() => document.querySelector(".vod-long")?.innerText ?? "");
  must(came && long === "0:04", `the website's own day takes the card, and its voice stays (${came ? `it says ${long || "no time"}` : "the day never came"})`);
  await tap(p, ".vod-voice", { after: 900 });
  const s = await state(p);
  must(s.phase === "reading" && s.src.startsWith("/audio/listen/verse/matthew-3-2-") && !s.bar, `and a tap still reads the verse alone (${s.src || "nothing"})`);
  await p.ctx.close();
}

/** Motion off: nothing fades and nothing slides, and the words still light. */
async function still() {
  const p = await today("2027-01-02", { calm: true, set: { "purify.motion": "off" } });
  await bring(p, ".vod", 300);
  await tap(p, ".vod-voice", { after: 1500 });
  const s = await state(p);
  const moves = await p.page.evaluate(() => [".vod-play > *", ".vod-word", ".vod-wave-said"].flatMap((q) => [...document.querySelectorAll(q)].map((e) => getComputedStyle(e)).filter((c) => parseFloat(c.transitionDuration) > 0.01).map(() => q)));
  must(s.phase === "reading" && s.said > 0 && s.said < s.of && moves.length === 0, `with motion off the words light without a fade (${s.said} of ${s.of}${moves.length ? `; still moving: ${[...new Set(moves)].join(", ")}` : ""})`);
  await until(p, PHASE, "done");
  const end = await p.page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".vod-wave-said")).transitionDuration));
  must(end < 0.01, "and its end does not sweep");
  await p.ctx.close();
}

/** In the page: what of the card cannot be read or pressed at this size. */
const faultsNow = () => {
  const card = document.querySelector(".vod"), c = card.getBoundingClientRect(), out = [];
  const buttons = [...card.querySelectorAll("button, a")];
  for (const b of buttons) {
    const r = b.getBoundingClientRect(), says = (b.getAttribute("aria-label") || b.innerText || "").slice(0, 30);
    if (r.height < 43.5 && !b.className.includes("hit-44")) out.push(`${says}: ${Math.round(r.height)} tall`);
    if (r.left < c.left - 0.5 || r.right > c.right + 0.5) out.push(`${says}: past the card's side by ${Math.round(Math.max(c.left - r.left, r.right - c.right))}`);
  }
  const wave = card.querySelector(".vod-wave")?.getBoundingClientRect(), long = card.querySelector(".vod-long")?.getBoundingClientRect(), voice = card.querySelector(".vod-voice").getBoundingClientRect();
  if (!wave || wave.width < 60) out.push(`the shape is ${Math.round(wave?.width ?? 0)} wide`);
  if (long && (long.right > voice.right - 6 || long.left < voice.left + 6)) out.push("the time runs out of the pill");
  const acts = [...card.querySelectorAll(".vod-act")].map((b) => Math.round(b.getBoundingClientRect().top));
  if (new Set(acts).size !== 1) out.push(`the round buttons stand on ${new Set(acts).size} lines`);
  for (const w of card.querySelectorAll(".vod-word, .vod-label span, .vod-place")) { const g = document.createRange(); g.selectNodeContents(w); for (const r of g.getClientRects()) if (r.width > 1 && (r.left < c.left - 1 || r.right > c.right + 1)) { out.push(`"${w.textContent.slice(0, 20)}" past the card's side`); break; } }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push("the page scrolls sideways");
  return out;
};
async function every(l) {
  const t = words(l), bad = [], p = await today(LONG, { l, w: 360, h: 780, calm: true, set: { "purify.motion": "off" } });
  try {
    for (const letters of [1, 1.3, 2]) {
      await p.page.evaluate((n) => { const r = document.documentElement; if (n === 1) { r.style.removeProperty("--letters"); r.style.removeProperty("-webkit-text-size-adjust"); } else { r.style.setProperty("--letters", String(n)); r.style.setProperty("-webkit-text-size-adjust", `${n * 100}%`); } dispatchEvent(new Event("purify:letters")); }, letters);
      for (const [w, h] of [[320, 640], [360, 780], [390, 844], [434, 964], [964, 434], [800, 1280]]) {
        await p.page.setViewportSize({ width: w, height: h }); await p.page.waitForTimeout(90);
        asked++;
        const f = await p.page.evaluate(faultsNow);
        if (f.length) bad.push(`${w}x${h} letters ${letters}: ${f.join("; ")}`);
        // What was just done, said under the row or at its end, never over the next card.
        await p.page.evaluate(() => document.querySelector(".vod-act").click()); await p.page.waitForTimeout(60);
        const told = await p.page.evaluate(() => {
          const d = document.querySelector(".vod-done"); if (!d?.innerText) return "nothing said";
          const g = document.createRange(); g.selectNodeContents(d); const r = g.getBoundingClientRect(), wrap = document.querySelector(".vod").parentElement, next = wrap.nextElementSibling?.getBoundingClientRect(), c = document.querySelector(".vod").getBoundingClientRect();
          const acts = [...document.querySelectorAll(".vod-acts button")].map((b) => b.getBoundingClientRect());
          if (acts.some((a) => r.left < a.right - 1 && r.right > a.left + 1 && r.top < a.bottom - 1 && r.bottom > a.top + 1)) return `"${d.innerText}" lies on a button`;
          if (next && next.height && r.bottom > next.top + 1) return `"${d.innerText}" lies on the next card by ${Math.round(r.bottom - next.top)}`;
          return r.right > c.right + 1 || r.left < c.left - 1 ? `"${d.innerText}" past the card's side` : "";
        });
        if (told) bad.push(`${w}x${h} letters ${letters}: ${told}`);
        await p.page.evaluate(() => document.querySelector(".vod-act").click()); await p.page.waitForTimeout(30);
      }
    }
    const name = await p.page.evaluate(() => document.querySelector(".vod-voice").getAttribute("aria-label"));
    if (name !== t["readAloud.listen"]) bad.push(`the button says "${name}"`);
  } catch (e) { bad.push(String(e).slice(0, 200)); }
  await p.ctx.close();
  wrong += bad.length;
  console.log(`${bad.length ? "WRONG" : "ok   "} ${l}${bad.length ? `: ${bad.length}\n        ${bad.slice(0, args.includes("--all") ? 99 : 3).join("\n        ")}` : ""}`);
}

async function looks(l, w, h) {
  const { checkMock, EVERY } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);
  const p = await today("2027-01-02", { l, w, h, calm: true, set: { "purify.motion": "off" } });
  await bring(p, ".vod", 200);
  const told = [];
  for (const what of ["at rest", "half read"]) {
    if (what === "half read") { await tap(p, ".vod-voice", { after: 1500 }); await tap(p, ".vod-voice", { after: 400 }); if ((await state(p)).phase !== "paused") told.push("it did not pause"); }
    const r = await checkMock(p.page, ".vod", { palettes: EVERY, pixels: true });
    told.push(...new Set(r.failures.map((f) => `${what}: ${typeof f === "string" ? f : JSON.stringify(f)}`)));
    asked += EVERY.length;
  }
  await p.ctx.close();
  wrong += told.length;
  console.log(`${told.length ? "WRONG" : "ok   "} ${l} ${w}x${h}: ${EVERY.length} looks, at rest and half read${told.length ? `: ${told.length}\n        ${told.slice(0, args.includes("--all") ? 99 : 6).map((b) => b.slice(0, 300)).join("\n        ")}` : ""}`);
}

const pool = async (jobs, n = 4) => { await Promise.all(Array.from({ length: n }, async () => { while (jobs.length) await jobs.shift()(); })); };
if (args.includes("--every")) await pool(ALL.map((l) => () => every(l)));
else if (args.includes("--looks")) await pool(["en", "ar"].flatMap((l) => [[360, 780], [434, 964], [800, 1280], [1032, 1376]].map(([w, h]) => () => looks(l, w, h))));
else if (args.includes("--older")) await olderSite();
else if (args.includes("--one")) for (let i = Number(args[args.indexOf("--one") + 1] ?? 1); i > 0; i--) await oneVerse();
else { await oneVerse(); await underIt(false); await underIt(true); await away(); await noConnection(); await still(); await olderSite(); }
await browser.close();
console.log(`${asked} asked, ${wrong} wrong`);
process.exitCode = wrong ? 1 : 0;
