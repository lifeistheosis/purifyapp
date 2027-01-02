// The reading bar over the chapter (components/bible/ReaderDock.tsx): each button in its card stands inside the card and answers
// over its whole height, whatever the language, the book's name, the speed, the timer, the width and the size of the letters.
//
//   READER_OUT=<export> node dock.mjs [en,de,…] [--css <a rule to lay over the export>] [--all]
//   READER_OUT=<export> node dock.mjs [en,ar] --looks      the card at rest in every look, on a phone and on a tablet
//
// By itself it walks every language on 1 Thessalonians 3, read aloud, at 320, 360, 390 and 434 wide and on the phone's side, with
// the usual letters, a third larger and twice as large. In the card stand in turn the New Testament's longest names and its
// shortest, and what makes the row longer as a reader makes it: a press on the speed, the timer's minutes set in its own sheet,
// and the next chapter, where Listen stands in the speed's place. Last, a name that changes while the card is drawn in to its
// pill, and the speed's button, which stays under the thumb that presses it. Under two minutes for all 21.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { browser, phone, ROOT, shot, tap } from "../phone.mjs";

const args = process.argv.slice(2);
const at = args.indexOf("--css"), css = at >= 0 ? args[at + 1] : "";
const ALL = fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const langs = args[0] && !args[0].startsWith("--") ? args[0].split(",") : ALL;
const words = (l) => JSON.parse(fs.readFileSync(path.join(ROOT, `lib/i18n/messages/${l}.json`), "utf8"));
const NEW = "matthew mark luke john acts romans 1-corinthians 2-corinthians galatians ephesians philippians colossians 1-thessalonians 2-thessalonians 1-timothy 2-timothy titus philemon hebrews james 1-peter 2-peter 1-john 2-john 3-john jude revelation".split(" ");
const SIZES = [[320, 640], [360, 780], [390, 844], [434, 964], [964, 434]];

/** In the page: each name put in the card, and what of the card's buttons cannot be pressed with it. */
const inPage = () => {
  const dock = () => document.querySelector("[data-reader-dock]"), card = () => dock()?.querySelector(".reader-dock-card");
  const frames = (n) => new Promise((r) => { const on = () => (n-- > 0 ? requestAnimationFrame(on) : r()); on(); });
  /** The run of words that is the name: in the card, and in the title at the top. */
  const names = () => [card()?.querySelector(".reader-dock-name"), document.querySelector(".reader-dock-title")].filter(Boolean).map((e) => [e, [...e.querySelectorAll("span")].find((s) => s.childElementCount === 0)]);
  const pen = document.createElement("canvas").getContext("2d");
  const wide = (text, e) => { pen.font = `600 16px ${getComputedStyle(e).fontFamily}`; return pen.measureText(text).width / 16; };
  const put = (name) => { for (const [button, s] of names()) { s.firstChild.data = name; button.style.setProperty("--word", (Math.max(...name.split(/\s+/).map((w) => wide(w, button))) * 1.06 + wide(" 3", button)).toFixed(2)); } };
  /** At rest: the voice reads on while this walks, and the page that follows it draws the card in to its pill. */
  const rest = () => document.body.removeAttribute("data-reader-away");
  const faults = () => {
    rest();
    const c = card(); if (!c) return ["no card"];
    const box = c.getBoundingClientRect(), out = [], tabs = document.querySelector("[data-tab-bar]")?.getBoundingClientRect();
    if (box.top < 0 || box.left < 0 || box.right > innerWidth + 0.5) out.push("the card runs off the screen");
    if (tabs && tabs.height && box.bottom > tabs.top + 0.5) out.push("the card lies on the tabs");
    for (const row of c.children) { const r = row.getBoundingClientRect(); if (r.bottom > box.bottom + 0.5) out.push(`the card cuts ${Math.round(r.bottom - box.bottom)} px of a row`); }
    for (const s of c.querySelectorAll("button span")) if (s.childElementCount === 0 && s.firstChild && !s.closest("[data-glide]")) { const g = document.createRange(); g.selectNodeContents(s); const r = g.getBoundingClientRect(), b = s.closest("button").getBoundingClientRect(); if (r.height && (r.top < b.top - 2 || r.bottom > b.bottom + 2)) out.push(`"${s.textContent.slice(0, 20)}" is taller than its button`); }
    for (const b of c.querySelectorAll("button, a")) {
      const r = b.getBoundingClientRect(), says = (b.getAttribute("aria-label") || b.innerText || "").slice(0, 40);
      if (!r.width || !r.height) { out.push(`${says}: not drawn`); continue; }
      if (r.left < box.left || r.right > box.right + 0.5) out.push(`${says}: past the card's side`);
      let lost = 0, other = "";
      for (let i = 0; i <= 10; i++) { const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 1 + ((r.height - 2) * i) / 10); if (!hit || hit.closest("button, a") !== b) { lost++; const o = hit?.closest("button, a, [role=dialog], [role=status], [data-tab-bar]") ?? hit; other = o ? `${o.tagName.toLowerCase()} "${(o.getAttribute("aria-label") || o.id || String(o.className).slice(0, 60)).slice(0, 60)}"` : "nothing"; } }
      if (lost) out.push(`${says}: ${lost} of 11 points of its height do not answer (${other} is there)`);
    }
    return out;
  };
  /** What stands for the card's height is told of it a frame later: its ground and its box. */
  const ground = () => {
    rest();
    const c = card().getBoundingClientRect(), g = dock().querySelector(".reader-dock-ground").getBoundingClientRect(), b = dock().querySelector(".reader-dock").getBoundingClientRect();
    return Math.abs(g.top - c.top) > 1 || Math.abs(g.bottom - c.bottom) > 1 ? [`the ground is ${Math.round(g.height)} tall, the card ${Math.round(c.height)}`] : Math.abs(b.height - c.height) > 1 ? [`the box is ${Math.round(b.height)} tall, the card ${Math.round(c.height)}`] : [];
  };
  window.__dock = {
    async go(list) {
      const e = names()[0]?.[0]; if (!e) return { asked: 1, bad: [["", ["no card"]]] };
      const by = (f) => [...list].sort((a, b) => f(b) - f(a)), longest = (s) => Math.max(...s.split(/\s+/).map((w) => wide(w, e)));
      const some = [...new Set([...by((s) => wide(s, e)).slice(0, 7), ...by(longest).slice(0, 5), ...by((s) => -wide(s, e)).slice(0, 2)])];
      const bad = []; let lines = 0;
      for (const name of some) {
        put(name);
        const f = faults(); if (f.length) bad.push([name, f]);
        lines = Math.max(lines, card().offsetHeight);
      }
      // The tallest card, its ground and its box; then the shortest name, which gives the room back.
      put(some[0]); await frames(3); const g = [...ground()];
      put(some.at(-1)); await frames(3); g.push(...ground());
      if (g.length) bad.push(["the ground", g]);
      return { asked: some.length, bad, tall: lines, some };
    },
    /** A name that changes while the card is drawn in to its pill, and the card back. */
    async away(long, short) {
      put(short); await frames(3);
      document.body.setAttribute("data-reader-away", ""); await frames(3);
      put(long); await frames(3);
      rest(); await frames(4);
      return [...faults(), ...ground()];
    },
    put,
  };
};

let wrong = 0, asked = 0;
async function walk(l) {
  const t = words(l), bad = [], list = NEW.map((s) => t[`bible.books.${s}`]), tall = {};
  const p = await phone("/bible/1-thessalonians/3/", { scale: 1, l, w: 360, h: 780, ready: "#v1" });
  const button = (label, whole = true) => p.page.locator(`[data-reader-dock] .reader-dock-card button[aria-label${whole ? "" : "^"}=${JSON.stringify(label)}]`).first();
  try {
    await p.page.addStyleTag({ content: `*,*::before,*::after{transition:none!important;animation:none!important}${css}` });
    await tap(p, p.page.locator(`[data-reader-pill] button[aria-label=${JSON.stringify(t["readAloud.listen"])}]`).first(), { after: 1800 });
    await p.page.waitForSelector("[data-reader-dock] .reader-dock-card", { timeout: 15000 });
    await p.page.evaluate(inPage);
    const everywhere = async (what) => {
      for (const letters of [1, 1.3, 2]) {
        await p.page.evaluate((n) => { const r = document.documentElement; if (n === 1) { r.style.removeProperty("--letters"); r.style.removeProperty("-webkit-text-size-adjust"); } else { r.style.setProperty("--letters", String(n)); r.style.setProperty("-webkit-text-size-adjust", `${n * 100}%`); } dispatchEvent(new Event("purify:letters")); dispatchEvent(new Event("resize")); }, letters);
        for (const [w, h] of SIZES) {
          await p.page.setViewportSize({ width: w, height: h }); await p.page.waitForTimeout(60);
          const r = await p.page.evaluate((names) => window.__dock.go(names), list);
          asked += r.asked;
          for (const [name, f] of r.bad) bad.push([`${l} ${w}x${h} letters ${letters}, ${what}, ${name}`, f.join("; ")]);
          tall[`${w} ${letters}`] = Math.max(tall[`${w} ${letters}`] ?? 0, r.tall ?? 0);
          if (process.env.PICS && what !== "the usual speed" && letters !== 1.3 && (w === 360 || w === 434)) { await p.page.evaluate((n) => window.__dock.put(n), t["bible.books.1-thessalonians"]); await p.page.waitForTimeout(80); await shot(p, path.join(process.env.PICS, `dock-${l}-${w}-${letters}-${what.split(" ").pop()}.jpg`), { clip: { x: 0, y: Math.round(h * 0.5), width: w, height: Math.round(h * 0.5) } }); }
        }
      }
      await p.page.evaluate(() => { const r = document.documentElement; r.style.removeProperty("--letters"); r.style.removeProperty("-webkit-text-size-adjust"); dispatchEvent(new Event("purify:letters")); });
      await p.page.setViewportSize({ width: 360, height: 780 }); await p.page.waitForTimeout(120);
    };
    await everywhere("the usual speed");
    const long = [...list].sort((a, b) => b.length - a.length)[0];
    asked++;
    const away = await p.page.evaluate(([a, b]) => window.__dock.away(a, b), [long, list[3]]);
    if (away.length) bad.push([`${l} 360, a name that changes while the card is drawn in`, away.join("; ")]);
    // Once round the speeds, with the longest name and the shortest: the button stays under the thumb that presses it.
    for (const [w, h] of SIZES.slice(0, 4)) for (const name of [long, t["bible.books.1-thessalonians"], list[3]]) {
      await p.page.setViewportSize({ width: w, height: h });
      const went = await p.page.evaluate(async ([label, name]) => {
        window.__dock.put(name);
        const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), b = () => [...document.querySelectorAll("[data-reader-dock] .reader-dock-card button")].find((x) => (x.getAttribute("aria-label") ?? "").startsWith(label));
        const at = () => { document.body.removeAttribute("data-reader-away"); const r = b().getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(","); };
        await frame(); const seen = [at()];
        for (let i = 0; i < 5; i++) { b().click(); await frame(); seen.push(at()); }
        return new Set(seen).size > 1 ? seen.join(" ") : "";
      }, [`${t["player.speed"]}: `, name]);
      asked++;
      if (went) bad.push([`${l} ${w}, ${name}, the speed's button moves as it is pressed`, went]);
    }
    await p.page.setViewportSize({ width: 360, height: 780 }); await p.page.waitForTimeout(120);
    // A press on the speed, and the hour in the timer's own sheet.
    await tap(p, button(`${t["player.speed"]}: `, false), { after: 300 });
    await tap(p, button(t["player.sleep"]), { after: 900 });
    await tap(p, p.page.locator("[role=dialog] button[aria-pressed]").nth(5), { after: 300 });
    await p.page.waitForFunction(() => !document.querySelector("[role=dialog]") && !document.querySelector(".reader-dock[data-covered]"), null, { timeout: 8000 });
    await everywhere("faster and the timer's minutes");
    // The next chapter, where Listen stands in the speed's place.
    await tap(p, p.page.locator("[data-reader-dock] .reader-dock-card .reader-dock-row a").last(), { after: 1500 });
    await p.page.waitForFunction((x) => [...document.querySelectorAll("[data-reader-dock] .reader-dock-card button")].some((b) => b.innerText.trim() === x), t["readAloud.listen"], { timeout: 15000 });
    await everywhere("the next chapter's Listen");
  } catch (e) { bad.push([l, String(e).slice(0, 260)]); }
  await p.ctx.close();
  wrong += bad.length;
  console.log(`${bad.length ? "WRONG" : "ok   "} ${l}, the card at most ${tall["360 1"]} tall at 360 (${tall["360 2"]} with letters twice as large), ${tall["434 1"]} at 434${bad.length ? `: ${bad.length}, such as ${bad.slice(0, args.includes("--all") ? 999 : 3).map(([k, v]) => `\n        ${k}: ${v}`).join("")}` : ""}`);
}

/** The card at rest in every look: its words, its marks and its buttons, as the house's checker measures them. */
async function looks(l, w, h) {
  const { checkMock, EVERY } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);
  const t = words(l), p = await phone("/bible/1-thessalonians/3/", { scale: 1, l, w, h, calm: true, set: { "purify.motion": "off" }, ready: "#v1" });
  await tap(p, p.page.locator(`[data-reader-pill] button[aria-label=${JSON.stringify(t["readAloud.listen"])}]`).first(), { after: 1800 });
  await p.page.waitForSelector("[data-reader-dock] .reader-dock-card", { timeout: 15000 });
  await tap(p, p.page.locator(`[data-reader-dock] .reader-dock-card button[aria-label^=${JSON.stringify(`${t["player.speed"]}: `)}]`).first(), { after: 400 });
  // The voice stands, so that the page does not follow it and draw the card in to its pill while this measures.
  await p.page.evaluate(() => { window.__player.pause(); document.body.removeAttribute("data-reader-away"); }); await p.page.waitForTimeout(500);
  const r = await checkMock(p.page, "[data-reader-dock]", { palettes: EVERY, pixels: true });
  const bad = [...new Set(r.failures.map((f) => (typeof f === "string" ? f : JSON.stringify(f))))];
  await p.ctx.close();
  asked += EVERY.length; wrong += bad.length;
  console.log(`${bad.length ? "WRONG" : "ok   "} ${l} ${w}x${h}: ${EVERY.length} looks${bad.length ? `: ${bad.length}\n        ${bad.slice(0, 6).map((b) => b.slice(0, 260)).join("\n        ")}` : ""}`);
}

const left = [...langs];
if (args.includes("--looks")) {
  const jobs = (args[0].startsWith("--") ? ["en", "ar"] : langs).flatMap((l) => [[360, 780], [390, 844], [800, 1280], [1032, 1376]].map(([w, h]) => [l, w, h]));
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await looks(...jobs.shift()); }));
} else await Promise.all(Array.from({ length: 4 }, async () => { while (left.length) await walk(left.shift()); }));
await browser.close();
console.log(`${asked} cards looked at, ${wrong} with a fault`);
process.exitCode = wrong ? 1 : 0;
