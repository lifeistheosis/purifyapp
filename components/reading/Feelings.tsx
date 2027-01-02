"use client";

import Link from "next/link";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChipScroller } from "@/components/ui/ChipScroller";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { FatherFace } from "@/components/theology/FatherFace";
import { cn } from "@/lib/cn";
import { collectionHref, collectionNameKey } from "@/lib/reading/feelings";
import type { FeelingVoice } from "@/lib/reading/library";

import css from "./library.module.css";

/** A saying of no more letters than this is set larger. */
const SHORT = 170;

/** The feeling chosen last, kept while the app is open. */
let chosen: string | null = null;

/**
 * How you feel (N24; his word of 2026-10-17: "a section for emotions"). Until now eight doors, each to a page. Now the
 * answer stands here: choose a feeling, and a Father speaks to it in his own words (lib/reading/voices.ts), his face beside
 * them and the place they are from; the rest of what the Fathers say on it is one tap on. One is open from the start, the
 * first in the row, and another each day.
 *
 * The eight answers lie over one another and the card is as tall as the longest, so choosing moves nothing under it.
 */
export function Feelings({ voices, day }: { voices: FeelingVoice[]; day: number }) {
  const { t, tn } = useTranslate();
  const [picked, setPicked] = useState<string | null>(chosen);
  if (voices.length === 0) return null;
  const from = day % voices.length;
  const inTurn = [...voices.slice(from), ...voices.slice(0, from)];
  const open = voices.some((v) => v.slug === picked) ? picked : inTurn[0].slug;
  const title = t("reading.row.feelings");
  return (
    <section aria-labelledby="row-feelings" data-reading-row="feelings" className="mt-8 md:mt-10">
      <h2 id="row-feelings" className="ui-heading">
        {title}
      </h2>
      {/* By the day, which the page written ahead does not know: a row put in another order where it stands kept its first chip in view, and opened at its end. */}
      <ChipScroller key={from} label={title} className="mt-3" gap="gap-2">
        {inTurn.map((v) => (
          <button
            key={v.slug}
            type="button"
            aria-pressed={v.slug === open}
            onClick={() => {
              chosen = v.slug;
              setPicked(v.slug);
            }}
            className="ui-chip shrink-0"
          >
            {t(collectionNameKey(v.slug))}
          </button>
        ))}
      </ChipScroller>
      <div className={cn("ui-card mt-3", css.voices)}>
        {voices.map((v) => {
          const p = v.passage;
          const by = p.kind === "father" ? p : null;
          return (
            <figure key={v.slug} data-open={v.slug === open ? "" : undefined} className={css.voice}>
              <blockquote lang="en" dir="ltr" data-short={p.text.length <= SHORT ? "" : undefined} className={css.voiceWords}>
                {p.text}
              </blockquote>
              <figcaption className="pt-4">
                {by ? (
                  <Link href={by.href} prefetch={false} className="flex items-center gap-3">
                    <FatherFace father={p.face ? { slug: p.face.slug, name: "", iconUrl: p.face.iconUrl } : undefined} size={44} centred />
                    <span lang="en" dir="ltr" className="min-w-0 flex-1 rtl:text-right">
                      <span className="block font-sans text-ui font-semibold leading-[1.3] text-ink">{by.author}</span>
                      <span className="ui-caption mt-0.5 block">{[by.work, by.place].filter(Boolean).join(", ")}</span>
                    </span>
                  </Link>
                ) : null}
                <Link href={collectionHref(v.slug)} prefetch={false} className="ui-quiet mt-4 w-full">
                  {tn("reading.collection.passages", v.count)}
                  <ChevronRight size={16} className="rtl:-scale-x-100" />
                </Link>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
