"use client";

// The saint of the day on Purify's own card in the feed (2.0, his word of 2026-12-05: "make the
// saint of the day message look a little better ... saint of the day messages should look unique
// and distinct from everyone else's messages", and his yes the same day to the still in
// docs/plans/v2.0/asks-2026-12-05.md, part G). The saint's icon over the house's plate, the
// thread's name for the day, the saint or the feast, and the way to the life: each once, so the
// card under it draws no label and no title of its own. A staff reader, who is shown both
// calendars' threads, is told which calendar this one keeps.

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SaintIcon } from "@/components/saints/SaintIcon";
import { feastHeadline, type FeastCalendar } from "@/lib/community/feastText";
import { useSaintBrief } from "@/lib/saints/useSaintBrief";

export function FeastPlate({
  title,
  slug,
  calendar,
  staff,
}: {
  title: string | null | undefined;
  slug: string | null | undefined;
  calendar: FeastCalendar | null | undefined;
  staff: boolean;
}) {
  const { t } = useTranslate();
  const brief = useSaintBrief(slug);
  const { name, saint } = feastHeadline(title);
  return (
    <div className="mb-3.5 flex items-center gap-3.5" data-feast-plate="">
      <SaintIcon saint={{ name: brief?.name ?? name, iconUrl: brief?.iconUrl }} size="sm" className="rounded-xl" />
      <div className="min-w-0">
        <p className="font-sans text-caption font-semibold leading-tight text-paper/65">
          {saint ? t("today.saintEyebrow") : t("community.feastToday")}
          {staff ? (
            <span data-feast-calendar={calendar ?? "new"}>
              {" · "}
              {t(calendar === "old" ? "calendar.reckoning.old" : "calendar.reckoning.new")}
            </span>
          ) : null}
        </p>
        <p dir="auto" className="mt-1 font-heading text-[21px] font-bold leading-[1.2] tracking-[-0.01em] text-paper">
          {name}
        </p>
        {slug ? (
          <Link
            href={`/saints/${slug}`}
            className="hit-44 mt-1.5 inline-flex font-sans text-detail font-semibold text-premium-ink hover:text-paper"
          >
            {t("community.feastReadLife")}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
