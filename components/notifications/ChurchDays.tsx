"use client";

import { useEffect, useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useTodayAtOnce } from "@/lib/calendar/useToday";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { clockLine, endsOnce } from "@/lib/notifications/clock";
import { SAID_AT } from "@/lib/notifications/churchDays";
import { churchDaysKept } from "@/lib/notifications/churchDaysKept";
import { CHURCH_DAYS_HERE, nextSaid, phoneAllows, turnChurchDays } from "@/lib/push/churchDays";
import { CHURCH_DAY_NAMES } from "@/lib/push/copy";
import { onDeviceChange } from "@/lib/push/onDeviceChange";

import { SwitchRow } from "./SwitchRow";
import "./notifications.css";

const say = (date: Date, locale: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(dateLocale(locale), { ...options, timeZone: "UTC" }).format(date);

/** "Jan", as the language shortens it. Bulgarian writes a short month as a number, which on a leaf reads as a second day: there its first letters. */
function shortMonth(date: Date, locale: string): string {
  const short = say(date, locale, { month: "short" });
  return /^\d/.test(short) ? say(date, locale, { month: "long" }).slice(0, 3) : short;
}

/**
 * Feasts and fasts, in Settings, Notifications (N55): one switch, and before it the next day it speaks of, as a leaf of the
 * calendar. In a test build alone until the owner's priest has read its words (lib/push/churchDays.ts).
 */
export function ChurchDays({ className }: { className?: string }) {
  return CHURCH_DAYS_HERE ? <Days className={className} /> : null;
}

function Days({ className }: { className?: string }) {
  const { t, locale } = useTranslate();
  // Whether the reader wants them, as this device keeps it; and whether the phone lets them through. Null until read.
  const [kept, setKept] = useState<boolean | null>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [coming, setComing] = useState(false);
  const [said, setSaid] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const read = async () => {
      const lets = await phoneAllows();
      if (!alive) return;
      setKept(churchDaysKept());
      setAllowed(lets);
    };
    void read();
    const stop = onDeviceChange(() => void read());
    return () => {
      alive = false;
      stop();
    };
  }, []);

  // The next one by the reader's own calendar: read again when the day turns or the calendar changes.
  const today = useTodayAtOnce();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const next = useMemo(() => (today && style && reckoning ? nextSaid() : null), [today, style, reckoning]);

  async function turn(on: boolean) {
    setSaid(null);
    setComing(true);
    const turned = await turnChurchDays(on);
    setComing(false);
    setKept(churchDaysKept());
    setAllowed(await phoneAllows());
    // Where the phone lets nothing through, the card over the tiles says it, with the way to change it.
    if (turned === "shut") setSaid(t("notices.blocked"));
    if (turned === "failed") setSaid(t("profile.followFailed"));
  }

  const on = kept === true && allowed !== false;
  return (
    <section id="church-days" aria-label={t("discover.tile.calendarBlurb")} className={`scroll-mt-24 ${className ?? ""}`}>
      <div className="ui-group">
        <SwitchRow
          name={t("discover.tile.calendarBlurb")}
          line={
            next ? (
              <>
                <bdi>{t("notices.daysNext", { name: `\u2068${CHURCH_DAY_NAMES[next.ids[0]]}\u2069` })}</bdi>
                <span className="sr-only">, {say(next.date, locale, { month: "long", day: "numeric" })}</span>
              </>
            ) : (
              "\u00a0"
            )
          }
          lead={
            <span aria-hidden className="day-leaf" data-on={on || undefined}>
              <small>{next ? shortMonth(next.date, locale) : ""}</small>
              <b>{next ? next.date.getUTCDate() : ""}</b>
            </span>
          }
          on={on}
          known={kept !== null}
          coming={coming}
          waiting={kept === null}
          said={said}
          onTurn={(wants) => void turn(wants)}
        />
      </div>
      <p className="ui-caption mt-2.5 px-4">{endsOnce(t("notices.daysWhen", { time: clockLine(`${SAID_AT}:00`, locale) }))}</p>
    </section>
  );
}
