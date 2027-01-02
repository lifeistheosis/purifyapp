// cut.mjs <screens or addresses,...> [day] [what to tap first, a CSS selector] (APP_OUT: the export to open) : every word that runs off the screen or that its own card cuts,
// on the narrowest phone (360 wide), with the phone's letters as they are, at 1.6 and at 2, in English and in Arabic. LOOK=parchment for another look.
// A word inside something that scrolls sideways is meant to run on, and is left out. So is a word nobody sees.
import { launch, openApp } from "./lib.mjs"; import { pick } from "./screens.mjs";
const [to = "/", day = "2027-01-17", tap] = process.argv.slice(2); const b = await launch(); let bad = 0;

/** In the page: each word's own box against the nearest box that cuts it, and the screen. */
const find = () => {
  const out = new Set(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), r = document.createRange(); let n, words = 0;
  while ((n = walk.nextNode())) {
    const e = n.parentElement, c = getComputedStyle(e);
    if (!n.data.trim() || c.visibility === "hidden" || c.display === "none" || +c.opacity === 0 || e.closest("[aria-hidden=true],[inert],script,style,noscript,.sr-only")) continue;
    for (const m of n.data.matchAll(/\S+/g)) {
      r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      for (const q of r.getClientRects()) {
        if (q.width < 1 || q.height < 1) continue;
        let box = { left: 0, right: innerWidth, top: -1e9, bottom: 1e9 }, by = "the screen", on = false, tall = false; // tall: inside something that scrolls down, so what lies below its end is not cut
        for (let p = e; p && p !== document.body; p = p.parentElement) {
          const s = getComputedStyle(p); if (s.overflowX === "visible" && s.clipPath === "none") continue;
          // Meant to run on, unless it is a page or a sheet that scrolls down: that one is as wide as it is, and what goes past its side is cut.
          const down = /auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1;
          if (!down && /auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1) { on = true; break; }
          tall ||= down;
          const k = p.getBoundingClientRect(); if (k.width < 2) { on = true; break; }
          if (k.left > box.left || k.right < box.right) by = (p.className?.toString() || p.tagName).slice(0, 40);
          box = { left: Math.max(box.left, k.left), right: Math.min(box.right, k.right), top: tall ? box.top : Math.max(box.top, k.top), bottom: tall ? box.bottom : Math.min(box.bottom, k.bottom) };
        }
        if (on) continue; words++;
        if (q.left < box.left - 1 || q.right > box.right + 1) out.add(`"${m[0].slice(0, 30)}" by ${Math.round(Math.max(box.left - q.left, q.right - box.right))} px (${by})`);
        else if (q.bottom > box.bottom + q.height / 4 || q.top < box.top - q.height / 4) out.add(`"${m[0].slice(0, 30)}" in its height (${by})`);
      }
    }
  }
  return { words, out: [...out] };
};
for (const S of pick(to)) for (const [letters, lang] of [[1, "en"], [1.6, "en"], [2, "en"], [1, "ar"], [1.6, "ar"]]) {
  const { ctx, page } = await openApp(b, S.to, { look: process.env.LOOK ?? null, day, ...(S.o ?? {}), lang, w: 360, h: 780, scale: 1, reduce: true, letters: letters === 1 ? null : letters });
  if (S.act) await S.act(page);
  if (tap) { await page.locator(tap).first().click(); await page.waitForTimeout(1200); }
  // What comes only when it is reached is brought in first.
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight && y < 20000; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, 0); });
  const { words, out } = await page.evaluate(find); bad += out.length;
  console.log(`${S.id} ${lang}, letters ${letters}: ${words} words, ${out.length ? `${out.length} cut: ${out.slice(0, 12).join(", ")}` : "none cut"}`); await ctx.close();
}
await b.close(); process.exitCode = bad ? 1 : 0;
