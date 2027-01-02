"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PrayerDoorLink } from "@/components/prayers/screen/PrayerDoorLink";
import { useKeptToday } from "@/components/today/PrayNowCard";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { hoursTimeline, litAt } from "@/lib/prayers/dayTimeline";
import { headIcon } from "@/lib/prayers/headIcon";
import { useHour } from "@/lib/prayers/useHour";

import { WayRow } from "./WayRow";

/** The Hour the clock is in, and none before the page knows the reader's clock (lib/prayers/dayTimeline.ts says why). */
function useHourNow(): string | null {
  const at = useHour();
  return at === null ? null : litAt(at).hour;
}

/**
 * The Hours' one button (2.1, N25): it begins the Hour the clock is in, over the page. Its place is kept until the clock is
 * read, so nothing moves when it comes. Prayed today, it can be prayed again, and nothing asks for it.
 */
export function BeginThisHour() {
  const { t } = useTranslate();
  const now = useHourNow();
  const kept = useKeptToday();
  const slots = hoursTimeline();
  const slot = slots.find((s) => s.id === now);
  const prayed = slot !== undefined && kept(slot.id);
  const { href, titleKey } = slot ?? slots[0];
  return (
    <PrayerDoorLink href={href} data-begin-hour="" data-kept={prayed || undefined} aria-hidden={slot ? undefined : true} tabIndex={slot ? undefined : -1} className="ui-full tap-press prayer-begin">
      {t(prayed ? "prayers.prayAgain" : "today.prayNow.begin")}: {t(titleKey)}
    </PrayerDoorLink>
  );
}

/**
 * The five Hours down the day (1.7, the owner's note 16; drawn anew for 2.1, N25): each under the icon of what it remembers,
 * with about when it is read, how long it is, and what it remembers in words. The one the clock is in stands on a ground of
 * its own and says so; one prayed today says that, never with a count.
 */
export function HoursList() {
  const { t, locale } = useTranslate();
  const now = useHourNow();
  const kept = useKeptToday();
  const clock = new Intl.DateTimeFormat(dateLocale(locale), { hour: "numeric" });
  return (
    <ol className="ui-group">
      {hoursTimeline().map(({ id, href, titleKey, minutes, hour }) => (
        <WayRow
          key={id}
          id={id}
          href={href}
          icon={headIcon(id).src}
          name={t(titleKey)}
          facts={[
            id === now ? t("prayers.hoursIndex.nowMark") : null,
            // The line begins with a capital, in the words themselves: Georgian's capitals are empty boxes on many phones.
            hour === undefined ? null : t(id === now ? "prayers.timeline.around" : "prayers.hoursIndex.around", { time: clock.format(new Date(2000, 0, 1, hour)) }),
            minutes ? t("today.minRead", { count: minutes }) : null,
          ]}
          done={now && kept(id) ? t("shop.prayedToday") : null}
          about={t(`prayers.rule.${id}.description`)}
          now={id === now}
        />
      ))}
    </ol>
  );
}
