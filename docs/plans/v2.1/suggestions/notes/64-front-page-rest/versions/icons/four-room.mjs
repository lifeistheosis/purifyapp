// four-room.mjs [outDir] : whether "Four Apostles" with its icons (look 5) has room for the longest names, on the dev server at 3127.
//   The words are stand-ins to measure with, and no translation.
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
const CITY = {
  de: ["Jerusalem", "Antiochien", "Alexandrien", "Konstantinopel"], ka: ["იერუსალიმი", "ანტიოქია", "ალექსანდრია", "კონსტანტინოპოლი"], fil: ["Jerusalem", "Antioquia", "Alejandria", "Constantinopla"],
  el: ["Ιεροσόλυμα", "Αντιόχεια", "Αλεξάνδρεια", "Κωνσταντινούπολη"], hu: ["Jeruzsálem", "Antiochia", "Alexandria", "Konstantinápoly"], fr: ["Jérusalem", "Antioche", "Alexandrie", "Constantinople"],
  id: ["Yerusalem", "Antiokhia", "Aleksandria", "Konstantinopel"], ru: ["Иерусалим", "Антиохия", "Александрия", "Константинополь"], bg: ["Йерусалим", "Антиохия", "Александрия", "Константинопол"], ar: ["أورشليم", "أنطاكية", "الإسكندرية", "القسطنطينية"],
};
const b = await chromium.launch({ args: ["--hide-scrollbars"] }); let bad = 0;
for (const [w, h] of [[320, 640], [360, 740], [390, 844], [412, 915], [640, 900], [768, 1024], [1024, 768], [1280, 720], [1440, 900]]) {
  const phone = w < 640;
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US" });
  await c.addCookies([["look", "5"], ["stores", "5:100,5:100,2027-01-18"]].map(([name, value]) => ({ name, value, url: "http://localhost:3127" })));
  await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage(); await p.goto("http://localhost:3127/", { waitUntil: "load", timeout: 180000 });
  await p.addStyleTag({ content: "nextjs-portal{display:none!important} html{scroll-behavior:auto!important}" + (w < 1024 ? " header{visibility:hidden!important}" : "") }); await p.waitForTimeout(900);
  const line = [];
  for (const [lang, set] of Object.entries(L)) {
    const r = await p.evaluate(({ lang, set, city }) => {
      const kin = document.querySelector(".path-kin"); if (set) kin.toggleAttribute("data-tight", set.slice(0, 4).some(([a, z]) => a.length + z.length > 23)); if (city) kin.querySelectorAll(".path-kin-church").forEach((e, i) => (e.textContent = city[i])); kin.dir = lang === "ar" ? "rtl" : "ltr"; kin.lang = lang;
      const rows = [...kin.querySelectorAll(".path-kin-four > li")];
      if (set) { rows.forEach((row, i) => { row.querySelector(".path-kin-apostle").textContent = set[i][0]; row.querySelector(".path-kin-today").lastChild.textContent = set[i][1]; }); const heads = kin.querySelector(".path-kin-heads").children; heads[0].textContent = set[4]; heads[1].textContent = set[5]; kin.querySelector(".path-kin-head").textContent = set[5]; }
      const K = kin.getBoundingClientRect(), P = kin.parentElement.getBoundingClientRect(); const text = (e) => { const g = document.createRange(); g.selectNodeContents(e.classList.contains("path-kin-today") ? e.lastChild : e); return [...g.getClientRects()].filter((x) => x.width > 2); };
      // nothing leaves the place the block stands in (by more than a letter's edge), no name runs into the next one's, and how many take a second line or go under
      const names = [...kin.querySelectorAll(".path-kin-apostle, .path-kin-church, .path-kin-today, .path-kin-heads > span, .path-kin-head")].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== "none");
      const out = names.filter((e) => text(e).some((x) => x.left < P.left - 6 || x.right > P.right + 6)).map((e) => `${e.textContent} ${Math.round(Math.max(...text(e).map((x) => Math.max(P.left - x.left, x.right - P.right))))}px`);
      const clash = []; for (const a of names) for (const z of names) if (a !== z && names.indexOf(a) < names.indexOf(z)) for (const x of text(a)) for (const y of text(z)) if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 5 && y.top < x.bottom - 5) clash.push(`${a.textContent} / ${z.textContent}`);
      const near = Math.min(...rows.slice(1).map((r, i) => { const a = text(rows[i].querySelector(".path-kin-today")), z = text(r.querySelector(".path-kin-today")); return a[0] && z[0] && Math.abs(a[0].top - z[0].top) < 4 ? Math.round(kin.dir === "rtl" ? Math.min(...a.map((x) => x.left)) - Math.max(...z.map((x) => x.right)) : Math.min(...z.map((x) => x.left)) - Math.max(...a.map((x) => x.right))) : 999; }));
      const second = names.filter((e) => new Set(text(e).map((x) => Math.round(x.top / 6))).size > 1).length;
      const under = rows.filter((r) => { const a = text(r.querySelector(".path-kin-apostle"))[0], z = text(r.querySelector(".path-kin-today"))[0]; return innerWidth < 640 && z.top > a.top + 8; }).length;
      const way = Math.min(...rows.map((r) => Math.round(r.querySelector(".path-kin-way").getBoundingClientRect()[innerWidth < 640 ? "width" : "height"])));
      return { out, clash: [...new Set(clash)], second, under, way, near, tall: Math.round(K.height) };
    }, { lang, set, city: CITY[lang] });
    const wrong = r.out.length || r.clash.length || (r.near < 8);
    if (wrong) bad++;
    line.push(`${lang} ${r.way}${r.under ? ` (${r.under} under)` : ""}${r.second ? ` (${r.second} on two lines)` : ""}${r.near < 900 ? ` gap ${r.near}` : ""}${w >= 1024 ? ` tall ${r.tall}` : ""}${r.out.length ? " OUT: " + r.out.join(", ") : ""}${r.clash.length ? " CLASH: " + r.clash.join(", ") : ""}`);
    if (out && ((w === 360 && ["el", "ar", "id"].includes(lang)) || (w >= 1024 && ["el", "hu", "ar"].includes(lang)))) { await p.evaluate((d) => { const e = document.querySelector(d ? ".path-kin" : '[aria-labelledby="path-names"]'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - (d ? 90 : 20), behavior: "instant" }); }, w >= 1024); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/room-${lang}-${w}.png` }); }
  }
  console.log(String(w).padEnd(5), "the line:", line.join(" · ")); await c.close();
}
await b.close(); console.log(bad ? `${bad} BAD` : "ALL HAVE ROOM");
