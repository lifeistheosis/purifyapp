import type { Metadata } from "next";

import { ArtHead } from "@/components/art/ArtHead";
import { CouncilMap } from "@/components/councils/CouncilMap";
import { SectionInfo } from "@/components/faq/SectionInfo";
import { HistoryFront } from "@/components/history/HistoryFront";
import { LinesDoor } from "@/components/history/line/LinesDoor";
import { SuccessionDoor } from "@/components/history/SuccessionLine";
import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { SearchDoor } from "@/components/search/SearchField";
import { LINES_OPEN } from "@/lib/history/linesOpen";
import { historyMap } from "@/lib/history/map";

export const metadata: Metadata = {
  title: "Orthodox History, a timeline of the Church",
  description:
    "Two thousand years of Orthodox Christian history in eleven ages: the apostles, the martyrs, the councils, the schisms, and the missions, every event sourced and cited, free.",
  alternates: { canonical: "/history" },
  openGraph: {
    title: "Orthodox History, a timeline of the Church",
    description: "Two thousand years of the Orthodox Church, from Pentecost to the present, every event sourced and cited, free.",
    type: "website",
    url: "/history",
  },
};

/**
 * Orthodox History (2.2, N16: "i want structure, simplicity, and better formatting and flow"): its name and one line, the
 * door to the line of bishops, the ages in order (components/history/HistoryFront.tsx), and the map. The words are the
 * reader's language, looked up on the device (<T>), so the apps' export, written once, follows the phone.
 */
export default function HistoryPage() {
  return (
    <>
      <MobileTopBar titleKey="nav.discoverMenu.history" back backFallback="/discover" revealTitleOn="history-title" trailing={<SectionInfo section="history" />} />
      <div className="history-page">
        {/* Silver Night: this place's picture as its head, carried from its Discover door (2.0, components/art/ArtHead.tsx). */}
        <ArtHead place="history" />
        <header className="history-head">
          <div>
            <h1 id="history-title" className="text-title leading-[1.2] text-ink">
              <T k="nav.discoverMenu.history" />
            </h1>
            <p className="history-lead">
              <T k="study.history.lead" />
            </p>
          </div>
          {/* On the website's wide page, whose bar has no magnifier (ages.css). */}
          <SearchDoor place="history" placeholderKey="study.history.searchChurchHistory" className="history-find" />
        </header>
        {/* From Christ to today, where the twelve Churches' lines stand; elsewhere the line of Constantinople's bishops. */}
        {LINES_OPEN ? <LinesDoor /> : <SuccessionDoor className="mt-4" />}
        <HistoryFront />
        {/* The same events on the map, with the councils (1.8). */}
        <div className="history-map">
          <CouncilMap {...historyMap()} titleKey="history.map.title" introKey="history.map.intro" />
        </div>
      </div>
    </>
  );
}
