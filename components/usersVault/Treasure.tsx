"use client";

// A thing of the users' Vault, drawn as the thing it is (N86): a badge is its medal, a book and a walk their cover, a plan its
// saint, a look a page of it. Twice: standing in the great arch, where a medal can be turned over, and small in its niche. One
// not theirs yet is faint in both.

import { useId } from "react";

import { Medal } from "@/components/community/profile/ProfileBadges";
import { WorkCover } from "@/components/covers/WorkCover";
import { CoverArt } from "@/components/player/CoverArt";
import { FONT_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { CrossPlate } from "@/components/ui/CrossPlate";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { streamedUrl } from "@/lib/media/streamed";
import { planCover } from "@/lib/plans/cover";
import { headCut } from "@/lib/plans/heads";
import { getPlan } from "@/lib/plans/plans";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { windowStyle } from "@/lib/reading/coverWindow";
import { packedCard } from "@/lib/reading/packedCovers";
import type { ShelfBook } from "@/lib/reading/yourBooks";
import { JOHN_1_OPENING } from "@/lib/settings/preview";
import { useArrivingImage } from "@/lib/ui/useArrivingImage";
import type { Thing } from "@/lib/usersVault/things";
import { WALKS } from "@/lib/usersVault/walks";

import type { UsersVault } from "./useUsersVault";

/** What is engraved on the back of a medal: whose it is, and since when. */
export type Engraved = { name: string; date: string | null };

/** The silver of a medal's rim and of its plain field (components/community/profile/ProfileBadges.tsx). */
const RIM: readonly [number, string][] = [
  [0, "#55555d"],
  [0.26, "#c9c9cf"],
  [0.5, "#6f6f78"],
  [0.75, "#b9b9c0"],
  [1, "#eeeef2"],
];

/** A name as large as the field lets it be. */
const nameSize = (name: string): number => Math.min(15, 62 / Math.max(1, [...name].length * 0.6));

function MedalBack({ name, date }: Engraved) {
  const raw = useId();
  const u = `mb${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="block h-auto w-full" data-mock-allow="palette" data-mock-why="the back of a medal: plain silver with the reader's name engraved, the same on every palette, as its front is">
      <defs>
        <linearGradient id={`${u}r`} x1="0" y1="0" x2="1" y2="1">
          {RIM.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id={`${u}f`} cx="0.58" cy="0.34" r="0.78">
          <stop offset="0" stopColor="#fbfbfd" />
          <stop offset="0.55" stopColor="#d9d9de" />
          <stop offset="1" stopColor="#9c9ca4" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="48.5" fill={`url(#${u}r)`} />
      <circle cx="50" cy="50" r="45.2" fill="#0a0a0c" opacity="0.4" />
      <circle cx="50" cy="50" r="44.4" fill={`url(#${u}f)`} />
      <circle cx="50" cy="50" r="40.4" fill="none" stroke="#7b7b83" strokeWidth="0.7" opacity="0.6" />
      {/* The cross of the Church, as it is cut on the back of one. */}
      <path d="M50 15.5v18M46.9 18.9h6.2M44 23h12M47.2 28.2l5.6 2" fill="none" stroke="#3a3a42" strokeWidth="1.7" strokeLinecap="round" />
      <g fill="#26262c" textAnchor="middle" style={{ fontFamily: "var(--font-sans)", letterSpacing: "-0.01em" }}>
        {name ? (
          <text x="50" y={date ? 55 : 58} fontSize={nameSize(name)} fontWeight="600">
            {name}
          </text>
        ) : null}
        {date ? (
          <text x="50" y={name ? 69 : 57} fontSize={name ? 7 : 9.5} fontWeight="500" fill="#4a4a52">
            {date}
          </text>
        ) : null}
      </g>
    </svg>
  );
}

/** A medal that turns over on its own axis. Its back is made only once it is asked for. */
function TurningMedal({ thing, back, turned }: { thing: Extract<Thing, { kind: "badge" }>; back: Engraved; turned: boolean }) {
  return (
    <span className="block w-full [perspective:900px]">
      <span
        data-turned={turned ? "" : undefined}
        className="relative block w-full transition-transform duration-700 ease-[var(--ease-house)] [transform-style:preserve-3d] data-[turned]:[transform:rotateY(180deg)] motion-reduce:transition-none"
      >
        <span className="block [-webkit-backface-visibility:hidden] [backface-visibility:hidden]">
          <Medal id={thing.badge} size={166} className="block h-auto w-full" />
        </span>
        <span className="absolute inset-0 block [-webkit-backface-visibility:hidden] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <MedalBack {...back} />
        </span>
      </span>
    </span>
  );
}

/** The cover of a book as the website's pack has it now, or the shelf's. */
function useBookCover(key: string, row: ShelfBook | null | undefined) {
  const placed = useCoversVersion();
  return row ? packedCard({ key, cover: row.cover }, placed).cover : undefined;
}

function BookCover({ thing, rows }: { thing: Extract<Thing, { kind: "book" }>; rows: UsersVault["rows"] }) {
  const { t } = useTranslate();
  const row = rows[thing.book];
  const cover = useBookCover(thing.book, row);
  if (!row) return null;
  return <WorkCover title={row.title} author={row.author ?? t("reading.work.anonymous")} authorLang={row.author ? "en" : null} iconUrl={cover?.src} focusY={cover?.focusY} crop={cover?.crop} size="grid" eager />;
}

const LOOKS_OWN = { "data-mock-allow": "palette", "data-mock-why": "a piece of one look's own page, in that look's own colors whatever look is worn" };

/** A page of a look, as its tile in Settings is drawn (app/pieces.css, .look-tile), without its name: that stands under the arch. */
function LookPage({ look }: { look: string }) {
  const { font } = useReaderPrefs();
  return (
    <span aria-hidden className="look-tile" data-tile={look} {...LOOKS_OWN}>
      <span lang="en" dir="ltr" className={cn("look-words", FONT_CLASSES[font])}>
        {JOHN_1_OPENING[0].text.split(",")[0]}
      </span>
      <span className="look-sign" />
    </span>
  );
}

/**
 * The thing in the arch. A medal hangs in its middle; what has a foot stands on the ground. Every size is a share of the
 * opening, so the small arch on You holds the same thing as this one.
 */
/** Not theirs yet: faint, and never so faint that it cannot be made out. A look is a dark page on a dark ground already. */
const faintOf = (thing: Thing): string | undefined => (thing.ahead ? (thing.kind === "look" ? "opacity-65" : "opacity-40") : undefined);

export function Treasure({ thing, rows, back, turned = false, small = false }: { thing: Thing; rows: UsersVault["rows"]; back?: Engraved; turned?: boolean; /** On You: a cover is its picture alone, its words would be specks. */ small?: boolean }) {
  const faint = faintOf(thing);
  switch (thing.kind) {
    case "badge":
      return <span data-thing="" className={cn("block w-[56%]", faint)}>{back && !thing.ahead ? <TurningMedal thing={thing} back={back} turned={turned} /> : <Medal id={thing.badge} size={166} className="block h-auto w-full" />}</span>;
    case "look":
      return (
        <span data-thing="" className={cn("block w-[50%] self-end", !small && "[--look-h:231px] [--look-type:19px]", faint)}>
          {small ? <LittleLook look={thing.look} /> : <LookPage look={thing.look} />}
        </span>
      );
    default:
      return (
        <span data-thing="" className={cn("block w-[50%] self-end", faint)}>
          {small ? (
            <LittleThing thing={thing} rows={rows} />
          ) : thing.kind === "book" ? (
            <BookCover thing={thing} rows={rows} />
          ) : thing.kind === "walk" ? (
            <WalkCover walk={thing.walk} />
          ) : (
            <PlanLeaf plan={thing.plan} />
          )}
        </span>
      );
  }
}

function WalkCover({ walk }: { walk: string }) {
  const it = WALKS.find((w) => w.walk === walk) ?? WALKS[0];
  return <WorkCover title={it.title} imageUrl={streamedUrl(it.cover)} size="grid" eager />;
}

/** A plan as an upright leaf with its saint's whole head in it. It goes with the reader into the plan's page. */
function PlanLeaf({ plan, className }: { plan: string; className?: string }) {
  useCoversVersion();
  const it = getPlan(plan);
  if (!it) return null;
  const { src, fallback } = planCover(it);
  return (
    <span data-carry={src} className={cn("block aspect-[2/3] w-full overflow-hidden rounded-[6px] bg-fill", className)}>
      <CoverArt src={src} fallback={fallback} size={240} className="size-full" style={headCut(src)} />
    </span>
  );
}

const LEAF = "block aspect-[2/3] w-full overflow-hidden rounded-[4px] bg-fill";

/** A picture alone, two wide by three tall, its face in sight: a cover too small for its words. */
function LittleCover({ src, focusY = 22, crop }: { src: string | null; focusY?: number; crop?: Parameters<typeof windowStyle>[0] }) {
  const { ref, onArrive } = useArrivingImage(src);
  if (!src) return <CrossPlate size="thumb" className={LEAF} />;
  return (
    <span className={LEAF}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a cover the app streams or carries; the export has no image server */}
      <img ref={ref} src={src} alt="" aria-hidden decoding="async" onLoad={onArrive} className="img-arrive block size-full object-cover" style={crop ? windowStyle(crop) : { objectPosition: `50% ${focusY}%` }} />
    </span>
  );
}

function LittleBook({ thing, rows }: { thing: Extract<Thing, { kind: "book" }>; rows: UsersVault["rows"] }) {
  const cover = useBookCover(thing.book, rows[thing.book]);
  return <LittleCover src={cover?.src ?? null} focusY={cover?.focusY} crop={cover?.crop} />;
}

/** The same page, too small for words: its color, its sign, and three lines of its ink. */
function LittleLook({ look }: { look: string }) {
  return (
    <span aria-hidden data-tile={look} className="relative block aspect-[2/3] w-full overflow-hidden rounded-[4px] bg-(--page) shadow-[0_0_0_1px_var(--line)]" {...LOOKS_OWN}>
      <span className="look-sign absolute inset-0" />
      <span className="absolute inset-x-[14%] top-[13%] grid gap-[3px]">
        {["w-[70%]", "w-full", "w-[46%]"].map((w) => (
          <span key={w} className={cn("h-[2px] rounded-full bg-(--ink)", w)} />
        ))}
      </span>
    </span>
  );
}

function LittleThing({ thing, rows }: { thing: Exclude<Thing, { kind: "badge" | "look" }>; rows: UsersVault["rows"] }) {
  if (thing.kind === "book") return <LittleBook thing={thing} rows={rows} />;
  if (thing.kind === "walk") return <LittleCover src={streamedUrl((WALKS.find((w) => w.walk === thing.walk) ?? WALKS[0]).cover)} />;
  return <PlanLeaf plan={thing.plan} className="rounded-[4px]" />;
}

/** The thing in its niche. */
export function InNiche({ thing, rows }: { thing: Thing; rows: UsersVault["rows"] }) {
  const faint = faintOf(thing);
  if (thing.kind === "badge")
    return (
      <span data-thing="" className={cn("block w-[76%]", faint)}>
        <Medal id={thing.badge} size={52} className="block h-auto w-full" />
      </span>
    );
  return <span data-thing="" className={cn("block w-[60%] self-end", faint)}>{thing.kind === "look" ? <LittleLook look={thing.look} /> : <LittleThing thing={thing} rows={rows} />}</span>;
}
