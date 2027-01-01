import { ART } from "@/lib/art/art";
import type { Messages } from "@/lib/i18n";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { PATH_VERSES, pathChant, pathFather, pathPictures, pathSaints, pathVerses } from "@/lib/marketing/frontPath.server";
import { LONG_TITLE } from "@/lib/marketing/frontTitle";
import { ratingsAsOf, type AppReview, type StoreRatings } from "@/lib/marketing/storeRatings";
import { PathApostles } from "./PathApostles";
import { PathApp } from "./PathApp";
import { PathClose } from "./PathClose";
import { PathDiscover } from "./PathDiscover";
import { PathLearn } from "./PathLearn";
import { PathNight } from "./PathNight";
import { PathRead } from "./PathRead";
import { PathReviews } from "./PathReviews";
import { PathSing } from "./PathSing";
import { PathStage } from "./PathStage";
import "./path.css";

/**
 * The front page under its first screen (2.1; docs/plans/v2.1/suggestions/notes/64-front-page-rest/). It is for everyone who
 * comes, and first for the Christian who is not Orthodox: it opens with what they ask, where the Church of the Apostles
 * went. Then the words the title says, learn, sing, read and discover, each open onto the real thing, and a visitor uses it
 * on the page: three lines on the Church and what they rest on, a chant and its words, the Gospel with a Father, the saints
 * by their faces. Then the app, what its readers say, and the door of the church that stood far off in the mist. Each part
 * comes in as the visitor reaches it (PathNight).
 *
 * It is one night with the picture over it, on every palette. Its styles are its own file, so no other page and neither app
 * carries them.
 */
export async function FrontPath({ messages, locale, ratings, reviews }: { messages: Messages; locale: string; ratings: StoreRatings; reviews: readonly AppReview[] }) {
  const long = LONG_TITLE.includes(locale);
  const verses = await pathVerses();
  const chant = pathChant();
  // Dates are written here, once: not every browser can write them in all of the site's languages, and the page would then
  // say one thing as it comes and another a moment later.
  const written = (day: string, parts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(dateLocale(locale), { ...parts, timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
  const after = chant ? 3 : 2;
  return (
    <PathNight className="path dark-island bg-night text-paper">
      <PathStage>
        <PathApostles index={0} messages={messages} long={long} />
        <PathLearn index={1} long={long} alts={pathPictures()} />
        {chant ? <PathSing index={2} long={long} chant={chant} alt={ART.chants.alt} /> : null}
        <PathRead index={after} long={long} verses={verses} first={PATH_VERSES.first} father={pathFather()} />
        <PathDiscover index={after + 1} long={long} saints={pathSaints()} />
        <PathApp index={after + 2} long={long} ratings={ratings} asOf={written(ratingsAsOf(ratings), { month: "long", day: "numeric", year: "numeric" })} />
      </PathStage>
      <PathReviews long={long} reviews={reviews.map((r) => ({ ...r, when: written(`${r.month}-15`, { month: "long", year: "numeric" }) }))} />
      <PathClose messages={messages} locale={locale} long={long} />
    </PathNight>
  );
}
