// The phone's keyboard under every field of a reader's own pages (N12, N13), and under the other sheets that stand on it:
// one rule moves them all (lib/ui/sheetKeyboard.ts).
//
//   APP_OUT=<the app's web folder> node docs/plans/update-notes/own/checks/keyboard.mjs [a word of a name]
//   KEYS=step: in one step, as a phone that reports no slide, and the Android app until build 98. W=, H= another screen, KB= the keys' height on it.
//
// A field is asked for by a finger, and the keys come a tenth of a second later as the Android app brings them since build
// 98: the web view grows shorter in each frame of their slide (patches/@capacitor-community+safe-area, KeyboardSlide), and
// the web view then scrolls the field in use into sight by its own rule. What is drawn is read after every frame:
//
//   - no sheet moves further in a frame than the keys did and its own rising does (225 px in one, until 2027-01-02);
//   - it never turns back;
//   - a field keeps its place in its sheet (it went up under the sheet's head and came back);
//   - when the keys rest, the field and its button stand whole above them. `low` is a tall sheet whose button waits under
//     its fold, as it did before the keys came.
import { launch, openApp, HIS, PICS, sleep } from "../../system/checks/lib.mjs";
import { gatherings, journal } from "./samples.mjs";

const KEYS = Number(process.env.KB ?? 300), STEPS = process.env.KEYS === "step" ? 1 : 18;
const W = Number(process.env.W ?? HIS.w), H = Number(process.env.H ?? HIS.h);
/** A sheet's own rising: its fastest, in px for each ms, and how long it lasts (lib/ui/useDraggableSheet.ts). */
const RISES = 3, RISE_MS = 480;
const only = process.argv[2];
const kept = { "purify:florilegia": JSON.stringify(gatherings()), ...journal() };

const tap = async (page, sel) => {
  const el = typeof sel === "string" ? page.locator(sel).first() : sel;
  await el.waitFor({ timeout: 15000 });
  // In the middle of the screen where it can be: at its foot the tab bar lies over it.
  await el.evaluate((e) => e.scrollIntoView({ block: "center" }));
  await sleep(350);
  const b = await el.boundingBox();
  await page.touchscreen.tap(b.x + b.width / 2, b.y + Math.min(b.height / 2, 30));
};
/** A verse held: its card, with what can be done with it. */
const hold = async (page, cdp, sel) => {
  const el = page.locator(sel).first();
  await el.waitFor({ timeout: 15000 });
  await el.scrollIntoViewIfNeeded();
  await sleep(500);
  const b = await el.boundingBox();
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x + b.width / 2, y: b.y + Math.min(b.height / 2, 30) }] });
  await sleep(700);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await sleep(900);
};
const says = (page, text) => page.locator("button:visible", { hasText: text }).last();

const NAMING = "[data-florilegium-naming] input", NAMED = "[data-florilegium-naming] button[type=submit]";
const NOTE = "[data-line-noting] textarea", NOTED = "[data-line-noting] button[type=submit]";
const gathering = async (p) => { await tap(p, "[data-florilegium-yours] a"); await sleep(1400); };
const CASES = [
  { name: "a gathering begun for a held verse", at: "/bible/john/1/", field: NAMING, done: NAMED, ask: "[role=dialog] [data-florilegium-begin]", way: async (p, c) => {
    await hold(p, c, "#v4");
    await tap(p, says(p, /^Study/));
    await sleep(900);
    await tap(p, says(p, /^Gather/));
    await sleep(900);
  } },
  { name: "a new gathering", at: "/florilegium/", field: NAMING, done: NAMED, ask: "[data-florilegium-begin]" },
  { name: "another name for a gathering", at: "/florilegium/", field: NAMING, done: NAMED, ask: "[data-gathering-rename]", way: async (p) => {
    await gathering(p);
    await tap(p, "[data-gathering-tools] button[aria-haspopup=dialog]");
    await sleep(900);
  } },
  { name: "a note on a line", at: "/florilegium/", field: NOTE, done: NOTED, ask: "[data-line-note]", way: async (p) => {
    await gathering(p);
    await tap(p, "[data-gathering-lines] [data-line-more]");
    await sleep(900);
  } },
  { name: "a page of the journal", at: "/journal/", field: "[data-journal-composer] [data-page-text] textarea", done: "[data-journal-add]", ask: "[data-journal-write]", page: true },
  // The same rule, on pages of others.
  { name: "a name to pray for", at: "/prayers/names/", field: "[role=dialog] input[id$=-name]", done: "[role=dialog] button[type=submit]", ask: "[data-name-add]", low: true },
  { name: "the first color's name", at: "/bible/john/1/", field: "[role=dialog] [data-hl-name]", done: "[role=dialog] [data-hl-name]", ask: "[role=dialog] [data-hl-name]", way: async (p, c) => {
    await hold(p, c, "#v4");
    await tap(p, says(p, /^Name colors/));
    await sleep(900);
  } },
  { name: "another address for letters", at: "/account/security/", field: "#new-email", done: "[role=dialog] button[type=submit]", ask: "#new-email", way: async (p) => {
    await tap(p, p.getByRole("button", { name: /^Email/ }).first());
    await sleep(900);
  } },
];

const b = await launch();
let bad = 0;
for (const c of CASES.filter((x) => !only || x.name.includes(only))) {
  const { page, cdp, ctx } = await openApp(b, c.at, { store: kept, day: "2027-01-02", time: "09:20", w: W, h: H });
  const pic = `${PICS}/keys-${c.name.replace(/\W+/g, "-")}.png`;
  try {
    // The clock runs: the card of a held verse tells the finger's lift from a tap by the time between them (lib/ui/liftGuard.ts).
    await page.clock.setSystemTime(new Date("2027-01-02T09:20:00-05:00"));
    await sleep(1500);
    await c.way?.(page, cdp);
    await page.evaluate(([field, done]) => {
      const frames = (window.__keys = []);
      const t0 = performance.now();
      const drawn = new MessageChannel();
      drawn.port1.onmessage = () => {
        const f = document.querySelector(field), d = document.querySelector(done);
        const r = f?.getBoundingClientRect(), q = d?.getBoundingClientRect();
        const box = f?.closest("[role=dialog]")?.querySelector(".ui-sheet")?.getBoundingClientRect();
        frames.push({ t: performance.now() - t0, high: innerHeight, top: r?.top ?? null, foot: r?.bottom ?? null, done: q?.bottom ?? null, edge: box?.top ?? null, on: !!f && document.activeElement === f });
        if (frames.length < 900) requestAnimationFrame(() => drawn.port2.postMessage(0));
      };
      requestAnimationFrame(() => drawn.port2.postMessage(0));
    }, [c.field, c.done]);
    await tap(page, c.ask);
    // The journal's page is not a sheet: its field takes the keys when it is tapped.
    if (c.page) { await sleep(1300); await tap(page, c.field); }
    await sleep(120);
    for (let i = 1; i <= STEPS; i++) {
      await page.setViewportSize({ width: W, height: Math.round(H - KEYS * (1 - (1 - i / STEPS) ** 3)) });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
    }
    await sleep(20);
    await page.evaluate(() => document.activeElement?.scrollIntoViewIfNeeded?.(true));
    await sleep(1100);
    const frames = await page.evaluate(() => window.__keys);
    await page.screenshot({ path: pic });
    const first = frames.findIndex((f) => f.on);
    const seen = frames.slice(Math.max(0, first)).filter((f) => f.top !== null);
    const end = seen.at(-1);
    const began = frames.find((f) => f.edge !== null)?.t ?? 0;
    const key = seen[0]?.edge === null ? "top" : "edge";
    let jump = 0, jumpAt = "", back = 0, high = Infinity, place = 0;
    seen.forEach((f, i) => {
      high = Math.min(high, f[key]);
      back = Math.max(back, f[key] - high);
      if (key === "edge") place = Math.max(place, Math.abs(f.top - f.edge - (end.top - end.edge)));
      // Until the keys begin the sheet only rises, as every sheet does.
      if (!i || f.high === seen[0].high) return;
      const was = seen[i - 1];
      // What the keys moved in the frame and in the two beside it: the page hears of them a frame late, or of two at once.
      const keys = seen[Math.max(0, i - 2)].high - seen[Math.min(seen.length - 1, i + 1)].high;
      const more = was[key] - f[key] - keys - (f.t - began < RISE_MS ? RISES * (f.t - was.t) : 0);
      if (more > jump) { jump = more; jumpAt = ` (${Math.round(was[key])} to ${Math.round(f[key])} in one frame)`; }
    });
    const shows = end && end.top >= 0 && end.foot <= end.high + 0.5, button = end?.done != null && end.done <= end.high + 0.5;
    const faults = [first < 0 && "never in use", jump > 3 && `jumps ${Math.round(jump)}${jumpAt}`, back > 2 && `turns back by ${Math.round(back)}`, place > 2 && `its field leaves its place by ${Math.round(place)}`, !shows && "the field is not whole above the keys", !button && !c.low && "its button is under the keys"].filter(Boolean);
    if (faults.length) bad++;
    console.log(`${faults.length ? "NO  " : "ok  "} ${c.name}: ${faults.join("; ") || "one movement"} · ${key === "edge" ? `the sheet to ${Math.round(end?.edge)}, ` : ""}the field ${Math.round(end?.top)} to ${Math.round(end?.foot)}, the button ends at ${Math.round(end?.done)}, the keys begin at ${end?.high}`);
    if (process.env.ALL) { let was = null; for (const f of seen) { if (!was || was.edge !== f.edge || was.high !== f.high || was.top !== f.top) console.log(`   ${Math.round(f.t)}  keys ${f.high}  sheet ${Math.round(f.edge)}  field ${Math.round(f.top)} to ${Math.round(f.foot)}  button ${Math.round(f.done)}`); was = f; } }
  } catch (e) {
    bad++;
    console.log(`NO   ${c.name}: ${String(e).split("\n")[0]}`);
    await page.screenshot({ path: pic }).catch(() => {});
  }
  await ctx.close();
}
await b.close();
process.exit(bad ? 1 : 0);
