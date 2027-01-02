// With something chosen in the editor: how many rows of choices stand in sight between what is held and the Save bar, on true
// phones with their own bars (N42, "they have to scroll all the way back up to see the change"). And that the card is held,
// the name on it whole, and Before and Now inside its edge. What each piece takes is what lib/profile/stage.ts reckons with.
//   APP_OUT=<export> node rows.mjs [letters,… [language,…]]      1 and English as it is
import { launch, openApp } from "../../../system/checks/lib.mjs";
import { pick } from "../../../system/checks/screens.mjs";

const PHONES = [[320, 568, 20, 0], [360, 640, 24, 48], [360, 640, 24, 0], [375, 667, 20, 0], [412, 732, 24, 48], [360, 740, 24, 48], [360, 780, 28, 24], [360, 800, 30, 48], [375, 812, 50, 34], [390, 844, 47, 34], [412, 915, 36, 24], [434, 964, 42, 24]];
const [letters = "1", langs = "en"] = process.argv.slice(2), b = await launch(), edit = pick("edit")[0];
const jobs = langs.split(",").flatMap((lang) => letters.split(",").map(Number).flatMap((l) => PHONES.map((p) => ({ p, l, lang })))); let bad = 0;

await Promise.all([0, 1, 2].map(async (lane) => {
  for (const { p: [w, h, top, foot], l, lang } of jobs.filter((_, i) => i % 3 === lane)) {
    const { page, ctx } = await openApp(b, edit.to, { look: "default", ...(edit.o ?? {}), w, h, top, foot, scale: 1, ...(l !== 1 ? { letters: l } : {}), ...(lang !== "en" ? { lang } : {}) });
    await page.evaluate(() => document.querySelectorAll(".pe-tile")[2].click());
    await page.waitForTimeout(900);
    const m = await page.evaluate(() => {
      window.scrollTo({ top: 400, behavior: "instant" });
      const box = (x) => document.querySelector(x).getBoundingClientRect(), held = (x) => getComputedStyle(document.querySelector(x)).position === "sticky";
      const words = document.createRange(); words.selectNodeContents(document.querySelector(".pe-card .pf-name span"));
      const save = box("[data-foot-bar] > div > div"), tile = box(".pe-tile").height + 10, beside = box(".pe-beside");
      return {
        form: document.querySelector(".pe-card .pf-head").dataset.size, card: Math.round(box(".pe-stage").height), held: held(".pe-stage"), tools: held(".pe-hold"),
        rows: +((save.top - box(held(".pe-hold") ? ".pe-hold" : ".pe-stage").bottom + 10) / tile).toFixed(2), lines: new Set([...words.getClientRects()].map((r) => Math.round(r.top))).size, inside: beside.left >= 12 && beside.right <= innerWidth - 12,
      };
    });
    // Of the second row at least what is drawn: 68 of a tile's 103. The lowest of all, in large letters, keep one and a half.
    const ok = m.held && m.lines === 1 && m.inside && m.rows >= (h - top - foot < 600 && (l > 1 || lang !== "en") ? 1.45 : 1.65);
    if (!ok) bad += 1;
    console.log(`${ok ? "ok " : "NO "} ${w}x${h}, ${top} and ${foot} its own, letters ${l}, ${lang}: ${m.rows} rows; the card ${m.form}, ${m.card} tall, ${m.held ? "held" : "NOT held"}, the tools ${m.tools ? "held" : "go up"}${m.lines > 1 ? `, the name on ${m.lines} lines` : ""}${m.inside ? "" : ", Before and Now past the edge"}`);
    await ctx.close();
  }
}));
console.log(bad ? `${bad} of ${jobs.length} phones are short of it.` : `Two rows stay in sight on all ${jobs.length}.`);
await b.close();
process.exit(bad ? 1 : 0);
