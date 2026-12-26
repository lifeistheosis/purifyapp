import { DesktopInstallCTA } from "@/components/pwa/DesktopInstallCTA";
import { ART } from "@/lib/art/art";
import { t, type Messages } from "@/lib/i18n";
import { PhoneStoreAsk } from "../storeBits";
import { FrontDays } from "./FrontDays";
import { FrontMist } from "./FrontMist";
import { FrontTitle } from "./FrontTitle";

/**
 * The front page's first screen, on a phone and on a computer: one great picture, one line whose first words change by
 * turns, one button, and the day quiet under them (2.1; docs/plans/v2.1/suggestions/notes/15-front-page/).
 *
 * The picture is his church in the mist, cut by hand for each width (scripts/art/front.mjs), and it is what the page
 * opens on: asked for first, never faded in, and as light as a small icon. Its mist moves once the page has come
 * (FrontMist). The words stand on its own dark: under the hill on a phone, in the night sky beside the church on a
 * computer, half way between its cross and its foot. No shade is laid behind them, and none is needed.
 *
 * It is never turned round in a language written from the right: the cross's lower bar slants one way.
 */
export function FrontOpening({ messages, locale }: { messages: Messages; locale: string }) {
  return (
    <section aria-labelledby="front-title" data-sans-headings="" className="mist-hero">
      <div className="mist-hero-stage dark-island bg-night text-paper">
        <div className="mist-hero-picture bg-night">
          <div className="mist-hero-art">
            <picture>
              {/* A big screen of one pixel to the point shows the church taller than the small file is. */}
              <source media="(min-width: 2100px)" type="image/avif" srcSet="/front/church-wide-2x.v1.avif" />
              {/* A phone laid on its side takes the wide cut too (app/globals.css, .mist-hero-art). */}
              <source media="(min-width: 768px), (min-aspect-ratio: 3/4)" type="image/avif" srcSet="/front/church-wide.v1.avif 1x, /front/church-wide-2x.v1.avif 2x" />
              <source media="(min-width: 768px), (min-aspect-ratio: 3/4)" type="image/webp" srcSet="/front/church-wide.v1.webp 1x, /front/church-wide-2x.v1.webp 2x" />
              <source type="image/avif" srcSet="/front/church.v1.avif 1x, /front/church-2x.v1.avif 2x" />
              <img src="/front/church.v1.webp" srcSet="/front/church.v1.webp 1x, /front/church-2x.v1.webp 2x" alt={ART.parish.alt} fetchPriority="high" />
            </picture>
            <FrontMist />
          </div>
        </div>
        <div className="mist-hero-words">
          <div className="mx-auto w-full max-w-[1240px] px-5 pb-10 pt-6 md:px-8 lg:py-0">
            <FrontTitle messages={messages} locale={locale} />
            <PhoneStoreAsk className="mt-6 md:hidden" rating={false} other={false} />
            {/* In a low window the two stand closer, so the button stays above the picture's mist. */}
            <div className="mt-10 max-md:hidden lg:[@media(max-height:720px)]:mt-6">
              <DesktopInstallCTA variant="inverse" downloadBeside className="max-xl:[&:lang(ka)]:px-5">
                {t(messages, "nav.openPurify")}
              </DesktopInstallCTA>
            </div>
          </div>
        </div>
      </div>
      <FrontDays messages={messages} locale={locale} />
    </section>
  );
}
