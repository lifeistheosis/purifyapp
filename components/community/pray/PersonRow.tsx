"use client";

import Link from "next/link";

import { Facts } from "@/components/community/feed/Facts";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Person } from "@/lib/campaigns/boardList";
import { campaignHref } from "@/lib/campaigns/href";
import { needRow } from "@/lib/campaigns/need";
import { calledFor, personFacts } from "@/lib/campaigns/personWords";

import "./pray.css";

/** What a person's row holds: the icon of what is asked, the name, and one quiet line. `.ui-row.pray-person` goes round it. */
export function PersonInside({
  person,
  facts,
  late = false,
  carry = false,
}: {
  person: Person;
  /** Its quiet line, where it is not the board's (a post that carries it). */
  facts?: readonly string[];
  /** Under the first screen. */
  late?: boolean;
  /** The icon goes with the finger to their page. */
  carry?: boolean;
}) {
  const { t, locale } = useTranslate();
  return (
    <>
      <ArrivingImage src={needRow(person.icon)} width={168} height={210} decoding="async" loading={late ? "lazy" : undefined} data-carry={carry ? person.id : undefined} className="pray-person-icon" />
      <span className="ui-words">
        <span dir="auto" className="pray-person-name">
          {calledFor(person.name, person.title, t)}
        </span>
        <small>
          <Facts of={facts ?? personFacts(person, t, locale)} />
        </small>
      </span>
    </>
  );
}

/**
 * Somebody who is asked for, as a row (2.1, note 46; his Yes of 2026-12-26): the icon of what is asked, "For Maria", and one
 * quiet line, "An illness · Until January 31". The icon goes with the finger into the head of their page. No chevron: every
 * row here opens one. Never a count of anyone beside a name.
 *
 * `onOpen`: for a row on something laid over the page (a profile), which steps aside as the page opens.
 */
export function PersonRow({ person, facts, onOpen, late }: { person: Person; facts?: readonly string[]; onOpen?: () => void; late?: boolean }) {
  return (
    <Link href={campaignHref(person.id)} onClick={onOpen} data-person={person.standing} className="ui-row pray-person">
      <PersonInside person={person} facts={facts} late={late} carry />
    </Link>
  );
}

/** The same row before anything has been heard: as high, and in its place. */
export function PersonWaiting() {
  return (
    <div aria-hidden className="ui-row pray-person">
      <Skeleton weight="strong" rounded="rounded-[10px]" className="h-[68px] w-[54px]" />
      <span className="ui-words !gap-2">
        <Skeleton weight="strong" rounded="rounded-full" className="h-3.5 w-32" />
        <Skeleton rounded="rounded-full" className="h-3 w-44 max-w-full" />
      </span>
    </div>
  );
}
