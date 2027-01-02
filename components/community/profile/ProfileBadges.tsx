"use client";

import { useId, useState, type SVGProps } from "react";

import { FIRST_YEAR } from "@/components/community/profile/art/firstYear";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Book } from "@/components/ui/icons/Book";
import { Church } from "@/components/ui/icons/Church";
import { Hourglass } from "@/components/ui/icons/Hourglass";
import { Lyre } from "@/components/ui/icons/Lyre";
import { Octogram } from "@/components/ui/icons/Octogram";
import { Quill } from "@/components/ui/icons/Quill";
import { Scroll } from "@/components/ui/icons/Scroll";
import { Seal } from "@/components/ui/icons/Seal";
import { Search } from "@/components/ui/icons/Search";
import { Shield } from "@/components/ui/icons/Shield";
import { Sun } from "@/components/ui/icons/Sun";
import { PurifyMark } from "@/components/ui/PurifyMark";
import { cn } from "@/lib/cn";
import { STANDING_BADGES, stillToEarn, type BadgeId, type EarnedBadge } from "@/lib/profile/badges";
import { recordDate } from "@/lib/profile/dates";
import { useMyCard, useMyCardAwaited } from "@/lib/profile/myCard";

/**
 * Profile badges as a case of medals (1.8, r3-28 A, the owner's pick for
 * notes 75 and 81): each struck in silver round an enamel field, the badge's
 * own glyph engraved on it in the app's line set, so no badge is an emoji, a
 * typed symbol or a coloured icon in a pill (his photo of build 86 showed
 * nine icons in one pill, two of them red).
 *
 * The standing badges, which say who someone is to the community (team,
 * moderator, clergy, verified), have a silver field and a dark glyph; the
 * rest an enamel field and a white glyph with its own light. The streak's
 * three, Seven, Forty and a Hundred Days, are a prayer rope: seven, forty or
 * a hundred knots round a loop with the cross beneath, and no number (his
 * default, not refused: "on prayer, no figures"). First Year counts no
 * prayer: a large one, and the year under it. Black, white and silver on
 * every profile, Plus or not; a medal is never gold.
 *
 * The drawing is the sheet's (Homebase/boards/purify-master/variants/
 * r3-28-kit.js, medal and ropeLoop), in a 100 box.
 */

/** The silver of the rim, lit and shaded round. */
const RIM: readonly [number, string][] = [
  [0, "#eeeef2"],
  [0.25, "#b9b9c0"],
  [0.5, "#6f6f78"],
  [0.74, "#c9c9cf"],
  [1, "#55555d"],
];

const f2 = (n: number) => n.toFixed(2);

/** A ring of round dots as one line: `count` of them on radius `r`, none at the top when `turn` is half a step. */
const dotted = (r: number, count: number) => ({ strokeLinecap: "round" as const, strokeDasharray: `0 ${f2((Math.PI * 2 * r) / count)}` });

/** A prayer rope round its loop: seven, forty or a hundred knots, the seven turned so none sits at the top. */
const ROPES = { 7: { r: 17, knot: 3.7, turn: 180 / 7 }, 40: { r: 19, knot: 1.75, turn: 0 }, 100: { r: 19, knot: 1.02, turn: 0 } } as const;

const ROPE_OF: Partial<Record<BadgeId, 7 | 40 | 100>> = { streak_7: 7, streak_40: 40, streak_100: 100 };

/** Two speech bubbles, one behind the other: a word carried across. */
function Bubbles({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      <path d="M4 5.5h9a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H8.5L5.5 16v-2.5H4A1.5 1.5 0 0 1 2.5 12V7A1.5 1.5 0 0 1 4 5.5Z" />
      <path d="M17.5 9.5H20a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-1.5V20l-3-2.5h-3.5a1.5 1.5 0 0 1-1.5-1.5v-.5" />
    </svg>
  );
}

/** A flask with a level in it: tried before anyone else. */
function Flask({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      <path d="M9.5 3.5h5" />
      <path d="M10.5 3.5v5.2L5.2 18a1.7 1.7 0 0 0 1.5 2.5h10.6a1.7 1.7 0 0 0 1.5-2.5l-5.3-9.3V3.5" />
      <path d="M7.6 14.5h8.8" />
    </svg>
  );
}

/** The supporter's cross: plain for Plus, in a ring for Pro. */
function SupportCross({ pro, size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number; pro: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true" focusable="false" {...props}>
      {pro ? <circle cx="12" cy="12" r="10.75" strokeWidth="1.3" /> : null}
      <path d={pro ? "M12 6.2v11.6M8.4 9.6h7.2" : "M12 3.6v16.8M6.8 8.6h10.4"} strokeWidth={pro ? 2.2 : 2.4} />
    </svg>
  );
}

/** The engraving: the badge's glyph in the field's middle, the line set's 24 box at 2.3 times. */
function Engraving({ id }: { id: BadgeId }) {
  const rope = ROPE_OF[id];
  if (rope) {
    const { r, knot, turn } = ROPES[rope];
    const k = 15 / 176;
    const crossY = 45 + r + 13.5;
    return (
      <>
        <circle cx="50" cy="45" r={r} fill="none" stroke="currentColor" strokeWidth="1.3" opacity="0.42" />
        <circle cx="50" cy="45" r={r} fill="none" stroke="currentColor" strokeWidth={knot * 2} {...dotted(r, rope)} transform={`rotate(${f2(turn - 90)} 50 45)`} />
        <path d={`M50 ${f2(45 + r + knot)} V${f2(45 + r + 5)}`} stroke="currentColor" strokeWidth="1.6" opacity="0.7" />
        <g transform={`translate(${f2(50 - 50 * k)} ${f2(crossY - 88 * k)}) scale(${f2(k)})`} fill="currentColor">
          <rect x="41" y="2" width="18" height="172" rx="2" />
          <rect x="22" y="20" width="56" height="15" rx="2" />
          <rect x="0" y="55" width="100" height="16" rx="2" />
          <rect x="22" y="131" width="56" height="15" rx="2" transform="rotate(18 50 138)" />
        </g>
      </>
    );
  }
  if (id === "team") return <PurifyMark size={46} x={37} y={27} />;
  const at = { size: 55.2, x: 22.4, y: 22.4, strokeWidth: 1.3 } as const;
  switch (id) {
    case "moderator":
      return <Shield {...at} />;
    case "clergy":
      return <Church {...at} />;
    case "verified":
      return <Seal {...at} />;
    case "pro":
      return <SupportCross pro size={55.2} x={22.4} y={22.4} />;
    case "plus":
      return <SupportCross pro={false} size={55.2} x={22.4} y={22.4} />;
    case "psalter":
      return <Lyre {...at} />;
    case "gospels":
      return <Book {...at} />;
    case "lent":
      return <Hourglass {...at} />;
    case "first_share":
      return <Scroll {...at} />;
    case "early_reader":
      return <Sun {...at} />;
    case "first_year":
      return <path d={FIRST_YEAR} fill="currentColor" />;
    case "beta_tester":
      return <Flask {...at} />;
    case "bug_hunter":
      return <Search {...at} />;
    case "ambassador":
      return <Octogram {...at} />;
    case "translator":
      return <Bubbles {...at} />;
    case "contributor":
      return <Quill {...at} />;
    default:
      return null;
  }
}

/** One medal. `lit`: the one tapped, ringed white. Nothing in it is blurred: a case of them was the dearest thing on a profile to draw (N47). */
export function Medal({ id, size = 56, lit = false, className }: { id: BadgeId; size?: number; lit?: boolean; className?: string }) {
  const raw = useId();
  const u = `md${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const standing = STANDING_BADGES.includes(id);
  const ink = standing ? "#16161a" : "#ffffff";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0 overflow-visible", className)}
      data-lit={lit ? "" : undefined}
      data-medal={id}
      data-mock-allow="palette"
      data-mock-why="a medal struck in silver round an enamel field, its glyph engraved dark or white on its own field: black, white and silver on every profile and every palette, by design"
    >
      <defs>
        <linearGradient id={`${u}r`} x1="0" y1="0" x2="1" y2="1">
          {RIM.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id={`${u}f`} cx="0.42" cy="0.34" r="0.78">
          {standing ? (
            <>
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.55" stopColor="#d9d9de" />
              <stop offset="1" stopColor="#9c9ca4" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#34343b" />
              <stop offset="0.6" stopColor="#1b1b20" />
              <stop offset="1" stopColor="#0e0e11" />
            </>
          )}
        </radialGradient>
        <linearGradient id={`${u}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={standing ? 0.5 : 0.16} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="48.5" fill={`url(#${u}r)`} />
      <circle cx="50" cy="50" r="45.2" fill="#0a0a0c" opacity="0.55" />
      <circle cx="50" cy="50" r="44.4" fill={`url(#${u}f)`} />
      <circle cx="50" cy="50" r="37.6" fill="none" stroke={standing ? "#7b7b83" : "#ffffff"} strokeWidth="0.7" opacity={standing ? 0.5 : 0.16} />
      <circle cx="50" cy="50" r="41.2" fill="none" stroke={standing ? "#5e5e66" : "#ffffff"} strokeWidth="1.7" opacity={standing ? 0.55 : 0.32} {...dotted(41.2, 44)} />
      <g style={{ color: ink }}>
        <Engraving id={id} />
      </g>
      <ellipse cx="50" cy="27" rx="33" ry="17" fill={`url(#${u}h)`} />
      {lit ? <circle cx="50" cy="50" r="49.3" fill="none" stroke="#fff" strokeWidth="1.6" /> : null}
    </svg>
  );
}

/**
 * The badges as a case of medals, four to a row, each with its name under it. The one tapped is lit, and what it means is
 * said under the case; until one is tapped, the first (or the one asked for) is.
 *
 * The card under the case holds every badge's words in one cell, the lit one's shown, so it is as tall as its longest
 * badge whichever is lit, and nothing under it moves at a tap (build 95 note 12).
 */
export function MedalCase({ badges: held0, initial = null, toEarn = [] }: { badges: EarnedBadge[]; initial?: BadgeId | null; toEarn?: readonly BadgeId[] }) {
  const { t, locale } = useTranslate();
  const [picked, setPicked] = useState<BadgeId | null>(null);
  const notYet = (id: BadgeId) => toEarn.includes(id);
  const badges: EarnedBadge[] = [...held0, ...toEarn.map((id) => ({ id, since: null }))];
  if (badges.length === 0) {
    return <p className="ui-line">{t("profile.noBadges")}</p>;
  }
  const held = (id: BadgeId | null) => (id && badges.some((b) => b.id === id) ? id : null);
  const lit = held(picked) ?? held(initial) ?? badges[0].id;
  const shown = badges.find((b) => b.id === lit) ?? badges[0];
  return (
    <div>
      <ul aria-label={t("profile.badgesLabel")} className="pf-case">
        {badges.map((b) => {
          const on = b.id === lit;
          return (
            <li key={b.id} id={`badge-${b.id}`} data-badge-to-earn={notYet(b.id) ? "" : undefined} className="min-w-0">
              <button type="button" aria-pressed={on} onClick={() => setPicked(b.id)} className="pf-medal tap-press">
                <Medal id={b.id} size={60} lit={on && !notYet(b.id)} className={notYet(b.id) ? "opacity-40" : undefined} />
                <span className={cn("ui-caption text-balance break-words", !notYet(b.id) && "text-ink")}>{t(`profile.badge.${b.id}`)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="ui-card mt-3 grid text-start">
        {badges.map((b) => {
          const on = b.id === shown.id;
          return (
            <span
              key={b.id}
              data-badge-words={b.id}
              aria-hidden={on ? undefined : true}
              className={cn(
                "col-start-1 row-start-1 min-w-0",
                on
                  ? "visible opacity-100 motion-safe:[transition:opacity_var(--duration-fast)_var(--ease-house)_120ms,visibility_0s]"
                  : "invisible opacity-0 motion-safe:[transition:opacity_var(--duration-fast)_var(--ease-house),visibility_0s_linear_var(--duration-fast)]",
              )}
            >
              <span className="ui-text block font-semibold">{t(`profile.badge.${b.id}`)}</span>
              <span className="ui-line mt-1 block">{t(`profile.badgeAbout.${b.id}`)}</span>
              {notYet(b.id) ? <span className="ui-caption mt-2 block">{t("profile.badgeToEarn")}</span> : null}
              {b.since ? <span className="ui-caption mt-2 block">{t("profile.badgeSince", { date: recordDate(b.since, locale, { month: "long", year: "numeric" }) })}</span> : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * A reader's own case: after the badges on their profile, the ones their own practice can still earn, quiet (the medal
 * unlit and faint, the name fainter), each saying what earns it when chosen (2.1, the fifty, 31, his yes of 2026-12-14:
 * only the badges held were shown, so nobody knew what else there was). The badges the team grants, and the standing ones,
 * are never offered.
 *
 * What they hold is their own card's to say: a profile tells of the longest run of days alone, it leaves out what they keep
 * off it, and a private one tells of hardly any.
 */
export function MyMedalCase({ badges }: { badges: EarnedBadge[] }) {
  const awaited = useMyCardAwaited();
  const card = useMyCard();
  const holds = card?.holds ?? card?.badges.map((b) => b.id) ?? [];
  return <MedalCase badges={badges} toEarn={awaited ? [] : stillToEarn([...badges.map((b) => b.id), ...holds])} />;
}
