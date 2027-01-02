// New here? Start here (2.1, N31: "new here start here needs a full revamp"): seven questions somebody new to the Orthodox
// Church has, each with a short answer, the icon of what it asks about, and one page to go on to. Until 2.1 the page was seven
// tasks in a numbered list, which asked a stranger to pray before it said who is prayed to.
//
// Jesus first, and a church door last. Every word is a line of the catalog under `newcomer.`, in the order it is met in
// docs/plans/update-notes/prayers/newcomer-words.md, where each says what it rests on. They wait for the priest, so the pages
// stand in a test build alone (lib/build/testBuild.ts); everybody else has the old one (components/start/StartHere.tsx).

import { ART } from "@/lib/art/art";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";

export type QuestionPicture = { src: string; width: number; height: number; /** Our own drawing, and no icon. */ drawn?: { avif: string } };

export type Question = {
  id: string;
  /** Its address under /start/, in the words people ask it with. */
  slug: string;
  title: string;
  /** One paragraph, or two. */
  answer: string[];
  door: { href: string; title: string; note: string };
  picture: QuestionPicture;
};

/** The icon that stands for a subject of Theology: the same picture all over the app. */
function icon(subject: string): QuestionPicture {
  const { src, width, height } = THEOLOGY_SUBJECTS.find((s) => s.id === subject)!.picture;
  return { src, width, height };
}

const ask = (id: string) => `newcomer.ask.${id}`;

export const QUESTIONS: readonly Question[] = [
  {
    id: "christ",
    slug: "who-is-jesus-christ",
    title: ask("christ.title"),
    answer: [ask("christ.answer")],
    door: { href: "/bible/john/1", title: ask("christ.door"), note: ask("christ.note") },
    picture: icon("christ"),
  },
  {
    id: "church",
    slug: "what-is-the-orthodox-church",
    title: ask("church.title"),
    answer: [ask("church.answer"), ask("church.others")],
    door: { href: "/history/pentecost", title: ask("church.door"), note: ask("church.note") },
    picture: icon("church"), // Pentecost: the day it began, which its page tells
  },
  {
    id: "faith",
    slug: "what-do-orthodox-christians-believe",
    title: ask("faith.title"),
    answer: [ask("faith.answer")],
    door: { href: "/prayers/creed", title: "start.liturgy.link.creed", note: ask("faith.note") },
    picture: icon("trinity"),
  },
  {
    id: "icons",
    slug: "what-are-icons-and-saints",
    title: ask("icons.title"),
    answer: [ask("icons.answer"), ask("icons.saints")],
    door: { href: "/theology/the-holy-icons", title: ask("icons.door"), note: ask("icons.note") },
    picture: icon("icons"), // the feast of the icons, with the saints who kept them
  },
  {
    id: "prayer",
    slug: "how-do-orthodox-christians-pray",
    title: ask("prayer.title"),
    answer: [ask("prayer.answer")],
    door: { href: "/prayers/learning/what-is-prayer", title: "onboard.day1.whatIsPrayer.title", note: ask("prayer.note") },
    picture: icon("scripture"), // the Three Hierarchs, who taught the Church to pray: the lesson opens under the same icon
  },
  {
    id: "sunday",
    slug: "what-happens-on-a-sunday",
    title: ask("sunday.title"),
    answer: [ask("sunday.answer")],
    door: { href: "/start/first-liturgy", title: "start.liturgy.title", note: "onboard.day1.firstLiturgy.body" },
    picture: icon("mysteries"), // the Mystical Supper
  },
  {
    id: "parish",
    slug: "is-there-a-church-near-me",
    title: ask("parish.title"),
    answer: [ask("parish.answer")],
    door: { href: "/parishes", title: "start.step.parish.title", note: ask("parish.note") },
    picture: { src: ART.parish.webp, width: ART.parish.width, height: ART.parish.height, drawn: { avif: ART.parish.avif } },
  },
];

export const questionHref = (q: Pick<Question, "slug">): string => `/start/${q.slug}`;

/** A question with its place among the seven, and the one after it. */
export function questionAt(slug: string): { question: Question; n: number; next: Question | null } | null {
  const i = QUESTIONS.findIndex((q) => q.slug === slug);
  return i < 0 ? null : { question: QUESTIONS[i], n: i + 1, next: QUESTIONS[i + 1] ?? null };
}
