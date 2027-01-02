"use client";

// One word at the page's foot, once a day, in the look he picked for a Father's words ("the face beside the word",
// October 31, 2026: components/today/SpeakerBand.tsx). A line of the reader's own Florilegium where they have gathered any
// (N5: it was a grey box with no face, no source line and no way to share it); on the few days an event of the Church's
// history falls on, that event; else a saying of the Desert Fathers. Never a word of the day's own saint: his face and his
// name stand at the head of the page already, and what he said belongs to his story.

import { useMemo, useState } from "react";

import { HistoryDayBand } from "@/components/today/HistoryDayBand";
import { SpeakerBand } from "@/components/today/SpeakerBand";
import { TodaySayingCard } from "@/components/today/TodaySayingCard";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { openedByTap } from "@/components/ui/openedByTap";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useChurchDay } from "@/lib/calendar/useChurchDay";
import type { ShownCite } from "@/lib/citations/cite";
import { exported } from "@/lib/errors/exported";
import { useFlorilegia } from "@/lib/florilegium/florilegium";
import { gatheringHref, lineHref } from "@/lib/florilegium/href";
import { lineForDay, openingOf } from "@/lib/florilegium/todayLine";
import { todaysHistoryEvent } from "@/lib/history/onThisDay";
import { isNativeClient } from "@/lib/platform/native";
import { todayKey } from "@/lib/rhythm/dayKey";
import { withFullStop } from "@/lib/saints/fullStop";
import { quoteFace } from "@/lib/today/saintFaces";
import { sayingForDay } from "@/lib/today/saying";

const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

export function WordCard({ className }: { className?: string }) {
  const day = useChurchDay();
  const [style] = useCalendarStyleDefault();
  const { florilegia } = useFlorilegia();
  if (!day) return null;
  const line = lineForDay(florilegia, todayKey(day.today));
  const event = line ? null : todaysHistoryEvent(day.today, style);
  const today = day.headlineSaint?.slug;
  const saying = [0, 1, 2].map((n) => sayingForDay(new Date(day.today.getTime() + n * 86_400_000))).find((s) => s && (!today || s.speaker !== today));
  const word = () => {
    if (line) return <GatheredBand line={line} />;
    if (event) return <HistoryDayBand event={event} />;
    return saying ? <TodaySayingCard saying={saying} /> : null;
  };
  return <div className={className}>{word()}</div>;
}

/** A line the reader gathered: its gathering's name opens the gathering, its source opens the words where they stand. */
function GatheredBand({ line }: { line: NonNullable<ReturnType<typeof lineForDay>> }) {
  const { t } = useTranslate();
  const [making, setMaking] = useState(false);
  const { item, florilegium, fromStarter } = line;
  const father = item.kind === "scripture" ? null : item;
  const by = item.kind === "scripture" ? item.reference : withFullStop(item.author);
  const href = lineHref(item);
  const shown = openingOf(item.text);
  const cite: ShownCite | null = father && father.work && href ? { kind: "father", href, author: by, work: father.work, place: "" } : null;
  // The same objects while the line is the same: the sheet draws its preview again when they change.
  const face = useMemo(() => (father?.saintSlug ? quoteFace({ slug: father.saintSlug }, isNativeClient()) : null), [father]);
  const words = useMemo(() => ({ text: shown, reference: by, ...(father?.work ? { note: father.work } : {}) }), [shown, by, father]);
  return (
    <>
      <SpeakerBand
        data-florilegium-line={fromStarter ? "starter" : "own"}
        eyebrow={t(fromStarter ? "study.florilegium.title" : "community.yourFlorilegium")}
        name={{ text: florilegium.title, href: gatheringHref(florilegium.id) }}
        words={shown}
        who={cite ? null : by}
        whoHref={item.kind === "scripture" ? (href ?? undefined) : undefined}
        cite={cite}
        face={face}
        onShare={() => setMaking(true)}
        shareMark="data-saying-share"
      />
      {item.note ? <p className="ui-line mt-2 line-clamp-3 px-4">{item.note}</p> : null}
      {making ? <PictureSheet open={making} onClose={() => setMaking(false)} words={words} title={by} name={by} caption={father?.work ? `${by}\n${father.work}` : by} referenceLabel={by} /> : null}
    </>
  );
}
