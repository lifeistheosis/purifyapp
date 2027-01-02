// The councils for somebody who does not know what a council is (2.1, N39). Each of the seven is the question it answered: it
// stands under its icon on the list, and again over the short answer on the council's own page. A local council says what it was
// about. Where each met is told with today's name, from what the registry holds (lib/councils/councils.ts, `location`).
//
// The words are the catalog's (clarity.councils.*), written with what each rests on in docs/plans/update-notes/prayers/councils.md.
// They touch doctrine, so they stand behind TEST_BUILD until his priest has read them.

/** One of the seven, in plain words: what was asked, how it came about, the answer after its "Yes", and why it matters. */
export type PlainCouncil = { question: string; story: string; answer: string; why: string; more?: { line: string; href: string } };

const plain = (n: number): PlainCouncil => ({
  question: `clarity.councils.${n}.question`,
  story: `clarity.councils.${n}.story`,
  answer: `clarity.councils.${n}.answer`,
  why: `clarity.councils.${n}.why`,
});

/** The seven by their place among them, from 1. */
export const PLAIN_COUNCILS: Readonly<Record<number, PlainCouncil>> = {
  1: plain(1),
  2: plain(2),
  3: plain(3),
  4: { ...plain(4), more: { line: "clarity.councils.4.more", href: "/history/non-chalcedonian-estrangement" } },
  5: plain(5),
  6: plain(6),
  7: plain(7),
};

/** What each local council was about. */
export const LOCAL_ABOUT: Readonly<Record<string, string>> = {
  "carthage-256": "clarity.councils.carthage256",
  "antioch-268": "clarity.councils.antioch268",
  "ancyra-314": "clarity.councils.ancyra",
  "neocaesarea-315": "clarity.councils.neocaesarea",
  gangra: "clarity.councils.gangra",
  "antioch-341": "clarity.councils.antioch341",
  sardica: "clarity.councils.sardica",
  laodicea: "clarity.councils.laodicea",
  "constantinople-394": "clarity.councils.constantinople394",
  "carthage-419": "clarity.councils.carthage419",
  "orange-529": "clarity.councils.orange",
  "jerusalem-1672": "clarity.councils.jerusalem",
};

/** Where each met, and where that is today. English, as every fact of a council is. */
export const PLACE_NOW: Readonly<Record<string, string>> = {
  "first-nicaea": "Nicaea, now İznik in Türkiye",
  "first-constantinople": "Constantinople, now Istanbul",
  ephesus: "Ephesus, near Selçuk in Türkiye",
  chalcedon: "Chalcedon, now a part of Istanbul",
  "second-constantinople": "Constantinople, now Istanbul",
  "third-constantinople": "Constantinople, now Istanbul",
  "second-nicaea": "Nicaea, now İznik in Türkiye",
  "antioch-268": "Antioch, now Antakya in Türkiye",
  "carthage-256": "Carthage, near Tunis in Tunisia",
  "ancyra-314": "Ancyra, now Ankara in Türkiye",
  "neocaesarea-315": "Neocaesarea, now Niksar in Türkiye",
  gangra: "Gangra, now Çankırı in Türkiye",
  "antioch-341": "Antioch, now Antakya in Türkiye",
  sardica: "Sardica, now Sofia in Bulgaria",
  "carthage-419": "Carthage, near Tunis in Tunisia",
  "constantinople-394": "Constantinople, now Istanbul",
  laodicea: "Laodicea, near Denizli in Türkiye",
  "jerusalem-1672": "Jerusalem and Bethlehem",
  "orange-529": "Orange, in the south of France",
};
