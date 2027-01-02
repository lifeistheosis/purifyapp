"use client";

// A shared journal page, read-only (1.9, docs/1.9-build/JOURNAL.md, step 3,
// "sharing, safely"). The page as its writer set it (cover, title, style,
// blocks), headed by the day it was shared and the Church's day, and marked
// as a reader's page made with Purify, with Report under it. A verse card's
// words come from the server's Bible; a library quote arrives as a plain
// quote, cited, without the library's mark (lib/journal/share.ts).
//
// Drawn as the app draws a page (components/journal/PageBlocks.tsx): Scripture
// is a raised card, the house's own (.ui-card), its place at its head; a quote
// stays on the page, set in past the speech mark, never raised and never
// boxed. A library quote is a plain quote here, so it is drawn as one: a
// raised card would claim the library for words nobody checked. The cover
// stands whole beside the title (components/journal/PageCover.tsx).

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useLargeLetters } from "@/components/florilegium/LineBand";
import { useVerseCardLabel } from "@/components/journal/PageBlocks";
import { PageCover } from "@/components/journal/PageCover";
import { Book } from "@/components/ui/icons/Book";
import { Candle } from "@/components/ui/icons/Candle";
import { ChatBubble } from "@/components/ui/icons/ChatBubble";
import { Check } from "@/components/ui/icons/Check";
import { Cross } from "@/components/ui/icons/Cross";
import { Heart } from "@/components/ui/icons/Heart";
import { Info } from "@/components/ui/icons/Info";
import { Star } from "@/components/ui/icons/Star";
import { apiFetch } from "@/lib/api/client";
import { highlightVars } from "@/lib/bible/highlightPalette";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { cn } from "@/lib/cn";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { churchDayLine } from "@/lib/journal/churchDay";
import { coverById } from "@/lib/journal/covers";
import type { CalloutIcon, PageBlock } from "@/lib/journal/page";
import type { SharedPage } from "@/lib/journal/sharedPage";

const CALLOUT: Record<CalloutIcon, ReactNode> = {
  candle: <Candle size={20} />,
  cross: <Cross size={20} />,
  info: <Info size={20} />,
  heart: <Heart size={20} />,
  star: <Star size={20} />,
};

export function SharedPageView({ shared }: { shared: SharedPage }) {
  const { t, locale } = useTranslate();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const label = useVerseCardLabel();
  const { page } = shared;
  const cover = coverById(page.cover);
  const large = useLargeLetters();
  const font = page.style?.font === "sans" ? "font-sans" : "font-serif";
  const align = page.style?.align === "center" ? "text-center" : "text-start";
  const date = new Date(shared.createdAt);
  let when = "";
  try {
    when = new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date);
  } catch {
    /* the Church's day alone */
  }
  const church = churchDayLine(date, style, reckoning);

  const block = (b: PageBlock, i: number) => {
    switch (b.type) {
      case "text":
        return (
          <p key={i} dir="auto" className={cn("whitespace-pre-line text-body leading-[1.7] text-ink", font, align)}>
            {b.color ? (
              <span data-hl-color={b.color} style={highlightVars(b.color)} className="box-decoration-clone rounded-[4px] bg-[var(--hl-verse)] px-[3px] -mx-[3px] py-[0.1em]">
                {b.text}
              </span>
            ) : (
              b.text
            )}
          </p>
        );
      case "verse": {
        const href = `/bible/${b.book}/${b.chapter}#v${b.from}`;
        const verses = Array.from({ length: b.to - b.from + 1 }, (_, k) => b.from + k).flatMap((v) => {
          const words = shared.verses[`${b.book}/${b.chapter}/${v}`];
          return words ? [{ v, words }] : [];
        });
        const many = b.to > b.from;
        return (
          <figure key={i} data-shared-verse="" className="ui-card pt-2">
            <figcaption>
              <Link href={href} className="inline-flex min-h-11 min-w-0 items-center gap-2 font-sans text-body font-semibold leading-tight text-ink">
                <Book size={18} aria-hidden className="shrink-0 text-quiet" />
                <span className="min-w-0">{label(b)}</span>
              </Link>
            </figcaption>
            {verses.length ? (
              <blockquote dir="auto" className="font-serif text-body leading-[1.7] text-ink">
                {verses.map(({ v, words }) => (
                  <span key={v}>
                    {many ? <sup className="me-1 font-sans text-[11px] font-semibold text-quiet">{v}</sup> : null}
                    {`${words} `}
                  </span>
                ))}
              </blockquote>
            ) : (
              // A card past the ones whose words are fetched (SHARED_VERSE_CARDS), or whose words could not be had: the way to them.
              <Link href={href} className="ui-line -mt-1.5 inline-flex min-h-11 items-center underline underline-offset-4">
                {t("saved.openToRead")}
              </Link>
            )}
          </figure>
        );
      }
      case "quote":
        return (
          <figure key={i} data-shared-quote="">
            <blockquote dir="auto" className={cn("whitespace-pre-line ps-[23px] text-body leading-[1.7] text-ink", font)}>{b.text}</blockquote>
            {b.by ? (
              <figcaption className="-mt-1 flex min-h-11 items-center gap-2">
                <ChatBubble size={15} aria-hidden className="shrink-0 text-quiet" />
                <span dir="auto" className="min-w-0 font-sans text-body text-ink">{b.by}</span>
              </figcaption>
            ) : null}
          </figure>
        );
      case "heading":
        return (
          <h2 key={i} dir="auto" className={cn("ui-heading", align)}>
            {b.text}
          </h2>
        );
      case "check":
        return (
          <ul key={i} className="space-y-1.5">
            {b.items.map((item, k) => (
              <li key={k} className="flex items-center gap-3">
                <span aria-hidden className={cn("grid h-[22px] w-[22px] shrink-0 place-items-center rounded-md border", item.done ? "border-accent bg-accent text-on" : "border-line text-transparent")}>
                  <Check size={15} strokeWidth={2.6} />
                </span>
                <span dir="auto" className={cn("text-body leading-[1.5]", font, item.done ? "text-quiet line-through" : "text-ink")}>{item.text}</span>
              </li>
            ))}
          </ul>
        );
      case "divider":
        return b.style === "line" ? (
          <hr key={i} className="border-0 border-t border-line" />
        ) : b.style === "dots" ? (
          <div key={i} aria-hidden className="flex justify-center gap-3 py-2">
            {[0, 1, 2].map((d) => (
              <span key={d} className="block size-1 rounded-full bg-quiet" />
            ))}
          </div>
        ) : (
          <div key={i} aria-hidden className="h-6" />
        );
      case "callout":
        return (
          <div key={i} className="ui-card flex items-start gap-3">
            <span className="mt-0.5 shrink-0 text-ink">{CALLOUT[b.icon]}</span>
            <p dir="auto" className={cn("min-w-0 whitespace-pre-line text-body leading-[1.65] text-ink", font)}>{b.text}</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <article data-shared-page="" className="mx-auto max-w-[720px]">
      <header className={cn("flex items-start gap-4", large && "flex-col")}>
        <div className="min-w-0 flex-1">
          <p className="ui-line">{[when, church.headline].filter(Boolean).join(" · ")}</p>
          {page.title ? <h1 dir="auto" className={cn("mt-2 text-title leading-[1.15] text-ink", align)}>{page.title}</h1> : null}
          {cover ? <p className="ui-caption mt-3">{cover.credit}</p> : null}
        </div>
        {cover ? <PageCover cover={cover} /> : null}
      </header>
      <div className="mt-6 space-y-4">{page.blocks.map(block)}</div>
      <footer className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <p className="ui-caption min-w-0 flex-1">{t("journal.share.made")}</p>
        <ReportButton id={shared.id} />
      </footer>
    </article>
  );
}

/** Report, signed in, once: Community's words and Community's way. */
function ReportButton({ id }: { id: string }) {
  const { t } = useTranslate();
  const [state, setState] = useState<"idle" | "sending" | "done" | "signin" | "failed">("idle");
  if (state === "done") return <p className="ui-caption">{t("profile.reportedNotice")}</p>;
  if (state === "signin")
    return (
      <Link href={`/signin?next=/p/${id}`} className="ui-quiet">
        {t("common.signIn")}
      </Link>
    );
  return (
    <span className="flex items-center gap-3">
      {state === "failed" ? <span className="ui-caption">{t("community.reportFailed")}</span> : null}
      <button
        type="button"
        disabled={state === "sending"}
        onClick={async () => {
          setState("sending");
          try {
            const res = await apiFetch("/api/journal/share/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
            setState(res.ok ? "done" : res.status === 401 ? "signin" : "failed");
          } catch {
            setState("failed");
          }
        }}
        className="ui-quiet"
      >
        {t("community.report")}
      </button>
    </span>
  );
}
