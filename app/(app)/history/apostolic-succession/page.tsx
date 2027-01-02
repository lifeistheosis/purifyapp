import type { Metadata } from "next";

import { PlainWords } from "@/components/clarity/PlainWords";
import { SectionInfo } from "@/components/faq/SectionInfo";
import { Churches } from "@/components/history/line/Churches";
import { SuccessionLine } from "@/components/history/SuccessionLine";
import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { LINES_OPEN } from "@/lib/history/linesOpen";

// The page over the twelve Churches' lines stands in a test build until his priest has read them (lib/history/linesOpen.ts).
// Every other build keeps the one line it had.
const TITLE = LINES_OPEN
  ? "From Christ to today: the Churches of the Apostles and their bishops"
  : "Apostolic succession: every Patriarch of Constantinople, back to the Apostle Andrew";
const DESCRIPTION = LINES_OPEN
  ? "Jerusalem, Antioch, Alexandria, Rome, Constantinople, Cyprus, Greece, Georgia, Bulgaria, Russia, Serbia and Romania: the saint each Church began with, its bishop today, and the line of every bishop between them."
  : "The line of the bishops of Constantinople from Patriarch Bartholomew back to the Apostle Andrew, whom Christ called: every name with the years they served and the saints' feast days, from the Ecumenical Patriarchate's own list.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/history/apostolic-succession" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article", url: "/history/apostolic-succession" },
};

/**
 * From Christ to today (N17; note 76, his word of 2026-12-27: "we're going to do all the canonical ones ... put their
 * lineage"): Christ, the twelve Churches, and a door to each one's line. It keeps the address the line of Constantinople had.
 */
function FromChristPage() {
  return (
    <>
      <MobileTopBar titleKey="study.history.succession.fromChrist" back backFallback="/history" revealTitleOn="line-title" trailing={<SectionInfo section="history" />} />
      <Churches
        lead={
          <header className="line-lead">
            <h1 id="line-title" className="text-title text-ink">
              <T k="study.history.succession.fromChrist" />
            </h1>
            <p className="history-lead">
              <T k="study.history.succession.churches" />
            </p>
            {/* What a bishop is, and why the line matters, for a reader who has not said that they know it (2.1, N39). */}
            <PlainWords line="clarity.line.row">
              <p className="ui-text line-plain">
                <T k="clarity.line.says" />
              </p>
            </PlainWords>
          </header>
        }
      />
    </>
  );
}

/**
 * The line of Constantinople's bishops, from Bartholomew back to Christ (his
 * word, 2026-12-02: "i want you to make a full entire lineage from one of our
 * patriarchs all the way back to jesus"). On the website first, and in the
 * apps from 2.0 at his word of 2026-12-05 ("yes this next build include
 * everything and also include the lineage"), though asked after 2.0's scope
 * froze (docs/plans/v2.0/SCOPE.md). The plan and its reasons:
 * docs/plans/v2.0/apostolic-succession.md.
 */
function ConstantinoplePage() {
  // The page's one h1, as History's own lead is (lib/history/__tests__/calmHistory.test.ts).
  const lead = (
    <header className="pb-6">
      <p className="font-sans text-caption font-semibold text-paper/65">
        <T k="study.history.succession.bar" />
      </p>
      <h1
        id="succession-title"
        className="mt-2 max-w-[720px] text-heading leading-[1.1] text-paper text-balance md:text-display-sm"
      >
        <T k="study.history.succession.title" />
      </h1>
      <p className="mt-3 max-w-[600px] font-sans text-ui leading-[1.6] text-paper/75">
        <T k="study.history.succession.lede" />
      </p>
    </header>
  );
  return (
    <>
      <MobileTopBar
        titleKey="study.history.succession.bar"
        back
        backFallback="/history"
        revealTitleOn="succession-title"
        trailing={<SectionInfo section="history" />}
      />
      <SuccessionLine lead={lead} />
    </>
  );
}

export default function ApostolicSuccessionPage() {
  return LINES_OPEN ? <FromChristPage /> : <ConstantinoplePage />;
}
