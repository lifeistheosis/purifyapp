"use client";

// The doors out of the users' Vault to what a reader keeps (N86): the Florilegium, the journal, what they saved and their
// books, each an arched window with the newest thing behind it, its name and how much there is.

import Link from "next/link";
import { useMemo, type ReactNode } from "react";

import { GatheringCover } from "@/components/florilegium/Cover";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { CoverArt } from "@/components/player/CoverArt";
import { SaintFace } from "@/components/today/SaintFace";
import { FacePlate } from "@/components/ui/CrossPlate";
import { Book } from "@/components/ui/icons/Book";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { Quill } from "@/components/ui/icons/Quill";
import { useYourKeeping } from "@/components/you/useYourKeeping";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { cn } from "@/lib/cn";
import { useFlorilegia } from "@/lib/florilegium/florilegium";
import { gatheringPictures } from "@/lib/florilegium/pictures";
import { pastDay } from "@/lib/journal/dayFace";
import { localDayKey } from "@/lib/journal/feed";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { packedCard } from "@/lib/reading/packedCovers";
import { coverOf, subjectOf } from "@/lib/you/covers";

import type { UsersVault } from "./useUsersVault";

const FILLS = "absolute inset-0 size-full";

function Door({ href, name, line, children }: { href: string; name: string; line: string; children: ReactNode }) {
  return (
    <Link href={href} data-vault-door={href} className="press-card block">
      <span aria-hidden className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-[50%_50%_0_0] bg-card text-quiet">
        {children}
      </span>
      <span className="ui-text mt-2 block font-semibold leading-[1.25]">{name}</span>
      <span className="ui-line block">{line}</span>
    </Link>
  );
}

export function Doors({ vault, className }: { vault: UsersVault; className?: string }) {
  const { t, tn } = useTranslate();
  const placed = useCoversVersion();
  const native = useIsNative();
  const [style] = useCalendarStyleDefault();
  const reckoning = usePaschaReckoning();
  const { feed, journal } = useYourKeeping();
  const { florilegia } = useFlorilegia();

  const gathering = florilegia[0] ?? null;
  const faces = useMemo(() => (gathering ? gatheringPictures(gathering, native) : []), [gathering, native]);
  const wrote = journal[0]?.at ? localDayKey(journal[0].at) : null;
  const day = useMemo(() => (wrote ? pastDay(wrote, style, reckoning, native) : null), [wrote, style, reckoning, native]);
  const saved = feed.length ? coverOf(subjectOf(feed[0])) : null;
  const last = vault.books.begun[0] ?? null;
  const row = last ? vault.rows[last.book] : null;
  const book = row && last ? packedCard({ key: last.book, cover: row.cover }, placed).cover : null;

  return (
    <div data-vault-doors="" className={cn("grid grid-cols-2 gap-x-3 gap-y-5", className)}>
      <Door href="/florilegium" name={t("study.florilegium.title")} line={florilegia.length ? tn("vaultNew.gatherings", florilegia.length) : t("study.florilegium.lead")}>
        <GatheringCover pictures={faces} frame={1} className={cn(FILLS, !faces.length && "[&>span]:bg-card")} mark={40} />
      </Door>
      <Door href="/journal" name={t("journal.title")} line={journal.length ? tn("journalNew.entries", journal.length) : t("you.journalHint")}>
        {day?.picture ? (
          <>
            <FacePlate size="card" />
            <SaintFace picture={day.picture} className={FILLS} />
          </>
        ) : (
          <Quill size={40} />
        )}
      </Door>
      <Door href="/saved" name={t("study.saved.eyebrow")} line={feed.length ? tn("vaultNew.kept", feed.length) : t("saved.emptyLine")}>
        {saved ? <CoverArt src={saved.src} fallback={saved.fallback} size={320} className={FILLS} style={{ objectPosition: saved.focus }} /> : <Bookmark size={40} />}
      </Door>
      <Door href="/reading/books" name={t("reading.books.title")} line={vault.books.begun.length ? tn("vaultNew.begun", vault.books.begun.length) : t("reading.books.hint")}>
        {book ? <CoverArt src={book.src} size={320} className={FILLS} style={{ objectPosition: `50% ${book.focusY ?? 22}%` }} /> : <Book size={40} />}
      </Door>
    </div>
  );
}
