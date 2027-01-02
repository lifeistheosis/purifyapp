import { isValidElement, type ReactNode } from "react";

import { MobileShell } from "./MobileShell";
import { MobileHeader } from "./MobileHeader";
import { DiscoverLibrary } from "@/components/discover/DiscoverLibrary";
import { DoorName } from "@/components/discover/DoorName";
import type { TileDoor } from "@/components/discover/DoorTiles";
import { GalleryBand } from "@/components/ui/GalleryBand";
import { ART, carryKey, DOOR_ART } from "@/lib/art/art";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { orderPrepaint } from "@/lib/discover/doorOrder";
import { PLACES_PREPAINT } from "@/lib/discover/doorWall";
import { TILE_PREVIEWS } from "@/lib/discover/tilePreviews.generated";
import { shopEnabled } from "@/lib/shop/flags";
import { UnreadDot } from "@/components/community/NotificationsInbox";
import { T } from "@/components/i18n/T";
import { NewCount } from "@/components/library/NewMarks";
import type { LibrarySection } from "@/lib/library/newMarks";

/** One door of the library. Its picture is its place's own, by its address (lib/art/art.ts, DOOR_ART). */
export type DiscoverEntry = {
  /** Words to draw, not a string: a <T> island, so they follow the reader's
   *  language in the apps, where a server's string is frozen in English. */
  label: ReactNode;
  href: string;
  /** Discover's own line on what is inside (the owner's build 86 note 76; see the list below). */
  blurb: ReactNode;
  /** Set at the corner of the name: Community's unread dot. */
  badge?: ReactNode;
  /** The library section whose new things it counts (build 102 note 5). */
  section?: LibrarySection;
};

/** The key of a door's name, from the <T> island that draws it: the arrange sheet says it in the reader's language. */
function nameKeyOf(label: ReactNode): string {
  return isValidElement<{ k?: unknown }>(label) && typeof label.props.k === "string" ? label.props.k : "";
}

/**
 * The library's doors, the phone's and the computer's (app/(app)/discover/page.tsx
 * lays the same doors since 2.0): one list, so the two never disagree.
 */
export function discoverEntries(): DiscoverEntry[] {
  // The library. Order reads like a menologion table of contents: people
  // first (saints), then the reading room and the record of the Church (its
  // history, its councils, its theology), then what is sung and kept through
  // the year, then the ways in from outside the library.
  //
  // Every line is Discover's own (a discover.tile key, or Community's subtitle,
  // which only this screen draws), two to four words that stand whole inside
  // the picture on a 360px phone in every language (the owner's build 86 note 76:
  // "ensure the sections bios isnt too long to the point where it gets cut
  // off"). scripts/export-walk.mjs, section 45, reads every line in every
  // language on the built app.
  const entries: DiscoverEntry[] = [
    {
      label: <T k="discover.tile.saints" />,
      href: "/saints",
      section: "saints",
      blurb: <T k="discover.tile.saintsBlurb" />,
    },
    {
      label: <T k="discover.tile.reading" />,
      href: "/reading",
      section: "reading",
      blurb: <T k="discover.tile.readingBlurb" />,
    },
    {
      label: <T k="discover.tile.history" />,
      href: "/history",
      section: "history",
      blurb: <T k="discover.tile.historyBlurb" />,
    },
    {
      label: <T k="discover.tile.councils" />,
      href: "/councils",
      section: "councils",
      blurb: <T k="discover.tile.councilsBlurb" />,
    },
    // The one Theology umbrella: Doctrine, Topics, Heresies and Apologetics live under its hub.
    {
      label: <T k="discover.tile.theology" />,
      href: "/theology",
      section: "theology",
      blurb: <T k="discover.tile.theologyBlurb" />,
    },
    // Chants, in the Kitchen's place (the owner, 2026-10-16: "Remove the kitchen and switch it out for chants").
    {
      label: <T k="chants.title" />,
      href: "/chants",
      section: "chants",
      blurb: <T k="discover.tile.chantsBlurb" />,
    },
    {
      label: <T k="discover.tile.calendar" />,
      href: "/calendar",
      section: "calendar",
      blurb: <T k="discover.tile.calendarBlurb" />,
    },
    {
      label: <T k="nav.discoverMenu.walkthroughs" />,
      href: "/walkthroughs",
      blurb: <T k="discover.tile.walkthroughsBlurb" />,
    },
    // Shop and Community, tabs until 2026-10-13, after the library, as commerce sat after the study on the bar.
    ...(shopEnabled()
      ? [
          {
            label: <T k="nav.shop" />,
            href: "/shop",
            blurb: <T k="discover.tile.shopBlurb" />,
          },
        ]
      : []),
    {
      // "Community", the name the screen behind it heads itself with (2.1, his yes of 2026-12-14 to the
      // minimalist batch, 7: one name everywhere). The dot left the tab bar's Chat tab when Chat became a
      // door here, and a reader who follows it has to be shown which door it meant.
      label: <T k="nav.community" />,
      href: "/community",
      blurb: <T k="community.subtitle" />,
      badge: <UnreadDot />,
    },
    // The two doors for a newcomer close the list, in the order a newcomer needs them (1.6): Start here
    // (lib/start/steps.ts), then Find a parish, the jurisdictions' own directories.
    {
      label: <T k="discover.tile.start" />,
      href: "/start",
      // Its seven questions wait for the priest (2.1, N31), so until then the line names the steps it has.
      blurb: <T k={TEST_BUILD ? "newcomer.discover" : "discover.tile.startBlurb"} />,
    },
    {
      label: <T k="discover.tile.parishes" />,
      href: "/parishes",
      section: "parishes",
      blurb: <T k="discover.tile.parishesBlurb" />,
    },
  ];
  return entries;
}

/** The doors as tiles, a phone's and a computer's alike (app/(app)/discover/page.tsx): each with its place's own picture. */
export function discoverTiles(): TileDoor[] {
  return discoverEntries().map((e) => {
    const art = ART[DOOR_ART[e.href]];
    return {
      href: e.href,
      title: <DoorName k={nameKeyOf(e.label)} section={e.section} />,
      line: e.blurb,
      art,
      carry: carryKey(DOOR_ART[e.href]),
      badge: e.badge,
      // The picture's tiny preview, blurred, at once: never an empty box while it comes.
      preview: TILE_PREVIEWS[art.webp]?.src,
    };
  });
}

/**
 * Discover on a phone: the library's front door.
 *
 *   1. The twelve doors as a wall of pictures, whole in little more than one screen: the reader's first as
 *      one great picture under the bar, the next as windows three across, the last the smallest
 *      (2.1, N26 and N30; components/discover/DoorWall.tsx).
 *   2. Arrange sections, which turns the wall into a list of bands to move them, and Done back.
 *   3. The closing colophon.
 *
 * Until then they were one wide picture after another, four to a screen; before that bands with their lines
 * (1.8, his round 7b, D), and tiles of the icons, two across (2.1, round 12).
 *
 * Shop and Community were tabs until 2026-10-13, when the owner chose a bar of five and You came back to
 * it. MobileTabBar's Discover predicate claims /shop, /community and /campaigns, so this tab stays lit
 * while a reader is in either.
 *
 * The order in the list above is the first order. A reader can hold a door and move it, and the order
 * they leave is kept on the phone (1.9, build 95 note 9, his word: "allow the user to hold down each
 * section ... and they can move each section according to their wants"): components/discover/DoorOrder.tsx.
 * The small script before the tiles lays that order, and leaves the lines out for an Orthodox reader,
 * before the page is first drawn (lib/discover/doorOrder.ts, orderPrepaint); `nonce` is the website's,
 * for its policy on scripts, and the apps have none.
 */
export function DiscoverMobile({ nonce }: { nonce?: string } = {}) {
  // Every word on this surface is a <T> island, never a string the server
  // looked up. This component ships into the apps' export, where the server
  // ran once, in English: until 1.6 a phone set to Greek opened Today in
  // Greek and found this tab in English, though every line of it was already
  // translated. lib/i18n/__tests__/serverWords.test.ts keeps it so.
  const entries = discoverEntries();

  return (
    // The tab bar every tab wears (1.7): the same search and bell on the
    // right as on the other four, the owner's "same design on all". Its
    // magnifier is the one search; the field that stood under it opened the
    // same search (2.1, the fifty, 10: one search on a screen, as on Prayers).
    <MobileShell header={<MobileHeader titleKey="nav.discover" />}>

      {/* One child of the shell's cascade, as the list alone was. */}
      <div>
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: orderPrepaint(entries.map((e) => e.href)) }} />
        <DiscoverLibrary
          tiles={discoverTiles()}
          // In Arrange sections the bands carry their names alone: the list is for moving the sections,
          // and the lines ran past two lines on a 360px phone in 20 languages (his yes, 2026-12-24).
          doors={entries.map((e, i) => {
            const art = ART[DOOR_ART[e.href]];
            return {
              id: e.href,
              nameKey: nameKeyOf(e.label),
              band: (
                <GalleryBand
                  href={e.href}
                  title={e.label}
                  badge={e.badge}
                  count={e.section ? <NewCount section={e.section} /> : undefined}
                  picture={art.webp}
                  avif={art.avif}
                  focus={art.focus ?? "50% 50%"}
                  preview={TILE_PREVIEWS[art.webp]?.src}
                  priority={i < 6}
                />
              ),
            };
          })}
        />
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: PLACES_PREPAINT }} />
      </div>

      <p className="mt-10 text-center font-serif italic text-detail text-quiet leading-[1.55]">
        <T k="ui.throughThePrayersOfOur" />
        <br />
        <T k="ui.lordJesusChristOurGod" />
      </p>
    </MobileShell>
  );
}
