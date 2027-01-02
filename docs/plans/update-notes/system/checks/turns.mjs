// Every tap in learning by heart, photographed frame by frame: Today's card, then the sheet it opens.
//
//   APP_OUT=<an export's folder> PICS=<where its strips go> node docs/plans/update-notes/system/checks/turns.mjs [on|reduced] [01,16,...]
//
// The app is opened as on his phone, by one made-up reader, and twenty-five taps are made: the words shown and known on Today's
// card; the sheet opened, a card, hiding, one word, showing, knowing, Change; a card of one's own words, two sets and a Father's
// line, each there and back; a verse typed, taken, and back; a line typed and cleared; one taken off and put back; and the sheet
// closed. Each is judged by the gate's own eye (scripts/gate/frames.mjs): a cut, an empty frame and a part that jumps are faults.
// Something drawn for a frame or two and gone is said, for the eye: where a picture travels or a field closes, that is what
// passes by. With motion off a change is made at once, and that is said too. Run it on a quiet machine: a frame that comes late
// reads as a jump.
//
// It found, in January 2027: the card on Today folding in one frame when it was answered (239 px), and the same card doing so
// behind the sheet.

import path from "node:path";
import { pathToFileURL } from "node:url";

import { PICS, TREE, launch, openApp, sleep } from "./lib.mjs";

const from = (file) => import(pathToFileURL(path.join(TREE, file)).href);
const { recordFrames, judgeFrames, stripOf } = await from("scripts/gate/frames.mjs");
const { ensureGate } = await from("scripts/gate/inpage.mjs");

const [mode = "on", only] = process.argv.slice(2);
const STILL = mode === "reduced";
const [W, H] = [434, 964];
const now = Date.parse("2027-01-04T09:00:00-05:00");
const verse = (book, chapter, n, label, before) => ({ kind: "verse", key: `${book}/${chapter}/${n}`, book, chapter, verse: n, label, addedAt: now - before });
const own = { kind: "own", key: "own:abcdefg1234567", text: "Lord, teach me to begin again each morning, and to leave yesterday with You.", addedAt: now - 1000 };
/** What the device keeps: one verse due today, two more, and words of one's own. */
const store = {
  "purify:remember": JSON.stringify({
    entries: { "john/1/5": { box: 2, due: "2027-01-05", at: now } },
    texts: {
      "john/1/5": "The light shines in the darkness, and the darkness hasn’t overcome it.",
      "john/15/5": "I am the vine. You are the branches. He who remains in me and I in him bears much fruit, for apart from me you can do nothing.",
      "matthew/11/28": "“Come to me, all you who labor and are heavily burdened, and I will give you rest.",
      "psalms/50/12": "Create in me a clean heart, O God. Renew a right spirit within me.",
    },
    items: Object.fromEntries([verse("psalms", 50, 12, "Psalm 50:12", 0), verse("john", 15, 5, "John 15:5", 500), own].map((v) => [v.key, v])),
  }),
};

const browser = await launch();
let taps = 0;
let faults = 0;
const errors = [];

/** Today, opened anew, and the hand that taps on it. */
async function today() {
  const { ctx, page, cdp, said } = await openApp(browser, "/", { look: "dark", day: "2027-01-05", time: "09:20", w: W, h: H, top: 47, foot: 34, scale: 1, reduce: STILL, wait: 2800, store });
  await ensureGate(page);
  const at = (selector, n = 0) => page.locator(selector).nth(n);
  const tap = (selector, n = 0) => async () => {
    const box = await at(selector, n).boundingBox();
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + Math.min(box.width / 2, 120), y: box.y + Math.min(box.height / 2, 90) }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const show = async (selector, n = 0) => {
    await at(selector, n).scrollIntoViewIfNeeded();
    await sleep(700);
  };
  const step = async (name, act) => {
    if (only && !only.split(",").some((o) => name.startsWith(o))) {
      await act();
      return sleep(1300);
    }
    const rec = await recordFrames(page, cdp, act, { moves: STILL, width: W, height: H, minMs: 900, stillMs: 450, maxMs: 2600 });
    const seen = await judgeFrames(rec, { motion: STILL ? "reduced" : "on" });
    const passes = (f) => f.kind === "flash" || (STILL && f.kind === "jump");
    const wrong = seen.fails.filter((f) => !passes(f));
    const after = rec.frames.map((_, i) => i).filter((i) => rec.frames[i].t > rec.tapped - 20);
    const ten = after.length <= 10 ? after : Array.from({ length: 10 }, (_, k) => after[Math.round((k * (after.length - 1)) / 9)]);
    await stripOf(rec, ten, path.join(PICS, `${name}.png`)).catch(() => {});
    for (const [n, f] of wrong.entries()) await stripOf(rec, f.frames, path.join(PICS, `${name}-${f.kind}-${n}.png`)).catch(() => {});
    console.log(`${wrong.length ? "NO" : "ok"}  ${name.padEnd(18)} ${seen.frames} frames, answered ${seen.answered} ms`);
    for (const f of wrong) console.log(`      ${f.kind}: ${f.detail}`);
    for (const f of seen.fails.filter(passes)) console.log(`      ${f.kind === "flash" ? "passes by" : "at once"}: ${f.detail.slice(0, 120)}`);
    taps += 1;
    faults += wrong.length;
    return sleep(350);
  };
  const close = async () => {
    errors.push(...said.filter((s) => !/404|net::|not implemented on/.test(s)));
    await ctx.close();
  };
  return { page, at, tap, show, step, close };
}

// Today's own card.
{
  const { tap, show, step, close } = await today();
  await show("[data-learn-card]");
  await step("51-card-show", tap("[data-learn-card] .learn-acts button"));
  await sleep(700);
  await step("52-card-known", tap("[data-learn-card] .learn-acts button", 1));
  await close();
}

// The sheet.
{
  const { page, at, tap, show, step, close } = await today();
  const BACK = "[data-practice] [data-learn-change]";
  const act = (n) => tap("[data-practise-acts] button", n);
  const type = (words) => async () => at("[data-learn-field]").fill(words);
  await show("[data-learn-change]");
  await step("01-open", tap("[data-learn-change]"));
  await page.waitForSelector("[data-learn-choose]");
  await sleep(900);
  await step("02-card", tap('[data-learn-row="verse"]'));
  await step("03-hide", act(0));
  await step("04-word", tap("[data-practice] button.learn-word"));
  if ((await at("[data-practice]").getAttribute("data-practice")) === "asked") await step("05-show", act(0));
  await sleep(600);
  await step("06-known", act(1));
  await step("07-change", tap(BACK));
  for (const [n, name, row, nth] of [
    ["08", "own", '[data-learn-row="own"]', 0],
    ["10", "creed", '[data-learn-set="creed"]', 0],
    ["12", "councils", '[data-learn-set="councils"]', 0],
    ["14", "father", '[data-learn-row="offer"]', 1],
  ]) {
    await show(row, nth);
    await step(`${n}-${name}`, tap(row, nth));
    await step(`${String(+n + 1).padStart(2, "0")}-${name}-back`, tap(BACK));
  }
  await at("[role=dialog] .scrollbar-panel").evaluate((e) => (e.scrollTop = 0));
  await sleep(500);
  await step("16-type-verse", type("john 3:16"));
  await step("17-take-verse", tap('[data-learn-take="verse"]'));
  await step("18-verse-back", tap(BACK));
  await step("20-type-line", type("The fewer the words of prayer, the better it is"));
  await step("21-clear", tap("[data-learn-clear]"));
  await page.evaluate(() => document.activeElement?.blur());
  await sleep(300);
  await show("[data-learn-remove]");
  await step("22-remove", tap("[data-learn-remove]"));
  await step("23-undo", async () => page.locator("[data-undo-bar] button", { hasText: "Undo" }).tap());
  await step("24-close", async () => page.keyboard.press("Escape"));
  await close();
}

await browser.close();
console.log(`${taps} taps, ${faults} faults${errors.length ? `\n${[...new Set(errors)].slice(0, 6).join("\n")}` : ""}`);
console.log(`The strips: ${PICS}`);
process.exit(faults || errors.length ? 1 : 0);
