// What opens over a page, and the true taps that open it. Used by sheets.mjs and cut-shadows.mjs.
import { sleep } from "./lib.mjs"; import { tapName } from "./screens.mjs";
/** id, address, and the taps one after another: a name (a RegExp's text), or a selector in square brackets, held where it says hold. */
export const SHEETS = [
  ["translation", "/bible/john/1/", "^KJV$"], ["chapters", "/bible/john/1/", "chapter 1\\b.*(pick|choose|change)|(pick|choose|change).*chapter"], ["reader", "/bible/john/1/", "^more actions$"], ["verse", "/bible/john/3/", "hold [id=v2] [data-own-press]"],
  ["picture", "/account/", "^Share$"], ["streak", "/", "^4$|streak"], ["bell", "/", "^notifications"], ["question", "/account/", "^change$"],
  ["church", "/settings/calendar/", "Orthodox Church in America"], ["patron", "/settings/calendar/", "St. Catherine"], ["language", "/settings/", "^Language"], ["delete", "/account/data/", "^Delete account"], ["signout", "/settings/account/", "^Sign out$"],
  ["rope", "/prayers/prayer-rope/", "^Your rope$"], ["ambience", "/prayers/prayer-rope/", "^Ambience$"], ["gathering", "/florilegium/", "^Begin a new gathering$"], ["write", "/journal/", "^Write$"], ["post", "/community/", "^more|options"], ["compose", "/community/", "Start a discussion"],
  ["era", "/history/", "^Filter$"], ["about", "/prayers/", "^about|^what|^info"], ["day", "/calendar/", "^(Friday, )?December 25|^25"], ["saint", "/saints/amphilochius-of-iconium/web/", "^St. Cyril|Cyril of Jerusalem"], ["search", "/", "^search"], ["edit", "/account/profile/edit/", "^Words$"],
  ["learn", "/", "[data-learn-card] [data-learn-change]"], ["practice", "/", "[data-learn-card] [data-learn-change]", "[data-learn-row]"],
];
export async function openTaps(a, taps) {
  for (const said of taps) { const hold = said.startsWith("hold "), t = hold ? said.slice(5) : said; if (t.startsWith("[")) { const p = await a.page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return [r.left + Math.min(40, r.width / 2), r.top + r.height / 2]; }, t); if (!p) throw new Error(`nothing is ${t}`); if (hold) { const c = await a.ctx.newCDPSession(a.page), touch = (type, touchPoints) => c.send("Input.dispatchTouchEvent", { type, touchPoints }); await touch("touchStart", [{ x: p[0], y: p[1] }]); await sleep(900); await touch("touchEnd", []); } else await a.page.touchscreen.tap(...p); await sleep(1300); } else await tapName(t)(a.page); }
}
