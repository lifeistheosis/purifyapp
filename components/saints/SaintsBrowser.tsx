"use client";

import { useMemo, useState } from "react";
import {
  SAINTS,
  type Saint,
  centuryFor,
  centuryLabel,
} from "@/lib/saints/saints";
import {
  SAINT_GROUPS,
  type SaintGroupId,
  groupsForSlug,
} from "@/lib/saints/groups";
import { SaintRows } from "./SaintRow";
import { WeekShelf, useWeekSaints } from "./WeekShelf";
import { FeaturedSaintCard } from "./FeaturedSaintCard";
import { MarkAllSeen } from "@/components/library/NewMarks";
import { useNewMarks } from "@/lib/library/newMarks";
import { CenturyTimeline } from "./CenturyTimeline";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useChurchDay } from "@/lib/calendar/useChurchDay";
import { cn } from "@/lib/cn";
import { movePage } from "@/lib/ui/inPageMove";

/*
 * The two filters, redrawn 2026-09-28 at the owner's request ("optimize the
 * by kind and by century filters"). They were two collapsed toggles that
 * opened into thirty-eight wrapped chips, five rows on an iPad, with the
 * first saint below them. Now they are always open and take a line each:
 * the kinds as one row that scrolls sideways, the centuries as a timeline
 * whose bars show how many saints each holds (./CenturyTimeline). Counts still
 * follow the other filter, as before. From 2.1 (Suggestions round 2, 2A, his
 * yes of 2026-12-18) the kinds are picture cards, not pills: an icon says
 * "Martyrs" or "Holy Women" faster than a word, and he was moving away from
 * pills here (CLAUDE.md, "Floating pills only where they belong").
 *
 * Nothing moves under the finger that chooses (1.9, fresh eyes L7; his build
 * 93 note 16 kind). A kind or a century chosen used to take the pinned card
 * away from over the filters and put it back with "All", and the row the
 * finger was on went with it: 436px on a tablet with the card in sight, and
 * 792px on a phone on the way back to "All". Only a browser's scroll
 * anchoring held the row where it did hold, and not every phone's browser
 * anchors. So what is over the filters never changes:
 *  - the pinned card stays pinned while a filter is on (a saint it shows is
 *    in the list below as well where the filter is hers);
 *  - the label's row keeps one height: "Clear" is always in it, unseen until
 *    there is something to clear (it grew the row 3px when it came).
 * The list getting shorter UNDER the filters is not this page's to mind: the
 * page keeps the length the reader is looking at after any tap, from one
 * mount at the root (lib/ui/keepLength.ts).
 */
const LABEL = "font-sans text-caption font-semibold text-paper/55";

/**
 * The registry is read here, not handed in. It is already in this page's
 * code, because the search beside this browser imports it; handed in as a
 * prop as well, it was written into the page a second time and into the
 * payload a third: 455 KB of a 940 KB page to open a tab. `saints` stays for
 * a caller that wants to show fewer.
 */
export function SaintsBrowser({ saints = SAINTS }: { saints?: Saint[] }) {
  const { t, tn } = useTranslate();
  const [activeGroup, setActiveGroup] = useState<SaintGroupId | null>(null);
  const [activeCentury, setActiveCentury] = useState<number | null>(null);
  // New in the library (build 102 note 5): the saints this reader has not opened since the update.
  const marks = useNewMarks();
  const newCount = marks.count("saints");
  const [wantNew, setWantNew] = useState(false);
  const onlyNew = wantNew && newCount > 0;

  const featured = useMemo(() => saints.filter((s) => s.featured), [saints]);
  // The saint of the day first, from the reader's own calendar (2.1, the fifty, 36, his yes of
  // 2026-12-14): the page opened on the same card whatever the day. Only a saint with a page here,
  // and not the Theotokos again on her own feasts: she stands pinned under it.
  const day = useChurchDay();
  const todaySlug = day?.headlineSaint?.slug ?? null;
  const todays = useMemo(() => (todaySlug ? (saints.find((s) => s.slug === todaySlug && !s.featured) ?? null) : null), [saints, todaySlug]);
  // Each thing once (his rule of 2026-11-22): the day's saint leaves the grid below while it leads the
  // page, and folds back in when a filter is on. One big card at the top (Suggestions round 2, 1A, his
  // yes of 2026-12-18): with a saint of the day, the Theotokos's card gives way and she stands in the
  // list with the rest; on a day with none here (or on her own feasts), her card leads as before.
  const rest = useMemo(() => saints.filter((s) => (todays ? true : !s.featured) && s.slug !== todays?.slug), [saints, todays]);

  const isFiltering = activeGroup != null || activeCentury != null || onlyNew;

  // Predicates for the two independent filter dimensions.
  const inGroup = (s: Saint) =>
    activeGroup == null || groupsForSlug(s.slug).includes(activeGroup);
  const inCentury = (s: Saint) =>
    activeCentury == null || centuryFor(s) === activeCentury;

  // "{t("saints.byKind")}" pills: each count reflects the *other* active filter (century)
  // so the numbers stay truthful as the user narrows down. Only groups with at
  // least one matching saint are shown.
  const groupPills = useMemo(() => {
    return SAINT_GROUPS.map((g) => ({
      ...g,
      count: saints.filter(
        (s) => inCentury(s) && groupsForSlug(s.slug).includes(g.id),
      ).length,
    })).filter((g) => g.count > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saints, activeCentury]);

  // Saints per century under the active group filter, for the timeline.
  const centuryCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const s of saints) {
      if (!inGroup(s)) continue;
      const c = centuryFor(s);
      if (c == null) continue;
      map.set(c, (map.get(c) ?? 0) + 1);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saints, activeGroup]);

  // The list. With no filter we show the non-featured corpus (the Theotokos is
  // pinned above as the most perfect of the saints). Once any filter is active
  // we fold featured saints back into the list so they appear where they match.
  const visible = useMemo(() => {
    const pool = isFiltering ? saints : rest;
    return pool.filter((s) => inGroup(s) && inCentury(s) && (!onlyNew || marks.isNew(`/saints/${s.slug}`)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saints, rest, isFiltering, activeGroup, activeCentury, onlyNew, marks]);

  const totalAll = saints.length;
  const groupAllCount = saints.filter(inCentury).length;

  // A filter moves as a tab does (lib/ui/inPageMove.ts): the list as it stood
  // cross-fades into the list it leaves, with the count above it. Changed at
  // once, the list jumped 37 to 43px under the finger as the count came in, and
  // half the screen changed in one frame (the gate's walk, Updates 37).
  // Reduced motion changes it at once, which is still.
  const chooseGroup = (next: (cur: SaintGroupId | null) => SaintGroupId | null) => movePage(() => setActiveGroup(next));
  const chooseCentury = (century: number | null) => movePage(() => setActiveCentury(century));

  // Each kind's face: a saint of that kind with an icon, who is not among the first cards below nor on
  // another card, so no one stands twice on the first screens (his rule of 2026-11-22). The new saints'
  // card, when there are new ones, wears a new saint's icon.
  const newSaints = onlyNew || newCount > 0 ? saints.filter((x) => marks.isNew(`/saints/${x.slug}`)) : [];
  // The week's saints stand on the row above the kinds, so no kind wears one of their faces.
  const week = useWeekSaints(saints, todays?.slug ?? null);
  const faces = kindFaces(saints, rest, todays, groupPills.map((g) => g.id), newSaints, week.flatMap((d) => d.saints.map((x) => x.slug)));

  return (
    <>
      {todays ? (
        <div className="mt-10" data-saints-today="">
          <FeaturedSaintCard saint={todays} eyebrowKey="today.saintEyebrow" />
        </div>
      ) : null}
      {todays ? null : featured.map((s) => (
        <div key={s.slug} className="mt-10">
          <FeaturedSaintCard saint={s} />
        </div>
      ))}
      {/* The page in three layers (his yes of 2026-12-18 to the drawing, "The Saints page honestly looks good. I like
          it"): the big card above, then the rows that scroll left to right (the coming week here, the kinds below),
          then every saint as a row. */}
      <WeekShelf week={week} />

      <div className="mt-10">
        {/* The label row keeps to the label's own height; the clear button
            reaches 44px by its negative margin rather than pushing the chips
            down. */}
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className={LABEL}>{t("saints.byKind")}</p>
          {/* Always in the row, so the row is one height: unseen, and out of a
              finger's and a keyboard's way, until a filter is on. */}
          <button
            type="button"
            disabled={!isFiltering}
            aria-hidden={!isFiltering || undefined}
            onClick={() =>
              movePage(() => {
                setActiveGroup(null);
                setActiveCentury(null);
                setWantNew(false);
              })
            }
            className={cn(
              !isFiltering && "invisible",
              "-my-3 -me-3 inline-flex min-h-11 items-center rounded-pill px-3 font-sans text-detail font-medium text-paper/60 transition-colors hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper",
            )}
          >
            {t("saints.clearFilters")}
          </button>
        </div>
        {/* The kinds as picture cards on a sideways shelf (Suggestions round 2, 2A), drawn as Prayers'
            Practices tiles are (components/mobile/SoftTiles.tsx, PictureTile), as buttons. The group's
            name in the reader's language: the registry holds the catalog key beside the English
            (lib/saints/groups.ts). */}
        {/* On the house's rail (components/ui/ScrollRail.tsx): it opens at its own edge (scroll-px-5; a
            bare snap row was pulled 21px in on load, its first card flush to the screen's edge), fades where
            it goes on, and carries arrows for a mouse, which a computer had no other way to reach the cards
            past the edge with. */}
        <div data-kind-shelf="">
          <ScrollRail role="group" label={t("saints.byKind")} snap className="-mx-5" trackClassName="gap-3 px-5 scroll-px-5 pb-1">
            <KindCard
              label={t("common.all")}
              count={activeCentury == null ? totalAll : groupAllCount}
              picture={faces.get("all") ?? null}
              active={activeGroup == null && !onlyNew}
              onClick={() => movePage(() => { setActiveGroup(null); setWantNew(false); })}
            />
            {newCount > 0 ? (
              <KindCard label={t("library.new")} count={newCount} picture={faces.get("new") ?? null} active={onlyNew} onClick={() => movePage(() => setWantNew((on) => !on))} />
            ) : null}
            {groupPills.map((g) => (
              <KindCard
                key={g.id}
                label={t(g.labelKey)}
                count={g.count}
                picture={faces.get(g.id) ?? null}
                active={activeGroup === g.id}
                onClick={() => chooseGroup((cur) => (cur === g.id ? null : g.id))}
              />
            ))}
          </ScrollRail>
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className={LABEL}>{t("saints.byCentury")}</p>
          <p className="font-sans text-detail tabular-nums text-paper/55" aria-live="polite">
            {activeCentury != null
              ? `${centuryLabel(activeCentury)} · ${tn("saints.saintCount", centuryCounts.get(activeCentury) ?? 0)}`
              : t("saints.allCenturies")}
          </p>
        </div>
        <CenturyTimeline
          counts={centuryCounts}
          active={activeCentury}
          onSelect={chooseCentury}
          label={t("saints.byCentury")}
        />
      </div>

      {/* The list stands where it stands, filtered or not, and the count of a
          filter sits in the gap above it, out of the flow. Set above it in the
          flow, the count pushed the list 37px down under the finger the moment
          a filter was chosen with motion reduced, where no cross-fade hides
          the move (the gate's recording, Updates 39). The page with no filter
          is as it was. */}
      <div className="relative mt-10">
        {isFiltering ? (
          <p className="absolute bottom-full start-0 mb-2 font-sans text-detail tabular-nums text-paper/55">
            {tn("saints.saintCount", visible.length)}
          </p>
        ) : null}

        {/* Deliberately NOT `cascade`. The list renders the full filtered set
            (every saint, unfiltered), and the cascade clamps its stagger at the
            13th child, so rows 14 and up would all hold at opacity 0 for
            910ms and then appear at once, which is worse than no animation.
            The list stands two screens down, under the big card and the rows,
            where the masthead's cascade has long since played. */}
        {/* The third layer (his word, 2026-12-18: "the vertical that just keeps going down"): every saint as a row
            (./SaintRow.tsx, form A of round 10's three), the same saints in the same order. */}
        {visible.length > 0 ? <SaintRows saints={visible} /> : null}
      </div>

      {onlyNew ? (
        <div className="mt-6 flex justify-center">
          <MarkAllSeen section="saints" />
        </div>
      ) : null}

      {visible.length === 0 && (
        <p className="mt-12 font-sans text-ui text-paper/55 text-center">
          {t("saints.noSaintsFilter")}
        </p>
      )}
    </>
  );
}

/** The saints each kind's card is first drawn with, when nothing names one more fitting. */
const PREFER: Record<string, string[]> = {
  all: ["nicholas-the-wonderworker"],
  apostles: ["apostle-peter", "apostle-andrew"],
  "desert-monastics": ["mary-of-egypt"],
  cappadocians: ["gregory-of-nyssa"],
  "church-fathers": ["john-chrysostom"],
  hierarchs: ["nicholas-the-wonderworker"],
  women: ["mary-of-egypt"],
};

/**
 * Each kind's face, by the kind's id ("all", "new" and the groups'): a saint of that kind with an icon, not the
 * Theotokos, not among the first four rows below, the day's saint or the week's on the row above, and on no other
 * card. Exported for its test.
 */
export function kindFaces(
  saints: readonly Saint[],
  rest: readonly Saint[],
  todays: Saint | null,
  groups: readonly SaintGroupId[],
  newSaints: readonly Saint[] = [],
  shownAbove: readonly string[] = [],
): Map<string, string> {
  const firstBelow = new Set(rest.slice(0, 4).map((x) => x.slug).concat(todays ? [todays.slug] : [], shownAbove));
  const used = new Set<string>();
  const out = new Map<string, string>();
  const ok = (x: Saint | undefined): x is Saint => !!x && !!x.iconUrl && !x.featured && !firstBelow.has(x.slug) && !used.has(x.slug);
  const choose = (id: string, members: readonly Saint[]) => {
    const pick = (PREFER[id] ?? []).map((slug) => members.find((x) => x.slug === slug)).find(ok) ?? members.find(ok);
    if (!pick?.iconUrl) return;
    used.add(pick.slug);
    out.set(id, pick.iconUrl);
  };
  choose("all", saints);
  if (newSaints.length) choose("new", newSaints);
  for (const id of groups) choose(id, saints.filter((x) => groupsForSlug(x.slug).includes(id)));
  return out;
}

/** One kind, a tall picture card: the icon above, the words on the card's own ground below it, where they read on every palette. */
function KindCard({ label, count, picture, active, onClick }: { label: string; count: number; picture: string | null; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      data-lit={active || undefined}
      className={cn(
        "lm-card press-card relative flex h-[184px] w-[128px] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] bg-paper/[0.05] text-start shadow-[0_12px_28px_-14px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-paper/10",
        active && "tile-lit",
      )}
    >
      <span className="dark-island relative block h-[112px] w-full shrink-0 overflow-hidden">
        {picture ? <ArrivingImage src={picture} loading="lazy" decoding="async" alt="" className="absolute inset-0 h-full w-full object-cover object-top" /> : null}
      </span>
      <span className="flex flex-1 flex-col justify-between px-3 pb-2.5 pt-2">
        <span className="font-sans text-[14px] font-semibold leading-[1.2] text-paper [overflow-wrap:anywhere] hyphens-auto">{label}</span>
        <span className="font-sans text-caption leading-[1.35] text-paper/75">{count}</span>
      </span>
    </button>
  );
}
