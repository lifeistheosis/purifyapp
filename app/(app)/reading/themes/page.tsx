import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { ThemesPage, type ThemeGroupShown } from "@/components/reading/ThemesPage";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { buildRoom } from "@/lib/reading/cards";
import { THEME_GROUPS, themesIn } from "@/lib/reading/catalog";
import { pictureOf, type Card } from "@/lib/reading/select";

export const metadata = {
  title: "Themes",
  description: "What the Fathers wrote on the passions, the virtues, the troubles of daily life and the seasons of the Church, theme by theme.",
};

export const revalidate = 3600;

/** The Library's themes (N24): five shelves of its front page until now, each theme with how many works speak to it. */
export default function ReadingThemesPage() {
  const room = buildRoom(IS_STATIC_EXPORT);
  const cards = new Map(room.cards.map((c) => [c.key, c]));
  const groups: ThemeGroupShown[] = THEME_GROUPS.map((group) => {
    // One Father wrote on most of the passions: a picture already in the group gives way to another book of the theme's.
    const seen = new Set<string>();
    return {
      group,
      themes: themesIn(group)
        .map((id) => {
          const works = room.cards.filter((c) => c.themes.includes(id));
          const picks = room.picks.filter((p) => p.theme === id).sort((a, b) => Number(b.best ?? false) - Number(a.best ?? false));
          const books = [...picks.map((p) => cards.get(p.key)), ...works].filter((c): c is Card => Boolean(c?.cover));
          const book = books.find((c) => !seen.has(pictureOf(c))) ?? books[0];
          if (book) seen.add(pictureOf(book));
          return { id, works: works.length, cover: book?.cover };
        })
        .filter((x) => x.works > 0),
    };
  });
  return (
    <>
      <MobileTopBar titleKey="reading.work.themes" back backFallback="/reading" />
      <ThemesPage groups={groups} />
    </>
  );
}
