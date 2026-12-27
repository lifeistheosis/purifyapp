"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PrimaryButton } from "@/components/onboarding/PrimaryButton";
import { Keeps } from "@/components/settings/ChurchRow";
import { Check } from "@/components/ui/icons/Check";
import { Search } from "@/components/ui/icons/Search";
import { CHURCHES } from "@/lib/calendar/churches";
import { cn } from "@/lib/cn";
import { dateLocale } from "@/lib/i18n/deviceDates";
import type { FrontDay } from "@/lib/marketing/frontDays";
import { firstRow, mayBeClergy, type ChurchAnswer } from "@/lib/onboarding/yourChurch";
import type { Background } from "@/lib/onboarding/space";

import { HEADING } from "./Screens";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

/**
 * "Do you go to an Orthodox church?": one question in place of two. "Not yet" first, or "Coming back" for the Orthodox,
 * then every Church in the order of the reader's own alphabet, so the list takes no side (the same list as Settings',
 * components/settings/ChurchRow.tsx). The answer shows at once: the line over the button is the reader's own day, and it
 * moves when a Church on the other calendar is picked. Nothing is picked for them.
 */
export function YourChurch({
  background,
  answer,
  day,
  onAnswer,
  onContinue,
  onClergy,
}: {
  background: Background | null;
  answer: ChurchAnswer | null;
  /** The reader's own day, by the calendar and the Church they keep now. */
  day: FrontDay | null;
  onAnswer: (answer: ChurchAnswer) => void;
  onContinue: () => void;
  /** "I am a priest or deacon". */
  onClergy: () => void;
}) {
  const { t, locale } = useTranslate();
  const [query, setQuery] = useState("");
  const sorted = useMemo(() => CHURCHES.map((c) => ({ c, name: t(`church.${c.id}`) })).sort((a, b) => a.name.localeCompare(b.name, locale)), [t, locale]);
  const wanted = plain(query.trim());
  const found = wanted ? sorted.filter(({ c, name }) => plain(name).includes(wanted) || plain(c.name).includes(wanted)) : sorted;
  const none = firstRow(background);

  // Come back to, the step opens at the Church they chose, which may stand far down the list. On a low window the list does
  // not scroll and the step does (app/globals.css), so there it is the step that goes to it, once it has been opened at its
  // top (FirstSteps.tsx): an effect of this part's own layout would come before that.
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current;
    const chosen = ul?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!ul || !chosen) return;
    if (ul.scrollHeight > ul.clientHeight) ul.scrollTop = chosen.offsetTop - (ul.clientHeight - chosen.offsetHeight) / 2;
    else chosen.scrollIntoView({ block: "center" });
  }, []);

  const row = (id: ChurchAnswer, title: string, sub: React.ReactNode, i: number) => {
    const on = id === answer;
    return (
      <li key={id}>
        <button
          type="button"
          aria-pressed={on}
          data-church-answer={id}
          onClick={() => onAnswer(id)}
          className={cn(
            "ob-rise flex min-h-[58px] w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-start motion-safe:transition-colors",
            on ? "bg-paper text-night" : "text-paper hover:bg-paper/[0.05]",
          )}
          style={{ animationDelay: `${200 + Math.min(i, 8) * 40}ms` }}
        >
          <span className="min-w-0 flex-1">
            <span className="block font-sans text-ui font-semibold leading-snug">{title}</span>
            <span className={cn("mt-0.5 block font-sans text-caption leading-snug", on ? "text-night/75" : "text-paper/65")}>{sub}</span>
          </span>
          {on ? <Check size={18} aria-hidden className="shrink-0" /> : null}
        </button>
      </li>
    );
  };

  return (
    <div className="fs-church mx-auto flex w-full max-w-md flex-col">
      <div className="shrink-0 px-6 pt-5">
        <h1 id={HEADING} className="onboard-step-in text-balance text-[30px] leading-[1.1] tracking-[-0.025em] text-paper rtl:leading-[1.3] rtl:tracking-normal [@media(max-height:700px)]:text-[26px]" style={{ animationDelay: "60ms" }}>
          {t("onboard.church.title")}
        </h1>
        <p className="onboard-step-in mt-2 font-sans text-ui leading-[1.5] text-paper/75" style={{ animationDelay: "110ms" }}>
          {t("onboard.church.sub")}
        </p>
        <label className="onboard-step-in mt-4 flex min-h-12 items-center gap-3 rounded-pill bg-paper/[0.08] px-4 text-paper/85 focus-within:bg-paper/[0.13]" style={{ animationDelay: "160ms" }}>
          <Search size={17} aria-hidden className="shrink-0" />
          <input
            type="text"
            dir="auto"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            placeholder={t("common.search")}
            aria-label={t("common.search")}
            className="min-h-11 min-w-0 flex-1 bg-transparent font-sans text-ui text-paper outline-none placeholder:text-paper/55"
          />
        </label>
      </div>
      <ul ref={list} aria-labelledby={HEADING} className="fs-list relative overflow-y-auto px-2 pb-6 pt-3">
        {wanted
          ? null
          : row(none, t(none === "back" ? "onboard.where.returning" : "onboard.been.notYet"), t(none === "back" ? "onboard.where.returningSub" : "onboard.church.notYetSub"), 0)}
        {found.map(({ c, name }, i) => row(c.id, name, <Keeps church={c} />, i + 1))}
        {found.length ? null : <li className="px-4 py-4 font-sans text-ui text-paper/75">{t("bible.noMatches")}</li>}
      </ul>
      <div className="fs-list-foot shrink-0 px-6 pb-5 pt-3">
        <p aria-live="polite" className="mb-3 min-h-[1.45em] text-center font-sans text-caption font-medium leading-[1.45] text-paper/80">
          {day ? (
            <span key={`${day.day}${day.name}`} className="ob-says block">
              {new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(day.at)}
              {day.name ? (
                <>
                  {" · "}
                  <bdi lang="en" dir="ltr">{day.name}</bdi>
                </>
              ) : null}
            </span>
          ) : null}
        </p>
        <PrimaryButton onClick={onContinue} disabled={!answer}>
          {t("onboard.continue")}
        </PrimaryButton>
        {mayBeClergy(answer, background) ? (
          <button type="button" onClick={onClergy} className="ob-rise mx-auto mt-1 flex min-h-11 items-center px-4 font-sans text-caption font-medium text-paper/75 transition-colors hover:text-paper">
            {t("onboard.rule.clergy")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
