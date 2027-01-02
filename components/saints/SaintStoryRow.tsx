"use client";

// A saint's story from his own page (N33). On Today it opens on his day; here it opens on any other, for a reader who missed
// the day or came another way: one row under his name, with the story's first line, as Today says it. A saint with no story
// yet has no row. The story itself is fetched with the tap, so no saint's page is the heavier for it.

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { openedByTap } from "@/components/ui/openedByTap";
import { useToday } from "@/lib/calendar/useToday";
import { exported } from "@/lib/errors/exported";
import { readerTypeOf } from "@/lib/onboarding/readerType";
import { useSpace } from "@/lib/onboarding/useSpace";
import { isNativeClient } from "@/lib/platform/native";
import { saintPicture } from "@/lib/today/saintFaces";
import { storyOf, useStoryRead, warmStory } from "@/lib/today/stories";

const SaintStory = openedByTap(() => import("@/components/today/SaintStory").then((m) => exported(m, "SaintStory")));
/** It comes with the screen and does not grow out of a place, as it does on Today: his icon stands on this page already. */
const HERE = { box: null, carried: false } as const;

export function SaintStoryRow({ slug, iconUrl }: { slug: string; iconUrl?: string }) {
  const { t } = useTranslate();
  const { level, background } = useSpace();
  const today = useToday();
  const story = storyOf(slug);
  // Read here on his day, it is read on Today too.
  const [, markRead] = useStoryRead(story ? slug : null, today?.toISOString().slice(0, 10) ?? "");
  const [open, setOpen] = useState(false);
  const picture = story ? saintPicture({ slug, iconUrl }, isNativeClient()) : null;
  if (!story || !picture) return null;
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          warmStory(slug);
          setOpen(true);
        }}
        className="ui-card ui-row saint-head-in tap-press mx-auto mb-5 max-w-[420px] md:mx-0"
      >
        <span className="ui-words">
          <small>
            {t("todayNew.story")} · {t("today.minRead", { count: story.minutes })}
          </small>
          <span lang="en" dir="ltr" className="rtl:text-right">
            {story.hook}
          </span>
        </span>
        <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
      </button>
      {open ? (
        <SaintStory
          slug={slug}
          picture={picture}
          iconUrl={iconUrl}
          from={HERE}
          reader={readerTypeOf(level, background)}
          next={null}
          onRead={markRead}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
