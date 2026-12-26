/**
 * The front page's title: five sentences whose first words change by turns (2.1, his words of 2026-12-26: "make the
 * "[pray with the]" change to different terms like "[learn about the] Orthodox Church every day""; components/marketing/
 * front/FrontTitle.tsx). In this order, and the first is the page's heading.
 *
 * Each language has whole sentences of its own, since in many the Church's name changes its form after another verb: there
 * the verbs are ones that keep it. A sentence's lines are parted by a line break, and only one line is ever different
 * (__tests__/frontTitle.test.ts), so the rest of the title has no reason to move.
 */
export const TITLE_TURNS = ["home.heroH1", "home.heroH1.learn", "home.heroH1.sing", "home.heroH1.read", "home.heroH1.discover"] as const;

/** The title line by line: one text where every sentence says the same, each sentence's own where they differ. */
export function titleLines(sentences: string[]): string[][] {
  const said = sentences.map((sentence) => sentence.split("\n"));
  return said[0].map((line, i) => (said.every((other) => other[i] === line) ? [line] : said.map((other) => other[i])));
}

/** Languages whose words for the Church are long: their title is a size smaller, so it is as tall as the others'. */
export const LONG_TITLE = ["bg", "el", "fil", "ka", "pl", "ru", "sr"];
