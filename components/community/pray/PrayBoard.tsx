"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { NineHead } from "@/components/community/pray/NineHead";
import { PersonRow, PersonWaiting } from "@/components/community/pray/PersonRow";
import { useBoard } from "@/components/community/pray/useBoard";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Plus } from "@/components/ui/icons/Plus";
import { NoSignalLine } from "@/components/ui/NoSignalLine";
import { NINE_HERE } from "@/lib/campaigns/nine";
import { useCampaignUpkeep } from "@/lib/campaigns/useCampaignUpkeep";
import { movePage } from "@/lib/ui/inPageMove";

import "./pray.css";

/** How many stand there before "See all". */
const SHOWN = 4;

/**
 * Pray together (2.1, note 46; his Yes of 2026-12-26: "it has to be clean and minimal", "the overview should be brief"). Two
 * things: tonight's prayer under its icon, and who is asked for, in one list, the reader's own first
 * (lib/campaigns/boardList.ts). Gone with it: the picture behind the page's name, the two lists and the two pages behind
 * them, the filter, and the paragraph that said what it all is.
 *
 * Drawn only where Pray together is open to this reader, which the device alone is told: Community's first half
 * (components/community/CommunityClient.tsx), and by itself at /campaigns (`page`), behind the gate of its page.
 */
export function PrayBoard({ page = false }: { page?: boolean }) {
  const { t } = useTranslate();
  const { people, failed, nine, tries, again } = useBoard();
  const [whole, setWhole] = useState(false);
  useCampaignUpkeep(true);
  // The button goes as the rest come: whoever presses with a keyboard goes on from the first of them.
  useEffect(() => {
    if (whole) document.querySelectorAll<HTMLElement>("[data-people] > *")[SHOWN]?.focus({ preventScroll: true });
  }, [whole]);

  const shown = whole ? people : people?.slice(0, SHOWN);
  return (
    <div data-pray-board="" data-page={page || undefined} className="pray-board">
      {/* By itself it says its name where no bar does. */}
      {page ? <h1 className="hidden text-title text-ink md:block native-md-hidden">{t("community.prayTogether")}</h1> : null}
      {NINE_HERE ? <NineHead count={nine} /> : null}
      <section aria-labelledby="pray-asked">
        <div className="pray-asked-head">
          <h2 id="pray-asked" className="ui-heading">
            {t("campaigns.newlyAsked")}
          </h2>
          <Link href="/campaigns/new" data-ask="" className="ui-quiet ui-small hit-44 tap-press">
            <Plus size={16} />
            {t("prayNew.ask")}
          </Link>
        </div>
        {failed ? (
          <div data-people-failed="">
            <p role="alert" className="ui-line">
              {t("prayNew.failed")}
            </p>
            <button type="button" onClick={again} className="ui-quiet mt-3">
              {t("community.tryAgain")}
            </button>
            {typeof navigator !== "undefined" && !navigator.onLine ? <NoSignalLine tries={tries} className="mt-3" /> : null}
          </div>
        ) : !shown ? (
          <div aria-busy aria-label={t("common.loading")} className="pray-people">
            {Array.from({ length: SHOWN }, (_, i) => (
              <PersonWaiting key={i} />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <p data-people-none="" className="ui-line">
            {t("prayNew.none")}
          </p>
        ) : (
          <div data-people="" className="pray-people">
            {shown.map((person, i) => (
              <PersonRow key={person.id} person={person} late={i >= SHOWN} />
            ))}
          </div>
        )}
        {people && !whole && people.length > SHOWN ? (
          <button type="button" onClick={() => movePage(() => setWhole(true))} data-people-all="" className="ui-quiet tap-press pray-all">
            {t("common.seeAll")}
          </button>
        ) : null}
      </section>
    </div>
  );
}
