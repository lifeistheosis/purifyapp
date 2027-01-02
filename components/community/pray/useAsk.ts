"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { askForCampaign, noteCampaign, readerHere } from "@/lib/campaigns/answers";
import { fetchCampaign, fetchCircles, startCampaign, type CircleChoice } from "@/lib/campaigns/client";
import {
  DEFAULT_DAYS,
  LENGTHS,
  cleanTown,
  lastDayOf,
  mayRunAgain,
  partsToRunAgain,
  prayerAfterKind,
  type ConsentKind,
  type ForWhom,
  type LivingKind,
  type PrayerRef,
} from "@/lib/campaigns/model";
import { calledFor } from "@/lib/campaigns/personWords";
import { campaignUpkeep } from "@/lib/campaigns/useCampaignUpkeep";
import { useMyPicture } from "@/lib/profile/myPicture";
import { readerName, shownName } from "@/lib/profile/readerName";
import { todayKey } from "@/lib/rhythm/dayKey";
import { resolveUser } from "@/lib/supabase/resolveUser";

/** A length of the list, or a last day of the asker's own. */
export type LengthChoice = (typeof LENGTHS)[number] | "own";

export type Draft = {
  whom: ForWhom;
  name: string;
  words: string;
  kind: LivingKind | null;
  length: Record<ForWhom, LengthChoice>;
  ownDays: number;
  /** The longer prayer that those who carry the name pray with it. */
  prayer: PrayerRef | null;
  /** They chose it themselves: then no need changes it for them. */
  byHand: boolean;
  /** The circle it is kept to; null for everyone in Community. */
  circle: string | null;
  country: string | null;
  town: string;
  consent: Exclude<ConsentKind, "family"> | null;
  family: boolean;
  rules: boolean;
  terms: boolean;
};

const EMPTY: Draft = {
  whom: "living",
  name: "",
  words: "",
  kind: null,
  length: { living: DEFAULT_DAYS.living as LengthChoice, departed: DEFAULT_DAYS.departed as LengthChoice },
  ownDays: 14,
  prayer: null,
  byHand: false,
  circle: null,
  country: null,
  town: "",
  consent: null,
  family: false,
  rules: false,
  terms: false,
};

/** What was begun and not sent, for as long as the app is open. Never written on the phone: it is somebody's need. */
let begun: { who: string | null; draft: Draft } | null = null;
const keepBegun = (next: typeof begun) => void (begun = next);

/** What has to be given, in the order it stands on the page. */
export type Part = "name" | "kind" | "blessing" | "rules" | "terms";

export function firstMissing(d: Draft): Part | null {
  if (!d.name.trim()) return "name";
  if (d.whom === "living" && !d.kind) return "kind";
  if (d.whom === "departed" ? !d.family : !d.consent) return "blessing";
  if (!d.rules) return "rules";
  return d.terms ? null : "terms";
}

/**
 * Everything the page for asking holds and sends (./AskPage.tsx). What it may not carry and who may send it are the server's to
 * say (lib/campaigns/server.ts, startCampaign); this only asks for what is missing.
 */
export function useAsk() {
  const { t } = useTranslate();
  const router = useRouter();
  const who = readerHere();
  const me = useMyPicture();
  /** Null while it is not known yet, and "out" for a reader with no account. */
  const [writer, setWriter] = useState<{ name: string } | "out" | null>(null);
  const [draft, setDraft] = useState<Draft>(() => (begun && begun.who === who ? begun.draft : EMPTY));
  const [circles, setCircles] = useState<CircleChoice[]>([]);
  const [again, setAgain] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [askFiltered, setAskFiltered] = useState(false);

  const change = (part: Partial<Draft>) => {
    setError(null);
    setDraft((d) => ({ ...d, ...part }));
  };
  useEffect(() => {
    keepBegun(draft === EMPTY ? null : { who, draft });
  }, [who, draft]);

  useEffect(() => {
    let live = true;
    void resolveUser().then((auth) => {
      if (!live) return;
      if (auth.state !== "signed-in") return setWriter("out");
      setWriter({ name: readerName(auth.user) });
      void fetchCircles().then((found) => {
        if (live) setCircles(found.circles);
      });
    });
    return () => {
      live = false;
    };
  }, []);

  // Asked again from one of their own that is over (`?from=`): the route says whose it is. One that was kept to a circle comes
  // over only with that circle still theirs: what was for a few is never set out for everyone unasked. The blessing and the two
  // ticks are never carried.
  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from");
    if (!from) return;
    let live = true;
    void (async () => {
      const found = await fetchCampaign(from);
      if (!live || found.state !== "ok" || !mayRunAgain(found.campaign)) return;
      const parts = partsToRunAgain(found.campaign);
      let circle: string | null = null;
      if (parts.circle !== null) {
        const theirs = (await fetchCircles()).circles.filter((c) => c.name === parts.circle);
        if (!live || theirs.length !== 1) return;
        circle = theirs[0].id;
      }
      const offered = (LENGTHS as readonly number[]).includes(parts.days ?? 0);
      setDraft({
        ...EMPTY,
        whom: parts.forWhom,
        name: parts.name,
        words: parts.words,
        kind: parts.kind,
        length: parts.days === null ? EMPTY.length : { ...EMPTY.length, [parts.forWhom]: (offered ? parts.days : "own") as LengthChoice },
        ownDays: parts.days !== null && !offered ? parts.days : EMPTY.ownDays,
        prayer: parts.prayer,
        byHand: true,
        circle,
        country: parts.country,
        town: parts.town,
      });
      setAgain(true);
    })();
    return () => {
      live = false;
    };
  }, []);

  const today = todayKey();
  const choice = draft.length[draft.whom];
  const days = choice === "own" ? draft.ownDays : choice;
  const kept = circles.find((c) => c.id === draft.circle) ?? null;
  // A parent or guardian who asks for a child gives the country alone. A town that is not letters is said so in its sheet and left out.
  const forChild = draft.whom === "living" && draft.consent === "guardian";
  const place = draft.country ? { country: draft.country, town: forChild ? null : cleanTown(draft.town) } : null;

  function refusal(code: string | null, status: number): string {
    switch (code) {
      case "campaign_link":
        return t("prayNew.errLink");
      case "campaigns_running":
        return t("prayNew.errRunning");
      case "campaigns_today":
        return t("prayNew.errToday");
      case "bad_place":
        return t("campaigns.err.place");
      case "bad_circle":
        // No longer theirs to keep it to: back to everyone, and said.
        change({ circle: null });
        void fetchCircles().then((found) => setCircles(found.circles));
        return t("profile.greetFailed");
      default:
        return t(status === 401 ? "prayNew.signIn" : "profile.greetFailed");
    }
  }

  async function send(confirmFiltered = false) {
    if (busy || firstMissing(draft)) return;
    const name = draft.name.trim();
    setBusy(true);
    setError(null);
    const res = await startCampaign({
      forWhom: draft.whom,
      kind: draft.whom === "departed" ? "departed" : (draft.kind as LivingKind),
      title: calledFor(name, "", t),
      name,
      words: draft.words.trim() || null,
      days,
      startsOn: today,
      prayer: draft.whom === "living" ? draft.prayer : null,
      consent: draft.whom === "departed" ? "family" : (draft.consent as ConsentKind),
      blessing: true,
      rules: true,
      termsAccepted: true,
      confirmFiltered,
      circleId: kept?.id ?? null,
      place,
    });
    if (res.ok) {
      // Its own page, already read, so that it comes whole; there they see it wait for a moderator.
      const read = await askForCampaign(res.id);
      if (read.state === "ok") noteCampaign(read.campaign, who);
      void campaignUpkeep(true);
      keepBegun(null);
      router.replace(`/campaigns/detail?id=${encodeURIComponent(res.id)}`);
      return;
    }
    setBusy(false);
    setAskFiltered(res.code === "filtered");
    if (res.code !== "filtered") setError(refusal(res.code, res.status));
  }

  return {
    draft,
    change,
    /** A need brings its own prayer with it, until they have chosen one themselves. */
    chooseKind: (kind: LivingKind) => change({ kind, prayer: prayerAfterKind(kind, draft.prayer, draft.byHand) }),
    writer,
    asker: writer && writer !== "out" ? shownName(writer.name, me.state === "in" ? me.name : null) : "",
    circles,
    kept,
    again,
    today,
    days,
    lastDay: lastDayOf(today, days),
    forChild,
    place,
    busy,
    error,
    send,
    askFiltered,
    editFiltered: () => setAskFiltered(false),
  };
}

export type Ask = ReturnType<typeof useAsk>;
