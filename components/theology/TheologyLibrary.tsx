import Link from "next/link";
import type { ComponentType, SVGProps } from "react";

import { T } from "@/components/i18n/T";
import { NewCount } from "@/components/library/NewMarks";
import { Book } from "@/components/ui/icons/Book";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Cross } from "@/components/ui/icons/Cross";
import { Scroll } from "@/components/ui/icons/Scroll";
import { Shield } from "@/components/ui/icons/Shield";
import { NUMERALS } from "@/lib/councils/page";

import { CouncilPicture } from "./CouncilPicture";

/**
 * The library after the path (1.8, round 3 r3-13): the parts of Theology's
 * hub that are the same for every reader, drawn on the server so their words
 * are each registry's and the catalogs', and handed to the hub
 * (components/theology/TheologyHub.tsx), which sets them where the reader's
 * head puts them: after the ninth step under Go deeper, or first, for a
 * practicing reader.
 */

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

/** The four ways into the study library, each the kind of writing it holds. */
/** Where each way's new things live, for its number (data/library/new.json's addresses). */
export const WAY_NEW: Record<(typeof WAYS)[number]["key"], string> = { doctrine: "/theology/", topics: "/topics/", heresies: "/heresies/", apologetics: "/apologetics/" };

export const WAYS: readonly { key: "doctrine" | "topics" | "heresies" | "apologetics"; label: string; kicker: string; href: string; Icon: Icon }[] = [
  { key: "doctrine", label: "study.doctrine", kicker: "study.theology.kicker.doctrine", href: "/theology/doctrine", Icon: Cross },
  { key: "topics", label: "discover.tile.topics", kicker: "study.theology.kicker.topics", href: "/topics", Icon: Book },
  { key: "heresies", label: "discover.tile.heresies", kicker: "study.theology.kicker.heresies", href: "/heresies", Icon: Scroll },
  { key: "apologetics", label: "discover.tile.apologetics", kicker: "study.theology.kicker.apologetics", href: "/apologetics", Icon: Shield },
];

export type WayCounts = Record<(typeof WAYS)[number]["key"], number>;

/**
 * C's Go deeper: the four ways as rows in one raised tray, each with how many
 * it holds. The kind and count under each name are /55, the faintest share the
 * faint-text rules hold to 4.5:1 on every palette, here on the tray's own
 * lightest ground too (lib/ui/__tests__/faintText.test.ts); at /52 they read
 * 3.07:1 on Light and 4.24:1 on Candlelight (the Theology chat, 2026-11-10).
 */
export function WaysRows({ counts }: { counts: WayCounts }) {
  return (
    // The 2.0 tour lights the four ways together: each holds ten more (lib/whatsNew/tour.ts).
    <ul data-theology-ways="rows" data-tour="ways" className="theology-tray overflow-hidden rounded-[20px] px-1.5 py-1">
      {WAYS.map((w) => (
        <li key={w.key} className="theology-rule">
          <Link href={w.href} className="theology-row flex min-h-[60px] items-center gap-3 rounded-[14px] px-2.5 py-2.5 theology-row-leaves">
            <span className="min-w-0 flex-1">
              {/* The way's own number of new things, beside its name (build 105 note 2). */}
              <span className="flex items-center">
                <span className="block text-balance font-serif text-[17px] font-semibold leading-[1.3] text-paper">
                  <T k={w.label} />
                </span>
                <NewCount section="theology" under={WAY_NEW[w.key]} />
              </span>
              <span className="mt-0.5 block truncate font-sans text-detail text-paper/65">
                <T k={w.kicker} /> · <span className="tabular-nums">{counts[w.key]}</span>
              </span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-paper/55 rtl:-scale-x-100" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The library first: the four ways as tiles, two by two, their glyphs lit. */
export function WaysTiles({ counts }: { counts: WayCounts }) {
  return (
    <ul data-theology-ways="tiles" className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
      {WAYS.map((w) => (
        <li key={w.key}>
          <Link href={w.href} className="theology-tile press-card flex h-16 items-center gap-[11px] rounded-[16px] px-3">
            {/* The glyph travels to the head of the way's own page
                (lib/ui/routeMotion.ts, 1.9). */}
            <span data-carry={`way:${w.key}`} className="theology-glyph text-paper">
              <w.Icon size={20} />
            </span>
            <span className="min-w-0">
              <span className="flex items-center">
                <span className="block truncate font-serif text-[15.5px] font-bold leading-tight text-paper">
                  <T k={w.label} />
                </span>
                <NewCount section="theology" under={WAY_NEW[w.key]} />
              </span>
              <span className="block truncate font-sans text-[13px] text-paper/50">
                <T k={w.kicker} /> · <span className="tabular-nums">{counts[w.key]}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The Creed by council (1.9, s6-07; his yes of 2026-11-09 to "a card at the
 * head of Theology, opening the twelve articles"): one row in the ways' own
 * tray, its two councils under its name. The hub sets it under its head; the
 * pages of the two councils that gave it set it under their books, the
 * second's saying what it added (`added`).
 */
export function CreedRow({ added = false }: { added?: boolean }) {
  return (
    <ul data-theology-creed="" className="theology-tray overflow-hidden rounded-[20px] px-1.5 py-1">
      <li>
        <Link href="/theology/creed" className="theology-row flex min-h-[60px] items-center gap-3 rounded-[14px] px-2.5 py-2.5 theology-row-leaves">
          <span className="min-w-0 flex-1">
            <span className="block text-balance font-serif text-[17px] font-semibold leading-[1.3] text-paper">
              <T k="creed.title" />
            </span>
            <span className="mt-0.5 block truncate font-sans text-detail text-paper/65">
              {added ? (
                <T k="creed.added" />
              ) : (
                <>
                  <T k="creed.nicaea" /> · <T k="creed.constantinople" />
                </>
              )}
            </span>
          </span>
          <ChevronRight size={16} className="shrink-0 text-paper/55 rtl:-scale-x-100" />
        </Link>
      </li>
    </ul>
  );
}

export type FilmCouncil = {
  slug: string;
  ordinal: number;
  year: number;
  byname: string;
  picture: { src: string; avif?: string; preview?: string; focus: string; credit?: string } | null;
};

/**
 * The Seven Councils by their own pictures (B's "the Seven Councils as a
 * filmstrip of their own pictures"): History's picture of each, its numeral
 * and year, its name; the heading opens the councils.
 */
export function CouncilFilm({ councils }: { councils: FilmCouncil[] }) {
  return (
    <section data-theology-councils="" aria-labelledby="theology-councils" className="mt-6">
      {/* The heading's line is 22px of words: 44 to the touch (.hit-44), the filmstrip
          below it beginning past the reach of the square. */}
      <Link href="/councils" className="hit-44 tap-press flex items-baseline justify-between gap-3">
        <h3 id="theology-councils" className="font-serif text-[17px] font-bold leading-tight text-paper">
          <T k="study.theology.ecumenicalCouncils" />
        </h3>
        <span className="flex shrink-0 items-center gap-1 font-sans text-[13px] tabular-nums text-paper/50">
          {councils.length}
          <ChevronRight size={13} className="rtl:-scale-x-100" />
        </span>
      </Link>
      <ul className="no-scrollbar -mx-5 mt-2.5 flex gap-2.5 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
        {councils.map((c) => (
          <li key={c.slug} className="shrink-0">
            <Link
              href={`/councils/${c.slug}`}
              className="council-film press-card relative block h-[150px] w-[108px] overflow-hidden rounded-[14px] border border-paper/12 bg-night-soft"
            >
              {c.picture ? (
                // The picture in a frame of its own, cut to the card: what travels into the council's head
                // (lib/ui/routeMotion.ts). It fills the card, so the card is drawn as it was.
                <span data-carry={c.picture.src} className="absolute inset-0 overflow-hidden rounded-[inherit]">
                  {c.picture.preview ? (
                    <span aria-hidden className="absolute inset-0 scale-110 bg-cover bg-center blur-md" style={{ backgroundImage: `url(${c.picture.preview})` }} />
                  ) : null}
                  {/* The council's picture, whole over its preview (build 85, note 52): the app's own file first (./CouncilPicture.tsx). */}
                  <CouncilPicture src={c.picture.src} avif={c.picture.avif} credit={c.picture.credit} focus={c.picture.focus} className="absolute inset-0 h-full w-full object-cover" />
                </span>
              ) : null}
              {/* The house's halo under both lines (Gate 2.1-1, finding 3): over the brightest of the seven
                  pictures the ordinal and year read 3.65 to 4.29:1 on the warm palettes with the fade alone. */}
              <span data-carry-over="" className="absolute inset-x-[9px] bottom-2 z-[1]">
                <span className="words-halo block font-serif text-[14.5px] font-bold leading-tight text-paper">
                  {NUMERALS[c.ordinal] ?? ""} · <span className="tabular-nums">{c.year}</span>
                </span>
                <span lang="en" dir="ltr" className="words-halo mt-0.5 block font-sans text-[13px] leading-[1.3] text-paper/72">
                  {c.byname}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
