import type { Cite } from "@/lib/citations/cite";

/**
 * The quotations inside a saint's life as it is written (1.8, the owner's
 * "whatever quote ... you can easily see where it comes from"): each one's
 * words as the life gives them, and where they stand. The page numbers each
 * where it stands and lists it under the life (components/saints/
 * LifeSection.tsx). A life in another language has its own words, and its
 * marks show only where these words are found. Held by
 * lib/citations/__tests__/quotes.test.ts.
 *
 * A name's meaning in quotation marks ("who is like God?", "Khoni") is a
 * gloss, not a quotation, and carries none.
 */
export const LIFE_QUOTES: Readonly<Record<string, readonly { words: string; cite: Cite }[]>> = {
  "archangel-michael": [
    // Brenton's Daniel, the app's own (the life gave the King James words until 2026-10-18).
    { words: "that stands over the children of thy people", cite: { kind: "scripture", book: "daniel", chapter: 12, from: 1 } },
    { words: "the Lord rebuke thee", cite: { kind: "scripture", book: "jude", chapter: 1, from: 9 } },
  ],
  "alexander-of-alexandria": [
    // Arius's words, as St Athanasius records them.
    { words: "there was when He was not", cite: { kind: "work", saint: "athanasius-the-great", work: "four-discourses-against-the-arians", section: 1, paragraph: 43 } },
  ],
  "cyril-of-jerusalem": [
    {
      words: "the right reverend and most religious Cyril is bishop, who was some time ago canonically ordained by the bishops of the province, and has in several places fought a good fight against the Arians.",
      cite: { kind: "council", council: "first-constantinople", document: "the-synodical-letter", section: 6 },
    },
  ],
  "xenia-of-petersburg": [
    // Her cry before Ivan VI's death, as her oldest printed Life gives it:
    // "там кровь, кровь, кровь!" (1.9, the owner's word of 2026-11-13; the
    // last words of a longer answer, which the life tells in ours). The
    // Russian is public domain; the English of these three words is ours, and
    // the line says so (lib/saints/lifeSources.ts, bulgakovsky).
    {
      words: "Blood, blood, blood!",
      cite: {
        kind: "text",
        author: "D. G. Bulgakovsky",
        work: "The Servant of God Xenia, or Andrei Feodorovich the Holy Fool",
        place: "on her foretelling of the death of Ivan VI",
        edition: "St. Petersburg, 1890; 2nd edition 1891, in Russian; the English is ours",
      },
    },
  ],
  // January (N52): each in the book the life is read from, as the app carries it.
  "prophet-malachi": [
    { words: "Return to me, and I will return to you, saith the Lord Almighty.", cite: { kind: "scripture", book: "malachi", chapter: 3, from: 7 } },
  ],
  "thaddeus-of-edessa": [
    {
      words: "If we have forsaken that which was our own, how shall we take that which is another’s?",
      cite: { kind: "work", saint: "thaddeus-of-edessa", work: "the-abgar-documents", section: 20, paragraph: 0 },
    },
  ],
  "prophet-micaiah": [
    { words: "As the Lord lives, whatsoever the Lord shall say to me, that will I speak.", cite: { kind: "scripture", book: "1-kings", chapter: 22, from: 14 } },
  ],
  "theodosius-the-cenobiarch": [
    {
      words: "If any one receives not the four general councils as the four gospels, let him be anathema.",
      cite: { kind: "work", saint: "theodosius-the-cenobiarch", work: "life-of-theodosius", section: 1, paragraph: 2 },
    },
  ],
  "macarius-the-great": [
    { words: "Great strength hath gone forth from these hands.", cite: { kind: "work", saint: "macarius-the-great", work: "sayings-of-abba-macarius", section: 4, paragraph: 0 } },
  ],
  "maximus-the-confessor": [
    { words: "not as I will, but as thou wilt.", cite: { kind: "scripture", book: "matthew", chapter: 26, from: 39 } },
  ],
  "apostle-timothy": [
    { words: "be thou an example of the believers, in word, in conversation, in charity, in spirit, in faith, in purity.", cite: { kind: "scripture", book: "1-timothy", chapter: 4, from: 12 } },
  ],
  "xenophon-and-mary": [
    { words: "the Lord gave, the Lord has taken away: as it seemed good to the Lord, so has it come to pass ...", cite: { kind: "scripture", book: "job", chapter: 1, from: 21 } },
  ],
  "john-chrysostom": [
    { words: "do not plunge me into a second widowhood", cite: { kind: "work", saint: "john-chrysostom", work: "on-the-priesthood", section: 1, paragraph: 5 } },
  ],
  "ephraim-the-syrian": [
    { words: "In this day in which the Rich became poor for our sakes, let the rich man make the poor man share with him at his table.", cite: { kind: "work", saint: "ephraim-the-syrian", work: "hymns-on-the-nativity", section: 1, paragraph: 10 } },
  ],
  "ignatius-of-antioch": [
    { words: "Now I begin to be a disciple.", cite: { kind: "work", saint: "ignatius-of-antioch", work: "epistle-to-the-romans", section: 6, paragraph: 0 } },
  ],
  "cyrus-and-john": [
    { words: "freely ye have received, freely give.", cite: { kind: "scripture", book: "matthew", chapter: 10, from: 8 } },
  ],
};

/**
 * Quotations a life gave with no public-domain text behind them, taken out
 * of its words (told in our own voice instead, without quotation marks) on
 * the owner's word of 2026-10-18, and kept here with where we looked so they
 * can come back once sourced. Never shown.
 */
export const HIDDEN_LIFE_QUOTES: Readonly<Record<string, readonly { words: string; cite: Cite }[]>> = {
  "moses-the-ethiopian": [
    {
      words: "My own sins run out behind me, and I do not see them, and I have come today to judge the sins of another.",
      cite: {
        kind: "untraced",
        searched: "The saying of the basket of sand (Sayings of the Desert Fathers, Moses 2) is not in any public-domain text the app carries: no Apophthegmata is in the library, and Budge's Paradise of the Fathers, the public-domain English, is not in the app.",
      },
    },
  ],
};
