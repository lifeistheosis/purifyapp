import Link from "next/link";

import { T } from "@/components/i18n/T";
import { NewCount } from "@/components/library/NewMarks";
import { FrameHeading } from "@/components/page/FrameHeading";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import type { PathStep } from "@/lib/theology/path";

import { CouncilPicture } from "./CouncilPicture";
import { FatherTiles } from "./FatherTiles";
import { SearchTheology } from "./SearchTheology";
import { WAYS, WAY_NEW, type FilmCouncil, type WayCounts } from "./TheologyLibrary";
import { TheologyWall } from "./TheologyWall";
import { WideDeeper } from "./WideDeeper";

import "@/components/page/frame.css";
import "./theology-wide.css";

/** What each way holds, in one sentence: Doctrine by its own page, the other three as Discover says them. */
const WAY_SAYS: Record<(typeof WAYS)[number]["key"], string> = {
  doctrine: "study.theology.doctrineLead",
  topics: "discover.tile.topicsBlurb",
  heresies: "discover.tile.heresiesBlurb",
  apologetics: "discover.tile.apologeticsBlurb",
};

/**
 * Theology on a computer (note 74; his word of 2026-12-26: "The theology on desktop could be more horizontal and with its own
 * optimized design"). The page frame's five columns (components/page/frame.css), the same order as the phone's page: the
 * faith by subject, then what is deeper, the councils, and the Fathers. Four parts, and each stands whole: the nine and the
 * reader's way on fill the first screen, and nothing is cut at an edge or waits behind a scroll to the side.
 *
 * One page for every reader. The phone chooses its head by the answer to Familiarity (./TheologyHub.tsx) because it shows one
 * thing at a time; here the way on, the search and the library stand together.
 *
 * Under 1024 wide the phone's page stands as it is.
 */
export function TheologyWide({
  steps,
  counts,
  councils,
  fathers,
  history,
}: {
  steps: PathStep[];
  counts: WayCounts;
  councils: FilmCouncil[];
  fathers: { slug: string; name: string; iconUrl?: string }[];
  history: { src: string; avif?: string; credit?: string };
}) {
  return (
    <div className="pf tw bg-night" data-theology-wide="">
      <div className="pf-in">
        <TheologyWall steps={steps} />

        <WideDeeper>
          <div className="pf-words">
            <FrameHeading id="tw-deeper" k="study.apologetics.goDeeper" />
            <SearchTheology className="tw-search tap-press" />
          </div>
          <ul className="pf-beside tw-ways" data-tour="ways">
            {WAYS.map((w) => (
              <li key={w.key}>
                <Link href={w.href} className="pf-door tap-press">
                  <span className="tw-way-name">
                    <span className="pf-name">
                      <T k={w.label} />
                    </span>
                    <span className="tw-count">{counts[w.key]}</span>
                    <NewCount section="theology" under={WAY_NEW[w.key]} />
                  </span>
                  <span className="pf-says">
                    <T k={WAY_SAYS[w.key]} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </WideDeeper>

        <section className="pf-row tw-councils" aria-labelledby="tw-councils">
          <div className="pf-words">
            <Link href="/councils" className="tw-all tap-press">
              <FrameHeading id="tw-councils" k="study.theology.ecumenicalCouncils" />
              <ChevronRight size={20} className="tw-on rtl:-scale-x-100" />
            </Link>
            <p className="pf-line">
              <T k="discover.tile.councilsBlurb" />
            </p>
          </div>
          <ul className="pf-wall">
            {councils.map((c) => (
              <li key={c.slug}>
                <Link href={`/councils/${c.slug}`} className="pf-tile tw-council tap-press">
                  <span className="pf-tile-in dark-island">
                    {c.picture ? (
                      <span data-carry={c.picture.src} className="pf-tile-pic">
                        <CouncilPicture src={c.picture.src} avif={c.picture.avif} credit={c.picture.credit} focus={c.picture.focus} />
                      </span>
                    ) : null}
                    <span data-carry-over="" className="pf-tile-words">
                      <span className="pf-says">{c.year}</span>
                      <span lang="en" dir="ltr" className="pf-name">
                        {c.byname}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {/* After the Seventh Council, the rest of the story. */}
            <li className="tw-history">
              <Link href="/history" className="pf-tile tw-council tap-press">
                <span className="pf-tile-in dark-island">
                  <span className="pf-tile-pic">
                    <picture>
                      {history.avif ? <source type="image/avif" srcSet={history.avif} /> : null}
                      <ArrivingImage src={history.src} title={history.credit} loading="lazy" decoding="async" style={{ objectPosition: "50% 22%" }} />
                    </picture>
                  </span>
                  <span className="pf-tile-words">
                    <span className="pf-name">
                      <T k="nav.discoverMenu.history" />
                    </span>
                    <span className="pf-says">
                      <T k="discover.tile.historyBlurb" />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          </ul>
        </section>

        <section className="pf-row" aria-labelledby="tw-fathers">
          <div className="pf-words">
            <FrameHeading id="tw-fathers" k="study.theology.fathersInStudies" />
          </div>
          <FatherTiles fathers={fathers} />
        </section>
      </div>
    </div>
  );
}
