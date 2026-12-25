import Link from "next/link";
import type { ComponentType, ReactNode } from "react";

import { EventThumb } from "@/components/history/EventThumb";
import { T } from "@/components/i18n/T";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Book } from "@/components/ui/icons/Book";
import { Calendar } from "@/components/ui/icons/Calendar";
import { Cart } from "@/components/ui/icons/Cart";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Church } from "@/components/ui/icons/Church";
import { Clock } from "@/components/ui/icons/Clock";
import { Cross } from "@/components/ui/icons/Cross";
import { HaloedHead } from "@/components/ui/icons/HaloedHead";
import { Lyre } from "@/components/ui/icons/Lyre";
import { PrayerRope } from "@/components/ui/icons/PrayerRope";
import { Settings } from "@/components/ui/icons/Settings";
import { User } from "@/components/ui/icons/User";
import { PrayingHands } from "@/components/ui/icons/tab/PrayingHands";
import { cn } from "@/lib/cn";
import { TILE_PREVIEWS } from "@/lib/discover/tilePreviews.generated";
import type { RowPicture } from "@/lib/whatsNew/rowPictures";
import type { NoteBoard, NoteLine, ShownLine } from "@/lib/whatsNew/updateHierarchy";

import { BeforeAfter } from "./BeforeAfter";

/**
 * An update, in the form every one takes from 2.1 (his word, 2026-12-25: "revamp the patch notes ... for every single
 * update ... more simplified, more clean"; the plan and the reason for each choice: docs/plans/v2.1/herald.md).
 *
 *   New              what the app can do now: a name, one line, and a tap opens it.
 *   In the library   what there is more of, with its picture.
 *   Better, Fixed    a short line each, no bullets and nothing to unfold.
 *
 * Until then a note was one long list of sentences under a card that opened, five and a half screens of it for 2.1.
 * The same component draws it on What's new, in Earlier updates and in the admin's preview.
 */

/** Each row's icon, by the page it opens, and by its part of the app when the page has none of its own. */
const ICONS: Record<string, ComponentType<{ size?: number }>> = {
  "/settings/calendar": Church,
  "/settings/prayers": PrayingHands,
  "/prayers/prayer-rope": PrayerRope,
  "/parishes": User,
  settings: Settings,
  prayers: PrayingHands,
  calendar: Calendar,
  saints: HaloedHead,
  reading: Book,
  bible: Book,
  history: Clock,
  chants: Lyre,
  shop: Cart,
};
const iconOf = (href = "") => ICONS[href] ?? ICONS[href.split("/")[1]] ?? Cross;

export function ReleaseBoard({
  board,
  pictures = {},
  inCard = false,
}: {
  board: NoteBoard;
  pictures?: Record<string, RowPicture>;
  /** Inside a release's own card (Earlier updates, the admin's preview): one column, its names a level down. */
  inCard?: boolean;
}) {
  return (
    <div data-release-board="" className={cn("grid gap-x-8", inCard ? "gap-y-7" : "gap-y-9 md:grid-cols-2")}>
      {board.fresh.length ? (
        <Part id="fresh" inCard={inCard} name={<T k="library.new" />}>
          <Rows lines={board.fresh} pictures={{}} />
        </Part>
      ) : null}
      {board.library.length ? (
        <Part id="library" inCard={inCard} name={<T k="whatsnew.library" />}>
          <Rows lines={board.library} pictures={pictures} />
        </Part>
      ) : null}
      {board.better.length ? (
        <Part id="better" inCard={inCard} name={<T k="whatsnew.better" />}>
          <Lines lines={board.better} />
        </Part>
      ) : null}
      {board.fixed.length ? (
        <Part id="fixed" inCard={inCard} name={<T k="whatsnew.fixed" />}>
          <Lines lines={board.fixed} />
        </Part>
      ) : null}
    </div>
  );
}

function Part({ id, name, inCard, children }: { id: string; name: ReactNode; inCard: boolean; children: ReactNode }) {
  const Name = inCard ? "h4" : "h2";
  return (
    <section data-release-part={id} className="min-w-0">
      <Name className={cn("font-heading font-semibold leading-tight text-paper", inCard ? "text-ui" : "text-title-sm")}>{name}</Name>
      {children}
    </section>
  );
}

/** A row's words: the reader's own where the app has them (LineHead.say), else the note's English. */
function Words({ k, children }: { k?: string; children: string }) {
  const many = /^(\d+) new$/.exec(children);
  if (many) return <T k="library.newCount" count={Number(many[1])} />;
  if (k) return <T k={k} />;
  return (
    <span lang="en" dir="ltr">
      {children}
    </span>
  );
}

function Rows({ lines, pictures }: { lines: readonly NoteLine[]; pictures: Record<string, RowPicture> }) {
  return (
    <ul className="set-panel mt-3">
      {lines.map((line) => {
        const picture = line.href ? pictures[line.href] : undefined;
        const Icon = iconOf(line.href);
        const row = (
          <>
            {picture ? (
              <Thumb picture={picture} />
            ) : (
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-paper/[0.06] text-paper/85 ring-1 ring-inset ring-paper/[0.08]">
                <Icon size={20} />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block font-sans text-ui font-semibold leading-snug text-paper">
                <Words k={line.say?.[0]}>{line.title ?? ""}</Words>
              </span>
              <span className="mt-0.5 block text-pretty font-sans text-caption leading-[1.45] text-paper/65">
                <Words k={line.say?.[1]}>{line.text}</Words>
              </span>
            </span>
            {picture && "faces" in picture ? <Faces icons={picture.faces.slice(1)} /> : null}
          </>
        );
        const look = "flex min-h-[68px] items-center gap-3 px-3.5 py-2.5";
        return (
          <li key={`${line.title}`}>
            {line.href ? (
              <Link href={line.href} className={cn("set-link rounded-[inherit]", look)}>
                {row}
                <ChevronRight size={15} aria-hidden className="shrink-0 text-paper/40 rtl:-scale-x-100" />
              </Link>
            ) : (
              <div className={look}>{row}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const THUMB = "size-11 shrink-0 rounded-[12px]";

function Thumb({ picture }: { picture: RowPicture }) {
  if ("event" in picture) return <EventThumb event={picture.event} frame="square" frameClassName={THUMB} sizes="44px" />;
  const src = "art" in picture ? picture.art.webp : picture.faces[0];
  return (
    <span aria-hidden className={cn("dark-island relative overflow-hidden bg-night-soft ring-1 ring-inset ring-paper/10", THUMB)}>
      {/* The art's tiny preview, blurred, at once: never an empty frame while it comes. */}
      {TILE_PREVIEWS[src] ? <span className="absolute inset-0 scale-110 bg-cover bg-center blur-sm" style={{ backgroundImage: `url(${TILE_PREVIEWS[src].src})` }} /> : null}
      <ArrivingImage src={src} decoding="async" className={cn("absolute inset-0 h-full w-full object-cover", !("art" in picture) && "object-top")} />
    </span>
  );
}

/** Three more of the new saints beside the first, small. */
function Faces({ icons }: { icons: string[] }) {
  return (
    <span aria-hidden className="flex shrink-0">
      {icons.map((src, i) => (
        <span key={src} className={cn("dark-island relative size-8 overflow-hidden rounded-full bg-night-soft ring-2 ring-night-soft", i > 0 && "-ms-2.5")}>
          <ArrivingImage src={src} decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
        </span>
      ))}
    </span>
  );
}

function Lines({ lines }: { lines: readonly ShownLine[] }) {
  return (
    <ul lang="en" dir="ltr" data-mock-allow="mirror" data-mock-why="an update's lines are English, and read left to right under Arabic and Urdu (build 90 note 4)" className="mt-3 space-y-2">
      {lines.map((line) => (
        <li key={line.text} className="text-pretty font-sans text-detail leading-[1.5] text-paper/75">
          {line.text}
          {line.pictures ? <BeforeAfter before={line.pictures.before} after={line.pictures.after} /> : null}
        </li>
      ))}
    </ul>
  );
}
