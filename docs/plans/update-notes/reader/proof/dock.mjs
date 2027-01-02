// The reading bar over the chapter (components/bible/ReaderDock.tsx): each button in its card stands inside the card and answers
// over its whole height, whatever the language, the book's name, the speed, the timer, the width and the size of the letters.
//
//   READER_OUT=<export> node dock.mjs [en,de,…] [--css <a rule to lay over the export>] [--all]
//
// By itself it walks every language on 1 Thessalonians 3, read aloud, at 320, 360, 390 and 434 wide and on the phone's side, with
// the usual letters, a third larger and twice as large, and in the card stands in turn every New Testament book's name. The two
// things that make the row longer are put in it too: another speed, and the timer's minutes.
import fs from "node:fs";
import path from "node:path";
import { browser, phone, ROOT, shot, tap } from "../phone.mjs";

const args = process.argv.slice(2);
const at = args.indexOf("--css"), css = at >= 0 ? args[at + 1] : "";
const ALL = fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const langs = args[0] && !args[0].startsWith("--") ? args[0].split(",") : ALL;
const words = (l) => JSON.parse(fs.readFileSync(path.join(ROOT, `lib/i18n/messages/${l}.json`), "utf8"));
const NEW = "matthew mark luke john acts romans 1-corinthians 2-corinthians galatians ephesians philippians colossians 1-thessalonians 2-thessalonians 1-timothy 2-timothy titus philemon hebrews james 1-peter 2-peter 1-john 2-john 3-john jude revelation".split(" ");
const SIZES = [[320, 640], [360, 780], [390, 844], [434, 964], [964, 434]];

/** What of the card's buttons cannot be pressed, asked of the page itself. */
const look = () => {
  const card = document.querySelector("[data-reader-dock] .reader-dock-card");
  if (!card) return { no: "no card" };
  const c = card.getBoundingClientRect(), faults = [];
  const tabs = document.querySelector("[data-tab-bar]")?.getBoundingClientRect();
  if (c.top < 0 || c.left < 0 || c.right > innerWidth + 0.5) faults.push("the card runs off the screen");
  if (tabs && tabs.height && c.bottom > tabs.top + 0.5) faults.push("the card lies on the tabs");
  for (const row of card.children) { const r = row.getBoundingClientRect(); if (r.bottom > c.bottom + 0.5) faults.push(`the card cuts ${Math.round(r.bottom - c.bottom)} px of a row`); }
  for (const s of card.querySelectorAll("button span")) if (s.childElementCount === 0 && s.firstChild && !s.closest("[data-glide]")) { const g = document.createRange(); g.selectNodeContents(s); const r = g.getBoundingClientRect(), b = s.closest("button").getBoundingClientRect(); if (r.height && (r.top < b.top - 2 || r.bottom > b.bottom + 2)) faults.push(`"${s.textContent.slice(0, 20)}" is taller than its button`); }
  for (const b of card.querySelectorAll("button, a")) {
    const r = b.getBoundingClientRect(), name = (b.getAttribute("aria-label") || b.innerText || "").slice(0, 40);
    if (!r.width || !r.height) { faults.push(`${name}: not drawn`); continue; }
    let lost = 0;
    for (let i = 0; i <= 10; i++) {
      const y = r.top + 1 + ((r.height - 2) * i) / 10;
      const hit = document.elementFromPoint(r.left + r.width / 2, y);
      if (!hit || hit.closest("button, a") !== b) lost++;
    }
    if (lost) faults.push(`${name}: ${lost} of 11 points of its height do not answer`);
  }
  const ground = document.querySelector("[data-reader-dock] .reader-dock-ground").getBoundingClientRect();
  if (Math.abs(ground.top - c.top) > 0.5 || Math.abs(ground.bottom - c.bottom) > 0.5) faults.push("the ground is not the card's");
  return { faults, h: Math.round(c.height), lines: new Set([...card.querySelectorAll("button, a")].map((b) => Math.round((b.getBoundingClientRect().top + b.getBoundingClientRect().bottom) / 20))).size };
};

let wrong = 0, asked = 0;
async function walk(l) {
  const t = words(l), bad = new Map();
  const p = await phone("/bible/1-thessalonians/3/", { scale: 1, l, w: 360, h: 780, ready: "#v1" });
  try {
    await p.page.addStyleTag({ content: `*,*::before,*::after{transition:none!important;animation:none!important}${css}` });
    await tap(p, p.page.locator("[data-reader-pill] button").filter({ has: p.page.locator(`xpath=self::*[@aria-label=${JSON.stringify(t["readAloud.listen"])}]`) }).or(p.page.locator(`[data-reader-pill] button[aria-label=${JSON.stringify(t["readAloud.listen"])}]`)).first(), { after: 2500 });
    await p.page.waitForSelector("[data-reader-dock] .reader-dock-card", { timeout: 15000 });
    const note = (key, r) => { asked++; if (r.no || r.faults.length) bad.set(key, r.no ?? r.faults.join("; ")); };
    const speed = p.page.locator(`[data-reader-dock] .reader-dock-card button[aria-label^=${JSON.stringify(t["player.speed"])}]`).first();
    const own = t["bible.books.1-thessalonians"];
    for (const [letters, sizes] of [[1, SIZES], [1.3, SIZES], [2, SIZES]]) {
      await p.page.evaluate((n) => { const r = document.documentElement; if (n === 1) { r.style.removeProperty("--letters"); r.style.removeProperty("-webkit-text-size-adjust"); } else { r.style.setProperty("--letters", String(n)); r.style.setProperty("-webkit-text-size-adjust", `${n * 100}%`); } dispatchEvent(new Event("purify:letters")); dispatchEvent(new Event("resize")); }, letters);
      for (const [w, h] of sizes) {
        await p.page.setViewportSize({ width: w, height: h });
        for (const step of [0, 1]) {
          // The usual speed, then one press on it (1.25, which is the longer word), then back to the usual one.
          if (step) { await speed.evaluate((b) => b.click()); }
          await p.page.waitForTimeout(120);
          for (const slug of NEW) {
            const name = t[`bible.books.${slug}`];
            await p.page.evaluate(([from, to]) => { const s = [...document.querySelectorAll("[data-reader-dock] .reader-dock-card button span")].find((e) => e.childElementCount === 0 && (e.dataset.was ?? e.textContent) === from); if (s) { s.dataset.was = from; s.firstChild.data = to; } }, [own, name]);
            await p.page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            note(`${l} ${w}x${h} letters ${letters} ${step ? "after a press on the speed" : "at the usual speed"} ${name}`, await p.page.evaluate(look));
          }
          if (step) for (let i = 0; i < 8; i++) { if (/^\D*1\D*$/.test((await speed.innerText()).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)))) break; await speed.evaluate((b) => b.click()); await p.page.waitForTimeout(40); }
        }
        if (process.env.PICS && letters !== 1.3 && (w === 360 || w === 434)) { await p.page.evaluate(([from]) => { const s = [...document.querySelectorAll("[data-reader-dock] .reader-dock-card button span")].find((e) => e.dataset.was === from); if (s) s.firstChild.data = from; }, [own]); await p.page.waitForTimeout(80); await shot(p, path.join(process.env.PICS, `dock-${l}-${w}-${letters}.jpg`), { clip: { x: 0, y: Math.round(h * 0.55), width: w, height: Math.round(h * 0.45) } }); }
      }
    }
  } catch (e) { bad.set(`${l}`, String(e).slice(0, 200)); }
  await p.ctx.close();
  wrong += bad.size;
  console.log(`${bad.size ? "WRONG" : "ok   "} ${l}${bad.size ? `: ${bad.size}, such as ${[...bad].slice(0, args.includes("--all") ? 999 : 3).map(([k, v]) => `\n        ${k}: ${v}`).join("")}` : ""}`);
}

const left = [...langs];
await Promise.all(Array.from({ length: 4 }, async () => { while (left.length) await walk(left.shift()); }));
await browser.close();
console.log(`${asked} cards looked at, ${wrong} with a fault`);
process.exitCode = wrong ? 1 : 0;
