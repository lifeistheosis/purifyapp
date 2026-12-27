#!/usr/bin/env node
// The first steps by the keyboard alone, on a computer: where the focus goes from step to step, whether Tab goes as the eye
// does, whether what has the focus shows it, and what the browser's own Back, Forward and a reload do on every step.
//
//   node docs/plans/v2.1/desktop/first-steps/keys.mjs <port> [<width>x<height>]
import { at, launch, openPurify, step, visitor } from "./open.mjs";

const [port, size = "1440x900"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const b = await launch();
let failed = 0;
const say = (ok, what) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"}  ${what}`); };
const here = (p) => p.evaluate(() => {
  const e = document.activeElement; const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
  const f = e.closest("[data-first-steps]");
  const f_ = () => f?.scrollTop ?? 0;
  return { in: !!f, root: e === f, name: (e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || "").trim().slice(0, 34), y: Math.round(r.top + f_()), x: Math.round(r.left), h: r.height, list: !!e.closest(".fs-list"), ring: c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0 || c.boxShadow !== "none" || !!e.closest("label"), seen: r.top >= 0 && r.bottom <= innerHeight + 1 };
});
/** Every stop of Tab on this step, from its start until it comes round. */
async function stops(p, most = 16) {
  const all = [];
  for (let i = 0; i < most; i++) {
    await p.keyboard.press("Tab");
    const s = await here(p);
    if (s.root || (all.length && s.in && s.name === all[0].name && s.y === all[0].y)) break;
    all.push(s);
  }
  return all;
}
const v = await visitor(b, { port, w, h });
const p = v.page;
async function look(name) {
  await at(p, name); await p.waitForTimeout(700);
  const now = await here(p);
  say(now.root, `${name}: the focus is on the step itself (${now.root ? "yes" : now.name})`);
  const all = await stops(p);
  const out = all.filter((s) => !s.in);
  say(!out.length, `${name}: Tab stays in the steps${out.length ? `: ${out.map((s) => s.name)}` : ""}`);
  if (all.length < 16) {
    await p.locator("[data-first-steps]").evaluate((e) => e.focus());
    await p.keyboard.press("Shift+Tab");
    const last = await here(p);
    say(last.in && last.name === all.filter((s) => s.in).at(-1)?.name, `${name}: Shift and Tab from the start goes to the last (${last.name})`);
  }
  // The bar is one row; under it the eye goes down, and along a row from its start.
  const inside = all.filter((s) => s.in && !s.list);
  const wrong = inside.filter((s, i) => i && !(s.y > inside[i - 1].y - 6 && (s.y > inside[i - 1].y + 6 || s.x > inside[i - 1].x)));
  say(!wrong.length, `${name}: Tab goes as the eye does: ${all.filter((s) => s.in).map((s) => s.name).join(" > ")}${wrong.length ? `   OUT OF ORDER: ${wrong.map((s) => s.name)}` : ""}`);
  const dark = all.filter((s) => s.in && !s.ring);
  say(!dark.length, `${name}: what has the focus shows it${dark.length ? `: not ${dark.map((s) => s.name)}` : ""}`);
  const off = all.filter((s) => s.in && !s.seen);
  say(!off.length, `${name}: what has the focus is on the screen${off.length ? `: not ${off.map((s) => s.name)}` : ""}`);
  // The browser's own Back leaves the page, as it always did from the welcome; Forward comes back to the very step.
  await p.goBack({ waitUntil: "load" }).catch(() => {});
  const left = await step(p);
  await p.goForward({ waitUntil: "load" }).catch(() => {});
  const back = await at(p, name, 20_000).then(() => true, () => false);
  say(back, `${name}: the browser's Back ${left ? `stays (${left})` : "leaves"}, and Forward comes back to ${back ? "it" : await step(p)}`);
  await p.reload({ waitUntil: "load" });
  say(await at(p, name, 20_000).then(() => true, () => false), `${name}: loaded again, it is still here`);
  await p.waitForTimeout(900);
}
const press = async (name) => {
  const e = p.locator("[data-first-steps]").getByRole("button", { name }).first();
  await e.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(250);
};
await openPurify(v);
await look("prayer"); await press("Amen"); await at(p, "account");
await look("account"); await press("Continue without an account"); await at(p, "background");
await press("Orthodox"); await p.locator("[data-first-steps]").evaluate((e) => e.focus());
await look("background"); await press("Continue"); await at(p, "church");
await press("Orthodox Church in America"); await p.locator("[data-first-steps]").evaluate((e) => e.focus());
await look("church"); await press("I am a priest or deacon"); await at(p, "role");
await look("role"); await press("Priest"); await at(p, "clergyWhere");
await look("clergyWhere"); await press("United States"); await at(p, "clergyJurisdiction");
await look("clergyJurisdiction"); await press("Greek Orthodox Archdiocese"); await at(p, "clergyParish");
await look("clergyParish"); await p.locator("[data-first-steps] input").first().fill("St. Nicholas"); await press("Continue"); await at(p, "intent");
await press("The Gospels"); await p.locator("[data-first-steps]").evaluate((e) => e.focus());
await look("intent"); await press(/^Continue with/); await at(p, "week");
await look("week"); await press("Begin"); await p.waitForURL(/bible\/john\/1/, { timeout: 25_000 }); say(true, "Begin opens day one");
// An empty page between Back and Forward has no storage to read, and says so: it is not the site's.
const errors = v.errors.filter((e) => !/Access is denied for this document/.test(e));
say(!errors.length, `no page error${errors.length ? `: ${errors}` : ""}`);
await b.close();
console.log(failed ? `${failed} failed` : "all as it should be");
process.exitCode = failed ? 1 : 0;
