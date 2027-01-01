// pairs.mjs <before|after> : the three screens (and the end of Today, where a look's own picture stands) as pictures at his phone's size, from the export APP_OUT names. Run once on today's app and once on the drawing.
// Each state is found by what stands on the page, never by a count of pixels, so a before and its after show the same place.
import { launch, openApp, shot } from "./lib.mjs"; import { SCREENS } from "./screens.mjs"; const [side] = process.argv.slice(2); const b = await launch();
const end = (page) => page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
/** The shelf that holds the look which is worn stands a little under the top bar. */
const shelf = (page) => page.evaluate(() => { const on = [...document.querySelectorAll("[data-reading-modes] [aria-pressed=true]")].at(-1); const h = on?.closest(".set-fam")?.querySelector("h2, h3, .set-h") ?? on; scrollTo({ top: scrollY + h.getBoundingClientRect().top - 190, behavior: "instant" }); });
const q = [];
for (const look of ["default", "parchment", "rose"]) for (const s of ["today", "discover", "mode"]) q.push([s, look, s === "mode" && look === "rose" ? shelf : null, s]);
for (const look of ["rose", "lavender", "christmas2026"]) q.push(["today", look, end, "end"]);
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const [id, look, go, as] = q.shift(); const S = SCREENS.find((x) => x.id === id); const a = await openApp(b, S.to, { look, ...(S.o ?? {}) }); if (go) { for (let i = 0; i < 2; i++) { await go(a.page); await a.page.waitForTimeout(700); } } await shot(a.page, `${side}-${as}-${look}`); console.log(side, as, look, Math.round(await a.page.evaluate(() => scrollY))); await a.ctx.close(); } }));
await b.close();
