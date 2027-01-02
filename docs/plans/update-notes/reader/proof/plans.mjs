// The plans' pages (components/plans/PlanHead.tsx, PlansClient.tsx), on the app's own export.
//   READER_OUT=<export> node plans.mjs heads            each saint's whole head, nothing on it, on a phone, on its side and on a tablet
//   READER_OUT=<export> node plans.mjs words [en,de,…]  each plan's name whole in its card, in every language, with letters up to twice as large
//   READER_OUT=<export> node plans.mjs hand             a tap on a tile and on the season's card, the picture into the plan and back, a first day read
//   READER_OUT=<export> node plans.mjs looks [en|ar] [width height] [letters]
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { browser, phone, pressBack, ROOT, shell, shot, tap } from "../phone.mjs";

const { HEADS } = await import(pathToFileURL(path.join(ROOT, "lib/plans/heads.ts")).href);
const { checkMock, EVERY } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);
const [, , part = "heads", a1, a2, a3, a4] = process.argv;
const words = (l) => JSON.parse(fs.readFileSync(path.join(ROOT, `lib/i18n/messages/${l}.json`), "utf8"));
const ALL = fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const PLANS = ["gospels", "john", "acts", "newtestament", "proverbs", "psalter", "nativity", "holyweek"];
let faults = 0;
const say = (ok, what) => { if (!ok) faults++; console.log(`${ok ? "ok    " : "FAULT "}${what}`); };
/** The Old Calendar: in the days after December 25 its Nativity Fast still runs, so the season's card stands on the list. */
const old = () => { try { localStorage.setItem("purify:calendar.style", "old"); } catch {} };
const letters = (p, n) => p.page.evaluate((v) => { const r = document.documentElement; if (v === 1) { r.style.removeProperty("--letters"); r.style.removeProperty("-webkit-text-size-adjust"); } else { r.style.setProperty("--letters", String(v)); r.style.setProperty("-webkit-text-size-adjust", `${v * 100}%`); } dispatchEvent(new Event("purify:letters")); dispatchEvent(new Event("resize")); }, n);

/** In the page: where each head stands on the screen, whether its frame shows it whole, and what lies on it. */
const heads = (table) => {
  const out = [];
  const pictures = [...document.querySelectorAll("[data-plan-picture]")].filter((e) => e.getClientRects().length);
  const words = [], buttons = [...document.querySelectorAll("button, a[href]")].filter((b) => b.getClientRects().length && !b.querySelector("[data-plan-picture]"));
  for (let w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n = w.nextNode(); n; n = w.nextNode()) {
    if (!n.data.trim() || !n.parentElement.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 1 && r.height > 1) words.push([n.data.trim().slice(0, 24), r]);
  }
  for (const box of pictures) {
    const img = box.querySelector("img"), f = box.getBoundingClientRect(), file = (img?.currentSrc ?? "").split(/[?#]/)[0].split("/").pop();
    const head = table[file];
    if (!head || !img.naturalWidth) { out.push({ file, no: `no picture (${img?.currentSrc})` }); continue; }
    const r = img.getBoundingClientRect(), scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight), [px, py] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale, x = r.left + (r.width - w) * px, y = r.top + (r.height - h) * py;
    const at = { l: x + head.box[0] * w, t: y + head.box[1] * h, r: x + head.box[2] * w, b: y + head.box[3] * h };
    const past = { l: f.left - at.l, t: f.top - at.t, r: at.r - f.right, b: at.b - f.bottom }, cut = Object.entries(past).filter(([, v]) => v > 0.012 * w + 0.5).map(([k, v]) => `${k} ${Math.round(v)}`);
    const over = ([, q]) => q.left < at.r - 1 && q.right > at.l + 1 && q.top < at.b - 1 && q.bottom > at.t + 1;
    const fixed = (e) => { for (let n = e; n; n = n.parentElement) if (["fixed", "sticky"].includes(getComputedStyle(n).position)) return true; return false; };
    const on = [...words.filter(over).map(([t]) => `"${t}"`), ...buttons.map((b) => [b, b.getBoundingClientRect()]).filter(over).map(([b]) => `a button ${b.getAttribute("aria-label") ?? b.innerText.slice(0, 20)}`)];
    out.push({ file, plan: box.closest("[data-plan-tile]")?.dataset.planTile ?? (box.closest("[data-plans-season]") ? "the season's card" : "the plan's card"), frame: [Math.round(f.width), Math.round(f.height)], top: Math.round(at.t), cut, on: at.b < innerHeight - 120 || box.hasAttribute("data-carry-into") ? [...new Set(on)] : [], sharp: +(img.naturalWidth / (w * devicePixelRatio)).toFixed(2), fixed: fixed(box) });
  }
  return { out, wide: document.documentElement.scrollWidth - innerWidth };
};

if (part === "heads") {
  for (const [w, h] of [[320, 640], [360, 780], [390, 844], [434, 964], [800, 1280], [1032, 1376], [780, 360], [964, 434], [1280, 800]]) {
    const bad = [], seen = [];
    for (const address of ["/plans/", ...PLANS.map((id) => `/plans/${id}/`)]) {
      const p = await phone(address, { scale: 1, w, h, init: old });
      await p.cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: w > h ? 0 : 46, topMax: 46, bottom: 24, bottomMax: 24, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
      // Every picture of the list is asked for as it comes near: brought near, and back to the top.
      await p.page.evaluate(async () => { for (const e of document.querySelectorAll("[data-plan-picture]")) { e.scrollIntoView({ block: "center", behavior: "instant" }); await new Promise((r) => setTimeout(r, 60)); } scrollTo({ top: 0, behavior: "instant" }); });
      await p.page.waitForFunction(() => [...document.querySelectorAll("[data-plan-picture] img")].filter((i) => i.getClientRects().length).every((i) => i.complete && i.naturalWidth), null, { timeout: 15000 }).catch(() => {});
      await p.page.waitForTimeout(350);
      const r = await p.page.evaluate(heads, HEADS);
      for (const x of r.out) { seen.push(x); if (x.no || x.cut.length || x.on.length) bad.push(`${address} ${x.plan ?? x.file}: ${x.no ?? [x.cut.length ? `cut by ${x.cut.join(", ")}` : "", x.on.length ? `on it ${x.on.join(", ")}` : ""].filter(Boolean).join("; ")}`); }
      if (r.wide > 1) bad.push(`${address} is ${r.wide} wider than the screen`);
      if (process.env.PICS) await shot(p, path.join(process.env.PICS, `${address.replaceAll("/", "-").replace(/^-|-$/g, "")}-${w}x${h}.jpg`));
      await p.ctx.close();
    }
    say(!bad.length && seen.length >= 15, `${w}x${h}: ${seen.length} heads whole and bare, the card's picture ${seen.find((x) => x.plan === "the plan's card")?.frame.join("x")}, a tile's ${seen.find((x) => x.plan === "acts")?.frame.join("x")}, least sharp ${Math.min(...seen.map((x) => x.sharp ?? 9))}${bad.length ? `\n        ${bad.join("\n        ")}` : ""}`);
  }
}

/** In the page: a name whole in its card, each of its words on one line, and nothing of it past the card. */
const names = () => {
  const out = [];
  for (const card of document.querySelectorAll(".pl-card, [data-plan-tile]")) {
    if (!card.getClientRects().length) continue;
    const c = card.getBoundingClientRect(), pic = card.querySelector("[data-plan-picture]").getBoundingClientRect(), name = card.querySelector(".pl-name, .ui-text");
    const say = name.textContent, size = parseFloat(getComputedStyle(name).fontSize), faults = [], parted = [], line = name.getBoundingClientRect().width;
    for (let w = document.createTreeWalker(name, NodeFilter.SHOW_TEXT), text = w.nextNode(); text; text = w.nextNode()) {
      let at = 0;
      for (const word of text.data.split(/(\s+)/)) {
        const g = document.createRange(); g.setStart(text, at); g.setEnd(text, at + word.length); at += word.length;
        if (!word.trim()) continue;
        const rects = [...g.getClientRects()].filter((r) => r.width > 0.5), lines = new Set(rects.map((r) => Math.round(r.top)));
        // A word is parted only where a whole line of its own cannot hold it.
        const own = text.parentElement.closest(".pl-word");
        if (lines.size > 1) { if (own && own.getBoundingClientRect().width > line - 1.5) parted.push(word); else faults.push(`"${word}" is parted for nothing`); }
        for (const r of rects) { if (r.left < c.left || r.right > c.right + 0.5 || r.bottom > c.bottom + 0.5) faults.push(`"${word}" is past the card`); if (r.left < pic.right - 1 && r.right > pic.left + 1 && r.top < pic.bottom - 1 && r.bottom > pic.top + 1) faults.push(`"${word}" is on the picture`); }
      }
    }
    for (const e of card.querySelectorAll(".pl-facts *, .pl-line, .pl-when, .ui-caption, .ui-caption *")) { if (!e.getClientRects().length || e.childElementCount) continue; const g = document.createRange(); g.selectNodeContents(e); for (const r of g.getClientRects()) if (r.right > c.right + 0.5 || r.left < c.left - 0.5 || r.bottom > c.bottom + 0.5) { faults.push(`"${e.textContent.slice(0, 30)}" is past the card`); break; } }
    out.push({ say, size: Math.round(size * 10) / 10, faults: [...new Set(faults)], parted });
  }
  return { out, wide: document.documentElement.scrollWidth - innerWidth };
};
if (part === "words") {
  const left = [...(a1 ? a1.split(",") : ALL)];
  let looked = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (left.length) {
      const l = left.shift(), bad = new Map(), parted = new Map(); let least = 99;
      // A page that never answers is said, and not waited for: one language takes about 40 seconds.
      const late = setTimeout(() => { console.log(`FAULT ${l}: no answer in three minutes; run it again alone`); process.exit(2); }, 180000);
      for (const address of ["/plans/", ...PLANS.map((id) => `/plans/${id}/`)]) {
        const p = await phone(address, { scale: 1, l, w: 360, h: 780, init: old });
        for (const n of [1, 1.3, 2]) {
          await letters(p, n);
          for (const [w, h] of [[320, 640], [360, 780], [390, 844], [434, 964], [800, 1280], [964, 434]]) {
            await p.page.setViewportSize({ width: w, height: h }); await p.page.waitForTimeout(70);
            const r = await p.page.evaluate(names);
            for (const x of r.out) { looked++; if (n === 1) least = Math.min(least, x.size); for (const f of x.faults) bad.set(f, [...(bad.get(f) ?? []), `${w}@${n}`]); for (const f of x.parted) parted.set(f, [...(parted.get(f) ?? []), `${w}@${n}`]); }
            if (r.wide > 1) bad.set(`${address} is ${r.wide} wider than the screen`, [`${w}@${n}`]);
          }
        }
        await p.ctx.close();
      }
      clearTimeout(late);
      say(!bad.size, `${l}: the smallest name ${least} px${parted.size ? `; a word wider than its whole line parted: ${[...parted].map(([f, at]) => `${f} at ${[...new Set(at)].join(" ")}`).join(", ")}` : ""}${bad.size ? `\n        ${[...bad].map(([f, at]) => `${f} at ${[...new Set(at)].join(" ")}`).join("\n        ")}` : ""}`);
    }
  }));
  console.log(`${looked} cards looked at`);
}

if (part === "hand") {
  const film = () => { window.__vt = []; const start = Document.prototype.startViewTransition; if (start) Document.prototype.startViewTransition = function (...a) { const t = start.apply(this, a), rec = { names: [] }; window.__vt.push(rec); t.ready.then(() => { for (const x of document.getAnimations()) { const n = x.effect?.pseudoElement; if (n && !rec.names.includes(n)) rec.names.push(n); } }).catch((e) => (rec.error = String(e))); t.finished.then(() => (rec.done = true)).catch(() => {}); return t; }; };
  const p = await phone("/plans/", { scale: 1, init: `(${old})();(${shell})();(${film})()` });
  await p.cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 46, topMax: 46, bottom: 24, bottomMax: 24, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  const where = () => p.page.evaluate(() => ({ path: location.pathname, y: Math.round(scrollY), vt: window.__vt.splice(0).map((r) => [...r.names.filter((n) => /carried/.test(n)).map((n) => n.replace("::view-transition-", "")), r.error ?? ""].filter(Boolean).join(" ")), head: document.querySelector("[data-plan-head] #plan-title")?.textContent ?? null, into: document.querySelector("[data-carry-into]")?.dataset.carryInto?.split("/").pop() ?? null }));
  const first = await p.page.evaluate(() => ({ season: document.querySelector("[data-plans-season] h2")?.textContent, tiles: [...document.querySelectorAll("[data-plan-tile]")].map((a) => a.dataset.planTile) }));
  say(first.season === "The Nativity Fast" && first.tiles.length === 7, `the season's card first (${first.season}), then ${first.tiles.length} tiles: ${first.tiles.join(", ")}`);
  await tap(p, "[data-plans-season] a", { after: 1400 });
  let s = await where();
  say(s.path === "/plans/nativity/" && s.vt.some((v) => /old\(carried\)/.test(v) && /new\(carried\)/.test(v)), `a tap on it opens ${s.head}, its picture carried (${s.vt.join(" | ")})`);
  await pressBack(p, { after: 1400 }); s = await where();
  say(s.path === "/plans/" && s.vt.some((v) => /carried/.test(v)), `Back: the list again, the picture carried back (${s.vt.join(" | ")})`);
  await p.page.locator('[data-plan-tile="acts"]').evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await p.page.waitForTimeout(500);
  const y = (await where()).y;
  await tap(p, '[data-plan-tile="acts"]', { after: 1400 }); s = await where();
  say(s.path === "/plans/acts/" && s.head === "Acts in 28 days" && s.vt.some((v) => /old\(carried\)/.test(v) && /new\(carried\)/.test(v)) && s.y === 0, `a tap on a tile opens ${s.head} from its top, its picture carried (${s.vt.join(" | ")})`);
  // A first day marked read on the path: the count under the name, and nothing of the card moves.
  const card = () => p.page.evaluate(() => { const r = (q) => { const b = document.querySelector(q)?.getBoundingClientRect(); return b && [b.left, b.top + scrollY, b.width, b.height].map(Math.round).join(","); }; return { card: r("[data-plan-head]"), name: r("#plan-title"), state: document.querySelector("[data-plan-state]")?.innerText.replace(/\s+/g, " ").trim(), read: getComputedStyle(document.querySelector(".pl-read > i") ?? document.body).transform }; });
  const before = await card();
  const mark = p.page.locator("[data-plan-path] button[aria-pressed]").first();
  await mark.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await p.page.waitForTimeout(500);
  await tap(p, mark, { after: 1200 });
  const after = await card();
  say(before.card === after.card && before.name === after.name && before.state === "" && /1/.test(after.state), `a first day marked: the card stays where it is (${after.card}), its line says "${after.state}"`);
  await pressBack(p, { after: 1400 }); s = await where();
  const list = await p.page.evaluate(() => ({ go: document.querySelector("[data-plans-continue] h2")?.textContent, read: !!document.querySelector("[data-plans-continue] .pl-read"), tiles: document.querySelectorAll("[data-plan-tile]").length }));
  say(s.path === "/plans/" && list.go === "Acts in 28 days" && list.read, `Back: the list, with Continue for ${list.go} and how far it is read (${list.tiles} tiles; it was at ${y}, is at ${s.y})`);
  say(!p.errors.length, `no error of the page${p.errors.length ? `: ${p.errors.join("; ")}` : ""}`);
  await p.ctx.close();
  const q = await phone("/plans/", { scale: 1, calm: true, set: { "purify.motion": "off" }, init: `(${old})();(${shell})();(${film})()` });
  await tap(q, "[data-plans-season] a", { after: 900 });
  const still = await q.page.evaluate(() => ({ path: location.pathname, vt: window.__vt.length, moves: document.getAnimations().filter((a) => a.playState === "running").length }));
  say(still.path === "/plans/nativity/" && still.vt === 0 && still.moves === 0, `motion off: the plan opens at once, nothing moves (${still.vt} transitions, ${still.moves} moving)`);
  await q.ctx.close();
}

if (part === "looks") {
  const l = a1 ?? "en", w = Number(a2 ?? 390), h = Number(a3 ?? 844), n = Number(a4 ?? 1);
  const one = async (address, which) => {
    const p = await phone(address, { scale: 1, l, w, h, calm: true, set: { "purify.motion": "off" }, init: old });
    if (n !== 1) await letters(p, n);
    await p.page.waitForTimeout(900);
    const r = await checkMock(p.page, "main, #main", { palettes: which, pixels: true });
    await p.ctx.close();
    return r;
  };
  // Dark and Light first in every part: the checker compares the two.
  const parts = [0, 1].map((k) => EVERY.filter((_, i) => i < 2 || i % 2 === k));
  for (const address of ["/plans/", "/plans/acts/", "/plans/nativity/"]) {
    const got = await Promise.all(parts.map((which) => one(address, which)));
    const bad = [...new Set(got.flatMap((r) => r.failures.map((f) => (typeof f === "string" ? f : JSON.stringify(f)))))];
    say(!bad.length, `${address} ${l} ${w}x${h}${n !== 1 ? ` letters ${n}` : ""}: ${EVERY.length} looks${bad.length ? `: ${bad.length}\n        ${bad.slice(0, 8).map((b) => b.slice(0, 260)).join("\n        ")}` : ""}`);
  }
}
await browser.close();
process.exitCode = faults ? 1 : 0;
