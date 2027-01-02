"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrowUpRight } from "@/components/ui/icons/ArrowUpRight";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { clockLine } from "@/lib/notifications/clock";
import { mapLink, type Invitation } from "@/lib/parishes/come";
import { dateOf } from "@/lib/start/liturgyPlan";

/** An iPhone, an iPad or a Mac has Apple's own map. */
const onApple = () => /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

/** The day, the hour and the church, as the friend sees them, and the way to the church on a map. */
export function ComeFacts({ invitation }: { invitation: Invitation }) {
  const { t, locale } = useTranslate();
  const lang = dateLocale(locale);
  const day = dateOf(invitation.day);
  const weekday = new Intl.DateTimeFormat(lang, { weekday: "long" }).format(day);
  const capital = (word: string) => word.charAt(0).toLocaleUpperCase(lang) + word.slice(1);
  const when = [capital(weekday), clockLine(invitation.hour, locale)].join(" · ");
  const month = new Intl.DateTimeFormat(lang, { month: "short" }).format(day);
  const number = new Intl.DateTimeFormat(lang, { day: "numeric" }).format(day);
  return (
    <section data-come-facts="" className="ui-group mt-5">
      <div className="come-facts">
        <p className="come-date">
          <small>{capital(month)}</small>
          <b>{number}</b>
        </p>
        <div className="come-place">
          <p>{when}</p>
          {/* As the friend wrote it: in its own direction, at the side where this page's lines begin. */}
          <strong>
            <bdi>{invitation.church}</bdi>
          </strong>
          {invitation.where ? (
            <p>
              <bdi>{invitation.where}</bdi>
            </p>
          ) : null}
        </div>
      </div>
      <a
        href={mapLink(invitation, false)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (onApple()) e.currentTarget.href = mapLink(invitation, true);
        }}
        className="ui-row"
      >
        <span className="ui-words">{t("come.map")}</span>
        <ArrowUpRight size={16} className="rtl:-scale-x-100" />
      </a>
    </section>
  );
}
