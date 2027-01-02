// KEPT FOR WHAT IT RECORDS: it reads Community as it was until 2.1 (every post's thread and fields inside the feed). The
// box, its keyboard and its breaks are walked on the new page, in every look, by docs/plans/update-notes/community/feed/checks/walk.mjs.
//
// Community, the reply box (2026-12-03, the owner, from his phone: "allow the text preview to show
// what the user is typing (and ensure its optimized in regards to formatting and spacing)", and
// "also ensure replies and the typing system incorporated true formatting (breaks etc)"), on the
// native export: the box's states held to checkMock, and the box used the way a reader uses it,
// with real touch on a phone and a keyboard on a computer.
//
// The box appears only for a signed-in reader in an open thread, which the gate's tap walk cannot
// reach (its export has no server). So the routes are answered here, in the browser, with plain
// sample words, for a reader signed in as Anna, as scripts/mock-own-words.mjs does. Nothing leaves
// the machine.
//
//   npm run build:android, then:
//   node scripts/mock-reply-box.mjs                 checkMock with pixels: the five states at 390 and 1032 wide,
//                                                   on the five palettes and the two earned, in English and in Arabic
//   WALK=1 node scripts/mock-reply-box.mjs          the box used: Enter, growing, sending, its breaks kept
//   SHOTS=dir node scripts/mock-reply-box.mjs       and a still of each state (2x) in that folder
//   WIDTHS=390 LOCALES=en node scripts/mock-reply-box.mjs   a narrower run
import fs from "node:fs";
import path from "node:path";

import { checkMock, openPhone, printMockCheck } from "./mock-check.mjs";
import { go } from "./lib/shell-server.mjs";

const WALK = process.env.WALK === "1";
const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
const WIDTHS = (process.env.WIDTHS ?? "390,1032").split(",").map(Number);
const LOCALES = (process.env.LOCALES ?? "en,ar").split(",");
const HEIGHT = { 390: 844, 800: 1280, 1032: 1376 };
// The five palettes and the two earned by reading (checkMock's own WORN), each word read on the pixels
// under it where a picture stands behind it. Every look as well (EVERY) is 21 palettes a state.
const WORN = { pixels: true };

const ANNA = "11111111-1111-4111-8111-111111111111";
const P_BEN = "46464646-4646-4646-8646-464646464646";
const R_PARAS = "54545454-5454-4454-8454-545454545454";
const R_ANNA = "53535353-5353-4353-8353-535353535353";

const ago = (h) => new Date(Date.now() - h * 3600_000).toISOString();
const SESSION = {
  access_token: "stills.stills.stills",
  refresh_token: "stills",
  token_type: "bearer",
  expires_in: 31_536_000,
  expires_at: Math.floor(Date.now() / 1000) + 31_536_000,
  user: { id: ANNA, aud: "authenticated", role: "authenticated", email: "anna@example.com", app_metadata: {}, user_metadata: { display_name: "Anna" }, created_at: "2026-01-01T00:00:00Z" },
};

// Plain sample words, in each language the walk speaks.
const WORDS = {
  en: {
    post: "Which fast days do you keep in Advent?",
    paras: "Thank you for asking.\n\nWe keep Wednesdays and Fridays, and the days the calendar marks.\n\nGod bless!",
    typed: "Thank you for asking.\n\nWe keep the fast as the calendar gives it.\n\nGod bless!",
    long: Array.from({ length: 9 }, (_, i) => `Line ${i + 1} of a long reply.`).join("\n"),
  },
  ar: {
    post: "ما أيام الصوم التي تحفظونها في زمن الميلاد؟",
    paras: "شكرًا على سؤالك.\n\nنصوم يومي الأربعاء والجمعة، والأيام التي يحددها التقويم.\n\nبارككم الله!",
    typed: "شكرًا على هذا السؤال.\n\nنصوم كما يعطينا التقويم، ونسأل كاهننا عندما لا نكون متأكدين.\n\nبارككم الله!",
    long: Array.from({ length: 9 }, (_, i) => `السطر ${i + 1} من رد طويل.`).join("\n"),
  },
};

const post = (o) => ({
  kind: "discussion", title: null, body: null, quote_text: null, quote_source: null, quote_href: null, author_avatar: null, author_verified: false,
  author_mark: null, author_decoration: null, author_name_color: null, author_clergy: null, like_count: 0, dislike_count: 0, pinned_at: null,
  category: null, chapter_ref: null, feast_slug: null, amen_count: 0, praying_count: 0, glory_count: 0, clergy_reply_count: 0, edited_at: null, ...o,
});
const reply = (o) => ({ author_avatar: null, author_mark: null, author_decoration: null, author_name_color: null, author_clergy: null, like_count: 0, dislike_count: 0, amen_count: 0, praying_count: 0, glory_count: 0, edited_at: null, ...o });

function world(locale) {
  const w = WORDS[locale] ?? WORDS.en;
  return {
    posts: [post({ id: P_BEN, body: w.post, author_name: "Ben", author_handle: "ben", reply_count: 2, created_at: ago(6) })],
    replies: {
      [P_BEN]: [
        reply({ id: R_PARAS, post_id: P_BEN, body: w.paras, author_name: "Clara", author_handle: "clara", created_at: ago(5) }),
        reply({ id: R_ANNA, post_id: P_BEN, body: w.paras, author_name: "Anna", author_handle: "anna", created_at: ago(4) }),
      ],
    },
  };
}

async function answer(ctx, w, calls) {
  await ctx.route("https://purifyapp.net/api/**", async (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname;
    const cors = { "Access-Control-Allow-Origin": "https://localhost", Vary: "Origin" };
    const json = (body, status = 200) => route.fulfill({ status, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(body) });
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS", "Access-Control-Allow-Headers": "authorization, content-type" } });
    let sent = null;
    try {
      sent = JSON.parse(req.postData() ?? "null");
    } catch {
      sent = null;
    }
    calls.push({ method: req.method(), path: p, body: sent });
    if (p === "/api/community/posts" && req.method() === "GET") return json({ posts: w.posts });
    if (p === "/api/community/mine") return json({ postIds: [], replyIds: [R_ANNA], reactions: { posts: {}, replies: {} }, responses: { posts: {}, replies: {} }, moderator: false });
    const thread = /^\/api\/community\/posts\/([0-9a-f-]{36})\/replies$/.exec(p);
    if (thread && req.method() === "GET") return json({ replies: w.replies[thread[1]] ?? [] });
    if (thread && req.method() === "POST") {
      const id = `7${String(calls.length).padStart(7, "0")}-7777-4777-8777-777777777777`;
      (w.replies[thread[1]] ??= []).push(reply({ id, post_id: thread[1], body: sent?.body ?? "", author_name: "Anna", author_handle: "anna", created_at: new Date().toISOString() }));
      return json({ ok: true, id });
    }
    const oneReply = /^\/api\/community\/replies\/([0-9a-f-]{36})$/.exec(p);
    if (oneReply && req.method() === "PATCH") return json({ ok: true, reply: { body: sent?.body ?? "", edited_at: new Date().toISOString() } });
    if (p === "/api/community/notifications") return json({ notifications: [], unread: 0 });
    if (p === "/api/community/moderation") return json({ waiting: 0 });
    return json({ error: "Not found." }, 404);
  });
}

async function open(width, locale, { touch = true } = {}) {
  const set = {
    "purify.supabase.auth": JSON.stringify([{ name: "sb-placeholder-auth-token", value: JSON.stringify(SESSION) }]),
    ...(locale !== "en" ? { "CapacitorStorage.purify_locale": locale } : {}),
  };
  const phone = await openPhone({ scale: SHOTS ? 2 : 1, set });
  let { ctx, page } = phone;
  if (!touch) {
    // A computer: a mouse and a keyboard, no touch. The same shell, its own context.
    await ctx.close();
    const { serveLikeTheShell, NATIVE_UA } = await import("./lib/shell-server.mjs");
    ctx = await phone.browser.newContext({ viewport: { width, height: HEIGHT[width] ?? 900 }, deviceScaleFactor: SHOTS ? 2 : 1, colorScheme: "dark", isMobile: false, hasTouch: false, userAgent: NATIVE_UA });
    await ctx.addInitScript((values) => {
      for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
    }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", ...set });
    await serveLikeTheShell(ctx, path.resolve("out"), {});
    page = await ctx.newPage();
  }
  await page.setViewportSize({ width, height: HEIGHT[width] ?? 900 });
  const calls = [];
  const w = world(locale);
  await answer(ctx, w, calls);
  await go(page, "/community");
  await page.waitForSelector(`#post-${P_BEN}`, { timeout: 30000 });
  await page.waitForTimeout(900);
  return { browser: phone.browser, ctx, page, calls, w, touch };
}

const article = `#post-${P_BEN}`;
const box = (page) => page.locator(`${article} [data-reply-box] textarea`).first();
const sendButton = (page) => page.locator(`${article} [data-reply-box] button`).last();

async function openThread(page, touch = true) {
  const toggle = page.locator(`${article} button[aria-controls$="-replies"]`).first();
  if (touch) await toggle.tap();
  else await toggle.click();
  await page.waitForSelector(`${article} [data-reply-box] textarea`, { timeout: 10000 });
  await page.waitForTimeout(600);
}

const sizes = (page) =>
  page.evaluate((sel) => {
    const wrap = document.querySelector(`${sel} [data-reply-box]`);
    const ta = wrap.querySelector("textarea");
    const b = [...wrap.querySelectorAll("button")].pop();
    const r = ta.getBoundingClientRect();
    const s = b.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return { rem, h: Math.round(r.height * 10) / 10, scroll: ta.scrollHeight, client: ta.clientHeight, bottom: Math.round(r.bottom), buttonBottom: Math.round(s.bottom), buttonH: Math.round(s.height * 10) / 10, value: ta.value, dir: getComputedStyle(ta).direction, boxLeft: Math.round(r.left), buttonLeft: Math.round(s.left), font: getComputedStyle(ta).fontSize, line: getComputedStyle(ta).lineHeight };
  }, article);

const STATES = [
  { name: "01-box-at-rest", label: "an open thread: the reply box at rest, one line, Reply beside it", prepare: (page) => openThread(page) },
  {
    name: "02-box-writing",
    label: "a reply being written: three paragraphs, the box grown to show them all",
    prepare: async (page, locale) => {
      await openThread(page);
      await box(page).fill((WORDS[locale] ?? WORDS.en).typed);
      await page.waitForTimeout(300);
    },
  },
  {
    name: "03-box-long",
    label: "a long reply: the box stops at six lines and scrolls within itself",
    prepare: async (page, locale) => {
      await openThread(page);
      await box(page).fill((WORDS[locale] ?? WORDS.en).long);
      await page.waitForTimeout(300);
    },
  },
  { name: "04-reply-paragraphs", label: "a reply with its paragraphs, as everyone reads it", prepare: (page) => openThread(page) },
  {
    name: "05-reply-editing",
    label: "the reader's own reply open to edit: the same box, its paragraphs kept",
    prepare: async (page) => {
      await openThread(page);
      await page.locator(`#reply-${R_ANNA} button[aria-haspopup="menu"]`).first().tap();
      await page.locator('[role="menu"] [role="menuitem"]').nth(1).tap();
      await page.waitForSelector(`#reply-${R_ANNA} [data-edit-words]`);
      await page.waitForTimeout(300);
    },
  },
];

async function stills() {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const results = [];
  for (const locale of LOCALES) {
    for (const width of WIDTHS) {
      for (const s of STATES) {
        const { browser, page } = await open(width, locale);
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        try {
          await s.prepare(page, locale);
          await page.locator(article).scrollIntoViewIfNeeded();
          await page.waitForTimeout(400);
          const label = `${s.label} (${width}, ${locale})`;
          const ok = printMockCheck(await checkMock(page, article, WORN), label);
          results.push([label, ok]);
          if (SHOTS) {
            // The thread and its box, as the reader sees them.
            await page.evaluate((sel) => document.querySelector(`${sel} [data-reply-box], ${sel} [data-edit-words]`)?.scrollIntoView({ block: "center" }), article);
            await page.waitForTimeout(300);
            await page.screenshot({ path: path.join(SHOTS, `${s.name}-${width}-${locale}.png`) });
          }
          if (errors.length) console.log(`  page errors: ${errors.slice(0, 3).join(" | ")}`);
        } finally {
          await browser.close();
        }
      }
    }
  }
  const failed = results.filter(([, ok]) => !ok);
  console.log(`\n${results.length - failed.length} of ${results.length} states pass checkMock`);
  return failed.length === 0;
}

async function walk() {
  let faults = 0;
  const check = (ok, yes, no) => {
    console.log(`    ${ok ? "ok" : "NO"}   ${ok ? yes : no}`);
    if (!ok) faults += 1;
  };

  console.log("\n  On a phone (390 by 844, real touch)");
  {
    const { browser, page, calls } = await open(390, "en");
    await openThread(page);
    const rest = await sizes(page);
    // One line at rest, as tall as Reply (min-h-11: 2.75rem), and never under a finger's 44px.
    const one = Math.round(2.75 * rest.rem * 10) / 10;
    check(rest.h === one && rest.buttonH === one && rest.h >= 44 && rest.bottom === rest.buttonBottom, `at rest the box is one line, ${rest.h}px, and Reply beside it the same (${rest.font} on ${rest.line} lines)`, `at rest the box is ${rest.h}px and Reply ${rest.buttonH}px (one line is ${one}px), bottoms ${rest.bottom} and ${rest.buttonBottom}`);
    const middle = await page.evaluate((sel) => {
      const ta = document.querySelector(`${sel} [data-reply-box] textarea`);
      const cs = getComputedStyle(ta);
      return Math.abs(parseFloat(cs.paddingTop) + parseFloat(cs.lineHeight) + parseFloat(cs.paddingBottom) + 2 - ta.getBoundingClientRect().height) < 0.6;
    }, article);
    check(middle, "its one line sits in the middle of the box, the room above it the room below", "the box's one line does not fill it: room left under the line");
    await box(page).tap();
    await page.keyboard.type("Thank you.");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await page.keyboard.type("God bless!");
    await page.waitForTimeout(300);
    const typed = await sizes(page);
    const posted = calls.filter((c) => c.method === "POST");
    check(typed.value === "Thank you.\n\nGod bless!" && posted.length === 0, "Enter on the phone's keyboard begins a new line, and sends nothing", `after Enter the box holds ${JSON.stringify(typed.value)}, and ${posted.length} replies were sent`);
    check(typed.h > rest.h && Math.abs(typed.h - (rest.h + 2 * 1.375 * rest.rem)) <= 1 && typed.bottom === typed.buttonBottom, `the box grew a line for each line (${typed.h}px for three), Reply still at its foot`, `with three lines the box is ${typed.h}px, its foot at ${typed.bottom} and Reply's at ${typed.buttonBottom}`);
    await sendButton(page).tap();
    await page.waitForTimeout(1500);
    const sent = calls.filter((c) => c.method === "POST").pop();
    check(sent?.body?.body === "Thank you.\n\nGod bless!", "Reply sends the words with their breaks", `Reply sent ${JSON.stringify(sent?.body)}`);
    const shown = await page.evaluate((sel) => {
      const last = [...document.querySelectorAll(`${sel} [id^="reply-"] p[dir="auto"]`)].pop();
      return last ? { text: last.innerText, lines: Math.round(last.getBoundingClientRect().height / parseFloat(getComputedStyle(last).lineHeight)) } : null;
    }, article);
    check(shown?.text === "Thank you.\n\nGod bless!" && shown.lines === 3, `the reply stands in the thread with its paragraphs (${shown?.lines} lines)`, `the thread shows ${JSON.stringify(shown)}`);
    const after = await sizes(page);
    check(after.value === "" && after.h === rest.h, "the box is empty and one line again", `after sending the box holds ${JSON.stringify(after.value)} at ${after.h}px`);
    await box(page).fill(WORDS.en.long);
    await page.waitForTimeout(300);
    const long = await sizes(page);
    check(Math.abs(long.h - 9.625 * long.rem) <= 1 && long.scroll > long.client, `a long reply stops at six lines (${long.h}px) and scrolls within itself`, `with nine lines the box is ${long.h}px (six lines are ${9.625 * long.rem}px), scrolling ${long.scroll} in ${long.client}`);
    // Written on at its end, as a finger writes: the last line keeps the room below it, off the edge.
    await page.keyboard.press("End");
    await page.keyboard.type(" Amen.");
    await page.waitForTimeout(300);
    const end = await page.evaluate(() => {
      const el = document.querySelector("[data-reply-box] textarea");
      return el ? { top: Math.round(el.scrollTop), client: el.clientHeight, scroll: el.scrollHeight } : null;
    });
    check(end !== null && end.top + end.client >= end.scroll - 1, "writing on at its end, the last line keeps its room below, off the box's edge", `writing at its end the box shows ${end?.top} to ${end ? end.top + end.client : "?"} of ${end?.scroll}px`);
    // A reply pasted with paragraphs keeps them (his Reina-Valera answer lost its breaks this way).
    await box(page).fill("");
    await box(page).focus();
    await page.evaluate((sel) => {
      const ta = document.querySelector(`${sel} [data-reply-box] textarea`);
      const data = new DataTransfer();
      data.setData("text/plain", "First paragraph.\n\nSecond paragraph.");
      ta.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    }, article);
    await page.keyboard.insertText("First paragraph.\n\nSecond paragraph.");
    const pasted = await sizes(page);
    check(pasted.value.includes("First paragraph.\n\nSecond paragraph."), "words pasted with paragraphs keep them", `pasted, the box holds ${JSON.stringify(pasted.value)}`);
    await browser.close();
  }

  console.log("\n  On a computer (1032 by 1376, a keyboard)");
  {
    const { browser, page, calls } = await open(1032, "en", { touch: false });
    await openThread(page, false);
    const rest = await sizes(page);
    const one = Math.round(2.75 * rest.rem * 10) / 10;
    check(rest.h === one && rest.buttonH === one, `at rest the box is one line, ${rest.h}px, as tall as Reply (${rest.font} on ${rest.line} lines)`, `at rest the box is ${rest.h}px, Reply ${rest.buttonH}px (one line is ${one}px)`);
    await box(page).click();
    await page.keyboard.type("Thank you.");
    await page.keyboard.press("Shift+Enter");
    await page.keyboard.type("God bless!");
    check((await sizes(page)).value === "Thank you.\nGod bless!" && !calls.some((c) => c.method === "POST"), "Shift+Enter begins a new line", "Shift+Enter did not begin a new line, or sent");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1500);
    const sent = calls.filter((c) => c.method === "POST").pop();
    check(sent?.body?.body === "Thank you.\nGod bless!", "Enter sends, as it always has, with the line kept", `Enter sent ${JSON.stringify(sent?.body)}`);
    await browser.close();
  }

  console.log("\n  In Arabic (390 by 844, real touch)");
  {
    const { browser, page } = await open(390, "ar");
    await openThread(page);
    await box(page).fill(WORDS.ar.typed);
    await page.waitForTimeout(300);
    const s = await sizes(page);
    check(s.dir === "rtl" && s.buttonLeft < s.boxLeft, "the box reads right to left, and Reply stands at its left, mirrored", `the box is ${s.dir}, Reply at ${s.buttonLeft} and the box at ${s.boxLeft}`);
    await browser.close();
  }

  console.log(`\nthe reply box: ${faults ? `${faults} faults` : "every check passes"}`);
  return faults === 0;
}

const ok = WALK ? await walk() : await stills();
process.exit(ok ? 0 : 1);
