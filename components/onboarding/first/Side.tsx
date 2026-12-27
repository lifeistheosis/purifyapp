"use client";

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { dateLocale } from "@/lib/i18n/deviceDates";
import type { FrontDay } from "@/lib/marketing/frontDays";
import { plainPictureUrl } from "@/lib/media/streamed";

/** What stands at the start of a computer's screen: a picture, and where its middle is. */
export type SidePicture = { src: string; alt: string; focus: string };
/** The front page's church, under the name the apps carry it by: that page's own pictures stay out of their build. */
export const CHURCH_PICTURE = "/onboarding/church.v1.avif";

/** The day's portrait where there is one large enough to stand the height of a screen, and otherwise the church. */
export function daySide(day: FrontDay | null): SidePicture {
  const face = day?.face;
  if (face?.picture.kind === "cover") return { src: face.picture.src, alt: "", focus: "50% 20%" };
  return { src: CHURCH_PICTURE, alt: "", focus: "50% 50%" };
}

const FADE_MS = 900;

/**
 * The left of a computer's screen (1024 px and wider): one picture the whole height of it, which stays while the right side
 * changes. A new one fades in over the last. A step that has the whole screen has none.
 */
export function Side({ picture, day }: { picture: SidePicture | null; day: FrontDay | null }) {
  const { t, locale } = useTranslate();
  const [layers, setLayers] = useState<SidePicture[]>(picture ? [picture] : []);
  const top = layers[layers.length - 1];
  if (picture && picture.src !== top?.src) setLayers([...layers.slice(-1), picture]);
  useEffect(() => {
    if (layers.length < 2) return;
    const id = window.setTimeout(() => setLayers((l) => l.slice(-1)), FADE_MS + 100);
    return () => window.clearTimeout(id);
  }, [layers]);
  const small = day?.face?.picture.kind === "icon" ? day.face.picture.src : null;
  return (
    <div className="fs-side" data-off={picture ? undefined : ""}>
      <div className="fs-side-picture">
        {layers.map((l) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={l.src}
            src={plainPictureUrl(l.src)}
            alt={l.alt}
            draggable={false}
            // One that never arrives leaves the page's own ground, not the browser's broken mark.
            onError={(e) => void (e.currentTarget.style.visibility = "hidden")}
            className="fs-side-img"
            style={{ objectPosition: l.focus }}
          />
        ))}
      </div>
      {/* Read out as it changes: a Church chosen on the other side brings its own calendar's day. */}
      <div aria-live="polite">
        {day ? (
          <div className="fs-side-day" data-wide-day="">
            {small ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={small} src={plainPictureUrl(small)} alt="" className="ob-says h-[132px] w-auto shrink-0 rounded-xl" />
            ) : null}
            <p key={`${day.day}${day.name}`} className="ob-says min-w-0">
              <span className="block font-sans text-[18px] font-medium leading-[1.4] text-paper/85">
                {new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(day.at)}
                {day.fast ? (
                  <>
                    {" · "}
                    {/* A word of its own: "Fast-free" goes to the next line whole. */}
                    <span className="inline-block">{t(`calendar.fast.${day.fast}.label`)}</span>
                  </>
                ) : null}
              </span>
              {day.name ? (
                <bdi lang="en" dir="ltr" className="mt-2 block text-balance font-sans text-[34px] font-bold leading-[1.12] tracking-[-0.025em] text-paper rtl:text-right">
                  {day.name}
                </bdi>
              ) : null}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
