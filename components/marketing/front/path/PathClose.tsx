import { DesktopInstallCTA } from "@/components/pwa/DesktopInstallCTA";
import { ART } from "@/lib/art/art";
import { cn } from "@/lib/cn";
import { t, type Messages } from "@/lib/i18n";
import { PATH_COME } from "@/lib/marketing/frontPath";
import { TRIM } from "../trim";
import { PathLink } from "./bits";
import { ENGLISH, LABEL, comes } from "./look";

/** How wide the picture stands, for the browser to choose its file by. */
const SIZES = "(min-width: 1024px) 70vw, 100vw";

/**
 * The page's end, laid out as its beginning is: the words in the night at the left, and where the church stood far off in
 * the mist, its door, half open. One thing to do, the same on a phone, where the stores have had their place already, and
 * beside it, quiet, the way to a parish and what a first Liturgy there is like: whom these words call, they call to the
 * Church.
 */
export function PathClose({ messages, locale, long }: { messages: Messages; locale: string; long: boolean }) {
  const come = `${t(messages, `bible.books.${PATH_COME.book}`)} ${PATH_COME.chapter}:${PATH_COME.said[locale] ?? PATH_COME.from}`;
  return (
    <section aria-labelledby="path-close" className="path-close">
      <div className="path-close-stage">
        <div {...comes(0, "dark")} className="path-door">
          <picture className="contents">
            <source type="image/avif" sizes={SIZES} srcSet="/front/door.v2.avif 1200w, /front/door-2x.v2.avif 2400w" />
            <img src="/front/door.v2.webp" sizes={SIZES} srcSet="/front/door.v2.webp 1200w, /front/door-2x.v2.webp 2400w" width={1200} height={897} loading="lazy" decoding="async" {...ENGLISH} alt={ART.start.alt} className="block size-full max-w-none" />
          </picture>
        </div>
        <div className="path-close-words">
          <h2
            id="path-close"
            {...comes()}
            className={cn(
              TRIM,
              long ? "text-[min(30px,8vw)] md:text-[40px] xl:text-[46px]" : "text-[min(36px,9.6vw)] md:text-[40px] lg:text-[48px] xl:text-[56px]",
              "text-balance leading-[1.08] tracking-[-0.03em] [hyphens:manual] rtl:leading-[1.3] rtl:tracking-normal",
            )}
          >
            {t(messages, "home.path.come")}
          </h2>
          <p {...comes()} className={cn(LABEL, "mt-4")}>
            {come}
          </p>
          {/* From 640 the button's own grid keeps a gap at its side: with ours it makes the same 1.5rem as on a phone. */}
          <div {...comes()} className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-5 sm:gap-x-2 md:mt-10">
            <DesktopInstallCTA variant="inverse" offerInstall={false}>
              {t(messages, "nav.openPurify")}
            </DesktopInstallCTA>
            {/* The two keep together: beside the button, or under it where a phone has no room for them there. */}
            <div className="flex flex-wrap gap-x-6 gap-y-5">
              <PathLink href="/parishes">{t(messages, "parishes.title")}</PathLink>
              <PathLink href="/start/first-liturgy">{t(messages, "start.liturgy.title")}</PathLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
