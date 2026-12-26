import Link from "next/link";

import { NewFirst, NewGlow, NewUntilOpened } from "@/components/library/NewMarks";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Play } from "@/components/ui/icons/Play";
import { cn } from "@/lib/cn";
import { TILE_PREVIEWS } from "@/lib/discover/tilePreviews.generated";
import { cropStyle, type Crop } from "@/lib/prayers/iconCrops";

/**
 * Shared mobile design-language primitives for the Figma-style rework:
 * large soft rounded "doors" (SoftTile) and a gradient feature band
 * (FeatureBand). Grayscale scheme — tone variants are graded neutrals so
 * a grid of tiles reads as a calm set without colour. Used on the Today,
 * Prayers, Bible, and Calendar mobile surfaces so they share one look.
 */

const TONES = {
  a: "linear-gradient(155deg, #303034 0%, #1f1f22 100%)",
  b: "linear-gradient(155deg, #28282c 0%, #18181b 100%)",
  c: "linear-gradient(155deg, #343438 0%, #232326 100%)",
  d: "linear-gradient(155deg, #2b2b30 0%, #1c1c1f 100%)",
} as const;

export type Tone = keyof typeof TONES;

export function SoftTileGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`grid grid-cols-2 gap-3 ${className}`}>{children}</div>;
}

export function SoftTile({
  href,
  label,
  sub,
  icon,
  tone = "a",
  external = false,
  wide = false,
  picture,
  priority = false,
}: {
  href: string;
  label: React.ReactNode;
  sub?: React.ReactNode;
  icon: React.ReactNode;
  tone?: Tone;
  /** Render a plain anchor opening in a new context (native shell uses this
   *  to hand web-only destinations, like the shop, to the system browser). */
  external?: boolean;
  /**
   * Span both columns of the grid, as one row: the glyph, the label with its
   * line under it, and a chevron. For the tile an odd count leaves alone on
   * the last row, so the row is filled rather than half empty (the owner,
   * 2026-10-05, of Discover's Settings: "stretch it so it fits two spots").
   * Discover also draws its closing rows this way, Find a parish and
   * Settings, whatever the count (lib/discover/grid.ts).
   */
  wide?: boolean;
  /**
   * A picture for the tile (a path under public/). The tile is then the
   * picture with its name set inside it, low on a soft shade, and no glyph:
   * Discover's library tiles from 1.7, the owner's pick of 2026-10-15 after
   * Hallow's Discover. Every picture is one the app already carried, cropped
   * for the tile, and was looked at before it went on one. On a wide row it
   * stands small where the glyph would, so a row has a picture too (the
   * owner, 2026-10-15: the entries without one looked unfinished).
   */
  picture?: string;
  /** On the first screen: its picture is asked for at once, not when scrolled to. */
  priority?: boolean;
}) {
  const Tag = external ? "a" : Link;
  if (picture && !wide) {
    return (
      <PictureTile href={href} label={label} sub={sub} picture={picture} tone={tone} external={external} priority={priority} />
    );
  }
  return (
    <Tag
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={
        "lm-card press-card group relative overflow-hidden rounded-[22px] p-4 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-paper/10" +
        (wide ? " col-span-2 flex items-center gap-3.5" : "")
      }
      style={{ background: TONES[tone] }}
    >
      <span
        aria-hidden
        className="tile-sheen pointer-events-none absolute -end-5 -bottom-6 h-24 w-24 rounded-full bg-paper/10 blur-xl"
      />
      {picture && wide ? (
        // Whole, or not yet at all (build 85, note 52): its plate is its box meanwhile.
        <span aria-hidden className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-paper/[0.07]">
          <ArrivingImage src={picture} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-paper/15" />
        </span>
      ) : (
        <span
          aria-hidden
          className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-paper/12 text-gold-pale ring-1 ring-inset ring-paper/15"
        >
          {icon}
        </span>
      )}
      {wide ? (
        <>
          <div className="relative min-w-0 flex-1">
            <h2 className="font-serif text-title-sm leading-tight text-paper">{label}</h2>
            {sub ? (
              <p className="mt-0.5 truncate font-sans text-caption text-paper/60">{sub}</p>
            ) : null}
          </div>
          <span aria-hidden className="relative shrink-0 text-paper/45">
            <ChevronGlyph />
          </span>
        </>
      ) : (
        <>
          {/* h2: these tiles sit directly under the surface's single h1, so h3
              skipped a level. The size comes from the class, not the tag. */}
          <h2 className="relative mt-3 font-serif text-title-sm leading-tight text-paper [overflow-wrap:anywhere] hyphens-auto">
            {label}
          </h2>
          {sub ? (
            <p className="relative mt-0.5 font-sans text-caption text-paper/60">
              {sub}
            </p>
          ) : null}
        </>
      )}
    </Tag>
  );
}

/**
 * A door drawn as its picture, two across: the name set low on a soft shade,
 * a line under it, and no glyph. Discover's library tiles from 1.7 (the
 * owner's pick of 2026-10-15, after Hallow's Discover), and since 1.8 the
 * Prayers tab's Practices, each in its icon (the owner's pick of r3-26, "A,
 * the icon tiles", note 72), which brought the line under the name, the cut
 * and the lit tile.
 *
 * The shade is the page's ground (`night`) and the words its ink (`paper`),
 * as on a gallery band (components/ui/GalleryBand.tsx), so the tile follows
 * every palette: on Parchment a wash of paper over the picture's foot, with
 * the ink on it. The picture arrives whole (components/ui/ArrivingImage.tsx)
 * over the tile's own ground; `picture` null is a tile whose picture is not
 * known yet (the Hours, until the page has read the clock), and its words
 * stand as they will.
 */
export function PictureTile({
  href,
  label,
  sub,
  picture,
  crop,
  carry,
  lit = false,
  heading = "h2",
  tone = "a",
  external = false,
  priority = false,
  tour,
  className,
}: {
  href: string;
  label: React.ReactNode;
  /** One line under the name. */
  sub?: React.ReactNode;
  /** A path under public/, or null while it is not known. */
  picture: string | null;
  /** Where the picture is held and how close it is drawn (lib/prayers/iconCrops.ts). */
  crop?: Crop;
  /**
   * The name the picture travels under into the page it opens, where that is
   * not the picture's own address (Your rule: the head wears the same icon in
   * another cut, lib/prayers/serviceArt.ts, ruleCarry).
   */
  carry?: string;
  /** The door that is now (the Hour the clock is in): ringed and glowing white, ink on Parchment. */
  lit?: boolean;
  /** h3 under a section's own heading (Prayers' Practices). */
  heading?: "h2" | "h3";
  tone?: Tone;
  external?: boolean;
  /** On the first screen: its picture is asked for at once, not when scrolled to. */
  priority?: boolean;
  /** The tile is where an update's tour shows the page it opens: that page's address (lib/whatsNew/tour.ts, DOORS). */
  tour?: string;
  /** The tile's size where it is wider than a phone's two across (the computer's Prayers, 2.0). */
  className?: string;
}) {
  const Tag = external ? "a" : Link;
  const Heading = heading;
  return (
    <Tag
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-lit={lit || undefined}
      data-tour={tour}
      className={cn(
        "lm-card press-card group relative flex min-h-[146px] flex-col justify-end overflow-hidden rounded-[22px] pb-3 ps-3.5 pe-3 pt-3 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-paper/10",
        lit && "tile-lit",
        className,
      )}
      style={{ background: TONES[tone] }}
    >
      {/* The picture in a frame of its own, cut to the tile's shape: what
          travels into the page the tile opens (lib/ui/routeMotion.ts, 1.9).
          It fills the tile, so the tile is drawn as it was. */}
      {picture ? (
        <span data-carry={carry ?? picture} className="absolute inset-0 overflow-hidden rounded-[inherit]">
          {/* The picture's tiny preview, blurred, at once (1.8): the tile is
              never an empty box while its picture comes. */}
          {TILE_PREVIEWS[picture] ? (
            <span
              aria-hidden
              className="absolute inset-0 scale-110 bg-cover bg-center blur-md"
              style={{ backgroundImage: `url(${TILE_PREVIEWS[picture].src})` }}
            />
          ) : null}
          <ArrivingImage
            src={picture}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
            style={crop ? cropStyle(crop) : undefined}
          />
        </span>
      ) : null}
      {/* The shade, the name and the line stand on the picture, and are
          pictured apart from it while it travels (data-carry-over,
          lib/ui/routeMotion.ts): a picture that came back bare had its words
          appear on it all at once when the change was over (1.9). The shade
          is cut to the tile's corners itself, since a thing pictured apart is
          not cut by the tile around it. */}
      <span aria-hidden data-carry-over="" className={cn("tile-shade absolute inset-0 rounded-[inherit]", crop?.deepShade && "tile-shade-deep")} />
      <NewGlow href={href} />
      {/* A long one-word name breaks at a hyphen rather than running out of
          the tile ("Walkthroughs" did on a 375 px phone, 1.8), as the
          calendar's cells do. */}
      <Heading data-carry-over="" className="tile-name relative text-[21px] leading-[1.12] text-paper [overflow-wrap:anywhere] hyphens-auto">
        {label}
      </Heading>
      {sub ? (
        <p data-carry-over="" className={cn("tile-line relative mt-1 font-sans text-caption leading-[1.35]", lit ? "text-paper" : "text-paper/80")}>
          <NewFirst href={href} runsOn>
            {sub}
          </NewFirst>
        </p>
      ) : (
        <NewUntilOpened href={href} className="tile-line relative mt-1 font-sans text-caption leading-[1.35]" />
      )}
    </Tag>
  );
}

/**
 * A featured gradient call-to-action band — the meditation-app "Daily
 * Calm" idiom. An icon disc on the left (a play triangle by default),
 * eyebrow + serif title + optional subtitle, and an optional pill CTA.
 */
export function FeatureBand({
  href,
  eyebrow,
  title,
  sub,
  cta,
  icon,
}: {
  href: string;
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  cta?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="lm-feature press-card group relative block overflow-hidden rounded-[28px] p-5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.5)]"
      style={{
        background:
          "radial-gradient(115% 90% at 88% 12%, rgba(255,255,255,0.16) 0%, transparent 55%), linear-gradient(150deg, #34343a 0%, #232327 60%, #1a1a1d 100%)",
      }}
    >
      <span
        aria-hidden
        className="tile-sheen pointer-events-none absolute -end-6 -top-8 h-32 w-32 rounded-full bg-paper/15 blur-2xl"
      />
      <div className="relative flex items-start gap-4">
        {/* White and silver, the app's own ink: no gold or yellow in the UI
            (the owner, 2026-10-10). */}
        {/* The card's sign on its disc: a small mark on a round ground, which
            checkMock would take for a frame still waiting for its picture
            (the pre-build gate's first run, gate-run-1.md, Prayers' 51px
            frame). It is whole as it is, and says so on itself. */}
        <span
          aria-hidden
          data-mock-allow="picture"
          data-mock-why="the card's own sign (a play mark) on its disc, not a frame waiting for a picture"
          className="shrink-0 inline-flex h-12 w-12 items-center justify-center rounded-full bg-paper text-night shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)]"
        >
          {icon ?? <Play size={15} centered />}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          {/* Inked a step stronger where the card's sheen lies under the
              words: the kicker on Candlelight's dimmer ink, the line under the
              name on paper (Prayers' chants door read 4.10 and 4.40:1, the
              gate's faint lines, 2026-11-11). Both at 70 everywhere else: in
              Arabic the words start beside the disc, under the sheen's bright
              corner, and the kicker read 4.26 to 4.40:1 on Monastery,
              Councils and Cappadocian, the line 4.35 on Candlelight
              (2026-11-13). */}
          <p className="font-sans text-caption font-semibold text-paper/70 [html[data-reading-mode=candlelight]_&]:text-paper/80">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-title-sm leading-[1.15] text-paper">
            {title}
          </h2>
          {sub ? (
            <p className="mt-1.5 font-sans text-caption text-paper/70 leading-[1.5] [html[data-reading-mode=parchment]_&]:text-paper/80">
              {sub}
            </p>
          ) : null}
        </div>
      </div>
      {cta ? (
        <div className="relative mt-4 flex justify-end">
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-paper px-5 py-2 font-sans text-ui font-semibold text-night shadow-[0_6px_16px_-4px_rgba(0,0,0,0.5)]">
            {cta}
            <ChevronGlyph />
          </span>
        </div>
      ) : null}
    </Link>
  );
}

function ChevronGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
