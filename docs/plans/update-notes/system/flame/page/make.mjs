// node make.mjs <page.html> : makes the page he opens on his phone, from the drawing's tree and its export (APP_TREE, APP_OUT; see
// ../../checks/lib.mjs). The bar, the sheet and the flame are the app's own components, bundled as they are; their stylesheet is the
// export's own, kept to the rules that this page uses; Today behind them is the export's own screen, as a picture.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { launch, openApp, OUT, TREE, sleep } from "../../checks/lib.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)); const need = createRequire(`${TREE}/package.json`); const sharp = need("sharp"); const postcss = need("postcss"); const { build } = await import(need.resolve("vite").replace(/index\.cjs$/, "dist/node/index.js"));
const [file = "page.html"] = process.argv.slice(2); const DAY = "2027-01-02";
const LOOKS = { dark: null, light: "parchment", roses: "rose" };

// 1. What the export shows: the bar's own markup, its stylesheets in their order, and Today without its bar, in each look and at both hours.
const b = await launch(); const grounds = {}; let bar = "", css = "", html = {};
const key = (d) => new Date(Date.parse(`${DAY}T12:00:00Z`) - d * 86_400_000).toISOString().slice(0, 10);
const answer = (kept) => ({ "/api/streak": { state: "ok", current: 5, best: 23, keptToday: kept, lastKept: key(kept ? 0 : 1), saved: false, today: key(0), strip: [6, 5, 4, 3, 2, 1, 0].map((d) => ({ date: key(d), state: d === 0 ? (kept ? "kept" : "today") : d <= (kept ? 4 : 5) ? "kept" : "missed" })) } });
for (const [id, look] of Object.entries(LOOKS)) for (const hour of ["morning", "evening"]) {
  const kept = hour === "morning"; const { page, ctx } = await openApp(b, "/", { look, day: DAY, time: kept ? "09:20" : "20:10", top: 0, foot: 0, wait: 3200, store: { "purify.streak.moment.bar": DAY, "purify.streak.moment.sheet": DAY, "purify.prayers.morning.dates": JSON.stringify(kept ? [DAY] : []) }, answers: answer(kept) });
  if (!bar) {
    await page.locator("[data-bar-streak]").first().click(); await page.waitForSelector(".streak-sheet"); await sleep(600);
    const got = await page.evaluate(() => { const h = document.querySelector("header[data-tab-topbar]").cloneNode(true); h.querySelector("[data-bar-streak]").remove(); return { bar: h.outerHTML, sheets: [...document.styleSheets].map((s) => s.href).filter(Boolean), html: document.documentElement.className }; });
    bar = `<div class="flex-1 safe-pt" data-route-content="true"><div class="flex flex-col" data-arrives-whole="">${got.bar}</div></div>`; html = got.html;
    css = got.sheets.map((s) => fs.readFileSync(path.join(OUT, new URL(s).pathname), "utf8").replace(/url\((["']?)(?!data:|["']?#)([^)"']+)\1\)/g, (_, q, u) => `url("${new URL(u, s).pathname}")`)).join("\n");
    await page.locator("[role=dialog] button[aria-label=Close]").last().click(); await sleep(700);
  }
  await page.addStyleTag({ content: "header[data-tab-topbar]{opacity:0!important}" }); await sleep(200);
  grounds[`${id}-${hour}`] = (await sharp(await page.screenshot()).webp({ quality: 80, effort: 6 }).toBuffer()).toString("base64"); await ctx.close();
}
console.log("grounds", Object.entries(grounds).map(([k, v]) => `${k} ${Math.round(v.length * 0.75 / 1024)} KB`).join(", "), "| rules from", Math.round(css.length / 1024), "KB of stylesheet");

// 2. The app's components and the page's own two files, as one readable script.
const all = JSON.parse(fs.readFileSync(`${TREE}/lib/i18n/messages/en.json`, "utf8")); const words = Object.fromEntries(Object.entries(all).filter(([k]) => /^(streak\.|common\.close$)/.test(k)));
const STANDS_IN = new Set(["@/lib/streak/useStreak", "@/lib/streak/moment", "@/lib/prayers/ruleForHour", "@/lib/rhythm/dayKey", "@/components/today/PrayNowCard", "@/lib/calendar/useChurchDay", "@/lib/readings/flow", "@/lib/today/firstScreen", "@/lib/today/stories", "@/lib/bible/lastRead", "next/navigation", "next/link", "@/components/i18n/MessagesProvider", "@/lib/ui/motion", "@/lib/ui/useDraggableSheet", "@/lib/ui/viewport", "@/lib/platform/useAndroidBack", "@/lib/platform/native"]);
const VIRTUAL = { "virtual:words": words, "virtual:bar": { __html: bar } };
const swap = (code, a, z) => { if (code.split(a).length !== 2) throw new Error(`not found once: ${a}`); return code.replace(a, z); };
const plugin = { name: "the-page", enforce: "pre",
  resolveId(id, from) { if (VIRTUAL[id]) return `\0${id}`; if (STANDS_IN.has(id)) return `${here}/stand-ins.tsx`; if (id.endsWith(".css")) return "\0no-css"; if (id.startsWith("@/")) return this.resolve(`${TREE}/${id.slice(2)}`, from, { skipSelf: true }); },
  load(id) { if (id === "\0no-css") return ""; if (id.startsWith("\0virtual:")) return `export default ${JSON.stringify(VIRTUAL[id.slice(1)], null, 1)}`; },
  transform(code, id) {
    if (id.endsWith("components/ui/Sheet.tsx")) return swap(swap(code, "document.body,\n  );", 'document.getElementById("app")!,\n  );'), 'import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";', 'import { setOverlayOpen } from "@/lib/ui/overlay";\nimport { lockBodyScroll, unlockBodyScroll } from "@/lib/ui/viewport";');
    if (id.endsWith("components/streak/StreakSheet.tsx")) return swap(swap(code, "const RISES_MS = 420;", "const RISES_MS = RISES;"), 'import { momentDue, momentSeen } from "@/lib/streak/moment";', 'import { RISES, momentDue, momentSeen } from "@/lib/streak/moment";');
    if (id.endsWith("components/streak/TopBarStreak.tsx")) return swap(swap(code, "const [open, setOpen] = useState(false);", "const [open, setOpen] = useStageOpen();"), 'import { useStreak, type StreakView } from "@/lib/streak/useStreak";', 'import { useStageOpen } from "@/lib/streak/useStreak";\nimport { useStreak, type StreakView } from "@/lib/streak/useStreak";');
  } };
const made = await build({ root: TREE, configFile: false, logLevel: "warn", plugins: [plugin], resolve: { dedupe: ["react", "react-dom"] }, define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_STATIC_EXPORT": '"1"' }, build: { write: false, minify: false, target: "es2022", lib: { entry: `${here}/page.tsx`, formats: ["iife"], name: "flamePage" } } });
const js = (Array.isArray(made) ? made[0] : made).output.find((o) => o.type === "chunk").code.replace(/<\/script/gi, "<\\/script"); console.log("script", Math.round(js.length / 1024), "KB");

// 3. The stylesheet, made to hold inside the page: what the app says of the whole screen, the page says of its window.
const measure = await (await b.newContext({ viewport: { width: 434, height: 700 }, hasTouch: true, isMobile: true })).newPage(); await measure.setContent('<meta name="viewport" content="width=device-width, initial-scale=1">'); const root = postcss.parse(css); const ask = new Set(); root.walkAtRules("media", (at) => void ask.add(at.params));
const fits = await measure.evaluate((qs) => Object.fromEntries(qs.map((q) => [q, matchMedia(q).matches])), [...ask]);
root.walkAtRules("media", (at) => { if (!/width|height/.test(at.params)) return; if (fits[at.params]) at.replaceWith(at.nodes); else at.remove(); });
const inside = (s) => s.replace(/:root\b/g, ".app").replace(/(^|[\s,(>+~])html(?=[\s.:[,>+~)]|$)/g, "$1:where(.app)").replace(/(^|[\s,(>+~])body(?=[\s.:[,>+~)]|$)/g, "$1:where(.app-body)").replace(/\[data-reading-mode\b/g, "[data-app-mode").replace(/\[data-look(?=[\]=~|^$*])/g, "[data-app-look");
root.walkRules((r) => { if (r.parent.type === "atrule" && /keyframes/.test(r.parent.name)) return; r.selector = inside(r.selector); });
root.walkDecls((d) => { d.value = d.value.replace(/(\d*\.?\d+)(?:dvh|svh|lvh|vh)\b/g, "$1cqh").replace(/env\(safe-area-inset-top(?:,\s*0(?:px)?)?\)/g, "var(--top)").replace(/env\(safe-area-inset-[a-z]+(?:,\s*0(?:px)?)?\)/g, "0px"); });

// 4. Only what this page uses: each rule is asked for in every look and state of it, and each color and face in the rules that stay.
const own = fs.readFileSync(`${here}/page.css`, "utf8"); const ground = Object.entries(grounds).map(([k, v]) => `.app .ground[data-ground="${k}"] { background-image: url("data:image/webp;base64,${v}"); }`).join("\n");
const SAYS = "A private page for looking at one piece of a phone app: the flame of its prayer streak, moving in the app's own sheet over the day's screen. Three buttons play it as completed, going to die out and static; three looks and seven flames can be chosen. Dark, made for a phone, like a small interactive prototype.";
const whole = (sheet) => `<!DOCTYPE html>\n<html lang="en" dir="ltr">\n<head>\n<meta charset="utf-8">\n<title>The flame, moving</title>\n<meta name="claude:search" content="${SAYS}">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n/* From the app's own stylesheet, only what this page uses. */\n${sheet}\n</style>\n<style>\n${own}\n/* Today, as the app shows it. */\n${ground}\n</style>\n</head>\n<body>\n<div id="page"></div>\n<script>\n${js}\n</script>\n</body>\n</html>\n`;
const rules = []; root.walkRules((r) => { if (!(r.parent.type === "atrule" && /keyframes/.test(r.parent.name))) rules.push(r); });
const bare = (s) => s.replace(/::[\w-]+(\([^)]*\))?/g, "").replace(/:(hover|active|focus-visible|focus-within|focus|visited|disabled|enabled|checked|before|after|first-letter|first-line|placeholder-shown|autofill|open|popover-open|target)\b/g, "").replace(/:(?:is|where|not)\(\s*\)/g, "").replace(/(^|[\s>+~,(])(?=$|[\s>+~,)])/g, (m, a) => (a ? `${a}*` : m)).trim() || "*";
const asked = rules.map((r) => r.selectors.map(bare)); const used = new Set();
fs.writeFileSync(file, whole(root.toString())); await measure.goto(`file://${path.resolve(file)}`); await measure.waitForSelector(".streak-sheet");
const note = async () => { for (const i of await measure.evaluate((list) => list.flatMap((sels, i) => (sels.some((s) => { try { return document.querySelector(s) !== null; } catch { return true; } }) ? [i] : [])), asked)) used.add(i); };
const press = (name) => measure.locator(".tray button", { hasText: name }).first().click();
for (const look of ["Dark", "Light", "Roses"]) { await press(look); for (const day of [5, 7, 14, 21, 40, 365]) { await measure.evaluate((d) => document.querySelectorAll(".tray-flames button")[[1, 7, 14, 21, 40, 100, 365].indexOf(d)]?.click(), day === 5 ? 1 : day); await sleep(560); await note(); await sleep(700); await note(); await sleep(1600); await note(); await press("Going to die out"); await sleep(300); await note(); } await press("Static"); await measure.locator("[role=dialog] button[aria-label=Close]").last().click(); await sleep(500); await note(); await press("Completed"); await sleep(600); await note(); await sleep(900); await note(); await measure.locator("[data-bar-streak]").click(); await sleep(600); await note();
  // And with less motion, where the app's own rules make the flame stand still.
  const motion = (to) => measure.evaluate((m) => { for (const e of [document.documentElement, document.getElementById("app")]) e.dataset.motion = m; }, to); await motion("reduce"); for (const state of ["Going to die out", "Completed", "Static"]) { await press(state); await sleep(300); await note(); } await motion("full"); }
rules.forEach((r, i) => { if (!used.has(i)) r.remove(); });
const faces = []; root.walkAtRules("font-face", (at) => { const t = at.toString(); if (!/DM Sans/.test(t) || (/unicode-range/.test(t) && !/U\+(\?\?|0{1,4}-(00)?FF)/i.test(t)) || (/src:[^;]*url/.test(t) && /font-style:\s*italic/.test(t))) at.remove(); else faces.push(at); });
root.walkComments((c) => void c.remove());
for (let before = -1; ; ) { const text = root.toString() + own; const names = new Set([...text.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1])); for (const m of js.matchAll(/--[\w-]+/g)) names.add(m[0]); root.walkDecls(/^--/, (d) => { if (!names.has(d.prop)) d.remove(); }); root.walkAtRules("property", (at) => { if (!names.has(at.params)) at.remove(); }); const anims = new Set([...root.toString().matchAll(/animation(?:-name)?:([^;}]+)/g)].flatMap((m) => m[1].split(/[\s,]+/))); root.walkAtRules(/keyframes/, (at) => { if (!anims.has(at.params)) at.remove(); }); root.walkRules((r) => { if (!r.nodes.length) r.remove(); }); root.walkAtRules((at) => { if (at.nodes && !at.nodes.length) at.remove(); }); const n = root.toString().length; if (n === before) break; before = n; }
for (const at of faces) at.walkDecls("src", (d) => { d.value = d.value.replace(/url\("([^"]+)"\)/g, (_, u) => `url("data:font/woff2;base64,${fs.readFileSync(path.join(OUT, u)).toString("base64")}")`); });
root.walkDecls((d) => { if (/url\("\//.test(d.value)) { console.log("left out, not seen here:", d.prop, d.value.slice(0, 90)); d.remove(); } });
fs.writeFileSync(file, whole(root.toString())); console.log(`${used.size} of ${rules.length} rules, ${faces.length} faces; the page ${Math.round(fs.statSync(file).size / 1024)} KB`); await b.close();
