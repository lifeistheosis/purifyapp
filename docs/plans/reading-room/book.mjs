// The book in every drawing: St Gregory the Theologian on St Athanasius, word for word from data/saints.
import { app, json } from "./kit.mjs";

export const BOOK = { saint: "gregory-theologian", slug: "on-the-great-athanasius" };
export const KEY = `${BOOK.saint}/${BOOK.slug}`;
export const ADDRESS = `/saints/${KEY}`;
export const TEXT = json(`data/saints/${KEY}.json`);
/** A chapter's words, without the edition's own number before them ("5."), which its name already says. */
export const said = (n) => TEXT.sections.find((s) => s.n === n).paragraphs.map((p) => p.replace(/^\d+\.\s*/, ""));
const count = (s) => s.paragraphs.join(" ").trim().split(/\s+/).length;
const all = TEXT.sections.reduce((a, s) => a + count(s), 0);
/** Minutes left from the start of a chapter, at the app's own 180 words a minute, and how much of the book is behind it. */
export const leftAt = (n) => Math.round(TEXT.sections.filter((s) => s.n >= n).reduce((a, s) => a + count(s), 0) / 180);
export const doneAt = (n) => TEXT.sections.filter((s) => s.n < n).reduce((a, s) => a + count(s), 0) / all;
export const COVER = { title: TEXT.title, author: "St. Gregory the Theologian", iconUrl: `/covers/authors/${BOOK.saint}.v1.jpg`, focusY: app.SAINT_FACES[BOOK.saint] };

/** A reader who stopped at chapter 5 an hour ago, as the app keeps it on their own device (lib/reading/progress.ts). */
export const begun = (day) => ({
  "purify:reading-progress": JSON.stringify({ [KEY]: { n: 5, i: 4, of: TEXT.sections.length, at: day.getTime() - 3600e3, f: Number(doneAt(5).toFixed(2)) } }),
  "purify:reading-history": JSON.stringify([{ kind: "work", href: ADDRESS, title: TEXT.title, at: day.getTime() - 3600e3 }]),
});
