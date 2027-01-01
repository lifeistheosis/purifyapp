// Point 2. Every day a first week can hold, as its card on Today: where it stands, its picture, its words, its door.
//   node week-walk.mjs <run,run,...>   runs are named below; pictures go to shots/week/<run>/
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const { launch, open, pool, settle } = await import("/home/user/checker/house/walk/lib.mjs");
const TREE = process.env.TREE; const { seen, cut, closeOver, eyesFree } = await import("/home/user/checker/tests/shown.mjs"); const OUT = process.env.OUT ? `${process.env.OUT}/` : "";
const { WEEK_STEPS } = await import(`${TREE}/lib/onboarding/week.ts`);
const msg = (lang) => JSON.parse(fs.readFileSync(`${TREE}/lib/i18n/messages/${lang}.json`, "utf8"));
const en = msg("en"), ar = msg("ar");
// The table of docs/plans/v2.1/start-card/README.md, written out by hand: what each day's picture must be.
const PIC = {}; const put = (src, at, ...keys) => keys.forEach((k) => (PIC[k] = [src, at]));
put("/art/start.v2.webp", "50% 50%", "whatIsPrayer"); put("/art/rule.v2.webp", "50% 42%", "yourRule", "morningRule", "morningPrayers"); put("/art/bible.v2.webp", "60% 50%", "readings");
put("/covers/david.v1.jpg", "50% 14%", "psalter"); put("/covers/john.v1.jpg", "100% 0%", "gospelJohn"); put("/art/calendar.v2.webp", "66% 50%", "churchYear", "feasts"); put("/art/reading.v2.webp", "60% 50%", "prayFathers", "fathersPath");
put("/today/evening.v2.webp", "50% 72%", "beforeSleep"); put("/art/chants.v2.webp", "50% 40%", "trisagion"); put("/art/councils.v2.webp", "50% 60%", "nicaea", "ephesus", "chalcedon", "carthage", "leo"); put("/art/history.v2.webp", "50% 50%", "schism", "afterChalcedon");
put("/art/theology.v2.webp", "50% 50%", "creed"); put("/art/walkthroughs.v2.webp", "50% 50%", "job"); put("/today/pentecost.v1.webp", "50% 40%", "pentecost", "ignatius"); put("/saints/icons/mary-of-egypt.v3.jpg", "50% 14%", "maryOfEgypt");
put("/saints/icons/gregory-palamas.v3.jpg", "50% 26%", "jesusPrayer"); put("/icons/prayer/christ-pantocrator.v3.jpg", "50% 4%", "signOfCross"); put("/art/parish.v2.webp", "50% 50%", "firstLiturgy", "parish");
// Every step a week can hold, in plans of seven; the parish and the Liturgy on the days they fall on.
const PLANS = [["whatIsPrayer", "jesusPrayer", "trisagion", "signOfCross", "churchYear", "gospelJohn", "job"], ["morningRule", "morningPrayers", "feasts", "fathersPath", "prayFathers", "creed", "yourRule"], ["readings", "psalter", "beforeSleep", "nicaea", "ephesus", "chalcedon", "carthage"], ["leo", "ignatius", "maryOfEgypt", "schism", "afterChalcedon", "pentecost", "nicaea"]];
const END = ["whatIsPrayer", "maryOfEgypt", "gospelJohn", "creed", "signOfCross", "parish", "firstLiturgy"];
const FRI = "2027-01-01T10:00:00-05:00";
const T = "2027-01-01", Y = "2026-12-31";
const WHO = { "purify:onboarded": "99", "purify:level": "inquirer", "purify:depth": "inquirer", "purify:background": "none", "purify:intent": "quiet", "purify:intents": '["quiet"]', "purify:firststeps.eligible": "1", "purify:onboarded.day": "2026-12-30", "purify:fasting-rule": "hidden", "purify:calendar.style": "new", "purify:keep": "done" };
const states = [];
PLANS.forEach((plan, p) => plan.forEach((key, at) => { if (p === 3 && key === "nicaea") return; states.push({ name: `waits ${key}`, key, at, now: FRI, week: { at, day: Y, passed: 0, plan } }); }));
states.push({ name: "waits parish (Saturday)", key: "parish", at: 5, now: "2027-01-02T10:00:00-05:00", began: "2026-12-30", week: { at: 5, day: T, passed: 0, plan: END } });
states.push({ name: "waits firstLiturgy (Sunday)", key: "firstLiturgy", at: 6, now: "2027-01-03T10:00:00-05:00", began: "2026-12-30", week: { at: 6, day: "2027-01-02", passed: 0, plan: END } });
// Kept: the day before each picture, so that each stands once as tomorrow's.
const KEPT = [["whatIsPrayer", "jesusPrayer", "maryOfEgypt", "signOfCross", "gospelJohn", "nicaea", "schism"], ["morningRule", "fathersPath", "creed", "trisagion", "churchYear", "pentecost", "psalter"]];
KEPT.forEach((plan) => plan.slice(1).forEach((key, i) => states.push({ name: `kept ${i + 1}, then ${key}`, key, kept: true, at: i + 1, now: FRI, week: { at: i + 1, day: T, passed: 0, plan } })));
states.push({ name: "kept 6, then firstLiturgy", key: "firstLiturgy", kept: true, at: 6, now: "2027-01-02T10:00:00-05:00", week: { at: 6, day: "2027-01-02", passed: 0, plan: END } });
states.push({ name: "the week's end", end: true, at: 7, now: "2027-01-03T10:00:00-05:00", week: { at: 7, day: "2027-01-03", passed: 0, closed: true, plan: END } });
export { states, WHO, PLANS, END };
const ven = { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2 };
const size = (w, h, touch = true, scale = 2) => ({ kind: touch ? "t820" : "d1440", over: { viewport: { width: w, height: h }, deviceScaleFactor: scale } });
const RUNS = {
  "390": { kind: "p390", scale: 2 }, "360": { kind: "p360", scale: 2 }, "434": { kind: "p430", over: ven }, "320": { kind: "p320", scale: 2 },
  "768": { kind: "t768", scale: 2 }, "820": { kind: "t820", scale: 2 }, "1024": { kind: "t1024", scale: 2 }, "1440": { kind: "d1440", scale: 1.5 }, "1920": { kind: "d1920", scale: 1 },
  "390-light": { kind: "p390", scale: 2, palette: "parchment" }, "1440-light": { kind: "d1440", scale: 1.5, palette: "parchment" },
  "390-rose": { kind: "p390", scale: 2, palette: "rose", reader: "plus" }, "1440-rose": { kind: "d1440", scale: 1.5, palette: "rose", reader: "plus" },
  "390-ar": { kind: "p390", scale: 2, lang: "ar" }, "360-ar": { kind: "p360", scale: 2, lang: "ar" }, "820-ar": { kind: "t820", scale: 2, lang: "ar" }, "1440-ar": { kind: "d1440", scale: 1.5, lang: "ar" },
  "560": size(560, 900), "600": size(600, 960), "700": size(700, 1000), "744": { kind: "t744", scale: 2 }, "834": size(834, 1194), "912": size(912, 1368), "964": { kind: "land", over: { viewport: { width: 964, height: 434 }, deviceScaleFactor: 2 } }, "844": { kind: "land", scale: 2 }, "667": { kind: "land", over: { viewport: { width: 667, height: 375 }, deviceScaleFactor: 2 } }, "1023": size(1023, 800, false), "1280": { kind: "d1280", scale: 1.5 },
  "430": { kind: "p430", scale: 2 }, "440": { kind: "p430", over: { viewport: { width: 440, height: 956 }, deviceScaleFactor: 2 } }, "480": size(480, 900),
  "560-ar": { ...size(560, 900), lang: "ar" }, "700-ar": { ...size(700, 1000), lang: "ar" }, "1023-ar": { ...size(1023, 800, false), lang: "ar" }, "964-ar": { kind: "land", over: { viewport: { width: 964, height: 434 }, deviceScaleFactor: 2 }, lang: "ar" }, "1024-ar": { kind: "t1024", scale: 2, lang: "ar" },
  "560-light": { ...size(560, 900), palette: "parchment" }, "820-light": { kind: "t820", scale: 2, palette: "parchment" }, "964-light": { kind: "land", over: { viewport: { width: 964, height: 434 }, deviceScaleFactor: 2 }, palette: "parchment" }, "1023-light": { ...size(1023, 800, false), palette: "parchment" }, "1024-light": { kind: "t1024", scale: 2, palette: "parchment" }, "z277": { ...size(277, 492) }, "z300": { ...size(300, 649) }, "z313": { ...size(313, 556) }, "z334": { ...size(334, 742) }, "z347": { ...size(347, 771) }, "z289": { ...size(289, 643) }, "z260": { ...size(260, 563) }, "z240": { ...size(240, 427) }, "820-rose": { kind: "t820", scale: 2, palette: "rose", reader: "plus" },
};
if (process.argv[1].endsWith("week-walk.mjs")) {
  const browser = await launch(); const only = process.env.ONLY?.split("|");
  for (const run of process.argv[2].split(",")) {
    const r = RUNS[run]; const dir = `/home/user/checker/shots/week/${OUT}${run}`; fs.mkdirSync(dir, { recursive: true }); const t = (r.lang === "ar" ? ar : en); const no = []; const notes = []; const rows = []; const list = states.filter((s) => !only || only.some((o) => s.name.includes(o)));
    await pool(list, 4, async (s, i) => {
      const o = await open(browser, { site: "round", path: "/prayers/today", wait: 900, ...r, day: s.now, store: { ...WHO, "purify:week": JSON.stringify(s.week) } });
      const { page, ctx } = o; const fault = (w) => no.push(`${s.name}: ${w}`);
      const card = page.locator("[data-week-on-today] .week-card").first();
      try { await card.waitFor({ state: "visible", timeout: 12000 }); } catch { fault(`no card (${o.status})`); await page.screenshot({ path: `${dir}/${String(i).padStart(2, "0")}-none.png` }); await ctx.close(); return; }
      await settle(page, 1300);
      const g = await card.evaluate((c) => {
        const q = (x) => document.querySelector(x), box = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top + scrollY, b: b.bottom + scrollY, w: b.width, h: b.height }; };
        const img = c.querySelector("img"), title = c.querySelector(".week-card-title"), x = c.parentElement.querySelector(".week-card-x"); const lines = [];
        for (const el of c.querySelectorAll(".week-card-line, .week-card-title, .week-card-go")) { const range = document.createRange(); range.selectNodeContents(el); for (const b of range.getClientRects()) lines.push({ of: el.className.split(" ").pop(), l: b.left, r: b.right, t: b.top + scrollY, b: b.bottom + scrollY }); }
        const pic = q(".tf-pic"), day = q(".tf-day"); const cb = box(c); const all = [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().height > 20 && !e.closest("[data-week-slot]")).map((e) => e.getBoundingClientRect().top + scrollY).filter((y) => y >= cb.b - 2);
        return { card: cb, img: { ...box(img), src: img.getAttribute("src"), at: img.style.objectPosition, drawn: img.complete && img.naturalWidth, natural: [img.naturalWidth, img.naturalHeight] }, title: title.textContent, size: getComputedStyle(title).fontSize, clipped: title.scrollWidth > title.clientWidth + 1 || (() => { const q = c.querySelector(".week-card-words").getBoundingClientRect(), k = c.getBoundingClientRect(); return q.bottom > k.bottom + 1 || q.top < k.top - 1; })(), eyebrow: c.querySelector(".week-card-line:not(.week-card-after)")?.textContent ?? null, after: c.querySelector(".week-card-after")?.textContent ?? null, go: c.querySelector(".week-card-go")?.textContent ?? null, marks: [...c.querySelectorAll(".week-card-marks > i")].map((e) => (e.hasAttribute("data-on") ? 1 : 0)).join(""), aria: c.getAttribute("aria-label"), href: c.getAttribute("href"), x: x ? { ...box(x), aria: x.getAttribute("aria-label") } : null, lines, picTop: pic ? box(pic).t : null, dayFoot: day ? box(day).b : null, next: Math.min(...all), wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, rtl: document.documentElement.dir, cards: document.querySelectorAll("[data-week-on-today] .week-card").length, cls: window.__clsTotal, moved: (window.__cls ?? []).filter((m) => m.v > 0.001), W: innerWidth, H: innerHeight, scroll: scrollY, place: getComputedStyle(document.querySelector("[data-week-place]")).display };
      });
      const want = s.end ? ["/art/parish.v2.webp", "50% 50%"] : PIC[s.key]; const name = s.end ? t["onboard.week.close"] : t[WEEK_STEPS[s.key].titleKey];
      if (g.img.src !== want[0] || g.img.at !== want[1]) fault(`its picture is ${g.img.src} at ${g.img.at}, not ${want.join(" at ")}`);
      if (!g.img.drawn) fault("its picture is not drawn");
      if (s.end) { if (g.title !== name) fault(`says "${g.title}"`); if (g.marks !== "1111111") fault(`marks ${g.marks}`); }
      else if (s.kept) { const k = t["onboard.week.kept"].replace("{n}", s.at); if (g.title !== k) fault(`says "${g.title}", not "${k}"`); const w = t["onboard.week.tomorrow"].replace("{title}", name); if (g.after !== w) fault(`under it "${g.after}", not "${w}"`); if (g.marks !== "1".repeat(s.at) + "0".repeat(7 - s.at)) fault(`marks ${g.marks}`); if (g.href) fault("a kept day is a link"); }
      else { if (g.title !== name) fault(`says "${g.title}", not "${name}"`); if (g.eyebrow !== t["onboard.week.title"]) fault(`over it "${g.eyebrow}"`); if (g.go !== t["onboard.day1.open"]) fault(`its button says "${g.go}"`); if (g.marks !== "1".repeat(s.at + 1) + "0".repeat(6 - s.at)) fault(`marks ${g.marks}`); const a = `${t["onboard.week.eyebrow"].replace("{n}", s.at + 1)}. ${name}. ${t["onboard.day1.open"]}`; if (g.aria !== a) fault(`said aloud "${g.aria}", not "${a}"`); if (!g.href) fault("no door"); }
      if (g.clipped) fault("its words are cut"); if (g.wide) fault("the page runs over"); if (g.cards !== 1) fault(`${g.cards} cards`);
      if (g.picTop === null || Math.abs(g.picTop) > (r.kind.startsWith("p") ? (r.palette ? 60 : 4) : 200)) fault(`the picture's top at ${g.picTop}`);
      if (g.dayFoot === null || g.card.t < g.dayFoot - 1) fault(`the card at ${Math.round(g.card.t)} stands over the readings' foot ${g.dayFoot && Math.round(g.dayFoot)}`);
      if (g.scroll) fault(`opened scrolled to ${g.scroll}`);
      const part = await card.locator("img").first().evaluate(seen); const wrong = cut(part.src, part); if (wrong) fault(wrong); const xc = await card.evaluate((c) => { const b = c.parentElement.querySelector(".week-card-x").getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }); const over = closeOver(part, xc), eyes = eyesFree(part, xc); const near = Math.min(99, ...eyes); if (near < 0) fault(`AN EYE UNDER THE X: ${eyes.join(", ")} px from its round`); if (over > 0 || near < 6) notes.push(`${s.name}: the round on ${(over * 100).toFixed(0)}% of its own area meets the face; the eyes ${eyes.join(" and ")} px from it; seen ${(part.top * 100).toFixed(0)} to ${(part.foot * 100).toFixed(0)}% of the height, ${(part.left * 100).toFixed(0)} to ${(part.right * 100).toFixed(0)}% across`);
      if (!g.x || g.x.w < 43.5 || g.x.h < 43.5) fault("no X of 44 by 44"); else if (g.x.aria !== t["onboard.nudge.dismiss"]) fault(`the X says "${g.x.aria}"`);
      if (g.x) for (const l of g.lines) if (l.r > g.x.l + 5 && l.l < g.x.r - 5 && l.b > g.x.t + 5 && l.t < g.x.b - 5) fault(`${l.of} runs under the X`);
      if (g.cls > Number(process.env.MOVE ?? 0.05)) fault(`the page moved by itself: ${g.cls.toFixed(3)} ${JSON.stringify(g.moved).slice(0, 260)}`);
      for (const e of [...o.said.filter((x) => !/ERR_BLOCKED|blockedbyclient|Failed to load resource|interest-cohort|was preloaded/i.test(x)), ...o.bad.filter((x) => !/404 GET .*campaigns\/open/.test(x))]) fault(`console: ${e.slice(0, 200)}`);
      // How far into the picture the longest line of words goes: 0 at the picture's own edge, 1 at its far side.
      const rtl = g.rtl === "rtl"; const into = Math.max(...g.lines.map((l) => (rtl ? (g.img.r - l.l) / g.img.w : (l.r - g.img.l) / g.img.w)));
      rows.push({ i, s: s.name, box: part.box.join("x"), seen: `${(part.top * 100).toFixed(0)}..${(part.foot * 100).toFixed(0)}`, top: Math.round(g.card.t), gap: Math.round(g.card.t - g.dayFoot), h: Math.round(g.card.h), w: Math.round(g.card.w), size: g.size, into: +into.toFixed(2), next: Math.round(g.next - g.card.b), href: g.href });
      await card.evaluate((c) => c.scrollIntoView({ block: "center", behavior: "instant" })); if (!r.kind.startsWith("p")) await page.mouse.move(3, 3); await page.waitForTimeout(350);
      const b = await card.boundingBox(); const pad = 10; await page.screenshot({ path: `${dir}/${String(i).padStart(2, "0")}.png`, clip: { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: Math.min(g.W - Math.max(0, b.x - pad), b.width + 2 * pad), height: b.height + 2 * pad } });
      await ctx.close();
    });
    rows.sort((a, b) => a.i - b.i); fs.writeFileSync(`${dir}/rows.json`, JSON.stringify(rows, null, 1));
    const range = (k) => `${Math.min(...rows.map((x) => x[k]))}..${Math.max(...rows.map((x) => x[k]))}`;
    console.log(`== ${run}: ${rows.length} of ${list.length} cards. top ${range("top")}, under the readings ${range("gap")}, tall ${range("h")}, wide ${range("w")}, letters ${[...new Set(rows.map((x) => x.size))].join(" ")}, words into the picture up to ${Math.max(...rows.map((x) => x.into))}, then ${range("next")} to what follows`);
    console.log(no.length ? no.map((x) => `  NO  ${x}`).join("\n") : "  all yes"); if (notes.length) console.log(notes.map((x) => `      ${x}`).join("\n"));
  }
  await browser.close();
}
