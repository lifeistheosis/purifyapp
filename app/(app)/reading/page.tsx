import { MobileTopBar } from "@/components/nav/MobileTopBar";
import type { LibraryBook, LibraryPlace } from "@/components/reading/Places";
import { ReadingRoom } from "@/components/reading/ReadingRoom";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { buildRoom } from "@/lib/reading/cards";
import { libraryFront } from "@/lib/reading/library";
import { cardHref } from "@/lib/reading/select";

export const metadata = {
  title: "Library",
  description:
    "The Fathers' works as books to read free: the one you are in open where you left it, short reads by the time you have, the season's readings, and a search across them all.",
};

export const revalidate = 3600;

/**
 * The Library (N87; the reading room since 1.7), one screen at every width, at the address it has always had. The server
 * builds its books once (lib/reading/cards.ts: the works, their lengths, their covers, the addresses the apps load the
 * pictures from) and what stands beside them (lib/reading/library.ts), and the page draws them; no word here is looked up on
 * the server, so the apps' export, written once in English, follows the reader's language
 * (lib/i18n/__tests__/serverWords.test.ts).
 */
export default function ReadingPage() {
  const room = buildRoom(IS_STATIC_EXPORT);
  const book = (key: string) => room.cards.find((c) => c.key === key);
  const cover = (key: string) => book(key)?.cover;
  // The one book the Fathers' words on a theme are gathered in, by its own name: a room of such books would be a row above.
  const gathered = book("gregory-palamas/essence-and-energies");
  const places: (LibraryPlace | LibraryBook)[] = [
    { href: "/reading/books", labelKey: "reading.books.title", lineKeys: ["reading.books.hint"], cover: cover("augustine-of-hippo/confessions") },
    { href: "/reading/themes", labelKey: "reading.work.themes", lineKeys: ["reading.row.passions", "reading.row.virtues", "reading.row.life"], cover: cover("john-cassian/institutes") },
    { href: "/reading/traditions", labelKey: "libraryNew.traditions", lineKeys: ["reading.tradition.greek", "reading.tradition.latin", "reading.tradition.syriac", "reading.tradition.desert"], cover: cover("athanasius-the-great/life-of-antony") },
    { href: "/councils", labelKey: "reading.surface.councils", lineKeys: ["reading.surface.councilsBlurb"], cover: cover("alexander-of-alexandria/encyclical-against-arius") },
    { href: "/topics", labelKey: "reading.surface.topics", lineKeys: ["reading.surface.topicsBlurb"], cover: cover("john-of-damascus/exact-exposition-of-the-orthodox-faith") },
    // 1.8: short guided runs through the library, a day at a time (lib/reading/paths.ts).
    { href: "/reading/paths", labelKey: "paths.title", lineKeys: ["paths.blurb"], cover: cover("theophan-the-recluse/way-of-a-pilgrim") },
    // 1.8: the Fathers' own words on the struggles every Christian meets (lib/fathers/struggles.ts).
    { href: "/fathers-on", labelKey: "struggles.title", lineKeys: ["struggles.blurb"], cover: cover("john-chrysostom/homilies-on-matthew") },
    ...(gathered ? [{ href: cardHref(gathered), title: gathered.title, author: gathered.author, cover: gathered.cover }] : []),
  ];
  // One bar, Back and the page's name, as every page under Discover has
  // (fresh eyes M3: a tab's bar stood under the apps' back bar, two bars).
  return (
    <>
      <MobileTopBar titleKey="nav.reading" back backFallback="/discover" ownSearch />
      <ReadingRoom room={room} front={libraryFront(IS_STATIC_EXPORT)} places={places} />
    </>
  );
}
