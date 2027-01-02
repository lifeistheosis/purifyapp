"use client";

import Link from "next/link";

import { NineReminder } from "@/components/community/pray/NineReminder";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { StageIcon } from "@/components/prayers/StageIcon";
import { NINE_HREF, NINE_ICON, nineSays, type NineCount } from "@/lib/campaigns/nine";
import { useHour } from "@/lib/prayers/useHour";

import "./pray.css";

/**
 * The head of Pray together (2.1, note 46; his Yes of 2026-12-26): one prayer that everyone says at nine, each where they are.
 * Rublev's Trinity stands whole, with its words under it and none upon it; then how many prayed, or the hour alone while
 * nobody is counted; one line; and Pray, at whatever hour it is. The icon goes with the finger into the prayer's own page
 * (lib/ui/routeMotion.ts carries the one beside a plain link).
 */
export function NineHead({ count }: { count: NineCount | null }) {
  const { t, tn } = useTranslate();
  const said = nineSays(count, useHour() ?? 0);
  return (
    <section aria-labelledby="pray-nine" data-nine="" className="pray-nine">
      <div className="prayer-stage">
        <StageIcon icon={NINE_ICON} data-carry="nine" />
      </div>
      <div className="pray-nine-words">
        <h2 id="pray-nine" className="pray-nine-says">
          {said ? tn(`prayNew.${said.line}`, said.many) : t("prayNew.nine")}
        </h2>
        <p className="ui-line">{t(said ? "prayNew.turn" : "prayNew.nineLine")}</p>
      </div>
      <Link href={NINE_HREF} data-nine-pray="" className="ui-full tap-press pray-nine-go">
        {t("streak.pray")}
      </Link>
      <NineReminder />
    </section>
  );
}
