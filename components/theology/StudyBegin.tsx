"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { studyPlace } from "@/lib/theology/path";
import { usePathProgress } from "@/lib/theology/usePathProgress";

/** A study's one button: Begin at its first part, or Continue at the part the reader reached, which this device keeps. */
export function StudyBegin({ slug, total }: { slug: string; total: number }) {
  const { t } = useTranslate();
  const { begun, resume } = studyPlace(usePathProgress(), slug, total);
  return (
    <Link href={`/theology/${slug}/read#part-${resume}`} data-study-begin="" className="ui-full tap-press prayer-begin">
      {begun ? `${t("common.continue")} · ${t("paths.part", { n: resume, total })}` : t("onboard.day1.open")}
    </Link>
  );
}
