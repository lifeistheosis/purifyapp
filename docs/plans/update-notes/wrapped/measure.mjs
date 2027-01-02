// Does every line of Purify 2026 Wrapped stand whole? In all 21 languages, for every kind of reader, on phones, a tablet and
// a computer, in small and in large letters, on the screen and in the film. Run it whenever a line of it has changed: after
// his priest has read them, and after a translation.
//
//   APP_OUT=<the app's export, out/> node docs/plans/update-notes/wrapped/measure.mjs
//
//   --langs de,ka                 only these languages
//   --sizes 360x640,434x964x1.5   only these screens; the last number is how large the phone sets its letters
//   --all                         every line that is too long, not the three longest of each
//
// The story, its words and its stylesheet are the branch's own, so a change is measured without a new export. The export
// gives the app's letters and the page round them. It ends with 1 when a line is too long: a finger can still move it then,
// but it should not have to.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

import { launch, openApp, TREE } from "../system/checks/lib.mjs";

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const SIZES = (opt("--sizes") ?? "360x640,360x780,390x844,412x915,434x964,360x780x1.3,412x915x1.3,360x640x1.5,434x964x1.5,844x390,820x1180,1280x800").split(",").map((s) => s.split("x").map(Number));
const SHOW = args.includes("--all") ? Infinity : 3;

// What is asked of the app's own code: the story's lines for everybody, and the code that fits them on a screen.
const ASKED = {
  "asked:lines": `
import { interpolate, resolvePluralKey } from "@/lib/i18n/plural";
import { BADGE_ORDER } from "@/lib/profile/badges";
import { filmOf } from "@/lib/wrapped/film/plan";
import { madeUp, MADE_UP } from "@/lib/wrapped/madeUp";
import { sayIn } from "@/lib/wrapped/say";
import { storyOf, waiting } from "@/lib/wrapped/story";
import { whoOf } from "@/lib/wrapped/who";
import { feastsOf } from "@/lib/wrapped/year";
const icon = { src: "/icon.webp", w: 600, h: 750 };
const pictures = { came: { ...icon, leaves: icon }, patron: { ...icon, leaves: icon }, nativity: { ...icon, leaves: icon } };
const purify = { saints: 361, works: 273, history: 42, languages: 21 };
const full = madeUp.full.year;
// The fullest of everything, so that each line is as long as it can be; each month as the fullest; and each great feast.
const fullest = [
  { ...full, feasts: feastsOf({ style: "new", pascha: "orthodox" }).map((f) => f.key), prayed: 1864, finished: ["psalter", "gospels", "john", "acts", "newtestament", "proverbs", "nativity", "holyweek"].map((plan) => ({ plan })), kept: { ...full.kept, verses: 248, marks: 1316, notes: 106, saints: 99 }, given: { amens: 1410, words: 127, greetings: 53 }, badges: BADGE_ORDER.filter((b) => b !== "first_year"), patron: { ...full.patron, name: "St. Maximilla the Martyr of Constantinople", day: "2026-09-28" } },
  ...[5, 6, 7, 8, 9, 10, 11, 12].map((m) => ({ ...full, name: "Constantine", months: [...full.months.filter((x) => x.month !== m), { month: m, days: 31 }], came: { day: "2026-" + String(m).padStart(2, "0") + "-28", feast: null, saint: { name: "St. Joasaph of Kamensk the Venerable", slug: "x", icon: "/x.webp" } } })),
  ...["transfiguration", "dormition", "exaltation-of-the-cross", "nativity-of-the-theotokos", "entry-of-the-theotokos", "nativity-of-christ", "ascension", "pentecost"].map((feast) => ({ ...full, came: { day: "2026-09-14", feast, saint: null } })),
];
export function linesIn(own, code) {
  const t = (key, vars = {}) => interpolate(own[key] ?? "NO WORDS: " + key, vars);
  const say = sayIn({ t, tn: (key, count, vars) => interpolate(resolvePluralKey(own, key, count, code), { count: count.toLocaleString(code), ...vars }), locale: code });
  const screen = new Map(), film = new Map();
  const add = (story, end) => story.forEach((s) => s.beats.forEach((b, i) => b.words && ((under) => screen.set([b.words.head, b.words.line, under].join("|"), { id: s.id, head: b.words.head, line: b.words.line, under }))(i === s.beats.length - 1 ? end(s.id) : null)));
  add(waiting(say), () => null);
  for (const year of [...MADE_UP.map((m) => madeUp[m].year), ...fullest])
    for (const background of ["orthodox", "catholic", "protestant", "christian", "none", null])
      for (const aim of year === fullest[0] || year === full || !year ? ["prayer", "gospels", "study", "beliefs", "saints", "fathers", "councils", "history", "liturgy", "feasts", "quiet", null] : ["prayer"])
        for (const level of background === "orthodox" ? ["inquirer", "practicing"] : ["inquirer"])
          for (const returning of [false, true])
            for (const shown of [pictures, {}]) {
              const story = storyOf({ year, who: whoOf({ background, level, returning, aim }), purify, pictures: shown, gift: true }, say);
              // Purify's own film has no numbers to show.
              add(story, (id) => (id === "film" ? (year?.came ? "film" : "ours") : id === "gift" ? "gift" : null));
              for (const counted of [false, true]) for (const { head, line } of filmOf(story, { counted }).shots) film.set(head + "|" + line, { head, line });
            }
  add(storyOf({ year: null, away: true, who: whoOf({ background: "orthodox", level: "practicing", returning: false, aim: null }), purify, pictures }, say), (id) => (id === "last" ? "away" : null));
  const W = "wrappedNew.";
  return { screen: [...screen.values()], film: [...film.values()], under: { film: t(W + "film.line", { look: t(W + "look.name") }), making: t(W + "film.making"), numbers: t(W + "film.numbers"), share: t("common.share"), save: [t("common.save"), t("common.saved")].sort((a, b) => b.length - a.length)[0], gift: t("earn.wear"), away: t("error.tryAgain") } };
}`,
  "asked:fit": `
export { fit } from "@/components/wrapped/fit";
export { roomOf } from "@/lib/wrapped/play";
export { measured } from "@/lib/wrapped/film/words";
export { SIDE, SIGN_TOP, WORDS_TOP } from "@/lib/wrapped/film/reel";`,
};
const { rolldown } = await import(pathToFileURL(createRequire(`${TREE}/package.json`).resolve("rolldown")).href);
const built = async (id, format, platform) => {
  const b = await rolldown({ input: id, platform, resolve: { alias: { "@": TREE } }, logLevel: "silent", plugins: [{ name: "asked", resolveId: (i) => (i in ASKED ? i : null), load: (i) => ASKED[i] ?? null }] });
  return (await b.generate({ format, name: "asked" })).output[0].code;
};

// The lines are made here and not in the browser, which does not know every language's months.
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "wrapped-"));
fs.writeFileSync(path.join(folder, "lines.mjs"), await built("asked:lines", "esm", "node"));
const { linesIn } = await import(pathToFileURL(path.join(folder, "lines.mjs")).href);
fs.rmSync(folder, { recursive: true });
const MESSAGES = `${TREE}/lib/i18n/messages`;
const langs = opt("--langs")?.split(",") ?? fs.readdirSync(MESSAGES).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const told = Object.fromEntries(langs.map((code) => [code, linesIn(JSON.parse(fs.readFileSync(`${MESSAGES}/${code}.json`, "utf8")), code)]));

const b = await launch();
const { page } = await openApp(b, "/wrapped/", { day: "2027-01-02", scale: 1, w: 360, h: 640 });
await page.evaluate(() => Promise.all([...document.fonts].map((f) => f.load().catch(() => null))));
// The export's own rules of Wrapped go, and the branch's come.
await page.evaluate(() => {
  for (const s of document.styleSheets) for (let i = s.cssRules.length - 1; i >= 0; i--) if (/\.wrapped/.test(s.cssRules[i].cssText) || /^@keyframes wrapped/.test(s.cssRules[i].cssText)) s.deleteRule(i);
});
await page.addStyleTag({ path: `${TREE}/components/wrapped/wrapped.css` });
await page.evaluate((await built("asked:fit", "iife", "browser")).replace(/^var asked = /, "window.process ??= { env: {} }; window.asked = "));
await page.evaluate(() => {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const screen = (code) => {
    document.documentElement.lang = code;
    document.documentElement.dir = ["ar", "ur"].includes(code) ? "rtl" : "ltr";
    const root = document.createElement("div");
    root.className = "wrapped dark-island";
    root.innerHTML = '<div class="wrapped-top"></div><div class="wrapped-room"></div><div class="wrapped-words"></div>';
    document.body.append(root);
    return root;
  };
  /** Each line on the screen as WrappedPlayer.tsx and WrappedFilm.tsx set it, and by how much it is too long. */
  window.onScreen = (code, { screen: lines, under }) => {
    const root = screen(code), words = root.querySelector(".wrapped-words");
    const room = asked.roomOf({ width: root.clientWidth, height: root.clientHeight }, root.querySelector(".wrapped-room").getBoundingClientRect(), -parseFloat(getComputedStyle(words).marginTop), 1);
    root.style.setProperty("--rise", `${room.rise}px`);
    const button = (text) => `<div class="wrapped-end"><button class="ui-full">${esc(text)}</button></div>`;
    const film = (numbers) => `<div class="wrapped-lines">${[under.making, under.film].map((l) => `<p class="wrapped-line">${esc(l)}</p>`).join("")}</div>${numbers ? `<button class="wrapped-choice">${esc(under.numbers)}<span class="ui-switch"></span></button>` : ""}<div class="wrapped-out"><button class="ui-full">${esc(under.share)}</button><button class="ui-quiet">${esc(under.save)}</button></div>`;
    const ends = { film: film(true), ours: film(false), gift: button(under.gift), away: button(under.away) };
    const out = lines.map(({ id, head, line, under: end }) => {
      words.innerHTML = `<div class="wrapped-say" style="animation:none" ${end === "film" || end === "ours" ? "data-framed" : end ? "data-raised" : ""}><h2 class="wrapped-head">${esc(head)}</h2>${line ? `<p class="wrapped-line">${esc(line)}</p>` : ""}${end ? ends[end] : ""}</div>`;
      asked.fit(root);
      const say = words.firstElementChild;
      const sizes = [...say.querySelectorAll("h2, p")].map((e) => parseFloat(getComputedStyle(e).fontSize));
      // What only reaches into the empty room at the foot is whole.
      return { id, head, line, over: words.hasAttribute("data-long") ? Math.round(say.offsetTop + say.offsetHeight - words.clientHeight) : 0, wide: say.scrollWidth > say.clientWidth + 1, least: Math.min(...sizes) };
    });
    root.remove();
    return out;
  };
  /** And each in the film, as lib/wrapped/film/prepare.ts draws it. */
  window.inFilm = (code, { film: lines }) => {
    const root = screen(code), family = getComputedStyle(root).fontFamily, c = document.createElement("canvas").getContext("2d");
    root.remove();
    const [WIDE, ROOM] = [360 - asked.SIDE * 2, asked.SIGN_TOP - asked.WORDS_TOP - 6];
    return lines.map(({ head, line }) => {
      const set = (share) => {
        const first = asked.measured(c, head, { size: 24 * share, weight: 600, family, track: -0.02 }, WIDE);
        const wide = first.some((l) => c.measureText(l).width > WIDE + 0.5);
        const second = line ? asked.measured(c, line, { size: 15.5 * share, weight: 400, family }, WIDE) : [];
        return { high: first.length * 28 * share + (second.length ? 6 + second.length * 22 * share : 0) + 6, wide: wide || second.some((l) => c.measureText(l).width > WIDE + 0.5) };
      };
      let share = 1;
      while (share > 0.6 && set(share).high > ROOM) share -= 0.03;
      const { high, wide } = set(share);
      return { id: "film", head, line, over: Math.max(0, Math.round(high - ROOM)), wide, least: 24 * share };
    });
  };
});

let bad = 0;
/** What one screen, or the film, came to in every language. */
function say(name, lines) {
  const long = lines.filter((l) => l.over > 0 || l.wide).sort((a, b) => b.over - a.over);
  bad += long.length;
  console.log(`${name.padEnd(14)} ${lines.length} lines: ${long.length ? `${long.length} too long` : "all whole"}, the smallest in ${Math.min(...lines.map((l) => l.least)).toFixed(1)}`);
  for (const l of long.slice(0, SHOW)) console.log(`   ${l.code} [${l.id}] ${l.wide ? "wider than its line" : `${l.over} too high`}: ${l.head}${l.line ? ` | ${l.line}` : ""}`);
}
const each = async (how) => (await Promise.all(langs.map(async (code) => (await page.evaluate(([how, code, set]) => window[how](code, set), [how, code, told[code]])).map((l) => ({ ...l, code }))))).flat();
for (const [w, h, letters = 1] of SIZES) {
  await page.setViewportSize({ width: w, height: h });
  await page.evaluate(([l, side]) => {
    const s = document.documentElement.style;
    for (const [k, v] of [["--letters", l], ["-webkit-text-size-adjust", `${l * 100}%`], ["--inset-top", side ? "0px" : "24px"], ["--inset-bottom", "24px"]]) s.setProperty(k, String(v));
  }, [letters, w > h]);
  say(`${w}x${h}${letters === 1 ? "" : ` at ${letters}`}`, await each("onScreen"));
}
say("the film", await each("inFilm"));
await b.close();
process.exitCode = bad ? 1 : 0;
