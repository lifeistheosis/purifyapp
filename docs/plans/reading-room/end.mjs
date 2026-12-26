// A book's end (his note 18 and his word of 2026-12-24): the finish every end wears, with no light behind it, then one
// question about the book, then more like it, and the edition at the foot. What follows a reader's answer is one board.
// Drawn by mock.mjs beside this file.
import { FINISH, T, finish, icon, join, open, put, readTo } from "./kit.mjs";
import { ADDRESS, TEXT, begun } from "./book.mjs";

const LAST = TEXT.sections.at(-1).n;
const DAY = new Date("2026-12-26T09:41:00");

// ── One look for all of his questions: a short heading, one quiet line, and the app's own rows of choices ───────
const HEADING = "font-sans! text-[19px] font-semibold leading-tight tracking-[-0.01em] text-paper";
/** One answer, as the app's own choice is drawn (components/reading/FilterSheet.tsx, Choice). */
const answer = (say, on, dim) => `<li><button type="button" aria-pressed="${!!on}" class="flex min-h-12 w-full items-center gap-3 py-2 text-start font-sans ${dim ? "text-paper/60" : "text-paper/85"}">
  <span class="min-w-0 flex-1 text-ui ${on ? "font-semibold text-paper" : ""}">${say}</span><span aria-hidden class="inline-flex w-5 shrink-0 justify-center text-paper">${on ? icon("Check", 18) : ""}</span></button></li>`;
const question = ({ ask, say, answers, on }) => `<section data-question class="text-start"><h2 class="${HEADING}">${ask}</h2>
  ${say ? `<p class="mt-1.5 font-sans text-detail leading-[1.5] text-paper/60">${say}</p>` : ""}
  ${answers ? `<ul class="mt-2 divide-y divide-paper/8">${answers.map((a) => answer(a, a === on, on && a !== on)).join("")}</ul>` : ""}</section>`;
/** Two ways on, one as easy to tap as the other. */
const two = (yes, no) => `<div class="mt-5 grid grid-cols-2 gap-2.5"><button type="button" class="tap-press inline-flex min-h-12 items-center justify-center rounded-pill bg-paper px-4 font-sans text-ui font-semibold text-night">${yes}</button>
  <button type="button" class="tap-press inline-flex min-h-12 items-center justify-center rounded-pill border border-paper/25 px-4 font-sans text-ui font-semibold text-paper">${no}</button></div>`;

const FIELD = `<textarea aria-label="What is one thing you wish Purify did?" rows="4" class="mt-3 block w-full resize-none rounded-lg border border-paper/15 bg-night px-3.5 py-2.5 font-sans text-ui text-paper"></textarea>`;

/** His five questions and their answers, word for word (docs/plans/v2.1/talk-2026-12-23.md, 18). The quiet lines, the
 *  offer and the thanks are ours; each new line goes into every catalog when it is built. */
const t = T("en");
const FIRST = { ask: "Did this book help you?", say: "Your answer is kept without your name.", answers: ["Very much", "A little", "Not for me"] };
// Arabic for the drawing alone, to see it stand from the right; it is translated and checked when it is built.
const FIRST_AR = { ask: "هل أفادك هذا الكتاب؟", say: "تُحفظ إجابتك من دون اسمك.", answers: ["كثيرًا", "قليلًا", "ليس لي"] };
const NEXT = {
  // For a reader who may have the month, in place of the question he answered.
  offer: question({ ask: "Thank you. Four more questions?", say: "They take about a minute. A month of Purify Plus is our thanks, whatever you answer." }) + two("Answer them", t("plus.notNow")),
  1: question({ ask: "What made it hard to keep reading?", say: "1 of 4", answers: ["Nothing", "Its length", "The old words", "Finding my place", "I would rather listen"] }),
  2: question({ ask: "What do you come to Purify for most?", say: "2 of 4", answers: ["To pray", "To read", "To listen", "To learn", "The calendar"] }),
  3: question({ ask: "How would you feel if Purify were gone tomorrow?", say: "3 of 4", answers: ["Very sad", "A little sad", "I would manage"] }),
  4: question({ ask: "What is one thing you wish Purify did?", say: "4 of 4 · It reaches us without your name." }) + FIELD + two("Send", "Nothing to add"),
  thanks: question({ ask: "Thank you.", say: "A month of Purify Plus is yours, until January 26. No card is asked for, and nothing renews." }),
  // In place of the first question, for a reader whose app is in another language than the book's.
  language: question({ ask: "Would you like this book in Spanish?", say: "Your answer tells us which language needs books next." }) + `<div class="mt-5"><button type="button" class="tap-press inline-flex min-h-12 items-center justify-center rounded-pill bg-paper px-8 font-sans text-ui font-semibold text-night">Yes, please</button></div>`,
};

const drawEnd = ({ html, like, title }) => {
  const mark = document.querySelector("[data-read-to-end]"), source = document.querySelector("footer#source");
  const end = document.createElement("div");
  end.setAttribute("data-drawn", "");
  end.className = "mx-auto max-w-[680px] font-sans xl:max-w-[36em]";
  end.innerHTML = html;
  mark.closest("section").after(end);
  // More like this: the app's own row, as the room draws it for a reader of this book.
  end.querySelector("[data-like]").innerHTML = like;
  const row = end.querySelector("[data-reading-row]");
  row.setAttribute("data-reading-row", "more-like-this");
  row.classList.remove("mt-9", "md:mt-11");
  const h = row.querySelector("h2");
  h.textContent = title;
  h.classList.add("font-sans!");
  source.classList.remove("border-t", "pt-8");
  source.classList.add("mt-9");
};
/** The row the room draws under "Because you read" this book: the same works, by the same rule (moreLikeThis). */
async function alike(o) {
  const r = await open("/reading", { ...o, scale: 1, day: DAY, set: begun(DAY), ready: '[data-reading-row="because"]' });
  await r.page.evaluate(() => document.querySelector('[data-reading-row="because"]').scrollIntoView({ block: "center" }));
  await r.page.waitForTimeout(900);
  const html = await r.page.evaluate(() => document.querySelector('[data-reading-row="because"]').outerHTML);
  await r.ctx.close();
  return html;
}
export async function end({ drawn, y = 118, ...o }) {
  const like = drawn ? await alike({ w: o.w, h: o.h, l: o.l }) : "";
  const r = await open(`${ADDRESS}#s${LAST}`, { day: DAY, ready: `[data-chapter="${LAST}"]`, ...o });
  if (drawn) {
    const say = T(r.l), html = `<div class="mt-14">${finish(TEXT.title, say("reading.work.finished"), 'lang="en" dir="ltr"')}</div>
      <div data-asked class="mt-12">${question(r.l === "ar" ? FIRST_AR : FIRST)}</div><div data-like class="mt-9"></div>`;
    await r.page.addStyleTag({ content: FINISH });
    await put(r, `${html}${Object.values(NEXT).join("")}<i class="font-sans! mt-9"></i>`, drawEnd, { html, like, title: say("reading.work.moreLikeThis") });
  }
  // Read down to it, so the bars have left as they do for a reader.
  await readTo(r, "[data-work-end]", y);
  await r.page.waitForTimeout(900);
  // The thin line at the top of the reader is full at the last word: it measures the text, not what stands under it.
  if (drawn) await r.page.evaluate(() => { document.querySelector("[data-work-progress] div div").style.transform = "scaleX(1)"; });
  return r;
}
/** What stands in the first question's place, one after another: his whole minute on one board. */
const place = (r, html) => r.page.evaluate((h) => { document.querySelector("[data-asked]").innerHTML = h; document.querySelector("[data-like]").style.visibility = "hidden"; }, html);
async function flow(to) {
  const r = await end({ drawn: true }), parts = [];
  for (const html of [question(FIRST), ...["offer", 1, 2, 3, 4, "thanks", "language"].map((k) => NEXT[k])]) {
    await place(r, html);
    await r.page.evaluate(() => scrollBy({ top: document.querySelector("[data-asked]").getBoundingClientRect().top - 200, behavior: "instant" }));
    await r.page.waitForTimeout(150);
    const y = await r.page.evaluate(() => document.querySelector("[data-asked]").getBoundingClientRect().top);
    parts.push(await r.page.screenshot({ clip: { x: 0, y: y - 30, width: 390, height: 372 } }));
  }
  await r.ctx.close();
  await join(parts, to, { across: true, gap: 28, per: 4 });
}
const asked = (k, o) => async () => { const r = await end({ drawn: true, scale: 1, ...o }); await place(r, NEXT[k]); return r; };

export const JOINED = { "end-questions": flow };
export const SHOTS = {
  "end-before": () => end({ y: 420 }),
  "end-after": () => end({ drawn: true }),
  "end-ar": () => end({ drawn: true, l: "ar" }),
};
export const CHECKS = {
  "end at 390 in English": { make: () => end({ drawn: true, scale: 1 }), at: ["[data-finish]", "[data-asked]"], pages: 2 },
  "end at 360 in Arabic": { make: () => end({ drawn: true, scale: 1, l: "ar", w: 360, h: 740 }), at: ["[data-finish]", "[data-asked]"], pages: 2 },
  "end at 412 in English": { make: () => end({ drawn: true, scale: 1, w: 412, h: 915 }), at: ["[data-finish]", "[data-asked]"], pages: 2 },
  ...Object.fromEntries(Object.keys(NEXT).map((k) => [`end at 360 with ${/\d/.test(k) ? `question ${k}` : k}`, { make: asked(k, { w: 360, h: 740 }), at: ["[data-asked]"], pages: 1 }])),
};
