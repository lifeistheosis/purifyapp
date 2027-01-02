// What a reader does in Talk together, done on the app's own export with a finger, at his phone's size: each step says what it found.
//   APP_TREE=… APP_OUT=<an export> PICS=<folder> node walk.mjs [part,part]
// The made-up Community keeps what is done in it (sample.mjs, living). Nothing is sent anywhere.
//   WORN=1/3 node walk.mjs : and each state it stops at (an open menu, a page to edit on, a refused answer …) held to the design's own checker, with pixels, in that third of the 22 looks.
import { launch, openApp, sleep, PICS, TREE } from "../../../system/checks/lib.mjs"; import { living, DAY, NOW, ID } from "./sample.mjs";
const { checkMock, EVERY } = process.env.WORN ? await import(`${TREE}/scripts/mock-check.mjs`) : {}; const [part = 1, parts = 1] = (process.env.WORN ?? "").split("/").map(Number); const LOOKS = EVERY?.filter((_, i) => i < 2 || i % parts === part - 1); let words = 0;
const only = process.argv[2]?.split(","); const b = await launch(); let bad = 0; const lines = [];
const say = (part, ok, what, more = "") => { if (!ok) bad++; lines.push(`${ok ? "ok  " : "FAIL"} ${part}: ${what}${more ? ` (${more})` : ""}`); };

async function start(to, o = {}, sampleOf = {}) {
  const live = living(NOW, sampleOf); const a = await openApp(b, to, { day: DAY, time: "09:20", answers: live.answers, scale: 1, wait: 2600, ...o });
  // The day is held still by the check; its seconds go on from here.
  const run = () => a.page.evaluate(() => { const t = Date.now(), from = performance.now(); Date.now = () => t + performance.now() - from; }); await run();
  const { page, cdp } = a;
  const at = (q, arg) => page.evaluate(([q, arg]) => { const seen = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; const all = [...document.querySelectorAll(q)].filter(seen); const e = arg === undefined ? all[0] : typeof arg === "number" ? all[arg] : all.find((e) => (e.getAttribute("aria-label") ?? "").trim() === arg || (e.textContent ?? "").replace(/\s+/g, " ").trim() === arg); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, bottom: r.bottom, w: r.width, h: r.height }; }, [q, arg]);
  const tapAt = async (p) => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] }); await sleep(45); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); };
  const tap = async (q, arg, wait = 700) => { const p = await at(q, arg); if (!p) throw new Error(`nothing is ${q}${arg === undefined ? "" : ` "${arg}"`}`); await tapAt(p); await sleep(wait); return p; };
  /** A finger drawn up by `dy` pixels, as a thumb does it. */
  const drag = async (dy, ms = 260) => { const x = 217, y0 = dy > 0 ? 700 : 300, n = 14; await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0 }] }); for (let i = 1; i <= n; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y0 - (dy * i) / n }] }); await sleep(ms / n); } await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(700); };
  const text = (q) => page.evaluate((q) => { const e = [...document.querySelectorAll(q)].find((e) => e.getClientRects().length); return e ? (e.innerText ?? e.textContent ?? "").replace(/\s+/g, " ").trim() : null; }, q);
  const path = () => page.evaluate(() => location.pathname + location.search + location.hash);
  const bars = () => page.evaluate(() => document.body.getAttribute("data-bars-away"));
  /** `again`: the checker turns the page round, and an open menu closes by itself then; this opens it once more. */
  const pic = async (n, again) => {
    if (!LOOKS) return page.screenshot({ path: `${PICS}/w-${n}.png` });
    const { failures, unmeasured } = await checkMock(page, "body", { palettes: LOOKS, pixels: true }); words++;
    // A small menu is placed by measuring the button it opened from, and closes before the page could turn round: in Arabic it is measured there (the gate's walk, section 49).
    for (const f of failures.filter((f) => f.check !== "mirror" || !["candle", "menu"].includes(n))) say("worn", false, `${n}, ${f.palette}: ${f.check}`, `${f.what}: ${f.detail}`); if (unmeasured.length && !["candle", "menu"].includes(n)) say("worn", false, `${n}: not measured`, unmeasured.slice(0, 3).join("; "));
    await again?.();
  };
  return { ...a, live, at, tap, tapAt, drag, text, path, bars, pic };
}
const card = (id) => `article[data-post="${id}"]`;
const back = `[data-back-bar] button`;

/** Reply on the last answer of the thread, the keyboard coming after the tap. */
async function theLast(w, keys, phone) {
  const n = phone === "iPhone" ? "keys" : "toone", last = () => w.page.evaluate(() => { const r = [...document.querySelectorAll("[data-post-page] .reply-row")].at(-1).getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; });
  await w.page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })); await sleep(500); const was = await last();
  await w.tapAt(await w.page.evaluate(() => { const e = [...document.querySelectorAll("[data-post-page] .reply-row")].at(-1).querySelector(".post-actions > :last-child"), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })); await sleep(120); await keys(); await sleep(900);
  const now = await last(), bar = await w.at(".reply-bar"); say(n, was.bottom > bar.top && now.bottom <= bar.top && now.bottom > bar.top - 40, `${phone}: the answer being answered stays in sight over the field`, `its end ${Math.round(was.bottom)}, then ${Math.round(now.bottom)} over ${Math.round(bar.top)}`);
  say(n, (await w.page.evaluate(() => document.querySelector(".reply-field").value)).startsWith("@"), `${phone}: and its writer is named in the field`);
  await w.page.keyboard.type("Thank you.", { delay: 4 }); await w.tap("[data-reply-box] button[type=submit]", undefined, 1300); const sent = await last(), foot = await w.at(".reply-bar"); say(n, sent.bottom <= foot.top && sent.bottom > foot.top - 60, `${phone}: what is sent lands over the field`, `${Math.round(sent.bottom)} over ${Math.round(foot.top)}`);
}

const PARTS = {
  // ── A card into its page, and back to the same place
  async open(n) {
    const w = await start("/community/"); await w.drag(520); await w.drag(420);
    const went = await w.bars(); say(n, went === "all", "the bars step aside as the reader reads on", String(went));
    const before = await w.at(card(ID.short)); await w.tapAt({ x: before.x, y: before.top + before.h * 0.45 }); await sleep(900);
    say(n, (await w.path()).includes(`?post=${ID.short}`), "the card's own ground opens the post", await w.path());
    say(n, (await w.page.evaluate(() => scrollY)) === 0, "its page begins at the top"); say(n, (await w.bars()) === null, "with the bars in sight");
    say(n, await w.page.evaluate(() => document.querySelector("[data-community]").hidden), "the feed is out of sight under it");
    say(n, (await w.text("[data-post-page]")).includes("My first week here"), "the post is whole on it"); await w.tap(back, undefined, 1100);
    const after = await w.at(card(ID.short)); say(n, Math.abs(after.top - before.top) <= 1, "Back gives the card where the thumb was", `${Math.round(before.top)} then ${Math.round(after.top)}`);
    say(n, (await w.bars()) === null, "and the bars stand"); say(n, !(await w.path()).includes("post="), "the address is the feed's", await w.path());
    await w.tapAt({ x: after.x, y: after.top + after.h * 0.45 }); await sleep(800); await w.page.evaluate(() => history.back()); await sleep(900);
    const again = await w.at(card(ID.short)); say(n, Math.abs(again.top - before.top) <= 1, "the phone's own Back too", `${Math.round(again.top)}`); return w;
  },
  // ── Like, candle, and what the two places say of one post
  async marks(n) {
    const w = await start("/community/"); const like = async (root) => w.page.evaluate((root) => document.querySelector(`${root} [data-act="like"], ${root} .post-actions button`)?.innerText.trim(), root);
    await w.page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), card(ID.short)); await sleep(300);
    say(n, (await like(card(ID.short))) === "6", "six likes stand on the card", await like(card(ID.short))); await w.tap(`${card(ID.short)} .post-actions button`, 0, 500);
    say(n, !(await w.path()).includes("post="), "a like on the card opens nothing"); say(n, (await like(card(ID.short))) === "7", "it says seven at once", await like(card(ID.short)));
    await w.tap(`${card(ID.short)} .post-open`, undefined, 900); say(n, (await like("[data-post-page]")) === "7", "its page says seven", await like("[data-post-page]"));
    await w.tap("[data-post-page] .post-actions button", 0, 500); say(n, (await like("[data-post-page]")) === "6", "taken back there", await like("[data-post-page]")); await w.tap(back, undefined, 900);
    say(n, (await like(card(ID.short))) === "6", "the card says six", await like(card(ID.short))); say(n, w.live.log.filter((l) => l.to.endsWith("/reactions")).length === 2, "two presses, two writes");
    const candle = () => w.tap(`${card(ID.short)} .post-actions button`, 1, 700); await candle(); await w.pic("candle", candle); const choice = await w.at("[data-response-tray] button", 0); say(n, Boolean(choice), "the candle offers its three"); await w.tap("[data-response-tray] button", 0, 500);
    say(n, w.live.log.at(-1)?.kind === "amen" && w.live.log.at(-1)?.on === true, "Amen is given", JSON.stringify(w.live.log.at(-1) ?? null)); return w;
  },
  // ── A small menu open: a tap beside it puts it away and does no more, though what it lands on is a link
  async away(n) {
    const w = await start("/community/"); await w.page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), card(ID.short)); await sleep(300);
    for (const [what, opener, menu] of [["the candle's choices", `${card(ID.short)} [data-response-candle]`, "[data-response-tray]"], ["its menu", `${card(ID.short)} button[aria-haspopup]`, "[role=menu]"]]) {
      // On the card's own ground, by its words, clear of the writer's name (a profile) and of the menu itself.
      await w.tap(opener, undefined, 500); const there = await w.at(menu), c = await w.at(`${card(ID.short)} .post-actions`), beside = { x: 380, y: c.y }; await w.tapAt(beside); await sleep(700);
      say(n, Boolean(there) && !(await w.at(menu)) && !(await w.path()).includes("post="), `a tap beside ${what} puts them away, and opens nothing`, await w.path()); await w.tapAt(beside); await sleep(900); say(n, (await w.path()).includes("post="), "and the next one opens the post", await w.path()); await w.tap(back, undefined, 1000);
    }
    await w.tap(`${card(ID.short)} [data-response-candle]`, undefined, 500); await w.tap("[data-tab-bar] a", 0, 1200); say(n, !(await w.path()).startsWith("/community"), "the tab bar still goes where it says", await w.path()); return w;
  },
  // ── An answer, with the field held at the foot
  async answer(n) {
    const w = await start(`/community/`); await w.page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), card(ID.short)); await sleep(300); await w.tap(`${card(ID.short)} .post-open`, undefined, 900);
    const was = await w.page.evaluate(() => document.querySelectorAll("[data-post-page] .reply-row").length); await w.tap("[data-reply-box] textarea", undefined, 400); say(n, await w.page.evaluate(() => document.activeElement?.tagName === "TEXTAREA"), "a tap in the field has the caret in it");
    await w.page.keyboard.type("Welcome, Philip. Come and sit with us.", { delay: 12 }); await sleep(200); await w.pic("answer"); await w.tap("[data-reply-box] button[type=submit]", undefined, 900);
    say(n, w.live.log.some((l) => l.to.endsWith("/replies") && l.body === "Welcome, Philip. Come and sit with us."), "the answer is sent"); const now = await w.page.evaluate(() => document.querySelectorAll("[data-post-page] .reply-row").length); say(n, now === was + 1, "it stands in the thread", `${was} then ${now}`);
    say(n, (await w.page.evaluate(() => document.querySelector("[data-reply-box] textarea").value)) === "", "the field is empty again"); await w.pic("answered"); await w.tap(back, undefined, 900);
    const counts = await w.page.evaluate((q) => [...document.querySelectorAll(`${q} .post-actions button`)].map((e) => e.innerText.trim()), card(ID.short)); say(n, counts.at(-1) === "4", "the card counts four replies", counts.join(" ")); return w;
  },
  // ── One's own post: edited, then deleted
  async own(n) {
    const w = await start("/community/"); await w.page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), card(ID.mine)); await sleep(300);
    const menu = () => w.tap(`${card(ID.mine)} button[aria-haspopup]`, undefined, 500); await menu(); await w.pic("menu", menu); await w.tap("[role=menuitem]", "Edit", 900); await w.pic("edit"); say(n, !(await w.path()).includes("post="), "its menu opens nothing else");
    const title = await w.at("[data-write] input, [data-write-layer] input, [role=dialog] input"); say(n, Boolean(title), "the words are open to be changed"); if (!title) return w;
    await w.tapAt(title); await sleep(200); await w.page.keyboard.press("End"); await w.page.keyboard.type(" and at home", { delay: 10 }); await w.tap("[role=dialog] button", "Save", 1000);
    say(n, (await w.text(card(ID.mine))).includes("The Hours at work and at home"), "the card says what was saved", (await w.text(card(ID.mine)))?.slice(0, 70)); say(n, (await w.text(card(ID.mine))).includes("edited"), "and that it was edited");
    await w.tap(`${card(ID.mine)} button[aria-haspopup]`, undefined, 500); await w.tap("[role=menuitem]", "Delete", 700); await w.pic("delete"); await w.tap("[role=dialog] button, [role=alertdialog] button", "Delete", 1100);
    say(n, /Removed by its author/.test((await w.text(card(ID.mine))) ?? ""), "deleted after five had answered, it says so and keeps their answers", await w.text(card(ID.mine))); say(n, w.live.log.some((l) => l.do === "DELETE" && l.to.endsWith(ID.mine)), "the server has it"); await w.pic("removed"); return w;
  },
  // ── Somebody else's: report, mute, block
  async others(n) {
    const w = await start("/community/"); await w.page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), card(ID.short)); await sleep(300);
    await w.tap(`${card(ID.short)} button[aria-haspopup]`, undefined, 500); const items = await w.page.evaluate(() => [...document.querySelectorAll("[role=menuitem]")].map((e) => e.innerText.trim())); say(n, items.length >= 3, "its menu", items.join(", "));
    await w.tap("[role=menuitem]", items.find((i) => /report/i.test(i)), 800); await w.pic("report"); say(n, w.live.log.some((l) => l.to.endsWith("/report") && l.postId === ID.short), "Report is sent"); await w.tap(`${card(ID.short)} button[aria-haspopup]`, undefined, 500); say(n, Boolean(await w.at("[role=menuitem]", "Reported")), "and the menu says Reported"); await w.tap("[role=menuitem]", "Block", 700); await w.pic("block"); say(n, Boolean(await w.at("[role=dialog], [role=alertdialog]")), "Block asks first"); return w;
  },
  // ── The chips
  async chips(n) {
    const w = await start("/community/"); const posts = () => w.page.evaluate(() => [...document.querySelectorAll("article[data-post], a[data-post]")].filter((e) => e.getClientRects().length).map((e) => e.dataset.post));
    const all = (await posts()).length; await w.tap("button", "Ask a Priest", 900); await w.pic("ask"); const asks = await posts(); say(n, asks.length === 2, "Ask a Priest has its two questions", String(asks.length)); say(n, (await w.text("[data-composer]")).includes("question") || (await w.text("[data-composer]")).includes("Ask"), "and the field asks for one", await w.text("[data-composer]"));
    await w.tap("button", "Discussion", 900); const talk = await posts(); say(n, !talk.includes(ID.verse) && !talk.includes(ID.feast), "Discussion leaves out the verse and the saint", String(talk.length)); await w.tap("button", "Discussion", 900); say(n, (await posts()).length === all, "a second tap is All again", `${all} then ${(await posts()).length}`);
    await w.page.evaluate(() => [...document.querySelectorAll("button")].find((e) => e.textContent.trim() === "Following")?.scrollIntoView({ inline: "center" })); await sleep(300); await w.tap("button", "Following", 900); await w.pic("following"); return w;
  },
  // ── From outside: a notice's address, a shared link, one that is gone
  async links(n) {
    const w = await start(`/community/?post=${ID.question}`); say(n, (await w.text("[data-post-page]")).includes("My first visit on Sunday"), "a link opens the post's page"); await w.tap(back, undefined, 1000); say(n, (await w.path()) === "/", "its Back is where they came from", await w.path()); await w.ctx.close();
    // Nothing behind it: the app opened on the post itself.
    const c = await start(`/community/?post=${ID.question}`, { cold: true }); await c.tap(back, undefined, 1400); say(n, Boolean(await c.at("[data-composer]")) && !(await c.path()).includes("post="), "opened cold, its Back is the feed", await c.path()); await c.ctx.close();
    const g = await start(`/community/?post=51a2d1e5-0000-4000-8000-000000000999`); say(n, /not here|removed|gone|no longer|isn.t|deleted/i.test((await g.text("[data-post-page]")) ?? ""), "one that is gone says so", await g.text("[data-post-page]")); await g.pic("gone"); await g.ctx.close();
    const o = await start(`/community/#post-${ID.long}`); await sleep(400); say(n, (await o.path()).includes(`?post=${ID.long}`), "an old address (#post-) opens its page", await o.path()); return o;
  },
  // ── No account
  async out(n) {
    const w = await start("/community/", { reader: null }); await w.pic("out"); say(n, Boolean(await w.at("a[href^='/signin']")), "signed out, the field's place says how to write"); say(n, Boolean(await w.at(card(ID.short))) || Boolean(await w.at(card(ID.question))), "and everything can be read");
    await w.page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), card(ID.question)); await sleep(300); await w.tap(`${card(ID.question)} .post-open`, undefined, 900); await w.pic("out-post"); say(n, Boolean(await w.at("[data-post-page] a[href^='/signin'], .reply-bar a[href^='/signin']")), "on a post's page too"); return w;
  },
  // ── The line is down, and comes back
  async down(n) {
    const live = living(NOW); let down = true; const posts = live.answers["/api/community/posts"]; const answers = { ...live.answers, "/api/community/posts": (u, q) => (down ? { __status: 0 } : posts(u, q)) };
    const w = await start("/community/", { answers }); await w.pic("down"); say(n, Boolean(await w.at("button", "Try again")), "with no line it says so, and offers Try again"); down = false; await w.tap("button", "Try again", 1200); say(n, Boolean(await w.at(card(ID.question))), "and the feed comes"); return w;
  },
  // ── The keyboard: on Android the window is as tall as what it leaves, on an iPhone it lies over the page
  async keys(n) {
    const w = await start(`/community/?post=${ID.question}`); const bar = () => w.at("[data-reply-box]"), rest = await bar(); await w.tap(".reply-field", undefined, 150); await w.page.setViewportSize({ width: 434, height: 628 }); await sleep(600);
    const up = await bar(); say(n, Math.abs(628 - up.bottom - 8) <= 2, "Android: the field stands on the keyboard", `${Math.round(628 - up.bottom)} over it`); say(n, !(await w.at("[data-tab-bar]")), "the tab bar is away for it");
    await w.page.keyboard.type("Thank you, all of you. I will come early and stand where I can see, and I will look for the green scarf by the candles.", { delay: 4 }); await sleep(250); const tall = await bar(); say(n, tall.h > up.h + 20 && Math.abs(tall.bottom - up.bottom) <= 1, "the field grows upward with the words", `${Math.round(up.h)} then ${Math.round(tall.h)}`); await w.pic("keys-android");
    await w.tap("[data-reply-box] button[type=submit]", undefined, 1100); const last = await w.page.evaluate(() => [...document.querySelectorAll("[data-post-page] .reply-row")].at(-1).getBoundingClientRect().bottom), low = await w.at(".reply-bar"); say(n, last <= low.top + 1 && Math.abs(low.bottom - 628) <= 1, "sent, the answer is seen over the field, and the field is still on the keyboard", `${Math.round(last)} over ${Math.round(low.top)}, its foot at ${Math.round(low.bottom)} of 628`); say(n, await w.page.evaluate(() => document.activeElement?.classList.contains("reply-field")), "the keyboard stays for the next words"); await w.pic("keys-sent");
    await w.page.setViewportSize({ width: 434, height: 964 }); await sleep(700); const down = await bar(); say(n, Math.abs(down.bottom - rest.bottom) <= 1, "the keyboard gone, the field is where it was", `${Math.round(rest.bottom)} then ${Math.round(down.bottom)}`); await w.ctx.close();
    // An iPhone: a visual viewport of its own, which a headless browser has not.
    const i = await start(`/community/?post=${ID.question}`, { before: (ctx) => ctx.addInitScript(() => { const v = new EventTarget(); Object.assign(v, { width: 434, height: 964, offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, scale: 1 }); Object.defineProperty(window, "visualViewport", { value: v, configurable: true }); window.__keys = (h) => { v.height = 964 - h; v.dispatchEvent(new Event("resize")); }; }) });
    await i.tap(".reply-field", undefined, 150); await i.page.evaluate(() => window.__keys(336)); await sleep(500); const over = await i.at("[data-reply-box]"); say(n, Math.abs(628 - over.bottom - 8) <= 2, "iPhone: the field stands on the keyboard too", `${Math.round(628 - over.bottom)} over it`); await i.pic("keys-iphone"); await i.page.evaluate(() => window.__keys(0)); await sleep(300); await theLast(i, () => i.page.evaluate(() => window.__keys(336)), "iPhone"); return i;
  },
  // ── Reply on the last answer: it stays in sight over the field as the keyboard comes, and what is sent lands over it
  async toone(n) {
    const w = await start(`/community/?post=${ID.question}`); await theLast(w, () => w.page.setViewportSize({ width: 434, height: 628 }), "Android"); await w.pic("keys-to-one"); return w;
  },
  // ── What the server does not take: the words are never lost
  async refused(n) {
    const w = await start(`/community/?post=${ID.short}`); const words = () => w.page.evaluate(() => document.querySelector(".reply-field").value), type = async (t) => { await w.tap(".reply-field", undefined, 200); await w.page.keyboard.type(t, { delay: 4 }); await w.tap("[data-reply-box] button[type=submit]", undefined, 900); };
    w.live.at.next = { status: 429, body: { error: "slow", code: "slow_down", limit: 5 } }; await type("One more thing."); say(n, (await words()) === "One more thing.", "too fast: the words go back into the field"); say(n, Boolean(await w.text("[data-foot-bar] [role=alert], .reply-bar [role=alert]")), "with the reason over it", await w.text(".reply-bar [role=alert]")); await w.pic("refused-slow");
    w.live.at.next = { status: 422, body: { error: "filtered", code: "filtered" } }; await w.tap("[data-reply-box] button[type=submit]", undefined, 900); await w.pic("refused-filtered"); const asks = await w.page.evaluate(() => [...document.querySelectorAll("[role=dialog] button, [role=alertdialog] button")].map((e) => e.innerText.trim()).filter(Boolean)); say(n, asks.length === 2, "the word filter asks first", asks.join(", ")); await w.tap("[role=dialog] button, [role=alertdialog] button", asks[0], 900); say(n, (await words()) === "One more thing.", "to change them, the words are back", await words());
    w.live.at.next = { status: 0 }; await w.tap("[data-reply-box] button[type=submit]", undefined, 1100); say(n, Boolean(await w.at("[data-pending=failed]")), "the line down: it stands as not sent"); const two = await w.at("[data-pending] button"), foot = await w.at(".reply-bar"); say(n, two.bottom <= foot.top, "with its two ways on in sight", `${Math.round(two.bottom)} over ${Math.round(foot.top)}`); await w.pic("refused-down"); await w.tap("[data-pending] button", "Try again", 1100); say(n, !(await w.at("[data-pending]")) && w.live.threads.get(ID.short).at(-1).body === "One more thing.", "Try again sends it");
    w.live.at.next = { status: 500 }; await w.page.evaluate(() => scrollTo(0, 0)); await sleep(300); await w.tap("[data-post-page] header button[aria-haspopup]", undefined, 500); await w.tap("[role=menuitem]", "Report", 500); const line = await w.at("[data-undo-bar]"), under = await w.at(".reply-bar"); say(n, Boolean(line) && line.bottom <= under.top, "what fails is said over the field, not on it", line ? `${Math.round(line.bottom)} over ${Math.round(under.top)}: ${await w.text("[data-undo-bar]")}` : "no line"); await w.pic("line"); return w;
  },
  // ── An answer to an answer, and one's own changed and taken down
  async replies(n) {
    const w = await start(`/community/?post=${ID.long}`); const row = (t) => w.page.evaluate((t) => { const e = [...document.querySelectorAll(".reply-row")].find((e) => e.innerText.includes(t)); e?.scrollIntoView({ block: "center" }); return e?.id ?? null; }, t);
    const nina = await row("Which bread?"); await sleep(300); await w.tap(`#${nina} .post-act`, "Reply", 500); say(n, (await w.page.evaluate(() => document.querySelector(".reply-field").value)) === "@nina ", "Reply names whom it answers"); await w.page.keyboard.type("the plain one, with milk.", { delay: 4 }); await w.tap("[data-reply-box] button[type=submit]", undefined, 1100);
    const mine = await row("the plain one, with milk."); await sleep(300); say(n, Boolean(mine), "it is in the thread"); await w.tap(`#${mine} button[aria-haspopup]`, undefined, 500); const items = await w.page.evaluate(() => [...document.querySelectorAll("[role=menuitem]")].map((e) => e.innerText.trim())); say(n, items.includes("Edit") && items.includes("Delete"), "one's own can be changed and deleted", items.join(", "));
    await w.tap("[role=menuitem]", "Edit", 700); await w.pic("reply-edit"); say(n, (await w.page.evaluate(() => document.querySelector(".reply-field").value)) === "@nina the plain one, with milk.", "its words come into the field"); await w.page.keyboard.type(" And honey.", { delay: 4 }); await w.tap("[data-reply-box] button[type=submit]", undefined, 900); say(n, (await w.text(`#${mine}`)).includes("And honey.") && (await w.text(`#${mine}`)).includes("edited"), "saved, and said to be edited"); say(n, (await w.page.evaluate(() => document.querySelector(".reply-field").value)) === "", "the field is for a new one again");
    await w.tap(`#${mine} button[aria-haspopup]`, undefined, 500); await w.tap("[role=menuitem]", "Delete", 700); await w.tap("[role=dialog] button, [role=alertdialog] button", "Delete", 1000); say(n, !(await w.at(`#${mine}`)), "deleted, it is gone"); return w;
  },
  // ── One's own with no answers, deleted from its page
  async mine(n) {
    const live = living(NOW); live.threads.set(ID.mine, []); live.posts.find((p) => p.id === ID.mine).reply_count = 0; const w = await start("/community/", { answers: live.answers }); await w.page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), card(ID.mine)); await sleep(300); await w.tap(`${card(ID.mine)} .post-open`, undefined, 900); await w.pic("no-replies"); say(n, /No replies yet|first/i.test((await w.text("[data-post-page]")) ?? ""), "a post nobody has answered says so");
    await w.tap("[data-post-page] button[aria-haspopup]", undefined, 500); await w.tap("[role=menuitem]", "Delete", 700); await w.tap("[role=dialog] button, [role=alertdialog] button", "Delete", 1400); await w.pic("mine-deleted"); say(n, !(await w.path()).includes("post=") && !(await w.at(card(ID.mine))), "deleted from its page, the feed is there without it", await w.path()); return w;
  },
  // ── Somebody of the team
  async staff(n) {
    const w = await start("/community/", {}, { staff: true, owner: true }); await sleep(500); await w.pic("staff"); say(n, Boolean(await w.at("a[href*='/community/moderate']")), "what waits for a moderator stands on the page", await w.text("a[href*='/community/moderate']"));
    await w.page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), card(ID.short)); await sleep(300); await w.tap(`${card(ID.short)} button[aria-haspopup]`, undefined, 500); const items = await w.page.evaluate(() => [...document.querySelectorAll("[role=menuitem]")].map((e) => e.innerText.trim())); say(n, items.some((i) => /pin/i.test(i)), "the menu can pin", items.join(", ")); await w.tap("[role=menuitem]", items.find((i) => /pin/i.test(i)), 1200); await w.page.evaluate(() => scrollTo(0, 0)); await sleep(400); await w.pic("pinned"); say(n, Boolean(await w.at(`a[data-post="${ID.short}"], ${card(ID.short)}`)), "pinned, it is at the top"); return w;
  },
  // ── Nobody has written
  async quiet(n) {
    const live = living(NOW); const answers = { ...live.answers, "/api/community/posts": { posts: [], nextCursor: null, hasMore: false } }; const w = await start("/community/", { answers }); await w.pic("quiet"); say(n, /quiet/i.test((await w.text("[data-community]")) ?? ""), "an empty Community says it is quiet"); return w;
  },
};
const names = Object.keys(PARTS).filter((n) => !only || only.includes(n)); const queue = [...names];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const n = queue.shift(); let w; try { w = await PARTS[n](n); const errs = w.said.filter((s) => !/ERR_|Failed to load|404|net::|plugin is not implemented/.test(s)); say(n, errs.length === 0, "nothing thrown", errs.slice(0, 2).join(" | ")); } catch (e) { say(n, false, "the walk stopped", String(e.message ?? e).split("\n")[0]); } finally { await w?.ctx.close().catch(() => {}); } } }));
await b.close(); console.log(lines.sort((a, c) => a.slice(5).localeCompare(c.slice(5), undefined, { numeric: true }) * 0 || 0).join("\n")); console.log(bad ? `${bad} to look at` : "all of it holds"); process.exitCode = bad ? 1 : 0;
