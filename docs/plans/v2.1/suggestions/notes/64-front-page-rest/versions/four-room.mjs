// four-room.mjs [outDir] : whether the four rows of "Four Apostles" (look 4) have room for the longest names, on the dev server at 3127.
//   The words are stand-ins to measure with, and no translation. ALSO=hu,ar gives those languages the smaller size too.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2];
const L = {
  en: null,
  de: [["Hl. Jakobus", "Theophilos III."], ["Hl. Petrus", "Johannes X."], ["Hl. Markus", "Theodoros II."], ["Hl. Andreas", "Bartholomäus"], "Die Apostel", "Die Bischöfe heute"],
  ka: [["წმ. იაკობი", "თეოფილე III"], ["წმ. პეტრე", "იოანე X"], ["წმ. მარკოზი", "თეოდორე II"], ["წმ. ანდრია", "ბართლომე"], "მოციქულები", "ეპისკოპოსები დღეს"],
  fil: [["San Santiago", "Teofilo III"], ["San Pedro", "Juan X"], ["San Marcos", "Teodoro II"], ["San Andres", "Bartolome"], "Ang mga Apostol", "Ang mga obispo ngayon"],
  el: [["Άγιος Ιάκωβος", "Θεόφιλος Γ΄"], ["Άγιος Πέτρος", "Ιωάννης Ι΄"], ["Άγιος Μάρκος", "Θεόδωρος Β΄"], ["Άγιος Ανδρέας", "Βαρθολομαίος"], "Οι Απόστολοι", "Οι επίσκοποι σήμερα"],
  hu: [["Szent Jakab", "III. Theophilosz"], ["Szent Péter", "X. János"], ["Szent Márk", "II. Theodórosz"], ["Szent András", "Bartholomaiosz"], "Az apostolok", "A püspökök ma"],
  fr: [["Saint Jacques", "Théophile III"], ["Saint Pierre", "Jean X"], ["Saint Marc", "Théodore II"], ["Saint André", "Bartholomée"], "Les Apôtres", "Les évêques aujourd’hui"],
  id: [["Santo Yakobus", "Theofilos III"], ["Santo Petrus", "Yohanes X"], ["Santo Markus", "Theodoros II"], ["Santo Andreas", "Bartolomeus"], "Para Rasul", "Para uskup kini"],
  ru: [["Св. Иаков", "Феофил III"], ["Св. Пётр", "Иоанн X"], ["Св. Марк", "Феодор II"], ["Св. Андрей", "Варфоломей"], "Апостолы", "Епископы сегодня"],
  bg: [["Св. ап. Яков", "Теофил III"], ["Св. ап. Петър", "Йоан X"], ["Св. ап. Марко", "Теодор II"], ["Св. ап. Андрей", "Вартоломей"], "Апостолите", "Епископите днес"],
  ar: [["القديس يعقوب", "ثيوفيلوس الثالث"], ["القديس بطرس", "يوحنا العاشر"], ["القديس مرقس", "ثيودوروس الثاني"], ["القديس أندراوس", "برثلماوس"], "الرسل", "الأساقفة اليوم"],
};
const b = await chromium.launch({ args: ["--hide-scrollbars"] }); let bad = 0;
for (const w of [320, 360, 390, 768, 1024, 1280, 1440]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700, colorScheme: "dark", locale: "en-US" });
  await c.addCookies([["look", "4"], ["stores", "5:100,5:100,2027-01-18"]].map(([name, value]) => ({ name, value, url: "http://localhost:3127" })));
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage(); await p.goto("http://localhost:3127/", { waitUntil: "load", timeout: 180000 });
  await p.addStyleTag({ content: "nextjs-portal{display:none!important} html{scroll-behavior:auto!important}" }); await p.waitForTimeout(900);
  const line = [];
  for (const [lang, set] of Object.entries(L)) {
    const r = await p.evaluate(({ lang, set, long }) => {
      const box = document.querySelector(".path-succession"); box.dir = lang === "ar" ? "rtl" : "ltr"; box.lang = lang; document.querySelector(".path-four").toggleAttribute("data-long", long);
      if (set) { document.querySelectorAll(".path-four-line").forEach((row, i) => { row.firstElementChild.textContent = set[i][0]; const t = row.querySelector(".path-four-today"); t.lastChild.textContent = set[i][1]; }); const h = document.querySelector(".path-four-heads").children; h[0].textContent = set[4]; h[1].textContent = set[5]; }
      const W = box.clientWidth; const by = Math.max(...[...document.querySelectorAll(".path-four-line, .path-four-heads")].map((e) => e.scrollWidth - W)); const over = [...document.querySelectorAll(".path-four-line, .path-four-heads")].some((e) => e.scrollWidth > W + 0.5);
      const heads = document.querySelector(".path-four-heads").offsetHeight;
      return { least: Math.min(...[...document.querySelectorAll(".path-four-way")].map((e) => Math.round(e.getBoundingClientRect().width))), over, by, heads, size: getComputedStyle(document.querySelector(".path-four-line")).fontSize };
    }, { lang, set, long: ["bg", "el", "fil", "ka", "pl", "ru", "sr"].includes(lang) || (process.env.ALSO ?? "").split(",").includes(lang) });
    if (r.over || r.heads > 22) bad++;
    line.push(`${lang} ${r.least}${r.over ? ` OVER by ${r.by}` : ""}${r.heads > 22 ? " heads two lines" : ""}`);
    if (out && w === 360 && ["el", "ar", "hu"].includes(lang)) { await p.evaluate(() => { const e = document.querySelector('[aria-labelledby="path-names"]'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 20, behavior: "instant" }); }); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/room-${lang}-${w}.png` }); }
    if (r.size && lang === "en") line.push(`(${r.size})`);
  }
  console.log(String(w).padEnd(5), "the shortest line:", line.join(" · ")); await c.close();
}
await b.close(); console.log(bad ? `${bad} BAD` : "ALL HAVE ROOM");
