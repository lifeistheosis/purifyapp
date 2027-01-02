// keys.mjs : the keys and the focus in a sheet, on a built app. It goes in, goes round inside, Escape closes it, and it comes back to what
// opened it. By the keyboard and by a tap, which must leave no ring. One address per line in WALK.
import { launch, openApp, sleep } from "./lib.mjs";

// A third part opens a second one from inside the first: the reader comes back to what opened the first.
const WALK = [
  ["a chapter's actions", "/bible/john/1/", /^more actions$/i],
  ["a chapter's actions, then the Bibles", "/bible/john/1/", /^more actions$/i, /KJV/],
  ["the language", "/settings/", /^Language/],
  ["the email, a field that takes the focus", "/account/security/", /^(change|email)/i],
  ["sign out everywhere, a confirm", "/account/security/", /^sign out every/i],
];
const b = await launch();
let bad = 0;
const say = (ok, words) => { bad += ok ? 0 : 1; console.log(ok ? "  ok  " : "  BAD ", words); };
const here = (p) => p.evaluate(() => { const on = document.activeElement, all = [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')], top = all.at(-1); return { on: on?.getAttribute("aria-label") || on?.textContent?.trim().slice(0, 30) || on?.tagName, inside: !!top && top.contains(on), root: on === top, open: all.length, ring: !!on && on !== document.body && on.matches(":focus-visible"), line: on ? getComputedStyle(on).outlineStyle + " " + getComputedStyle(on).boxShadow.slice(0, 20) : "" }; });
for (const [name, to, re, then] of WALK) {
  for (const by of ["keys", "tap"]) {
    const a = await openApp(b, to, { w: 434, h: 964, scale: 1 }), p = a.page;
    await sleep(600);
    const door = p.getByRole("button", { name: re }).first();
    if (!(await door.count())) { console.log(name, by, "no door:", (await p.getByRole("button").allInnerTexts()).filter(Boolean).join(" | ").slice(0, 300)); await a.ctx.close(); continue; }
    if (by === "keys") { await door.focus(); await p.keyboard.press("Enter"); } else await door.click();
    await sleep(900);
    if (then) { const next = p.getByRole("dialog").getByRole("button", { name: then }).first(); if (!(await next.count())) { console.log(name, "no second door:", (await p.getByRole("dialog").getByRole("button").allInnerTexts()).join(" | ")); await a.ctx.close(); continue; } if (by === "keys") { await next.focus(); await p.keyboard.press("Enter"); } else await next.click(); await sleep(900); }
    const at = await here(p);
    if (!at.open) { console.log(name, by, "opened no dialog"); await a.ctx.close(); continue; }
    console.log(name, by, JSON.stringify(at));
    say(at.inside, "the focus is in it");
    if (by === "tap") say(!at.ring || !at.root, "no ring round the sheet after a tap");
    if (by === "keys") { let out = 0; const seen = new Set(); for (let i = 0; i < 40; i++) { await p.keyboard.press(i > 30 ? "Shift+Tab" : "Tab"); const h = await here(p); if (!h.inside) out++; seen.add(h.on); } say(out === 0, `40 Tabs, ${seen.size} stops, ${out} outside`); }
    if (by === "keys") await p.keyboard.press("Escape");
    else await p.getByRole("dialog").getByRole("button", { name: /^(close|cancel|stay signed in)$/i }).last().click();
    await sleep(900);
    const back = await p.evaluate(() => [document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.trim().slice(0, 30) || document.activeElement?.tagName, document.activeElement?.matches(":focus-visible"), document.querySelectorAll('[role="dialog"][aria-modal="true"]').length]);
    say(back[2] === 0 && (await door.evaluate((e) => e === document.activeElement)), `closed, and back on what opened it (${back[0]})`);
    if (by === "tap") say(!back[1], "no ring on it after a tap");
    await a.ctx.close();
  }
}
await b.close();
console.log(bad ? `${bad} bad` : "all well");
