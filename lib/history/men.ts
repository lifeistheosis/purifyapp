// What is told of a bishop of the line who is not a saint (note 73): three or four facts, each in date order, and each from a
// named book in the public domain. The words are ours and plain; nothing is said that the book does not say.
//
// Most of the men have none here yet. Such a man has his page all the same: his name and his years as his Church's list
// gives them, who came before him and who after, and the door to the whole line. Before Metrophanes the page says what the
// line says: that its bishops are known from later lists.
//
// A man a council condemned has that said first, with the council (`judged`), and never softened or sharpened.

import type { ChurchId } from "./churches";

export interface Fact {
  /** The year it happened, or the years. */
  when: string;
  /** What he did, in a few words. */
  what: string;
  text: string;
  /** History's own account of it, by its slug (lib/history/events.ts). */
  event?: string;
}
export interface Man {
  judged?: string;
  facts: Fact[];
  /** Where the facts are read. The list of his years is named after them on every page. */
  sources: { label: string; url: string }[];
}

/** By Church, and by the man's own name in its address: two Churches may each have a man of one name. */
export const MEN: Partial<Record<ChurchId, Record<string, Man>>> = {
  constantinople: {
    // Schaff, § 13: the two professors, the Augsburg Confession in Greek and his answer of 1576 ("commending only its
    // indorsement of the early œcumenical Synods and its view on the marriage of priests"); "twice arbitrarily deposed, saw the
    // old patriarchal church turned into a mosque"; and "a collecting tour through Russia, where he was received with great
    // honor, and induced to confer upon the Metropolitan of Moscow the patriarchal dignity over Russia (1589)". The years he was
    // out are the list's own.
    "jeremias-ii": {
      facts: [
        {
          when: "1576",
          what: "He answered the Lutherans",
          text: "Two professors at Tübingen in Germany sent him their confession of faith in Greek and asked what he thought of it. He wrote back at length. He agreed with them on the early councils and on married priests, and on little else.",
        },
        {
          when: "1579, 1584",
          what: "Twice deposed, and twice restored",
          text: "He was removed twice without cause, and came back each time. In those years the old patriarchal church was turned into a mosque.",
        },
        {
          when: "1589",
          what: "He gave Russia its first Patriarch",
          text: "He travelled through Russia to ask for help and was received with great honour. There he raised the Metropolitan of Moscow to be a Patriarch.",
          event: "moscow-patriarchate-established",
        },
      ],
      sources: [
        {
          label: "Philip Schaff, The Creeds of Christendom, vol. I (1877), § 13",
          url: "https://www.ccel.org/ccel/schaff/creeds1.v.iii.html",
        },
      ],
    },
    // Socrates VII.29 (ordained April 10, 428; "distinguished for his excellent voice and fluency of speech"), VII.32 (Anastasius's
    // sermon, and that Nestorius "totally rejected the epithet Theotocos") and VII.34 (deposed; "banished to the Oasis").
    nestorius: {
      judged: "Condemned by the Third Ecumenical Council, at Ephesus, in 431.",
      facts: [
        {
          when: "428",
          what: "Brought from Antioch",
          text: "The emperors sent for him, a stranger to the city, because he was known for his fine voice and his speaking.",
        },
        {
          when: "428 to 431",
          what: "He refused to call Mary the Mother of God",
          text: "A priest who had come with him preached that no one should call her Theotokos, the one who gave birth to God. Nestorius took his side, and rejected the title in sermons of his own.",
        },
        {
          when: "431",
          what: "Deposed at Ephesus",
          text: "The bishops examined his sermons and deposed him. He was banished to the Oasis, in Egypt.",
          event: "council-of-ephesus",
        },
      ],
      sources: [
        {
          label: "Socrates Scholasticus, Church History VII.29, 32 and 34, tr. A. C. Zenos (1890)",
          url: "https://www.newadvent.org/fathers/26017.htm",
        },
      ],
    },
  },
};

/** Whether his life is written. Until it is, his page is short: it says noindex, and stands in no sitemap (app/sitemap.ts). */
export const isWritten = (see: ChurchId, id: string) => MEN[see]?.[id] !== undefined;
/** Every man whose life is written, with his Church. */
export const WRITTEN = Object.entries(MEN).flatMap(([church, men]) => Object.keys(men).map((man) => ({ church: church as ChurchId, man })));
