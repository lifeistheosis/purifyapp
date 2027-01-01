// node story.mjs <tag> <looks> <cards|all> [json: options of openApp, and noSignal, motion, pause]: the saint's story, opened by a tap on his place, card by card.
import { launch, openApp, PICS, TREE } from "./lib.mjs";
const [tag, looks, cards = "all", more = "{}"] = process.argv.slice(2);
const { noSignal = false, pause = 420, first = 1400, css = false, ...o } = JSON.parse(more); const b = await launch();
await Promise.all(looks.split(",").map(async (look) => {
  const { ctx, page, said } = await openApp(b, "/", { look, day: "2027-01-17", time: "09:20", reduce: true, wait: 2600, ...o });
  if (noSignal) await page.route("**/covers/scenes/**", (r) => r.abort());
  // The sheet as it is written now, over the one in the build: a trial between two builds.
  if (css) await page.addStyleTag({ path: `${TREE}/components/today/story.css` });
  const door = page.locator(".tf-saint[data-story]").first();
  await door.scrollIntoViewIfNeeded(); await door.click(); await page.waitForSelector(".story");
  await new Promise((r) => setTimeout(r, first));
  const n = await page.evaluate(() => document.querySelectorAll(".story .ui-track > i").length);
  const want = cards === "all" ? Array.from({ length: n }, (_, i) => i + 1) : cards.split(",").map(Number);
  for (let i = 1; i <= n; i++) {
    if (want.includes(i)) {
      await new Promise((r) => setTimeout(r, pause));
      await page.screenshot({ path: `${PICS}/${tag}-${look}-${i}.png` });
      const facts = await page.evaluate(() => {
        const q = (s) => document.querySelector(s); const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); };
        const st = q(".story-stage");
        return { card: q(".story").dataset.card, scene: q(".story").dataset.scene ?? null, page: getComputedStyle(q(".story")).backgroundColor, scenes: box(q(".story-scenes")), icon: box(q(".story-icon")), words: box(q(".story-words")), foot: box(q(".story-foot")), over: st.scrollHeight - st.clientHeight, line: q(".story-source")?.innerText ?? null };
      });
      console.log(look, i, JSON.stringify(facts));
    }
    if (i < n) { const v = page.viewportSize(); await page.mouse.click(Math.round(v.width * (o.lang === "ar" ? 0.3 : 0.7)), Math.round(v.height * 0.55)); await new Promise((r) => setTimeout(r, 120)); }
  }
  if (said.length) console.log(look, "said:", said.filter((s) => !noSignal || !s.includes("ERR_FAILED")).slice(0, 5));
  await ctx.close();
}));
await b.close();
