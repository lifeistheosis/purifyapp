#!/usr/bin/env node
// checkMock on every first step, with the pixels, on the palettes a reader can wear.
//
//   node docs/plans/v2.1/desktop/first-steps/check.mjs <port> <width>x<height>[:<language>[:<seven>]] ... [--steps a,b] [--shots <dir>]
//
// Each size takes about a minute; several at once in several commands. `:<language>:one` measures the site's own palette alone.
import { printMockCheck, checkMock } from "../../../../../scripts/mock-check.mjs";
import { launch, openPurify, still, visitor } from "./open.mjs";

const args = process.argv.slice(2);
const after = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const only = after("--steps")?.split(",");
const shots = after("--shots");
const [port, ...sizes] = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));

/** Each step as a reader stands on it: what they have answered is on the device already. */
const KEPT = { background: "catholic", level: "learning", intents: ["gospels", "liturgy"] };
const STEPS = ["prayer", "finish", "account", "background", "church", "church-chosen", "church-old", "role", "clergyWhere", "clergyJurisdiction", "clergyParish", "intent", "week"];

const b = await launch();
let failed = 0;
for (const size of sizes) {
  const [wh, l = "en", which] = size.split(":");
  const [w, h] = wh.split("x").map(Number);
  for (const name of only ?? STEPS) {
    const v = await visitor(b, { port, w, h, l });
    const step = name.split("-")[0];
    await v.ctx.addInitScript(({ step, name, KEPT }) => {
      const later = window.setTimeout;
      if (step === "finish") window.setTimeout = (f, ms, ...a) => (ms === 2600 ? 0 : later(f, ms, ...a));
      const s = (k, x) => localStorage.setItem(k, x);
      const answered = name !== "church" && !["prayer", "finish", "account", "background"].includes(step);
      if (localStorage.getItem("purify:onboarding.first")) return;
      s("purify:onboarding.first", JSON.stringify({ at: step, from: "welcome", route: "new", seen: [step] }));
      if (step !== "prayer" && step !== "finish") s("purify:onboarding.stage", "assessment");
      if (step !== "prayer" && step !== "account" && step !== "finish") s("purify:background", step === "role" || step.startsWith("clergy") ? "orthodox" : KEPT.background);
      if (step.startsWith("clergy")) { s("purify:role", "priest"); s("purify:clergy", JSON.stringify({ country: "US", jurisdiction: "oca", otherJurisdiction: "", parish: null })); }
      if (answered) { s("purify:level", KEPT.level); s("purify:church", name === "church-old" ? "serbia" : "oca"); if (name === "church-old") s("purify:calendar.style", "old"); s("purify:intents", JSON.stringify(KEPT.intents)); s("purify:intent", KEPT.intents[0]); }
    }, { step, name, KEPT });
    await openPurify(v, null);
    const up = await v.page.waitForSelector(`[data-first-steps="${step}"]`, { timeout: 40_000 }).catch(() => null);
    if (!up) { failed++; console.log(`== ${size} ${name}: DID NOT COME UP (${v.page.url()})`); await v.ctx.close(); continue; }
    // The finish passes by itself: it is held where it stands.
    await still(v.page, 1300);
    if (shots) await v.page.screenshot({ path: `${shots}/${w}-${l}-${name}.png` });
    const said = [];
    const log = console.log; console.log = (...x) => said.push(x.join(" "));
    const ok = printMockCheck(await checkMock(v.page, "[data-first-steps]", { pixels: true, ...(which === "one" ? { palettes: [["Dark", null]] } : {}) }), `${size} ${name}`);
    console.log = log;
    const wide = await v.page.evaluate(() => { const e = document.querySelector("[data-first-steps]"); return e.scrollWidth - e.clientWidth; });
    const tall = await v.page.evaluate(() => { const e = document.querySelector("[data-first-steps]"); return e.scrollHeight - e.clientHeight; });
    if (!ok || wide > 0 || v.errors.length) failed++;
    console.log(`== ${size} ${name}: ${ok && wide <= 0 ? "PASS" : "FAIL"}${wide > 0 ? ` ${wide}px too wide` : ""}${tall > 0 ? ` (scrolls ${tall}px)` : ""}${v.errors.length ? ` ${v.errors}` : ""}`);
    if (!ok) console.log(said.filter((s) => /FAIL|✗|fail|:1|px/i.test(s)).slice(0, 14).join("\n"));
    await v.ctx.close();
  }
}
await b.close();
process.exitCode = failed ? 1 : 0;
