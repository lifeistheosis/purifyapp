"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { ClergySeal } from "@/components/community/ClergySeal";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { SocialLinkIcon } from "@/components/community/profile/SocialLinkIcon";
import { READERS_WORDS } from "@/components/community/readersWords";
import { SymbolText } from "@/components/community/SymbolText";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Book } from "@/components/ui/icons/Book";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Church } from "@/components/ui/icons/Church";
import { Cross } from "@/components/ui/icons/Cross";
import { Share } from "@/components/ui/icons/Share";
import { apiFetch } from "@/lib/api/client";
import { getBook, localBookNames, referenceIn } from "@/lib/bible/books";
import { cn } from "@/lib/cn";
import { openRow } from "@/lib/profile/openedFirst";
import { clergyLabelKey } from "@/lib/profile/clergy";
import { isBannerMotion, isDecoration, isEffect, normalizeHex, readableThemeAccent, type Cosmetics } from "@/lib/profile/cosmetics";
import { recordDate } from "@/lib/profile/dates";
import { nameColorClass } from "@/lib/profile/nameColor";
import type { PublicProfile } from "@/lib/profile/publicProfile";
import { handleBeside } from "@/lib/profile/readerName";
import { networkName } from "@/lib/profile/socialLinks";
import type { PictureWords } from "@/lib/share/verseCard";
import { PictureCreditNote } from "@/components/saints/PictureCredit";
import { openedByTap } from "@/components/ui/openedByTap";
import { exported } from "@/lib/errors/exported";

// Words as a picture, loaded on the first Share: a profile carries no canvas
// for a reader who never shares (components/today/VerseCardActions.tsx).
const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

/**
 * The pieces of a Community profile, shared by the profile viewer, the
 * shared page, the editor's live card, the Plus page's try window and the
 * small cards beside the feed.
 *
 * Laid out as the owner picked it, r3-28 A, "fade and doors" (notes 75 and
 * 81, 2026-10-31; Homebase/boards/purify-master/variants/r3-28-profile.html):
 * a reader's page set like a saint's. The card is flat, with no light behind
 * the picture; a banner fades in at its top (ProfileTop); the picture in the
 * middle, in its frame; the
 * name in the app's own sans, his later rule for every design (it was Lora,
 * his pick of 2026-10-31); the status as one quiet line; Follow; then the doors
 * (ProfileDoors.tsx). No streak (refinement 4: a count of days kept, shown to
 * everyone, runs against "on prayer, no figures"), and no status bubble.
 *
 * Colour, his "two for normal users, one for plus users": a free profile is
 * black, white and four greys, a Plus member's the Church's colours and gold
 * (lib/profile/cosmetics.ts). This file draws what it is given, and the
 * server gives a free reader the greys alone (visibleCosmetics); nothing
 * here adds a colour of its own, the name day's ring included, which is
 * white.
 *
 * A theme paints the whole card in its two colours, top to bottom; a banner,
 * a theme or an effect is light drawn over a dark card, so such a card is a
 * dark island (app/globals.css) and on the light Parchment palette keeps its
 * dark ground and light words. Every other card follows the palette.
 *
 * A card painted in a theme is its own island on every palette (the
 * arbiter, 2026-11-11): its ground is the reader's two colours whatever the
 * palette, so it wears the dark palette's ink everywhere, as it already did
 * on Parchment, with its faint lines at 75 percent (theme-island,
 * app/globals.css). On Candlelight and Monastery it had worn their dimmer
 * ink, and on the house's gilded theme "Favorite verse" read 3.31:1 on
 * Candlelight and "Patron saint" 3.35:1. The themes keep their colours; the
 * words are set for the ground they stand on. A theme's foot is drawn no
 * lighter than THEME_ACCENT_MAX_LUMINANCE, which deepens only a reader's own
 * pale pick (lib/profile/cosmetics.ts).
 *
 * A frame (AvatarFrame.tsx) is drawn for a dark card too: a lampada's white
 * flame, a pearl's glint, the dove, the lilies, the stars. So a card with a
 * frame is a dark island as well (2026-11-12). The sheet opens on the seed
 * from the feed, which carries the frame but not the banner, and on Light it
 * stood as a light card with the frame's white on it until the profile
 * arrived and the card turned dark; it is dark from its first frame now.
 */

/** The card's ground: a theme's two colours, or the house card; and whether it stays dark on every palette. */
export function profileSurface(c: Cosmetics): { themed: boolean; island: boolean; style: CSSProperties | undefined } {
  const themed = Boolean(c.themePrimary && c.themeAccent);
  const island = themed || Boolean(c.bannerColor || c.bannerUrl || isBannerMotion(c.bannerMotion) || c.effect) || isDecoration(c.decoration);
  if (!themed) return { themed, island, style: undefined };
  const foot = readableThemeAccent(c.themeAccent) ?? c.themeAccent;
  const middle = `color-mix(in oklab, ${c.themePrimary} 55%, ${foot})`;
  return {
    themed,
    island,
    style: {
      // From the border's own edge: from the padding's, the first colour came round again as a line at the card's foot.
      background: `linear-gradient(180deg, ${c.themePrimary} 0%, ${middle} 34%, ${foot} 100%) border-box`,
      ["--profile-surface" as string]: c.themePrimary,
      // What goes on under the card when it is pulled past its top (app/globals.css, data-sheet-grounded).
      ["--sheet-ground" as string]: foot,
      // The ground where the @handle and the status stand (.words-halo-card).
      ["--profile-words" as string]: middle,
    },
  };
}

/** The card's own ground and island classes, for its surface; its border is the caller's. A themed card is its own island on every palette. */
export function surfaceClass(s: { themed: boolean; island: boolean }): string {
  return cn(s.island && "dark-island", s.themed && "theme-island", !s.themed && "bg-night-soft");
}

/**
 * A banner as a band: its colour drawn as vestment cloth (lit from above, a
 * faint woven cross), the reader's picture over it, and an animated banner's
 * light over both. Inside ProfileTop it fades; the editor shows the moving
 * banners on small ones.
 */
export function ProfileBanner({
  cosmetics,
  className,
  bare = false,
}: {
  cosmetics: Cosmetics;
  /** Size, place and rounding. */
  className?: string;
  /** No ground of its own when there is no colour: the light behind shows. */
  bare?: boolean;
}) {
  const color = normalizeHex(cosmetics.bannerColor ?? cosmetics.themePrimary);
  return (
    <div
      className={cn("relative w-full overflow-hidden", color ? "profile-cloth" : !bare && "bg-paper/[0.08]", className)}
      style={color ? ({ "--cloth": color } as CSSProperties) : undefined}
    >
      {cosmetics.bannerUrl ? (
        // A plain img: the banner is a reader's upload on our own storage,
        // shown at the size it was cut for. It arrives whole over the
        // banner's colour, never a band at a time (build 85, note 52).
        <ArrivingImage
          src={cosmetics.bannerUrl}
          className={cn("profile-banner-picture absolute inset-0 h-full w-full object-cover", cosmetics.bannerMotion === "drift" && "banner-drift-img")}
          referrerPolicy="no-referrer"
          decoding="async"
        />
      ) : null}
      {/* An animated banner (Plus): slow light over the colour or picture,
          drawn by CSS (app/globals.css, "Animated banners"), still under
          the motion switch. */}
      {isBannerMotion(cosmetics.bannerMotion) ? (
        <span aria-hidden className={`banner-motion banner-motion-${cosmetics.bannerMotion}`} />
      ) : null}
    </div>
  );
}

/**
 * The top of a profile, behind the picture and the name: the reader's banner,
 * fading out under it (app/globals.css, .profile-top), or nothing: the card is
 * flat. The caller places it at the top of a positioned box.
 */
export function ProfileTop({ cosmetics, height }: { cosmetics: Cosmetics; height?: number }) {
  const color = normalizeHex(cosmetics.bannerColor ?? cosmetics.themePrimary);
  const banner = Boolean(color || cosmetics.bannerUrl || isBannerMotion(cosmetics.bannerMotion));
  return (
    <div
      aria-hidden
      className="profile-top"
      style={height ? ({ "--profile-top-h": `${height}px` } as CSSProperties) : undefined}
      data-profile-top={banner ? "banner" : "plain"}
    >
      {banner ? <ProfileBanner cosmetics={cosmetics} bare className="profile-banner profile-top-in absolute inset-0" /> : null}
    </div>
  );
}

/** The status's own quotation marks, from the reader's language ("“…”", "„…“", "« … »"). */
const MARK = "\u0001";
function quoteMarks(t: (key: string, r?: Record<string, string | number>) => string): [string, string] {
  const s = t("profile.statusLine", { status: MARK });
  const at = s.indexOf(MARK);
  return at < 0 ? ["", ""] : [s.slice(0, at), s.slice(at + MARK.length)];
}

/**
 * The picture in its frame, the name, the @handle, the status as one quiet
 * line and the actions, all down the middle.
 *
 * `actions`: Follow and the ⋯ menu for anyone else, Edit for your own.
 */
export function ProfileFace({
  profile,
  actions,
  afterHandle,
  celebrating = false,
  nameAs = "h2",
  compact = false,
  picture,
  carryInto,
  statusArrives = false,
  statusHeld = false,
}: {
  profile: Pick<PublicProfile, "name" | "handle" | "avatar" | "status" | "cosmetics"> & Partial<Pick<PublicProfile, "clergy">>;
  actions?: ReactNode;
  /** Beside the @handle, e.g. "Follows you". */
  afterHandle?: ReactNode;
  /** A name day: the picture wears a thin white ring for the day. */
  celebrating?: boolean;
  /** The viewer's dialog is named by this heading; a card that is not a dialog uses a p. */
  nameAs?: "h2" | "p";
  /** The small cards: a smaller picture and name. */
  compact?: boolean;
  /** The picture's size, where the card's room asks for another than the two above. */
  picture?: number;
  /** The picture lands here from the page the reader came from (lib/ui/routeMotion.ts, data-carry-into): this is its name. */
  carryInto?: string;
  /**
   * The status comes after the card was drawn without it (the feed did not
   * know it): it opens on the house curve, so Follow and the doors below it
   * ease down instead of jumping in one frame (build 97 note 6).
   */
  statusArrives?: boolean;
  /**
   * The status line's place is kept from the card's first frame: the feed's
   * server did not say whether there is one (lib/profile/openedFirst.ts,
   * statusWay). A line that comes fades in there; none leaves the place
   * standing, so Follow and the doors under it never move (build 97 note 6).
   */
  statusHeld?: boolean;
}) {
  const { t } = useTranslate();
  const Name = nameAs;
  const [open, close] = quoteMarks(t);
  // An effect drifts behind the face, so a flake can stand right under the @handle or the status: "@purify" read 2.84:1
  // on Black with a speck under it (the gate's final run, 2026-11-12), the status 4.01:1. On a card with an effect the two
  // lines stand in the house's soft edge of the card's own ground (.words-halo-card), which nobody sees until something
  // passes under them; a card without one draws them as before.
  const halo = isEffect(profile.cosmetics.effect) && "words-halo words-halo-card";
  const at = handleBeside(profile.name, profile.handle);
  const beside = Boolean(at && afterHandle);
  return (
    // Its name in the app's sans on an open profile too, where it is a heading (app/globals.css, data-sans-headings).
    <div data-sans-headings="" className="relative flex flex-col items-center text-center">
      <span data-carry-into={carryInto} className="inline-flex shrink-0 rounded-full">
        <CommunityAvatar
          name={profile.name}
          url={profile.avatar}
          size={picture ?? (compact ? 64 : 100)}
          ring={5}
          decoration={profile.cosmetics.decoration}
          className={celebrating ? "rounded-full shadow-[0_0_0_2px_rgb(255_255_255/0.85)]" : undefined}
        />
      </span>
      <Name
        id={nameAs === "h2" ? "profile-name" : undefined}
        // The size before the leading: a later text size takes a line height
        // with it in the class merge (lib/cn.ts). Its capitals stand 24px under
        // the picture (18 on a small card), and 8 or more under the lowest frame.
        className={cn(
          compact ? "mt-[14px] text-[21px]" : "mt-[19px] text-[27px]",
          "flex max-w-full flex-wrap items-center justify-center gap-x-1.5 break-words font-sans leading-[1.1] tracking-[-0.2px] text-paper",
        )}
        // DM Sans at 600: the sitewide heading rule is 700.
        style={{ fontWeight: 600 }}
        {...(nameAs === "p" ? { role: "heading", "aria-level": 2 } : {})}
      >
        {/* A gilded name is a ground cut to its letters: room under the line, or the foot of a g is cut with it. A long
            name of one word goes over lines: as a flex item it kept its whole width, was cut at both sides on the reader's
            own card, and in the editor pushed Save off a phone's screen (round 1's checker, 2026-12-27). */}
        <span {...READERS_WORDS} className={cn("-mb-[0.15em] min-w-0 max-w-full pb-[0.15em] [overflow-wrap:anywhere]", nameColorClass(profile.cosmetics.nameColor))}>{profile.name}</span>
        {profile.clergy ? <ClergySeal mark={profile.clergy.rank ?? "clergy"} size={20} /> : null}
      </Name>
      {at || afterHandle ? (
        // On a reader's theme the line stands on the theme's own colour, the
        // card's lightest ground: at 60 percent of the ink it read 3.50:1 on
        // Candlelight there (the gate's open-reader walk, 2026-11-11), and at
        // 80 it is 4.5:1 or more on the five palettes and the seventeen looks.
        //
        // "Follows you" comes with the viewer's standing, after the card is
        // drawn: the @handle keeps the middle and it fades in beside it, where
        // it stays (build 97 note 6). Centred as a pair, the handle moved 44px
        // in one frame. The empty first column is its twin, so the handle
        // stands where it stood; a wider one takes room from that column, and
        // only a handle that leaves no room at all wraps. The row spans the
        // face either way, so its own box never changes.
        <HandleRow opens={!at}>
        <p
          className={cn(
            at && "mt-[7px]",
            "w-full items-center gap-x-2 font-sans text-[13.5px]",
            beside ? "grid grid-cols-[1fr_auto_1fr]" : "flex flex-wrap justify-center gap-y-1",
            profileSurface(profile.cosmetics).themed ? "text-paper/80" : "text-paper/60",
            halo,
          )}
        >
          {/* Not where the name is the handle, each thing once. No handle, no lone @: a reader not signed in, on the Plus page's try window. A handle is Latin letters by its
              rule (lib/profile/handle.ts), so it runs left to right on a page that does not: in Arabic and Urdu its @
              stood after the name. */}
          {at ? <span dir="ltr" className={beside ? "col-start-2 [overflow-wrap:anywhere]" : undefined}>@{at}</span> : null}
          {beside ? <span className="col-start-3 justify-self-start whitespace-nowrap">{afterHandle}</span> : afterHandle}
        </p>
        </HandleRow>
      ) : null}
      {profile.status || statusHeld ? (
        <ArrivingRow arrives={statusArrives || statusHeld} held={statusHeld}>
        {profile.status ? (
        <p
          data-profile-status={statusArrives || statusHeld ? undefined : ""}
          className={cn(
            compact ? "text-detail" : "text-[15.5px]",
            statusArrives || statusHeld ? null : "mt-[9px]",
            "max-w-[30rem] break-words px-3.5 font-sans leading-[1.35] text-paper/80",
            halo,
          )}
        >
          <span className="sr-only">{t("profile.statusAria", { status: profile.status })}</span>
          {/* Their words run as their own first letter does, never as the page: under Arabic or Urdu an English status had
              its full stop at the front. */}
          <span aria-hidden dir="auto">
            {open}
            <SymbolText text={profile.status} />
            {close}
          </span>
        </p>
        ) : null}
        </ArrivingRow>
      ) : null}
      {actions ? <div className="mt-4 flex items-center justify-center gap-2.5">{actions}</div> : null}
    </div>
  );
}

/**
 * A row that arrives under a card already drawn opens from nothing on the
 * house curve (lib/profile/openedFirst.ts, openRow); its space above is held
 * inside the clip, so nothing outside it moves. Any other row is itself.
 *
 * `held`: the row's place stands from the card's first frame, one line of the
 * status and the space above it (9px and 15.5px at 1.35), whether a line comes
 * or not. A line that comes opens inside it: its words fade in where they
 * stay, and only a second line, which the place cannot know, eases down.
 * `data-profile-status` names the face's own child for the open walk
 * (scripts/profile-open-walk.mjs).
 */
const openRowOnMount = (el: HTMLDivElement | null) => {
  openRow(el);
};

function ArrivingRow({ arrives, held = false, children }: { arrives: boolean; held?: boolean; children: ReactNode }) {
  if (held && !children) return <div data-profile-status aria-hidden className="min-h-[30px] w-full" />;
  if (!arrives) return <>{children}</>;
  return (
    <div ref={openRowOnMount} data-opening-row data-profile-status className={cn("grid w-full justify-items-center", held && "min-h-[30px]")}>
      <div className="min-h-0 overflow-hidden pt-[9px]">{children}</div>
    </div>
  );
}

/** The row under the name. Without a handle in it, "Follows you" comes to a card already drawn: the row opens on the house curve, so nothing under it jumps. */
function HandleRow({ opens, children }: { opens: boolean; children: ReactNode }) {
  if (!opens) return <>{children}</>;
  return (
    <div ref={openRowOnMount} data-opening-row className="grid w-full">
      <div className="min-h-0 overflow-hidden pt-[7px]">{children}</div>
    </div>
  );
}

/** Follow, as the sheet draws it: white, softly lit, wide. Following is the quiet outline. */
export function followClass(following: boolean): string {
  return cn(
    "inline-flex h-11 min-w-[156px] items-center justify-center rounded-pill px-6 font-sans text-ui font-semibold motion-safe:transition-colors",
    following
      ? "border border-paper/25 text-paper/85 hover:border-paper/45"
      : "bg-paper text-night shadow-[0_0_0_1px_rgb(255_255_255/0.5),0_0_22px_rgb(255_255_255/0.18)] hover:bg-paper/90",
  );
}

/** A name day or a prayer request: a small lit card under the actions, white on every profile. */
export function ProfileMoment({
  icon,
  title,
  detail,
  count,
  action,
}: {
  icon: ReactNode;
  title: string;
  detail?: string;
  count: string | null;
  action: ReactNode;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-paper/20 bg-paper/[0.06] p-3 text-start shadow-[0_0_22px_rgb(255_255_255/0.06)]">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-paper/[0.1] text-paper" aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-[9rem] flex-1">
        <span className="block font-sans text-detail font-semibold text-paper">{title}</span>
        {detail ? <span className="block break-words font-sans text-caption text-paper/65">{detail}</span> : null}
        {count ? <span className="block font-sans text-caption text-paper/55">{count}</span> : null}
      </span>
      {action}
    </div>
  );
}

/** A raised panel, as the sheet draws its cards: the palette's own ink, lit along the top. */
const PANEL =
  "rounded-[20px] border border-paper/[0.085] bg-gradient-to-b from-paper/[0.07] to-paper/[0.025] shadow-[inset_0_1px_0_rgb(255_255_255/0.07),0_18px_30px_-20px_rgb(0_0_0/0.95)]";
const EYEBROW = "font-sans text-caption font-semibold text-paper/55";

/**
 * What arrives after its loading lines (a profile, its doors, a verse's
 * words) fades in on the house curve instead of appearing in one frame
 * (build 95 note 13: "Pictures and words arrive without a flash"). Opacity
 * only, filling backwards, so it keeps no transform and no stacking context
 * once it is there (app/globals.css, page-open-fade, which says why). With
 * motion off it is simply there.
 */
export const ARRIVE = "motion-safe:animate-[page-open-fade_var(--duration-base)_var(--ease-house)_backwards]";

/** The patron saint's icon and his name day, from the library in brief; null until it is read. */
function usePatron(slug: string, locale: string): { icon: string | null; nameDay: string | null } | null {
  const [got, setGot] = useState<{ key: string; icon: string | null; nameDay: string | null } | null>(null);
  const key = `${slug} ${locale}`;
  useEffect(() => {
    let live = true;
    void import("@/lib/profile/patron").then((m) => {
      const facts = m.patronFacts(slug);
      // Held together: a date is never parted at a line's end (lib/profile/dayWords.ts).
      if (live) setGot({ key, icon: facts?.icon ?? null, nameDay: facts?.feast ? m.feastLabel(facts.feast, locale).replace(/ /g, "\u00a0") : null });
    });
    return () => {
      live = false;
    };
  }, [slug, locale, key]);
  return got && got.key === key ? got : null;
}

/**
 * The patron saint: his icon on a plate, only when its rights are settled
 * (lib/saints/iconRights.ts; any other saint stands with the cross, never a
 * stand-in face), his name, and the name day. It opens his page.
 */
export function PatronCard({ patron, onNavigate }: { patron: { slug: string; name: string }; onNavigate?: () => void }) {
  const { t, locale } = useTranslate();
  const facts = usePatron(patron.slug, locale);
  return (
    <Link
      href={`/saints/${patron.slug}`}
      onClick={onNavigate}
      prefetch={false}
      data-profile-patron={patron.slug}
      className={cn(PANEL, "press-card flex items-center gap-3.5 py-[11px] ps-[11px] pe-3 text-start")}
    >
      <span className="relative h-16 w-[52px] shrink-0 overflow-hidden rounded-xl bg-paper/[0.08] shadow-[0_0_0_1px_rgb(255_255_255/0.16),0_8px_16px_-8px_rgb(0_0_0/0.9)]">
        {facts?.icon ? (
          <ArrivingImage src={facts.icon} className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" decoding="async" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-paper/55" aria-hidden>
            <Cross size={22} />
          </span>
        )}
      </span>
      <PictureCreditNote src={facts?.icon} />
      <span className="min-w-0 flex-1">
        <span className={cn(EYEBROW, "block")}>{t("profile.patronSaint")}</span>
        <span className="mt-1 block font-sans text-[17px] font-semibold leading-snug text-paper">{patron.name}</span>
        {/* Its line is kept while the name day is read, so nothing moves when it comes. */}
        <span className="mt-[3px] block min-h-[1.25em] font-sans text-[13px] leading-tight text-paper/55">
          {facts?.nameDay ? t("profile.patronNameDay", { date: facts.nameDay }) : null}
        </span>
      </span>
      <ChevronRight size={17} className="shrink-0 text-paper/40" />
    </Link>
  );
}

/** A verse's words, by its stored reference ("john/1/5"), kept for the visit. */
const VERSES = new Map<string, Promise<string | null>>();
function verseWords(ref: string): Promise<string | null> {
  const known = VERSES.get(ref);
  if (known) return known;
  const [book, chapter, verse] = ref.split("/");
  const asked = apiFetch(`/api/bible/verse?book=${encodeURIComponent(book)}&chapter=${Number(chapter)}&verse=${Number(verse)}`)
    .then((r) => (r.ok ? (r.json() as Promise<{ verses?: { text: string }[] }>) : null))
    .then((j) => j?.verses?.map((v) => v.text).join(" ") || null)
    .catch(() => null);
  VERSES.set(ref, asked);
  // A miss is not kept: a phone that had no signal for one ask may have it for the next.
  void asked.then((text) => {
    if (text === null && VERSES.get(ref) === asked) VERSES.delete(ref);
  });
  return asked;
}

function useVerseWords(ref: string): { ref: string; text: string | null } | null {
  const [got, setGot] = useState<{ ref: string; text: string | null } | null>(null);
  useEffect(() => {
    let live = true;
    void verseWords(ref).then((text) => {
      if (live) setGot({ ref, text });
    });
    return () => {
      live = false;
    };
  }, [ref]);
  return got && got.ref === ref ? got : null;
}

/**
 * The favourite verse as a card: the words whole, as the Bible in Purify
 * has them, with the reference and the edition; Open goes to the verse, and
 * Share makes a picture of it (components/share/PictureSheet.tsx).
 * `onPicture` hears the picture sheet open and close, so the profile under
 * it stays open while it does.
 */
export function VerseCard({
  verse,
  onNavigate,
  onPicture,
}: {
  verse: { ref: string; label: string; href: string };
  onNavigate?: () => void;
  onPicture?: (open: boolean) => void;
}) {
  const { t } = useTranslate();
  const book = verse.ref.split("/")[0];
  const words = useVerseWords(verse.ref);
  const reference = referenceIn(verse.label, book, localBookNames(t));
  // Brenton's Septuagint for the Old Testament, the King James for the rest,
  // named as the Verse of the Day names it.
  const edition = t(getBook(book)?.source === "brenton-lxx-pd" ? "reading.collection.brenton" : "reading.collection.kjv");
  const [sharing, setSharing] = useState(false);
  // Mounted on the first Share and kept, so it can close as it opened.
  const [made, setMade] = useState(false);
  // A card taken away with its picture sheet up says the sheet is down.
  const sharingNow = useRef({ sharing, onPicture });
  useEffect(() => {
    sharingNow.current = { sharing, onPicture };
  });
  useEffect(
    () => () => {
      if (sharingNow.current.sharing) sharingNow.current.onPicture?.(false);
    },
    [],
  );
  const picture = useMemo<PictureWords | null>(
    () => (words?.text ? { text: words.text, reference, note: edition } : null),
    [words, reference, edition],
  );
  const round =
    "hit-44 tap-press inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-paper/10 bg-paper/[0.06] text-paper/85 hover:text-paper";
  return (
    <div
      data-profile-verse={verse.ref}
      className={cn(PANEL, "relative overflow-hidden px-4 pb-[13px] pt-[15px] text-start")}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_0%_0%,rgb(255_255_255/0.07),rgb(255_255_255/0)_60%)]" />
      {/* The label stands in the panel's lit corner, the light above drawn
          under it, so it is drawn a step stronger than the card's other
          labels to read as they do: at the label's 52 percent it read 4.19:1
          on Monastery, 4.23 on Candlelight and 4.46 on Dark on its pixels
          (the gate's open-reader walk, 2026-11-11), and at 66 it is 4.5:1
          or more on the five palettes and the seventeen looks. */}
      <p className={cn(EYEBROW, "relative flex items-center gap-1.5 text-paper/66")}>
        <Cross size={13} />
        {t("profile.favoriteVerse")}
      </p>
      {words === null || words.text ? (
        words?.text ? (
          <p className={cn("relative mt-2 font-serif text-[17.5px] leading-[1.42] tracking-[-0.05px] text-paper", ARRIVE)}>{words.text}</p>
        ) : (
          // The words are on their way: two lines held for them.
          <span aria-hidden className="relative mt-3 block space-y-2.5">
            <span className="block h-3 w-full rounded-full bg-paper/[0.08]" />
            <span className="block h-3 w-2/3 rounded-full bg-paper/[0.08]" />
          </span>
        )
      ) : null}
      {/* The two round buttons 44px apart, centre to centre, so their reach never overlaps. */}
      <div className="relative mt-2.5 flex items-center gap-3">
        <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-1.5 font-sans text-[13px] text-paper/55">
          <span className="font-semibold text-paper/90">{reference}</span>
          <span>{edition}</span>
        </p>
        <Link href={verse.href} onClick={onNavigate} prefetch={false} aria-label={t("today.verse.openChapter")} className={round}>
          <Book size={16} />
        </Link>
        {picture ? (
          <button
            type="button"
            aria-label={t("today.verse.shareAsPicture")}
            onClick={() => {
              setMade(true);
              setSharing(true);
              onPicture?.(true);
            }}
            className={round}
          >
            <Share size={16} />
          </button>
        ) : null}
      </div>
      {made && picture ? (
        <PictureSheet
          open={sharing}
          onClose={() => {
            setSharing(false);
            onPicture?.(false);
          }}
          words={picture}
          title={t("picture.title")}
          name={reference}
          caption={`${reference}\n${edition}`}
          layer="over-player"
        />
      ) : null}
    </div>
  );
}

/**
 * The About door: the patron saint, the verse, the reader's own words, where
 * they worship and since when, what they are reading, their links; and, from
 * the viewer, the readers in common. A private profile says so and no more.
 */
export function ProfileAboutDoor({
  profile,
  onNavigate,
  onPicture,
  inCommon,
}: {
  profile: Pick<PublicProfile, "bio" | "patronSaint" | "favoriteVerse" | "joinedAt" | "private"> &
    Partial<Pick<PublicProfile, "parish" | "nowReading" | "clergy" | "links">>;
  /** Called before following a link out of the profile, so an overlay can close. */
  onNavigate?: () => void;
  onPicture?: (open: boolean) => void;
  /** The readers both follow, drawn by the viewer. */
  inCommon?: ReactNode;
}) {
  const { t, locale } = useTranslate();
  if (profile.private) {
    return (
      <p className="rounded-2xl border border-paper/[0.08] bg-paper/[0.04] p-4 font-sans text-detail text-paper/70">{t("profile.privateNotice")}</p>
    );
  }
  const since = profile.joinedAt ? recordDate(profile.joinedAt, locale, { month: "short", day: "numeric", year: "numeric" }) : null;
  const reading = profile.nowReading;
  const clergy = profile.clergy;
  // Where they serve, without saying the parish twice when the profile's own
  // parish line already says it.
  const sameParish =
    clergy?.parish && profile.parish && clergy.parish.trim().toLowerCase() === profile.parish.trim().toLowerCase();
  const clergyWhere = clergy ? [sameParish ? null : clergy.parish, clergy.jurisdiction].filter(Boolean).join(" · ") : "";
  const links = profile.links ?? [];
  const label = "font-sans text-caption font-semibold text-paper/55";
  return (
    <div className="space-y-2.5 text-start">
      {clergy ? (
        // Who they are to the Church, said once, plainly: the seal's name,
        // then where they serve when they shared it.
        <div className="flex items-start gap-2.5 px-1 pb-1">
          <span className="mt-0.5 shrink-0">
            <ClergySeal mark={clergy.rank ?? "clergy"} size={18} />
          </span>
          <span className="min-w-0 font-sans text-detail leading-snug">
            <span className="block font-semibold text-paper">{t(clergyLabelKey(clergy.rank ?? "clergy"))}</span>
            {clergyWhere ? <span {...READERS_WORDS} className="block text-paper/65">{clergyWhere}</span> : null}
          </span>
        </div>
      ) : null}
      {profile.patronSaint ? <PatronCard patron={profile.patronSaint} onNavigate={onNavigate} /> : null}
      {profile.favoriteVerse ? <VerseCard verse={profile.favoriteVerse} onNavigate={onNavigate} onPicture={onPicture} /> : null}
      {profile.bio ? (
        <div className="px-1 pt-2">
          <p role="heading" aria-level={3} className={label}>
            {t("profile.aboutMe")}
          </p>
          {/* Theirs, and said so for the check (../readersWords.ts): a long dash a reader typed is not the app's. */}
          <p dir="auto" {...READERS_WORDS} className="mt-1 whitespace-pre-wrap break-words font-sans text-[15px] leading-[1.45] text-paper/86">
            <SymbolText text={profile.bio} />
          </p>
        </div>
      ) : null}
      {reading ? (
        <p className="flex items-center gap-2 px-1 pt-1 font-sans text-detail text-paper/80">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-paper/[0.08] text-paper/75" aria-hidden="true">
            <Book size={14} />
          </span>
          <span className="min-w-0">
            {t("profile.nowReading")}{" "}
            <Link
              href={reading.href}
              onClick={onNavigate}
              className="text-paper/85 underline decoration-paper/25 underline-offset-2 hover:text-paper hover:decoration-paper/60"
            >
              {reading.label}
            </Link>
          </span>
        </p>
      ) : null}
      {profile.parish || since ? (
        <dl className="grid grid-cols-2 gap-3 px-1 pt-1">
          {profile.parish ? (
            <div className="min-w-0">
              <dt className={label}>{t("profile.parish")}</dt>
              <dd className="mt-1 flex items-start gap-1.5 break-words font-sans text-detail text-paper/85">
                <Church size={15} className="mt-px shrink-0 text-paper/55" />
                <span {...READERS_WORDS} className="min-w-0">{profile.parish}</span>
              </dd>
            </div>
          ) : null}
          {since ? (
            <div className="min-w-0">
              <dt className={label}>{t("profile.memberSince")}</dt>
              <dd className="mt-1 font-sans text-detail text-paper/85">{since}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
      {links.length > 0 ? (
        <ul aria-label={t("profile.links")} className={cn(PANEL, "mt-1 divide-y divide-paper/[0.06] overflow-hidden")}>
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                target="_blank"
                // A reader's own link: never vouched for, never handed the
                // page it came from.
                rel="noopener noreferrer nofollow ugc"
                className="flex min-h-[46px] items-center gap-3 px-3.5 py-2 font-sans text-[14.5px] text-paper/86 hover:text-paper"
              >
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-paper/[0.07] text-paper" aria-hidden="true">
                  <SocialLinkIcon kind={l.kind} size={16} />
                </span>
                {/* Read whole, where it leads: a website's address runs to 40 characters
                    (lib/profile/socialLinks.ts), more than a phone's row holds beside its
                    name, and an address cut short hides where a tap goes. It wraps instead,
                    at any character, as an address has no spaces (Gate 2.0-1, 2026-12-04). */}
                <span dir="auto" className="min-w-0 [overflow-wrap:anywhere]">{l.label}</span>
                <span className="shrink-0 text-[13px] text-paper/50">{l.kind === "website" ? t("profile.linkWebsite") : networkName(l.kind)}</span>
                <ChevronRight size={15} className="ms-auto shrink-0 text-paper/35 rtl:-scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {inCommon}
    </div>
  );
}
