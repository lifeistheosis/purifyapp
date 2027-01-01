// What React draws again in Community for one tap on a name, for the answer's coming, for a like, for the twenty seconds' question, for a letter typed. Counted, not timed.
import { launch, open, go, touch } from "../../../clergy/walk/n43-lib.mjs"; import { HOOK, taken } from "./hook.mjs";
const b = await launch(); const { page, cdp, ctx } = await open(b, { reader: "catherine", reduce: false }); await ctx.addInitScript(HOOK); await go(page, "/community/"); await page.waitForTimeout(3500); const first = await taken(page);
const say = (n, l) => { const top = (m) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${v}`).join(", "); console.log(`\n== ${n}: ${l.length} times`); for (const r of l) if ((r.again ?? 0) + (r.fresh ?? 0) >= 3 || r.error) console.log(`  at ${r.at}: again ${r.again}, new ${r.fresh}${r.error ?? ""} | ${top(r.names ?? {})} || new: ${top(r.newNames ?? {})}`); };
say("the page's own opening", first); const l = page.locator('article button:has-text("asil")').first(); await l.scrollIntoViewIfNeeded(); await page.waitForTimeout(700); await taken(page);
await touch(page, cdp, 'article button:has-text("asil")', { wait: 1800 }); say("a tap on a name, and its answer", await taken(page)); await page.keyboard.press("Escape"); await page.waitForTimeout(900); say("closing", await taken(page));
await b.close();
