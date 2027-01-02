import type { CSSProperties } from "react";

import type { Saint } from "@/lib/saints/saints";
import { NewOnPage } from "@/components/library/NewMarks";
import { heroTitle } from "@/lib/saints/page";
import { isPictureLow } from "@/lib/ui/pictureLow";
import { cn } from "@/lib/cn";
import { ShareButton } from "@/components/ui/ShareButton";
import { BookmarkSaintButton } from "./BookmarkSaintButton";
import { SaintHeroPicture } from "./SaintHeroPicture";
import { SaintHeroTitle } from "./SaintInReadersLanguage";

type Props = {
  saint: Pick<Saint, "slug" | "name" | "epithet" | "feastDays" | "iconUrl">;
  /** The saint's hero picture (lib/saints/heroes.ts), its address decided by the build. */
  hero: { src: string; width: number; height: number } | null;
};

/**
 * The head of a saint's page: the top of round 3b D, "Fade and doors" (1.8,
 * the owner's pick of 2026-10-27), over the 1.7 page of his note 19.
 *
 * On a phone: the icon fills the top of the screen and fades in as the page
 * opens (SaintHeroPicture), the name in Lora set over its foot, at the
 * start of the line as the design draws it, and under it his title; then the
 * doors (SaintDoors), each arriving after the one above. Share and Save are a
 * pair in the top bar on a phone (the page passes them to MobileTopBar), and
 * stand under his title on a computer, which has no such bar.
 *
 * The request for more of his writings stood under his title too, until 2.1: it is in the Writings now, at their foot, or at
 * the foot of his Life where he has no Writings yet (his yes of 2026-12-14 to
 * the minimalist batch, 6; the page's `ask`).
 *
 * Without a sharp picture of him, the icon stands at its own size on its
 * plate and the name is centred under it, as before. On a tablet and a
 * computer the picture stands beside the name.
 *
 * The h1 carries the id the top bar watches: the bar's name arrives when
 * this one has scrolled away (MobileTopBar, revealTitleOn).
 */
export function SaintHero({ saint, hero }: Props) {
  const title = heroTitle(saint.epithet);
  const picture = Boolean(hero || saint.iconUrl);
  return (
    <header
      className={cn(
        "pb-5 md:grid md:items-end md:gap-10 md:pb-10 md:pt-14",
        hero && "saint-head",
        picture ? "md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)]" : "pt-8",
      )}
    >
      {picture ? <SaintHeroPicture name={saint.name} iconUrl={saint.iconUrl} hero={hero} low={isPictureLow(`/saints/${saint.slug}`)} /> : null}
      <div className={cn(hero ? "relative -mt-28 text-start md:mt-0" : "mt-6 text-center md:mt-0 md:text-start")}>
        <div className="saint-head-in relative" style={{ "--i": 1 } as CSSProperties}>
          {/* New in the library (build 102 note 5): in the gap above the name, out of the flow,
              so the page does not move when it comes. */}
          <div className={cn("pointer-events-none absolute inset-x-0 bottom-full mb-1.5 flex", hero ? "justify-start" : "justify-center md:justify-start")}>
            <NewOnPage />
          </div>
          {/* His name stays English, and stands on the page's own side in Arabic and Urdu: beside his picture and over
              his title. Set left to right alone, it stood across the page from both on a computer. */}
          <h1 id="saint-name" lang="en" dir="ltr" className={cn("text-title leading-[1.1] text-balance text-ink md:text-display", hero ? "rtl:text-right" : "md:rtl:text-right")}>
            {saint.name}
          </h1>
          {/* His title alone under his name: the feast days are said once, in the facts of his Life and the
              computer's rail (his yes of 2026-12-14 to the minimalist batch, 5). */}
          {title ? (
            <p className="mt-2 font-sans text-ui leading-snug text-quiet">
              <SaintHeroTitle english={title} />
            </p>
          ) : null}
        </div>
        <div
          data-saint-actions=""
          className="saint-head-in mt-5 hidden items-center gap-2 md:flex native-md-hidden"
          style={{ "--i": 2 } as CSSProperties}
        >
          <BookmarkSaintButton slug={saint.slug} name={saint.name} />
          <ShareButton title={saint.name} round />
        </div>
      </div>
    </header>
  );
}
