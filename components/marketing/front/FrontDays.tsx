import { cookies, headers } from "next/headers";
import Link from "next/link";
import type { ReactNode } from "react";

import { Reference } from "@/components/bible/Reference";
import { SaintFace } from "@/components/today/SaintFace";
import { FacePlate } from "@/components/ui/CrossPlate";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import type { ReadingRef } from "@/lib/calendar/orthodox";
import { CALENDAR_STYLE_COOKIE } from "@/lib/calendar/styleDefault";
import { cn } from "@/lib/cn";
import { t, type Messages } from "@/lib/i18n";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { daysUnderWay, frontDay, type FrontDay } from "@/lib/marketing/frontDays";
import { NONCE_HEADER } from "@/lib/security/headers";
import { OwnDay } from "./OwnDay";
import { ownDayPrepaint } from "./ownDayPrepaint";
import { TRIM } from "./trim";

const KIND: Readonly<Record<ReadingRef["kind"], string>> = {
  epistle: "bible.kindEpistleLong",
  gospel: "bible.kindGospelLong",
  ot: "bible.kindOtLong",
};
/** What a line under a quiet label is set in: the saint's name, a reading's place. */
const LINE = `${TRIM} font-sans text-[15px] leading-[1.4] text-paper lg:text-[16px]`;

/** The day, quiet under the picture: its date and its fast, its saint, and its readings, each opening its own page. */
export async function FrontDays({ messages, locale }: { messages: Messages; locale: string }) {
  const style = (await cookies()).get(CALENDAR_STYLE_COOKIE)?.value === "old" ? "old" : "new";
  const nonce = (await headers()).get(NONCE_HEADER) ?? undefined;
  const days = daysUnderWay(new Date()).map((day) => frontDay(day, style));
  return (
    <div className="mist-hero-day mx-auto w-full max-w-[1240px] px-5 pb-6 md:px-8">
      <OwnDay days={days.map((d) => d.day)}>
        {days.map((d, i) => (
          <DayRow key={d.day} day={d} at={i} messages={messages} locale={locale} />
        ))}
      </OwnDay>
      <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ownDayPrepaint(days.map((d) => d.day)) }} />
    </div>
  );
}

function DayRow({ day, at, messages, locale }: { day: FrontDay; at: number; messages: Messages; locale: string }) {
  const say = (key: string) => t(messages, key);
  const books = localBookNames(say);
  const date = new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(day.at);
  // A weekday of Great Lent reads from three books of the Old Testament: the kind is named once, over them all.
  const kinds = [...new Set(day.readings.map((r) => r.kind))].map((kind) => day.readings.filter((r) => r.kind === kind));
  // What is read from many places (these, and Holy Thursday's Gospel) takes more lines, and nothing beside it gives way.
  const many = (those: readonly ReadingRef[]) => those.length > 1 || those[0].label.length > 32;
  // On a computer the words stand at the face's middle, and with no face a step of their own under the picture.
  const drop = day.face ? "lg:pt-3" : "lg:pt-4";
  // Every link has padding a finger can use, taken back by its margin, so the space is measured from what is seen.
  return (
    <div data-front-day={at} className="grid gap-6 lg:flex lg:items-start lg:gap-10 xl:gap-16">
      <Link href={day.href} className={cn("tap-press -my-1.5 flex min-w-0 items-center gap-4 py-1.5 lg:items-start", kinds.some(many) && "lg:shrink-0")}>
        {day.face ? (
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full">
            <FacePlate size="disc" />
            <SaintFace picture={day.face.picture} centred={{ cover: day.face.cover }} lazy width={256} className="relative" />
          </span>
        ) : null}
        <Pair label={day.fast ? `${date} · ${say(`calendar.fast.${day.fast}.label`)}` : date} className={cn("min-w-0", drop)}>
          {day.name ? (
            <span lang="en" dir="ltr" className={cn(LINE, "font-semibold rtl:text-right")}>
              {day.name}
            </span>
          ) : null}
        </Pair>
      </Link>
      {kinds.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:flex md:gap-x-16 lg:contents">
          {kinds.map((those) => (
            <Pair
              key={those[0].kind}
              label={say(KIND[those[0].kind])}
              className={cn("content-start", drop, those.length > 1 && "max-md:col-span-2", !many(those) && "md:shrink-0")}
            >
              <span className="flex flex-wrap gap-x-4 gap-y-6 md:gap-x-6">
                {those.map((r) => (
                  <Link
                    key={r.label}
                    href={`/bible/${r.book}/${r.chapter}#v${r.from}`}
                    className={cn("tap-press block", those.length > 1 ? "-my-3 whitespace-nowrap py-3" : "-my-4 py-4")}
                  >
                    <span className={cn(LINE, "block font-medium")}>
                      <Reference>{referenceIn(r.label, r.book, books)}</Reference>
                    </span>
                  </Link>
                ))}
              </span>
            </Pair>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** A quiet label over what it names. */
function Pair({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <span className={cn("grid gap-3", className)}>
      <span className={`${TRIM} font-sans text-[13px] leading-[1.4] text-paper/70`}>{label}</span>
      {children}
    </span>
  );
}
