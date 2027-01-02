"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlusLock } from "@/components/billing/PlusMark";
import { useLearnSheets } from "@/components/learn/LearnSheets";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { VaultDoor } from "@/components/usersVault/VaultDoor";
import { KeptShelf } from "@/components/you/KeptShelf";
import { KeptVerse } from "@/components/you/KeptVerse";
import { LifeKept } from "@/components/you/LifeKept";
import { PickUpWide, usePickUp } from "@/components/you/PickUpCard";
import { useYourKeeping } from "@/components/you/useYourKeeping";
import { YouRows, type YouRow } from "@/components/you/YouRows";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { useLearning } from "@/lib/remember/useLearning";

/**
 * The reader's life here, on a computer: the right column of their own page (his note 31).
 *
 * A computer has no You: /account sends a signed-in reader to their profile, which said the days in the old red flame
 * and four counts (verses, paragraphs, notes, bookmarks) that he had already sent away on a phone ("it just doesn't
 * feel that useful", 2026-10-17). What You holds on a phone had no page at all here. So its pieces stand here, each
 * once and only when there is something in it: the week, the door to their Vault, where they left off, a verse kept, the shelf, their own books,
 * journal and Florilegium.
 */
export function YourLife() {
  const { t } = useTranslate();
  const { feed, journal, verseLabel, verseToday } = useYourKeeping();
  const pickUp = usePickUp();
  const { chosen } = useLearning();
  const learn = useLearnSheets();
  const plusLocked = usePlusFeatures() === false;
  const verse = Boolean(chosen || verseToday);

  const rows: YouRow[] = [
    ...(verse ? [] : [{ label: t("you.verse.learn"), hint: t("you.verse.learnRow"), onSelect: learn.change }]),
    { label: t("reading.books.title"), href: "/reading/books", hint: t("reading.books.hint") },
    { label: t("journal.title"), href: "/journal", hint: t("you.journalHint") },
    {
      label: t("community.yourFlorilegium"),
      href: "/florilegium",
      hint: t("study.florilegium.lead"),
      mark: plusLocked ? (
        <span data-you-row-plus="" className="inline-flex shrink-0 items-center text-paper/55">
          <PlusLock size={13} />
          <span className="sr-only">{t("plus.badge")}</span>
        </span>
      ) : undefined,
    },
  ];
  const kept = feed.length > 0;

  return (
    <div className="space-y-11 [--font-heading:var(--font-sans)]" data-your-life="">
      <LifeKept feed={feed} journal={journal} />

      <VaultDoor />

      {pickUp.length ? (
        <section aria-labelledby="life-left-off">
          <Head id="life-left-off">{t("prayers.today.whereYouLeftOff")}</Head>
          <PickUpWide rows={pickUp} className="mt-4" />
        </section>
      ) : null}

      <div className={verse ? "grid gap-x-6 gap-y-11 xl:grid-cols-2" : undefined}>
        {verse ? (
          <section aria-labelledby="life-verse" className="flex flex-col">
            <Head
              id="life-verse"
              end={
                <button type="button" onClick={learn.change} className={END}>
                  {t("learn.change")}
                  <Chevron />
                </button>
              }
            >
              {t(chosen ? "learn.learning" : "you.verse.title")}
            </Head>
            <KeptVerse className="mt-4 flex-1" verse={verseToday} wide />
          </section>
        ) : null}
        <section aria-labelledby={kept ? "life-kept" : undefined}>
          {kept ? (
            <>
              <Head
                id="life-kept"
                end={
                  <Link href="/saved" data-kept="all" className={END}>
                    {t("common.seeAll")}
                    <span className="tabular-nums text-paper/55">{feed.length}</span>
                    <Chevron />
                  </Link>
                }
              >
                {t("you.kept.title")}
              </Head>
              <KeptShelf className="mt-4" feed={feed} journal={journal} verseLabel={verseLabel} grid />
            </>
          ) : null}
          <div className={kept ? "mt-4" : undefined}>
            <YouRows items={rows} />
          </div>
        </section>
      </div>
      {learn.sheets}
    </div>
  );
}

const END = "tap-press hit-44 inline-flex shrink-0 items-center gap-1.5 font-sans text-detail font-semibold text-paper/75 hover:text-paper";

/** A section's one short heading, and at its end the one way on. */
export function Head({ id, children, end }: { id?: string; children: ReactNode; end?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-1">
      <h2 id={id} className="text-title-sm leading-tight text-paper">
        {children}
      </h2>
      {end}
    </div>
  );
}

function Chevron() {
  return <ChevronLeft size={12} aria-hidden className="-scale-x-100 opacity-60 rtl:scale-x-100" />;
}
