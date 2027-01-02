// Before and Now, in the editor: nothing moves by one pixel between the two, so an eye sees the choice and nothing else.
//   APP_OUT=<export> node before-now.mjs
import { launch, openApp, sleep } from "../../../system/checks/lib.mjs";

const b = await launch();
let bad = 0;
// Two things are the choice itself: the face stands smaller inside a frame than without one, and on a wide screen a theme ends in its own hem.
const places = () => [...document.querySelectorAll(".pe-stage *, .pe-hold *, .pe-tile")].filter((e) => !e.closest("svg") && !e.matches(".pf-disc *, .pe-under") && e.getClientRects().length).map((e) => {
  const r = e.getBoundingClientRect();
  return `${e.tagName}.${String(e.className).slice(0, 24)}|${[r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10)}`;
});
const many = (list) => list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map());
const without = (a, b) => [...a].filter(([k, n]) => (b.get(k) ?? 0) < n).map(([k]) => k);
const name = (x) => x.split("|")[0];

for (const [w, h, lang] of [[434, 964, "en"], [360, 780, "en"], [390, 844, "ar"], [1032, 800, "en"]]) {
  for (const tool of ["banner", "theme", "frame", "effect", "motion", "name"]) {
    const { page, ctx } = await openApp(b, "/account/profile/edit/", { look: "default", w, h, lang });
    await page.locator(`[data-tool="${tool}"]`).evaluate((e) => e.click()); await sleep(400);
    await page.locator(".pe-tile").nth(5).evaluate((e) => e.click()); await sleep(1800);
    const now = await page.evaluate(places), pair = page.locator(".pe-beside button");
    if (!(await pair.count())) { console.log(`${w} ${lang} ${tool}: Before and Now are not there`); bad++; await ctx.close(); continue; }
    await pair.first().evaluate((e) => e.click()); await sleep(700);
    const before = await page.evaluate(places), A = many(now), B = many(before);
    // What belongs to one of the two alone (a frame, an effect) has not moved: a thing of one name in two places has.
    const gone = without(A, B), come = without(B, A), moved = gone.filter((g) => come.some((c) => name(c) === name(g)));
    if (moved.length) bad++;
    console.log(`${w} ${lang} ${tool}: ${now.length} things, ${moved.length} moved${moved.length ? ` (${moved.slice(0, 3).join("; ")})` : ""}`);
    await ctx.close();
  }
}
await b.close();
console.log(bad ? `${bad} states in which something moves` : "Nothing moves between Before and Now, in 24 states.");
process.exit(bad ? 1 : 0);
