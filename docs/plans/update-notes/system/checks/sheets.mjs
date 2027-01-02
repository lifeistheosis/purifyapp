// sheets.mjs <tag> <look,...> [WxH[:lang[:letters]]] [cols] [id,...] : what opens over a page, each opened by a true tap: the sheets, the windows and the lists.
// It says each thing that did not open. The names it taps are English: in another language give the ids whose tap is a selector.
import { launch, openApp, shot, sheet, sleep, still, PICS } from "./lib.mjs"; import { tapName } from "./screens.mjs";
/** id, address, and the taps one after another: a name (a RegExp's text), or a selector in square brackets. */
export const SHEETS = [
  ["translation", "/bible/john/1/", "^KJV$"], ["chapters", "/bible/john/1/", "chapter 1\\b.*(pick|choose|change)|(pick|choose|change).*chapter"], ["reader", "/bible/john/1/", "^more actions$", "Reader settings"], ["verse", "/bible/john/1/", "[data-verse-words]"],
  ["picture", "/account/", "^Share$", "picture"], ["streak", "/", "^4$|streak"], ["bell", "/", "^notifications"], ["question", "/account/", "^change$"],
  ["church", "/settings/calendar/", "Orthodox Church in America"], ["patron", "/settings/calendar/", "St. Catherine"], ["language", "/settings/language/", "^English$"], ["delete", "/settings/data/", "^Delete account$"], ["signout", "/settings/account/", "^Sign out$"],
  ["rope", "/prayers/prayer-rope/", "^Your rope$"], ["ambience", "/prayers/prayer-rope/", "^Ambience$"], ["gathering", "/florilegium/", "^Begin a new gathering$"], ["write", "/journal/", "^Write$"], ["post", "/community/", "^more|options"], ["filter", "/community/", "[role=tablist] ~ button, [role=tablist] + * button"], ["compose", "/community/", "Start a discussion"],
  ["era", "/history/", "^Filter$"], ["about", "/prayers/", "^about|^what|^info"], ["day", "/calendar/", "^(Friday, )?December 25|^25"], ["saint", "/saints/amphilochius-of-iconium/web/", "^St. Cyril|Cyril of Jerusalem"], ["search", "/", "^search"], ["edit", "/account/profile/edit/", "Favorite verse|^John$"],
  ["learn", "/", "[data-learn-card] [data-learn-change]"], ["practice", "/", "[data-learn-card] [data-learn-change]", "[data-learn-row]"],
];
const [tag, looks, size = "434x964", cols = "6", ids] = process.argv.slice(2); const [wh, lang = "en", letters] = size.split(":"); const [w, h] = wh.split("x").map(Number);
const q = []; for (const s of SHEETS) if (!ids || ids.split(",").includes(s[0])) for (const look of looks.split(",")) q.push({ s, look, name: `${tag}-${s[0]}-${look}` });
const all = [...q]; const b = await launch(); const failed = [];
await Promise.all(Array.from({ length: +(process.env.AT_ONCE ?? 2) }, async () => { while (q.length) { const c = q.shift(); const [id, to, ...taps] = c.s;
  const a = await openApp(b, to, { look: c.look, w, h, scale: 1, lang, letters: letters ? +letters : undefined, top: w > 600 ? 0 : undefined, foot: w > 600 ? 0 : undefined, wait: 2200 });
  try { for (const t of taps) { if (t.startsWith("[")) { const p = await a.page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return [r.left + Math.min(40, r.width / 2), r.top + r.height / 2]; }, t); if (!p) throw new Error(`nothing is ${t}`); await a.page.touchscreen.tap(...p); await sleep(1300); } else await tapName(t)(a.page); } await still(a.page); } catch (e) { failed.push(`${id}: ${e.message.slice(0, 90)}`); }
  await shot(a.page, c.name); await a.close?.(); await a.ctx?.close?.(); } }));
await sheet(b, all.map((c) => [c.name.slice(tag.length + 1), `${PICS}/${c.name}.png`]), `${PICS}/${tag}.png`, { cols: +cols }); console.log([...new Set(failed)].join("\n")); console.log(`${PICS}/${tag}.png, ${all.length} pictures`); await b.close();
