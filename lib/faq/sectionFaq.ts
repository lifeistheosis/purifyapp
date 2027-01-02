// Each section's most-asked questions, behind the "i" at the end of its top
// row (2.0; his word of 2026-11-30, "add a FAQ to every section ... as a
// pop-up ... a little info button", his "Yes to all recommended" to the plan,
// and his yes the same day to the drawings: docs/plans/v2.0/section-faq.md and
// docs/plans/v2.0/section-faq/drawings-390.jpg).
//
// Keys only, so every word is in the message catalogs. /faq's own questions
// and answers come first, word for word where they fit; the rest were written
// in English for his yes, each true of the app today (the pre-build gate, rule
// 4), and what is said of Purify's own words says they wait for a priest's
// review (docs/editorial-standards.md, the standing note, item 8). The owners'
// line is his approved wording (the plan, part 5), split at its question.
//
// Pure: no React, no window. lib/faq/__tests__/sectionFaq.test.ts holds it.

import { TEST_BUILD } from "@/lib/build/testBuild";

export const SECTIONS = ["prayers", "saints", "calendar", "bible", "councils", "theology", "history", "chants", "catechism", "community", "shop"] as const;

export type SectionId = (typeof SECTIONS)[number];

/**
 * A question's key, and the keys of its answer's paragraphs. `write`: the answer asks the reader to write to us, so the
 * way there stands under it (components/faq/WriteToUs.tsx). Two answers sent the reader to "the Support page" to write, and
 * that page is about supporting Purify and has nowhere to write (his note 5, 2026-12-23).
 */
export type SectionQuestion = { q: string; a: readonly string[]; write?: true };

/** Telling us of a mistake: the same question wherever a section's words could hold one. */
const MISTAKE: SectionQuestion = { q: "sectionFaq.mistake.q", a: ["sectionFaq.mistake.a"], write: true };

export const SECTION_FAQ: Record<SectionId, readonly SectionQuestion[]> = {
  prayers: [
    { q: "faq.prayerTexts.q", a: ["ui.theMorningAndEveningRules"] },
    { q: "sectionFaq.prayers.differ.q", a: ["sectionFaq.prayers.differ.a"] },
  ],
  saints: [
    { q: "sectionFaq.saints.lives.q", a: ["sectionFaq.saints.lives.a"] },
    { q: "sectionFaq.saints.ask.q", a: ["sectionFaq.saints.ask.a"], write: true },
    { q: "sectionFaq.saints.translate.q", a: ["sectionFaq.saints.translate.a"] },
    { q: "sectionFaq.saints.publicDomain.q", a: ["sectionFaq.saints.publicDomain.a"] },
    { q: "sectionFaq.saints.owners.q", a: ["sectionFaq.saints.owners.a"], write: true },
  ],
  calendar: [
    // The two reckonings are said here, behind the calendar's (i), and not again at the page's foot (his
    // minimalist batch of 2026-12-14, 5).
    { q: "faq.calendar.q", a: ["ui.theDefaultIsTheNew"] },
    { q: "faq.fasting.q", a: ["ui.trustYourPriestTheFasting"] },
    { q: "faq.jurisdiction.q", a: ["ui.noneInParticularWeTry"] },
  ],
  bible: [
    { q: "faq.bible.q", a: ["ui.theOldTestamentIsBrenton", "ui.theNewTestamentIsThe"] },
    { q: "faq.kingJames.q", a: ["ui.threeReasonsItIsPublic"] },
    { q: "faq.nestle.q", a: ["ui.weStartedWithRobinsonS"] },
    { q: "sectionFaq.bible.listen.q", a: ["sectionFaq.bible.listen.a"] },
  ],
  // In a test build what a council is comes first (2.1, N39), in words that wait for his priest.
  councils: TEST_BUILD
    ? [
        { q: "clarity.faq.what.q", a: ["clarity.faq.what.a1", "clarity.faq.what.a2", "clarity.faq.what.a3"] },
        { q: "clarity.faq.all.q", a: ["clarity.faq.all.a"] },
        { q: "sectionFaq.councils.source.q", a: ["sectionFaq.councils.source.a"] },
        { q: "clarity.faq.who.q", a: ["clarity.faq.who.a"] },
        MISTAKE,
      ]
    : [
        { q: "sectionFaq.councils.source.q", a: ["sectionFaq.councils.source.a"] },
        { q: "sectionFaq.councils.notes.q", a: ["sectionFaq.councils.notes.a"] },
        MISTAKE,
      ],
  theology: [{ q: "sectionFaq.theology.source.q", a: ["sectionFaq.theology.source.a"] }, MISTAKE],
  history: [{ q: "sectionFaq.history.source.q", a: ["sectionFaq.history.source.a"] }, MISTAKE],
  chants: [
    { q: "sectionFaq.chants.words.q", a: ["sectionFaq.chants.words.a"] },
    { q: "sectionFaq.chants.singers.q", a: ["sectionFaq.chants.singers.a"] },
    { q: "sectionFaq.chants.about.q", a: ["sectionFaq.chants.about.a"] },
  ],
  catechism: [{ q: "faq.catechism.q", a: ["faq.catechism.a1", "faq.catechism.a2"] }, MISTAKE],
  community: [
    { q: "sectionFaq.community.priest.q", a: ["community.askNote"] },
    { q: "sectionFaq.community.report.q", a: ["sectionFaq.community.report.a"] },
    { q: "sectionFaq.community.signIn.q", a: ["sectionFaq.community.signIn.a"] },
  ],
  shop: [
    { q: "sectionFaq.shop.sellers.q", a: ["sectionFaq.shop.sellers.a"] },
    { q: "sectionFaq.shop.help.q", a: ["sectionFaq.shop.help.a"] },
  ],
};

/** The pop-up's title, which is also its button's name: "About the Saints". */
export const sectionTitleKey = (section: SectionId) => `sectionFaq.title.${section}`;

/** The sections whose own page has only the app's back bar on a phone: their "i" stands at its end (NativeBackBar). */
export const BACK_BAR_SECTIONS: readonly SectionId[] = ["saints", "catechism", "community", "shop"];

/** The section whose own page an address is, for the bars that serve many pages; null for any other page. */
export function sectionOfPath(pathname: string): SectionId | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  const found = SECTIONS.find((s) => path === `/${s}`);
  return found ?? null;
}
