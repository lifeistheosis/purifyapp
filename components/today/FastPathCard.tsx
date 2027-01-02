"use client";

// A fast's own days on Today (N34, N76): the day a reader on its path is on, or, in the week before the fast and through
// it, the way to begin. It wears the first week's card, so the one card that asks is always the same card. The Nativity
// Fast's path is the one the app has; Great Lent's forty days take this place from February 21 (docs/plans/update-notes/
// lent/great-lent.md): its own label, "Day 12 of 40", the day's chapters, the same line. The fast is named once on the page:
// where the day's line over the greeting has said it, the card does not say it again.

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { WeekCard } from "@/components/onboarding/WeekCard";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useChurchDay } from "@/lib/calendar/useChurchDay";
import { useSpace } from "@/lib/onboarding/useSpace";
import { WEEK_PICTURES } from "@/lib/onboarding/weekPicture";
import { NATIVITY_PATH } from "@/lib/reading/nativity";
import { useNativityRow } from "@/lib/reading/useNativityRow";
import { firstFastKey } from "@/lib/today/firstScreen";

export function FastPathCard() {
  const day = useChurchDay();
  const { fastApplies, fasting } = useSpace();
  const [style] = useCalendarStyleDefault();
  const { t } = useTranslate();
  const row = useNativityRow(day?.today ?? null, style);
  if (!day || !row || !fastApplies) return null;
  const on = row.kind === "day" ? row : null;
  const named = firstFastKey(day, fasting)?.startsWith("calendar.fast.nativity");
  return (
    <WeekCard
      state="waits"
      picture={WEEK_PICTURES.fathersPath}
      eyebrow={named ? undefined : t("today.nativity.label")}
      title={on ? t("today.nativity.day", { n: on.n, total: on.of }) : t("today.nativity.invite")}
      action={t(on ? "reading.featured.read" : "today.prayNow.begin")}
      run={on ? (on.n - 1) / on.of : undefined}
      href={`/reading/paths/${NATIVITY_PATH}${on ? `#day-${on.n}` : ""}`}
    />
  );
}
