// Making a post, changing one, liking and answering (note 45), done on the app's own export with a finger, at his phone's size.
//   APP_TREE=… APP_OUT=<an export> PICS=<folder> node walk.mjs [part,part]
//   WORN=1/3 node walk.mjs : each state it stops at held to the design's own checker, with pixels, in that third of the 22 looks.
// The made-up Community keeps what is done in it (../../feed/checks/sample.mjs, living). Nothing is sent anywhere.
import { sleep } from "../../../system/checks/lib.mjs";
import { androidBack, iphoneKeys, open, say, walk } from "../../checks/finger.mjs";
import { DAY, ID, living, NOW } from "../../feed/checks/sample.mjs";

/** Four lines gathered, word for word (King James; St. Athanasius in the Purify library's own words). */
const line = (id, book, chapter, verse, reference, text) => ({ id, addedAt: 10 - Number(id.slice(1)), kind: "scripture", book, chapter, verse, reference, text });
const LINES = {
  "purify:florilegia": JSON.stringify([{ id: "f", title: "Lines", createdAt: 1, updatedAt: 1, items: [
    line("l1", "john", 1, 5, "John 1:5", "And the light shineth in darkness; and the darkness comprehended it not."),
    line("l2", "galatians", 6, 2, "Galatians 6:2", "Bear ye one another's burdens, and so fulfil the law of Christ."),
    line("l3", "john", 3, 16, "John 3:16", "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."),
    line("l4", "john", 11, 35, "John 11:35", "Jesus wept."),
  ] }]),
};
/** The website writes a shared line itself, from its own library: here from the four. */
const library = (b) => {
  const l = JSON.parse(LINES["purify:florilegia"])[0].items.find((i) => i.book === b.book && i.chapter === b.chapter && i.verse === b.verse);
  return l ? { quote_text: l.text, quote_source: l.reference, quote_href: `/bible/${l.book}/${l.chapter}` } : null;
};
const start = (to, o = {}, live = living(NOW, { library })) => open(to, live, { day: DAY, ...o, store: { ...LINES, ...o.store } });
const PAGE = "[data-write-page]:not([data-leaving])";
const FIELD = '[data-compose-open="field"]';
const SEND = `${PAGE} [data-compose-send]`;
const card = (id) => `article[data-post="${id}"]`;
const back = "[data-back-bar] button";
const type = (w, words) => w.page.keyboard.type(words, { delay: 4 });
const words = (w) => w.page.evaluate((q) => document.querySelector(`${q} .write-words`)?.value ?? null, PAGE);
const title = (w) => w.page.evaluate((q) => document.querySelector(`${q} .write-title`)?.value ?? null, PAGE);
const why = (w) => w.text(`${PAGE} [role=alert]`);
const foot = (w) => w.text("[data-undo-bar]");
const first = (w) => w.page.evaluate(() => { const e = [...document.querySelectorAll("[data-posts] article[data-post]")].find((e) => e.getClientRects().length), r = e?.getBoundingClientRect(); return e ? { id: e.dataset.post, says: e.innerText.replace(/\s+/g, " "), top: r.top, bottom: r.bottom } : null; });
const middle = async (w, q) => { await w.page.evaluate((q) => document.querySelector(q)?.scrollIntoView({ block: "center", behavior: "instant" }), q); await sleep(350); };
/** Where the page's parts stand. */
const parts = (w) => w.page.evaluate((q) => Object.fromEntries([".write-bar", "[data-compose-kinds]", "[data-compose-audience]", ".write-title", ".write-words"].map((s) => [s, Math.round(document.querySelector(`${q} ${s}`)?.getBoundingClientRect().top ?? -1)])), PAGE);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const writes = (w, to) => w.live.log.filter((l) => l.to.endsWith(to));
const down = (w) => w.page.setViewportSize({ width: 434, height: 964 });
/** A line that is slow: what is written waits until it is let go. */
function slow(o = {}) {
  const live = living(NOW, { library, ...o });
  let go = () => {};
  const held = new Promise((done) => { go = done; });
  const wait = (key, which) => { const was = live.answers[key]; live.answers[key] = async (u, q) => { if (which(q)) await held; return was(u, q); }; };
  return { live, go: () => go(), wait };
}

const PARTS = {
  // ── A post: written with the keyboard up, sent, and there
  async post(n) {
    const w = await start("/community/");
    await w.tap(FIELD, undefined, 120);
    say(n, await w.page.evaluate(() => document.activeElement?.classList.contains("write-words")), "the words have the cursor as the page opens, inside the tap");
    await sleep(500);
    const rest = await parts(w);
    await w.page.setViewportSize({ width: 434, height: 628 });
    await sleep(500);
    const up = await parts(w), frame = await w.at(`${PAGE} .write-frame`), send = await w.at(SEND);
    say(n, same(rest, up), "as the keyboard comes nothing on it moves", JSON.stringify(up));
    say(n, Math.abs(frame.bottom - 628) <= 1 && send.bottom < 120, "it ends at the keyboard, with Post in sight at the top", `${Math.round(frame.bottom)}, Post to ${Math.round(send.bottom)}`);
    await type(w, "I came in late this morning and stood by the door.");
    await w.tap(`${PAGE} .write-title`, undefined, 200);
    await type(w, "The light at the early service, and what the child said on the way home");
    await w.page.keyboard.press("Enter");
    await type(w, " The choir had already begun.");
    say(n, (await words(w)) === "I came in late this morning and stood by the door. The choir had already begun.", "Enter goes on from the title to the words", await words(w));
    await w.pic("write-keys");
    await w.tap(SEND, undefined, 60);
    await down(w);
    await sleep(500);
    const now = await first(w);
    say(n, !(await w.at("[data-write-page]")), "sent, the page is gone");
    say(n, now?.says.includes("The light at the early service") && now.says.includes("The choir had already begun."), "and the post is the first in the feed", now?.says.slice(0, 90));
    say(n, now.top >= 90 && now.top < 800, "in sight", `${Math.round(now.top)}`);
    await sleep(500);
    await w.pic("write-sent");
    const post = writes(w, "/posts")[0];
    say(n, post?.kind === "discussion" && post.groupId === null && post.title.startsWith("The light"), "the website has it once", `${writes(w, "/posts").length}`);
    say(n, (await w.text(FIELD)) === "Start a discussion…", "and the field is empty again", await w.text(FIELD));
    const menu = `${card(now.id)} button[aria-haspopup]`;
    await middle(w, menu);
    await w.tap(menu, undefined, 400);
    say(n, Boolean(await w.at("[role=menuitem]", "Edit")), "it is the reader's own at once: Edit and Delete");
    return w;
  },
  // ── What was begun waits: through a close, and through the app being closed
  async kept(n) {
    const w = await start("/community/");
    await w.tap(FIELD, undefined, 600);
    await type(w, "Something I want to say, and not tonight.");
    await w.tap("[data-compose-close]", undefined, 600);
    say(n, (await w.text(FIELD)) === "Something I want to say, and not tonight.", "closed, its first words are in the field", await w.text(FIELD));
    await w.pic("write-waits");
    await w.page.reload();
    await sleep(2800);
    say(n, (await w.text(FIELD)) === "Something I want to say, and not tonight.", "and when the app is opened again", await w.text(FIELD));
    await w.tap(FIELD, undefined, 600);
    say(n, (await words(w)) === "Something I want to say, and not tonight.", "and on the page");
    say(n, await w.page.evaluate(() => { const e = document.activeElement; return e.selectionStart === e.value.length; }), "with the cursor after them");
    await w.page.evaluate(() => document.activeElement.select());
    await w.page.keyboard.press("Backspace");
    await w.tap("[data-compose-close]", undefined, 600);
    say(n, (await w.text(FIELD)) === "Start a discussion…", "every word taken out, nothing waits", await w.text(FIELD));
    return w;
  },
  // ── Ask a Priest: a question, and it stands among the questions
  async ask(n) {
    const w = await start("/community/");
    await w.tap("button", "Ask a Priest", 800);
    await w.tap(FIELD, undefined, 600);
    say(n, (await w.text(SEND)) === "Ask" && (await w.page.evaluate((q) => document.querySelector(`${q} [data-compose-door=question]`).getAttribute("aria-checked"), PAGE)) === "true", "from Ask a Priest the page is a question, sent as Ask");
    await w.pic("write-ask");
    await type(w, "What do I bring for the blessing of the house?");
    await w.tap(SEND, undefined, 900);
    say(n, (await first(w))?.says.includes("What do I bring for the blessing"), "sent, it stands first among the questions", (await first(w))?.says.slice(0, 80));
    say(n, writes(w, "/posts")[0]?.category === "question", "as a question");
    return w;
  },
  // ── A line from Scripture or a Father
  async share(n) {
    const w = await start("/community/");
    await w.tap(FIELD, undefined, 600);
    await w.tap(`${PAGE} [data-compose-door=share]`, undefined, 500);
    say(n, (await w.text(`${PAGE} [data-compose-card]`))?.includes("And the light shineth in darkness"), "the newest line gathered stands as its card");
    say(n, await w.page.evaluate(() => !document.activeElement?.matches("input, textarea")), "a line is chosen first, so the keyboard goes");
    await w.pic("write-share");
    await middle(w, '[data-compose-line="l3"]');
    const was = await w.at('[data-compose-line="l3"]');
    await w.tap('[data-compose-line="l3"]', undefined, 400);
    const now = await w.at('[data-compose-line="l3"]');
    say(n, (await w.page.evaluate(() => document.querySelector("[data-write-page] [data-compose-card]").innerText)).includes("For God so loved the world"), "another is chosen, and is the card");
    say(n, Math.abs(now.top - was.top) <= 1, "and its row stays under the finger", `${Math.round(was.top)} then ${Math.round(now.top)}`);
    await w.tap(SEND, undefined, 900);
    const sent = writes(w, "/posts")[0];
    say(n, sent?.kind === "scripture" && sent.book === "john" && sent.chapter === 3 && sent.verse === 16 && !JSON.stringify(sent).includes("begotten"), "what is sent is where it is from, never its words", JSON.stringify(sent).slice(0, 140));
    say(n, (await first(w))?.says.includes("For God so loved the world"), "and its card is the first in the feed", (await first(w))?.says.slice(0, 80));
    await sleep(1500);
    say(n, /For God so loved the world.*John 3:16/.test((await first(w))?.says ?? ""), "and the website's own, read a moment later, says the same", (await first(w))?.says.slice(-60));
    await w.pic("write-shared");
    await w.ctx.close();
    const none = await start("/community/", { store: { "purify:florilegia": "[]" } });
    await none.tap(FIELD, undefined, 600);
    await none.tap(`${PAGE} [data-compose-door=share]`, undefined, 500);
    say(n, Boolean(await none.at(`${PAGE} a[href^="/florilegium"]`)), "with none gathered, it says where they come from");
    await none.pic("write-share-none");
    return none;
  },
  // ── What the website does not take: the words stay on the page
  async refused(n) {
    const w = await start("/community/");
    const said = "A few words of my own.";
    await w.tap(FIELD, undefined, 600);
    await type(w, said);
    w.live.at.next = { status: 429, body: { error: "slow", code: "slow_down", limit: 5 } };
    await w.tap(SEND, undefined, 700);
    say(n, (await words(w)) === said && /slow down/.test((await why(w)) ?? ""), "too fast: the words stay, with the reason over them", await why(w));
    w.live.at.next = { status: 0 };
    await w.tap(SEND, undefined, 700);
    say(n, (await words(w)) === said && Boolean(await why(w)), "no line: the same", await why(w));
    await w.pic("write-refused");
    w.live.at.next = { status: 409, body: { error: "filtered", code: "filtered", preview: { title: null, body: "A few **** of my own." } } };
    await w.tap(SEND, undefined, 800);
    const asks = (await w.all("[role=alertdialog] button, [role=dialog]:not([data-write-page]) button")).filter(Boolean);
    say(n, asks.length === 2, "the word filter asks first", asks.join(" | "));
    await w.pic("write-filtered");
    await w.tap("[role=alertdialog] button, [role=dialog]:not([data-write-page]) button", asks.at(-1), 1000);
    if (!(await w.at("[data-write-page]"))) say(n, writes(w, "/posts").at(-1).confirmFiltered === true, "and then it goes");
    else {
      await w.tap(SEND, undefined, 900);
      say(n, !(await w.at("[data-write-page]")), "back to the words, and then it goes");
    }
    return w;
  },
  // ── Closed while it was on its way, and it did not go
  async left(n) {
    const s = slow();
    s.wait("/api/community/posts", (q) => q.method() === "POST");
    const w = await start("/community/", {}, s.live);
    await w.tap(FIELD, undefined, 600);
    await type(w, "On my way out of the door.");
    w.live.at.next = { status: 0 };
    await w.tap(SEND, undefined, 300);
    say(n, (await w.text(SEND)) === "Posting…", "on a slow line it says it is posting", await w.text(SEND));
    await w.tap("[data-compose-close]", undefined, 600);
    s.go();
    await sleep(900);
    say(n, Boolean(await foot(w)), "what became of it is said at the foot", await foot(w));
    say(n, (await w.text(FIELD)) === "On my way out of the door.", "and the words are in the field", await w.text(FIELD));
    await w.pic("write-left");
    return w;
  },
  // ── A post of one's own, changed and not saved (the check of Android 130, find 2)
  async edit(n) {
    const w = await start("/community/");
    const menu = `${card(ID.mine)} button[aria-haspopup]`;
    const edit = async () => { await middle(w, menu); await w.tap(menu, undefined, 400); await w.tap("[role=menuitem]", "Edit", 700); };
    await edit();
    const was = await title(w);
    await w.tap(`${PAGE} .write-title`, undefined, 200);
    await w.page.keyboard.press("End");
    await type(w, " and at home");
    await w.tap("[data-compose-close]", undefined, 700);
    say(n, (await foot(w)) === "Not saved yet. Your changes are kept.", "closed with a change, it says so", await foot(w));
    say(n, (await w.text(card(ID.mine))).includes(was) && !(await w.text(card(ID.mine))).includes("and at home"), "and the post says what it said");
    await w.pic("write-edit-left");
    await edit();
    say(n, (await title(w)) === `${was} and at home`, "opened again, the change is there", await title(w));
    await w.pic("write-edit-again");
    await w.tap(`${PAGE} [data-edit-left] button`, undefined, 500);
    say(n, (await title(w)) === was && (await w.page.evaluate((q) => Boolean(document.querySelector(`${q} [data-edit-left]`).closest("[inert]")), PAGE)), "Discard gives the post's own words back, and its line closes");
    say(n, await w.page.evaluate((q) => document.querySelector(q).disabled, SEND), "with nothing to save");
    await sleep(5200);
    await w.tap("[data-compose-close]", undefined, 700);
    say(n, (await foot(w)) === null, "and closing it says nothing", await foot(w));
    return w;
  },
  // ── An answer that did not go (find 3): in the thread, and there when the page is opened again
  async unsent(n) {
    const w = await start("/community/");
    const page = async () => { await middle(w, card(ID.short)); await w.tap(`${card(ID.short)} .post-open`, undefined, 900); };
    await page();
    await w.tap(".reply-field", undefined, 200);
    await type(w, "Welcome, Philip.");
    w.live.at.next = { status: 0 };
    await w.tap("[data-reply-box] button[type=submit]", undefined, 900);
    say(n, /Not sent/.test((await w.text("[data-pending=failed]")) ?? ""), "no line: it stands in the thread as not sent", await w.text("[data-pending=failed]"));
    await w.tap(back, undefined, 1000);
    await page();
    say(n, /Welcome, Philip\./.test((await w.text("[data-pending=failed]")) ?? ""), "left and opened again, it is still there");
    await w.page.reload();
    await sleep(2800);
    say(n, /Welcome, Philip\./.test((await w.text("[data-pending=failed]")) ?? ""), "and when the app is opened again");
    await middle(w, "[data-pending=failed]");
    await w.pic("write-unsent");
    await w.tap("[data-pending=failed] button", 0, 1100);
    say(n, !(await w.at("[data-pending]")) && (await w.all("[data-post-page] .reply-row")).some((r) => r.includes("Welcome, Philip.")), "Try again, and it is in the thread");
    // One half written waits in the box.
    await w.tap(".reply-field", undefined, 200);
    await type(w, "And come early, if");
    await w.tap(back, undefined, 1000);
    if (!(await w.at(card(ID.short)))) await w.page.evaluate(() => history.forward());
    await page();
    say(n, (await w.page.evaluate(() => document.querySelector(".reply-field").value)) === "And come early, if", "an answer half written is in the box again");
    return w;
  },
  // ── An answer sent while the thread itself has not come (find 3)
  async early(n) {
    const s = slow();
    s.wait(`/api/community/posts/${ID.short}/replies`, (q) => q.method() === "GET");
    const w = await start("/community/", {}, s.live);
    await middle(w, card(ID.short));
    await w.tap(`${card(ID.short)} .post-open`, undefined, 800);
    await w.tap(".reply-field", undefined, 200);
    await type(w, "I am here.");
    w.live.at.next = { status: 0 };
    await w.tap("[data-reply-box] button[type=submit]", undefined, 900);
    say(n, /Not sent/.test((await w.text("[data-pending]")) ?? ""), "while the thread is awaited, what did not go says so", await w.text("[data-pending]"));
    await w.pic("write-early");
    s.go();
    await sleep(900);
    const rows = await w.all("[data-post-page] .reply-row, [data-post-page] [data-pending]");
    say(n, rows.length > 1 && rows.at(-1).includes("I am here."), "the thread comes over it", `${rows.length}`);
    return w;
  },
  // ── No account (find 4): a like and the candle say what they want, with the way there
  async out(n) {
    const w = await start("/community/", { reader: null });
    for (const [what, q] of [["a like", "[data-like]"], ["the candle", "[data-response-candle]"]]) {
      await middle(w, card(ID.short));
      await w.tap(`${card(ID.short)} ${q}`, undefined, 500);
      const to = await w.page.evaluate(() => document.querySelector("[data-undo-bar] a")?.getAttribute("href") ?? null);
      say(n, /Sign in to react/.test((await foot(w)) ?? "") && /^\/signin\/?\?next=/.test(to ?? "") && decodeURIComponent(to).includes(ID.short), `${what} says how, and its way comes back to the post`, `${await foot(w)}, ${to}`);
      if (q === "[data-like]") await w.pic("write-out");
      await sleep(5400);
    }
    say(n, writes(w, "/reactions").length === 0, "and nothing was asked of the website");
    await w.tap(`${card(ID.short)} .post-open`, undefined, 900);
    await w.tap("[data-post-page] [data-like]", undefined, 500);
    say(n, /Sign in to react/.test((await foot(w)) ?? ""), "on a post's page too", await foot(w));
    await w.pic("write-out-post");
    return w;
  },
  // ── A like turns its number
  async like(n) {
    const w = await start("/community/");
    await middle(w, card(ID.short));
    const turn = () => w.page.evaluate((q) => document.querySelector(`${q} .post-count`)?.getAttribute("data-turn") ?? null, card(ID.short));
    await w.tap(`${card(ID.short)} [data-like]`, undefined, 40);
    const up = await turn();
    await sleep(500);
    say(n, up === "up" && (await turn()) === null, "liked, the number turns once, upward", `${up} then ${await turn()}`);
    await w.tap(`${card(ID.short)} [data-like]`, undefined, 40);
    say(n, (await turn()) === "down", "taken back, downward");
    return w;
  },
  // ── The phone's own Back (find 1): what is open over the page first, and then the page
  async back(n) {
    const w = await start("/community/", { before: androidBack });
    const press = async () => { const heard = await w.page.evaluate(() => window.__back()); await sleep(700); return heard; };
    await middle(w, card(ID.short));
    await w.tap(`${card(ID.short)} button[aria-haspopup=menu]`, undefined, 400);
    const menu = Boolean(await w.at("[role=menu]")), heard = await press();
    say(n, menu && heard > 0 && !(await w.at("[role=menu]")) && (await w.path()).startsWith("/community"), "a menu closes, and the page stays", `${heard} heard, ${await w.path()}`);
    await w.tap(`${card(ID.short)} [data-response-candle]`, undefined, 500);
    const tray = Boolean(await w.at("[data-response-tray]"));
    await press();
    say(n, tray && !(await w.at("[data-response-tray]")) && (await w.path()).startsWith("/community"), "the candle's tray too");
    await w.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await sleep(600);
    await w.tap(FIELD, undefined, 600);
    await type(w, "Half a thought");
    w.live.at.next = { status: 409, body: { error: "filtered", code: "filtered", preview: { title: null, body: "Half a *******" } } };
    await w.tap(SEND, undefined, 700);
    await press();
    say(n, Boolean(await w.at(PAGE)) && (await w.all("[role=alertdialog] button")).length === 0, "a question over the writing page closes, and the page stays");
    await press();
    say(n, !(await w.at("[data-write-page]")) && (await w.text(FIELD)) === "Half a thought", "then the writing page, its words kept");
    await middle(w, card(ID.short));
    await w.tap(`${card(ID.short)} .post-open`, undefined, 900);
    await middle(w, "[data-post-page] [data-reply] button[aria-haspopup=menu]");
    await w.tap("[data-post-page] [data-reply] button[aria-haspopup=menu]", undefined, 400);
    const there = Boolean(await w.at("[role=menu]"));
    await press();
    say(n, there && !(await w.at("[role=menu]")) && (await w.path()).includes("post="), "a reply's menu closes, and its post stays", await w.path());
    await press();
    say(n, !(await w.path()).includes("post="), "and then the post's page");
    return w;
  },
  // ── An iPhone's keyboard lies over the page: it ends where the keyboard begins
  async iphone(n) {
    const w = await start("/community/", { before: iphoneKeys });
    await w.tap(FIELD, undefined, 600);
    const rest = await parts(w);
    await w.page.evaluate(() => window.__keys(336));
    await sleep(500);
    const frame = await w.at(`${PAGE} .write-frame`);
    say(n, same(rest, await parts(w)) && Math.abs(frame.bottom - 628) <= 1, "nothing moves, and the page ends at the keyboard", `${Math.round(frame.bottom)}`);
    await type(w, Array.from({ length: 26 }, (_, i) => `Line ${i + 1}, long enough to be read.`).join(" "));
    await sleep(400);
    const caret = await w.page.evaluate((q) => { const s = document.querySelector(`${q} .write-scroll`), t = document.querySelector(`${q} .write-words`).getBoundingClientRect(); return { end: t.bottom, sees: s.getBoundingClientRect().bottom }; }, PAGE);
    say(n, caret.end <= caret.sees + 24, "a long post: what is being written stays over the keyboard", `its end ${Math.round(caret.end)}, the keyboard at ${Math.round(caret.sees)}`);
    await w.pic("write-iphone");
    return w;
  },
  // ── 360 wide with the largest letters, and Arabic: nothing is cut and nothing runs out at the side
  async large(n) {
    const cut = (w) => w.page.evaluate((q) => { const root = document.querySelector(q); const wide = [...root.querySelectorAll("button, p, span, small, h2, textarea")].filter((e) => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible" && e.clientWidth > 1).map((e) => e.textContent.slice(0, 30)); const out = [...root.querySelectorAll("button, p, textarea, figure")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1); }).map((e) => e.textContent.slice(0, 30)); return [...wide, ...out]; }, PAGE);
    let w;
    for (const [name, o] of [["360 wide, letters half as large again", { w: 360, h: 740, letters: 1.5 }], ["Arabic, 360 wide", { w: 360, h: 740, lang: "ar" }], ["German, 360 wide, large letters", { w: 360, h: 740, lang: "de", letters: 1.3 }]]) {
      await w?.ctx.close();
      w = await start("/community/", o);
      for (const kind of ["discussion", "question", "share"]) {
        if (kind === "discussion") await w.tap(FIELD, undefined, 700);
        else await w.tap(`${PAGE} [data-compose-door=${kind}]`, undefined, 500);
        const bad = await cut(w);
        say(n, bad.length === 0, `${name}: ${kind}, nothing cut`, bad.slice(0, 4).join(" | "));
        await w.pic(`write-${o.lang ?? "en"}-${o.letters ?? 1}-${kind}`);
      }
    }
    return w;
  },
};

await walk(PARTS);
