// The Florilegium used as a reader uses it, on the phones' own export (update notes, N12; build 93 note 19).
//
//   npm run build:android          (writes out/)
//   node scripts/florilegium-walk.mjs [folder for stills] [--only=word]
//
// Each part is a phone of its own, and every control is touched with a finger at its middle:
//   - a line is opened, read where it stands (the verse in sight and lit), given a note, taken out and put back;
//   - a gathering is begun, named, named again and deleted; a whole passage is kept once and not offered again;
//   - a line is gathered from a Father on a doctrine's page, and by a reader who has gathered nothing yet;
//   - a page is begun in a gathering, and a line made into a picture;
//   - Today heads a starter's verse "The Florilegium", and "Your Florilegium" only what the reader gathered.
// What is kept is read back from the phone's own store each time. The rules alone: lib/florilegium/__tests__. Exit 1 when
// anything fails.
import fs from "node:fs";
import path from "node:path";

import { openPhone } from "./mock-check.mjs";
import { go } from "./lib/shell-server.mjs";

const stills = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : null;
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
if (stills) fs.mkdirSync(stills, { recursive: true });

const json = (f) => JSON.parse(fs.readFileSync(path.resolve(f), "utf8"));
const en = json("lib/i18n/messages/en.json");
const starter = json("data/florilegium/starters.json").starters.find((s) => s.id === "magnificat");
const text = (book, chapter, n) => json(`data/bible/${book}/${chapter}.json`).verses.find((v) => v.n === n).text;
const line = (id, name, book, chapter, n, addedAt) => ({ id, addedAt, kind: "scripture", text: text(book, chapter, n), reference: `${name} ${chapter}:${n}`, book, chapter, verse: n });
/** The Song of the Theotokos as Keep writes it (lib/florilegium/starters.ts, starterItems). */
const SONG = { id: "walk-song", title: en["study.florilegium.starter.magnificat"], description: "Luke 1:46-55", createdAt: 100, updatedAt: 100, items: [...starter.lines].reverse().map((l, i) => line(`walk-song-${l.verse}`, "Luke", starter.book, starter.chapter, l.verse, 100 + i)) };
/** And one of the reader's own: three verses from three books. */
const LIGHT = { id: "walk-own", title: "On the light", createdAt: 200, updatedAt: 200, items: [line("walk-1", "John", "john", 1, 5, 203), line("walk-2", "Psalm", "psalms", 26, 1, 202), line("walk-3", "Matthew", "matthew", 5, 14, 201)] };

let failed = 0;
let passed = 0;
const PARTS = [];
/** One part of the walk: a phone, what it keeps at the start, and what is done. It answers with what it saw. */
const part = (name, kept, act) => PARTS.push({ name, kept, act });

async function phone(kept) {
  const opened = await openPhone({ scale: 1 });
  const { page, ctx } = opened;
  // Once, and not on every page opened afresh: what the walk gathers stays gathered.
  await ctx.addInitScript((was) => {
    if (localStorage.getItem("walk:begun")) return;
    localStorage.setItem("walk:begun", "1");
    localStorage.setItem("purify:florilegia", was);
  }, JSON.stringify(kept));
  // The faces are on the website and not in the apps: answered from this checkout, so nothing leaves the machine.
  await ctx.route("https://purifyapp.net/covers/**", (route) => {
    const file = path.resolve("public", decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ""));
    if (!file.startsWith(path.resolve("public", "covers")) || !fs.existsSync(file)) return route.abort();
    return route.fulfill({ status: 200, contentType: file.endsWith(".avif") ? "image/avif" : "image/jpeg", body: fs.readFileSync(file) });
  });
  const cdp = await ctx.newCDPSession(page);
  const finger = async (x, y, ms = 40) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await page.waitForTimeout(ms);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const p = {
    ...opened,
    see: (css, ms = 9000) => page.waitForSelector(css, { timeout: ms }),
    gone: (css, ms = 6000) => page.waitForSelector(css, { state: "detached", timeout: ms }),
    wait: (ms) => page.waitForTimeout(ms),
    /** A finger on the middle of what is drawn and not covered. */
    tap: async (css) => {
      const el = page.locator(css).first();
      await el.waitFor({ state: "visible", timeout: 9000 });
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(420);
      const at = await el.evaluate((e) => {
        const r = e.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 60);
        const top = document.elementFromPoint(x, y);
        return { x, y, covered: !(top && (e.contains(top) || top.contains(e) || top.closest("a,button") === e)) ? (top?.outerHTML ?? "nothing").slice(0, 120) : null, small: Math.min(r.width, r.height) };
      });
      if (at.covered) throw new Error(`${css} is covered by ${at.covered}`);
      await finger(at.x, at.y);
      await page.waitForTimeout(520);
    },
    type: async (css, words) => page.locator(css).first().fill(words),
    text: (css) => page.evaluate((c) => (document.querySelector(c)?.textContent ?? "").replace(/\s+/g, " ").trim(), css),
    count: (css) => page.locator(css).count(),
    kept: () => page.evaluate(() => JSON.parse(localStorage.getItem("purify:florilegia") ?? "[]")),
    path: () => page.evaluate(() => location.pathname.replace(/\/+$/, "") + location.search + location.hash),
    open: async (to, css) => { await page.goto("about:blank"); await go(page, to); await page.waitForSelector(css, { timeout: 20000 }); await page.waitForTimeout(700); },
    still: (name) => (stills ? page.screenshot({ path: path.join(stills, `${name}.png`) }) : null),
  };
  return p;
}
const must = (true_, why) => { if (!true_) throw new Error(why); };
const GATHERING = "/florilegium/gathering/?g=walk-own";

part("a verse in a passage opens the Bible at that verse, in sight and lit", [SONG], async (p) => {
  await p.open("/florilegium/gathering/?g=walk-song", '[data-gathered-line="passage"]');
  must((await p.count("[data-gathered-line]")) === 1, "its ten verses are not one passage");
  await p.tap('[data-gathered-verse="53"] button');
  await p.see('[data-line-tools="scripture"]');
  await p.still("verse-tools");
  await p.tap('[role="dialog"] [data-line-source]');
  await p.page.waitForFunction(() => location.pathname.replace(/\/+$/, "") === "/bible/luke/1", null, { timeout: 15000 });
  // The moment it is lit: the Bible's page lights the verse it lands on for two seconds.
  await p.page.waitForFunction(() => document.getElementById("v53")?.getAttribute("data-focus") === "true", null, { timeout: 8000 }).catch(() => { throw new Error("verse 53 was never lit"); });
  await p.wait(900);
  const at = await p.page.evaluate(() => {
    const standing = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && +s.opacity > 0; };
    let roof = 0, floor = innerHeight;
    for (const e of document.querySelectorAll("[data-screen-edge]")) if (standing(e)) { const r = e.getBoundingClientRect(); if (e.dataset.screenEdge === "top") roof = Math.max(roof, r.bottom); else floor = Math.min(floor, r.top); }
    const r = document.getElementById("v53").getBoundingClientRect();
    return { hash: location.hash, top: Math.round(r.top), bottom: Math.round(r.bottom), roof, floor, down: scrollY };
  });
  await p.still("verse-opened");
  must(at.hash === "#v53", `the address ends "${at.hash}"`);
  must(at.top >= at.roof && at.bottom <= at.floor && at.down > 200, `verse 53 stands ${at.top} to ${at.bottom} and the page shows ${at.roof} to ${at.floor}`);
  return `verse 53 stands ${at.top} to ${at.bottom}, between ${Math.round(at.roof)} and ${Math.round(at.floor)}`;
});

part("a note is written beside a line, kept, and opens again with its words", [LIGHT], async (p) => {
  await p.open(GATHERING, "[data-gathered-line]");
  await p.tap("[data-line-more]");
  await p.tap("[data-line-note]");
  await p.see("[data-line-noting] textarea");
  await p.type("[data-line-noting] textarea", "Read at Pascha.");
  await p.still("noting");
  await p.tap("[data-line-noting] button[type=submit]");
  await p.gone("[data-line-noting]");
  must((await p.text("[data-gathered-note]")).includes("Read at Pascha."), "the note is not in the card");
  must((await p.kept())[0].items[0].note === "Read at Pascha.", "the phone did not keep it");
  await p.tap("[data-gathered-note]");
  must((await p.page.locator("[data-line-noting] textarea").inputValue()) === "Read at Pascha.", "it does not open with its words");
  return "written, kept, opened again";
});

part("a line taken out goes, and comes back to its place at Undo", [LIGHT], async (p) => {
  await p.open(GATHERING, "[data-gathered-line]");
  await p.page.locator("[data-line-more]").nth(1).scrollIntoViewIfNeeded();
  await p.tap('[data-card="walk-2"] [data-line-more]');
  await p.tap("[data-line-remove]");
  await p.gone('[data-card="walk-2"]');
  must((await p.kept())[0].items.length === 2, "the phone still keeps it");
  await p.still("removed");
  await p.page.getByRole("button", { name: en["common.undo"] ?? "Undo" }).first().tap();
  await p.see('[data-card="walk-2"]');
  const ids = (await p.kept())[0].items.map((i) => i.id).join(" ");
  must(ids === "walk-1 walk-2 walk-3", `they came back as ${ids}`);
  return "gone, and back in the middle";
});

part("a gathering is begun, named, named again and deleted", [LIGHT], async (p) => {
  await p.open("/florilegium/", "[data-florilegium-yours]");
  await p.tap("[data-florilegium-begin]");
  await p.type("[data-florilegium-naming] input", "For the fast");
  await p.tap("[data-florilegium-naming] button[type=submit]");
  await p.gone("[data-florilegium-naming]");
  const made = (await p.kept()).find((f) => f.title === "For the fast");
  must(made, "the phone did not keep it");
  await p.still("begun");
  await p.tap(`[data-gathering="${made.id}"]`);
  await p.see(`[data-gathering-page="${made.id}"]`);
  await p.wait(700);
  must(await p.count("[data-florilegium-how]"), "an empty gathering does not say where a line is gathered from");
  await p.tap("[data-gathering-more]");
  await p.tap("[data-gathering-rename]");
  await p.type("[data-florilegium-naming] input", "For Great Lent");
  await p.tap("[data-florilegium-naming] button[type=submit]");
  await p.gone("[data-florilegium-naming]");
  must((await p.text("#florilegium-title")) === "For Great Lent", "its page keeps the old name");
  await p.tap("[data-gathering-more]");
  await p.tap("[data-gathering-delete]");
  await p.page.locator('[role="alertdialog"] button, [role="dialog"] button').filter({ hasText: en["common.delete"] }).last().tap();
  await p.see("[data-florilegium-yours]");
  await p.wait(700);
  must(!(await p.kept()).some((f) => f.id === made.id) && !(await p.count(`[data-gathering="${made.id}"]`)), "it is still there");
  return "begun, renamed, deleted";
});

part("a whole passage is kept, wears its own picture, and is not offered again", [LIGHT], async (p) => {
  await p.open("/florilegium/", "[data-florilegium-starters]");
  must(await p.count('[data-starter="magnificat"]'), "it is not offered");
  await p.tap('[data-starter="magnificat"]');
  await p.see("[data-starter-keep]");
  await p.wait(700);
  await p.still("passage");
  await p.tap("[data-starter-keep]");
  await p.see("[data-starter-kept]");
  const kept = (await p.kept()).find((f) => f.title === SONG.title);
  must(kept?.items.length === SONG.items.length, `the phone keeps ${kept?.items.length ?? 0} of its ${SONG.items.length} verses`);
  await p.still("passage-kept");
  await p.page.evaluate(() => history.back());
  await p.see(`[data-gathering="${kept.id}"]`);
  await p.wait(700);
  must((await p.count(`[data-gathering="${kept.id}"] [data-gathering-picture="1"] img`)) === 1, "its tile has not one picture");
  must(!(await p.count('[data-starter="magnificat"]')), "it is offered a second time");
  return `${kept.items.length} verses, one picture`;
});

part("a Father's line is gathered from a doctrine, and stands first in its gathering", [LIGHT], async (p) => {
  await p.open("/theology/essence-energies/read/", "[data-part-segments]");
  const parts = await p.count("[data-part-segments] li button");
  for (let n = 0; n < parts; n++) {
    if (await p.page.evaluate(() => [...document.querySelectorAll("[data-gather]")].some((e) => e.getBoundingClientRect().width > 0))) break;
    await p.page.locator("[data-part-segments] li button").nth(n).tap();
    await p.wait(800);
  }
  await p.tap("[data-gather]:visible");
  await p.see("[data-gather-into]");
  await p.still("picker");
  await p.tap('[data-gather-row="walk-own"]');
  await p.gone("[data-gather-into]");
  const first = (await p.kept())[0].items[0];
  must(first.kind === "father" && first.text.length > 20, "the phone did not keep a Father's line");
  await p.open(GATHERING, "[data-gathered-line]");
  must((await p.count('[data-gathering-lines] > li:first-child [data-gathered-line="father"]')) === 1, "it does not stand first");
  await p.still("gathered");
  return `${first.author}, ${first.work ?? "no work"}`;
});

part("a reader with nothing yet gathers the line they are given", [], async (p) => {
  await p.open("/florilegium/", "[data-florilegium-hub]");
  await p.still("nothing-yet");
  await p.tap("[data-gather]");
  await p.see('[role="dialog"] input');
  await p.type('[role="dialog"] input', "For Pascha");
  await p.page.locator('[role="dialog"] button[type=submit]').tap();
  await p.gone('[role="dialog"]');
  const kept = await p.kept();
  must(kept.length === 1 && kept[0].title === "For Pascha" && kept[0].items.length === 1, "the phone did not keep it");
  await p.see("[data-florilegium-yours]");
  return `${kept[0].items[0].author} in ${kept[0].title}`;
});

part("a page is begun in a gathering, and a line becomes a picture", [LIGHT], async (p) => {
  await p.open(GATHERING, "[data-gathered-line]");
  await p.tap("[data-line-more]");
  await p.tap("[data-line-share]");
  await p.page.waitForFunction(() => [...document.querySelectorAll('[role="dialog"]')].some((d) => d.querySelector("canvas, img")), null, { timeout: 12000 });
  await p.wait(900);
  await p.still("picture");
  await p.open(GATHERING, "[data-gathered-line]");
  await p.tap("[data-gathering-write]");
  await p.page.waitForFunction(() => /^\/journal/.test(location.pathname), null, { timeout: 12000 });
  await p.wait(900);
  await p.still("page");
  must((await p.page.evaluate(() => document.body.innerText)).includes("On the light"), "the journal does not say which gathering");
  return await p.path();
});

const today = (kind, heading, gathering) => async (p) => {
  await p.open("/", "[data-florilegium-line]");
  const card = await p.page.evaluate(() => {
    const el = document.querySelector("[data-florilegium-line]");
    el.scrollIntoView({ block: "center", behavior: "instant" });
    return { kind: el.dataset.florilegiumLine, all: el.textContent.replace(/\s+/g, " "), to: [...el.querySelectorAll("a")].map((a) => a.getAttribute("href")) };
  });
  await p.wait(500);
  await p.still(`today-${kind}`);
  must(card.kind === kind, `the card says it is "${card.kind}"`);
  must(card.all.startsWith(heading), `it is headed "${card.all.slice(0, 40)}"`);
  if (kind === "starter") must(!card.all.includes(en["community.yourFlorilegium"]), "it calls a starter's verse the reader's own");
  must(card.all.includes(gathering), `it does not name "${gathering}"`);
  must(card.to.some((h) => /#v\d+$/.test(h)), "its source opens no verse");
  return card.all.slice(0, 70);
};
part("Today, a passage kept and nothing else gathered: headed The Florilegium", [SONG], today("starter", en["study.florilegium.title"], SONG.title));
part("Today, once a line of their own is gathered: theirs, under Your Florilegium", [SONG, LIGHT], today("own", en["community.yourFlorilegium"], LIGHT.title));

const jobs = PARTS.filter((x) => !only || x.name.includes(only));
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let job; (job = jobs.shift()); ) {
      const p = await phone(job.kept);
      try {
        const saw = await job.act(p);
        passed += 1;
        console.log(`ok    ${job.name}  (${saw})`);
      } catch (e) {
        failed += 1;
        await p.still(`FAILED-${failed}`);
        console.log(`FAIL  ${job.name}\n        ${String(e.message ?? e).split("\n")[0]}`);
      }
      await p.browser.close();
    }
  }),
);
console.log(`\n${passed} as they should be; ${failed} not`);
process.exit(failed ? 1 : 0);
