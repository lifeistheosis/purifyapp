import Link from "next/link";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { FaqInReadersLanguage } from "@/components/faq/FaqInReadersLanguage";
import { FaqList, type QA } from "@/components/faq/FaqList";
import { T } from "@/components/i18n/T";
import { SECTION_FAQ, SECTIONS } from "@/lib/faq/sectionFaq";
import { SUPPORT_EMAIL } from "@/lib/legal/entity";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

export const metadata = {
 title: "FAQ",
 description:
 "Common questions about Purify: Orthodox alignment, the Bible and its translations, the calendar, the prayers, the saints and their sources, the councils, Community, the shop, and privacy.",
};

const QUESTIONS: QA[] = [
 {
 q: "Is this Orthodox?",
 k: "faq.orthodox.q",
 a: (
 <>
 <p>
 <T k="ui.yesPurifyIsBuiltFor" />
 </p>
 </>
 ),
 },
 {
 q: "Which jurisdiction is this aligned with?",
 k: "faq.jurisdiction.q",
 a: (
 <>
 <p>
 <T k="ui.noneInParticularWeTry" />
 </p>
 </>
 ),
 },
 {
 q: "Which Bible do you use, and why?",
 k: "faq.bible.q",
 a: (
 <>
 <p>
 <T k="ui.theOldTestamentIsBrenton" />
 </p>
 <p>
 <T k="ui.theNewTestamentIsThe" />
 </p>
 </>
 ),
 },
 {
 q: "Why use the King James for the New Testament?",
 k: "faq.kingJames.q",
 a: (
 <>
 <p>
 <T k="ui.threeReasonsItIsPublic" />
 </p>
 </>
 ),
 },
 {
 q: "The Greek New Testament you show is Nestle 1904, why not Byzantine?",
 k: "faq.nestle.q",
 a: (
 <>
 <p>
 <T k="ui.weStartedWithRobinsonS" />
 </p>
 </>
 ),
 },
 {
 q: "Which calendar do you follow? Can I switch?",
 k: "faq.calendar.q",
 a: (
 <>
 <p>
 <T k="ui.theDefaultIsTheNew" />
 </p>
 </>
 ),
 },
 {
 q: "The fasting rule on the calendar looks different from what my priest says.",
 k: "faq.fasting.q",
 a: (
 <>
 <p>
 <T k="ui.trustYourPriestTheFasting" />
 </p>
 </>
 ),
 },
 {
 q: "Where did the daily prayer texts come from?",
 k: "faq.prayerTexts.q",
 a: (
 <>
 <p>
 <T k="ui.theMorningAndEveningRules" />
 </p>
 </>
 ),
 },
 {
 q: "Where are the Russian saints?",
 k: "faq.russianSaints.q",
 a: (
 <>
 <p>
 <T k="ui.theSaintsIndexLeansGreek" />
 </p>
 </>
 ),
 },
 {
 q: "Will there be akathists, audio, accounts, and cross-device sync?",
 k: "faq.roadmap.q",
 a: (
 <>
 <p>
 <T k="faq.roadmap.a" />{" "}
 <a
 href="/account"
 className="text-paper underline underline-offset-2 decoration-paper/30 hover:decoration-paper"
 >
 <T k="ui.accountPage" />
 </a>{" "}
 <T k="ui.atAnyTime" />
 </p>
 </>
 ),
 },
 {
 q: "Is Purify free? Will anything cost money?",
 k: "faq.free.q",
 a: (
 <>
 <p>
 <T k="faq.free.a1" />
 </p>
 <p>
 <T k="faq.free.a2" />{" "}
 <Link href="/pricing" className="text-paper underline underline-offset-2 decoration-paper/30 hover:decoration-paper">
 <T k="premium.seePlus" />
 </Link>
 </p>
 <p>
 <T k="plus.promise.supporters" />
 </p>
 </>
 ),
 },
 // The gift of Plus (/give, 2.0, live from 2026-11-28), on the website only:
 // the stores bill digital goods themselves and do not let an app point to a
 // purchase made elsewhere, so the apps' FAQ never names it.
 ...(IS_STATIC_EXPORT
 ? []
 : [
 {
 q: "Can I give Purify Plus to someone?",
 k: "faq.gift.q",
 a: (
 <p>
 <T k="faq.gift.a" />{" "}
 <Link href="/give" className="text-paper underline underline-offset-2 decoration-paper/30 hover:decoration-paper">
 <T k="faq.gift.link" />
 </Link>
 </p>
 ),
 },
 ]),
 {
 q: "What is Today's Catechism?",
 k: "faq.catechism.q",
 a: (
 <>
 <p>
 <T k="faq.catechism.a1" />
 </p>
 <p>
 <T k="faq.catechism.a2" />
 </p>
 </>
 ),
 },
 {
 q: "Do you collect any of my data?",
 k: "faq.data.q",
 a: (
 <>
 <p>
 <strong><T k="ui.withoutAnAccount" /></strong> <T k="faq.data.noAccount" />
 </p>
 <p>
 <strong><T k="ui.withAnAccount" /></strong> <T k="faq.data.account" />
 </p>
 <p>
 <T k="ui.inBothCasesOurHosting" />
 </p>
 <p>
 <T k="faq.data.counts" />{" "}
 <Link href="/privacy" className="text-paper underline underline-offset-2 decoration-paper/30 hover:decoration-paper">
 <T k="ui.privacyPage" />
 </Link>
 .
 </p>
 </>
 ),
 },
 {
 q: "How do I install this on my phone, and how do I send feedback?",
 k: "faq.install.q",
 a: (
 <>
 <p>
 <T k="faq.install.a" />
 </p>
 <p>
 <T k="ui.forFeedbackEmail" />{" "}
 <a
 href={`mailto:${SUPPORT_EMAIL}`}
 className="text-paper underline underline-offset-2 decoration-paper/30 hover:decoration-paper"
 >
 {SUPPORT_EMAIL}
 </a>
 <T k="ui.weReadEverythingWeAnswer" />
 </p>
 </>
 ),
 },
];

/**
 * Each section's own questions behind its "i" (2.0, lib/faq/sectionFaq.ts),
 * after the questions above, in the sections' order and each once, so "All
 * questions" in a section's pop-up finds every one of them here.
 */
const FROM_SECTIONS: QA[] = (() => {
  const seen = new Set<string>();
  return SECTIONS.flatMap((s) =>
    SECTION_FAQ[s].flatMap((item) => {
      if (!item.q.startsWith("sectionFaq.") || seen.has(item.q)) return [];
      seen.add(item.q);
      return [
        {
          q: item.q,
          k: item.q,
          a: (
            <>
              {item.a.map((key) => (
                <p key={key}>
                  <T k={key} />
                </p>
              ))}
            </>
          ),
        },
      ];
    }),
  );
})();

/**
 * The English FAQ, drawn here; another language the reader reads is its own
 * file, drawn on the device (components/faq/FaqInReadersLanguage.tsx).
 */
function FaqContent() {
 return (
 <FaqInReadersLanguage>
 <FaqList
 questions={[...QUESTIONS, ...FROM_SECTIONS]}
 eyebrow={<T k="faq.eyebrow" />}
 h1={<T k="faq.h1" />}
 lead="Honest answers. The first one is open; tap any other to expand."
 leadLang="en"
 />
 </FaqInReadersLanguage>
 );
}

/*
 * On a phone the page wears the bar every screen under You wears (1.8): the
 * way back, and the page's name once its own heading has gone up under the
 * bar. It is a row of Settings, and wore the apps' plain back bar until then.
 */
export default async function FaqPage() {
  return (
    <>
      <MobileTopBar titleKey="faq.eyebrow" back backFallback="/support" revealTitleOn="faq-title" />
      <FaqContent />
    </>
  );
}
