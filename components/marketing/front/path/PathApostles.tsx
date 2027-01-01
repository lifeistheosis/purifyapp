import Link from "next/link";

import { cn } from "@/lib/cn";
import { CHURCHES, type ChurchId } from "@/lib/history/churches";
import { t, type Messages } from "@/lib/i18n";
import { PATH_ASK, PATH_FOUR } from "@/lib/marketing/frontPath";
import { PathHead, PathLink } from "./bits";
import { ENGLISH, FIRST_PIECE, IN_PLACE, LABEL, QUIET, comes } from "./look";
import { PathThing, PathWords } from "./PathStage";

/** Where a language's names are long, all of them are set a little smaller, so that on a phone each pair keeps its one line. */
const LONG_PAIR = 23;

/** An icon in both its kinds, five wide and six tall. */
function Icon({ src, width, height }: { src: string; width: number; height: number }) {
  return (
    <picture className="contents">
      {/* The rows are laid out around the icon alone: without this the browser gives the source a cell of its own. */}
      <source type="image/avif" srcSet={`${src}.avif`} className="hidden" />
      <img src={`${src}.webp`} width={width} height={height} loading="lazy" decoding="async" alt="" className="path-kin-icon" />
    </picture>
  );
}

/**
 * The question a Christian who is not Orthodox asks first, and its answer (his words of 2026-12-26 and 27: "where did the
 * church of the apostles go, right?"; "if you started it off with Jesus Christ"; "Like images would go well with"). Jesus
 * Christ first, by His icon, the largest and in no list. Then four Apostles, each by his icon, with his Church, and from
 * each a line to its bishop today: the line stands for every bishop in between.
 *
 * The Churches are History's own list (lib/history/churches.ts), by age and never by rank, and nothing here says more of
 * them than it does. The icons are the ones its page shows. A living bishop has no picture and no door: his name is all.
 */
export function PathApostles({ index, messages, long }: { index: number; messages: Messages; long: boolean }) {
  const say = (what: "saint" | "church" | "now", id: ChurchId) =>
    t(messages, what === "church" && id === "antioch" ? "reading.tradition.antioch" : `study.history.succession.${what}.${id}`);
  const four = CHURCHES.flatMap(({ id }) => {
    const own = PATH_FOUR[id];
    return own ? [{ id, ...own, apostle: say("saint", id), church: say("church", id), now: say("now", id) }] : [];
  });
  const tight = four.some((c) => c.apostle.length + c.now.length > LONG_PAIR);
  const now = t(messages, "home.path.bishops");
  return (
    <section aria-labelledby={FIRST_PIECE} className="path-piece path-ask">
      <PathWords index={index}>
        <PathHead id={FIRST_PIECE} word={PATH_ASK.asks} long={long} english>
          {PATH_ASK.answers}
        </PathHead>
        <p {...ENGLISH} {...comes(2)} className={cn(QUIET, IN_PLACE, "mt-6 max-w-[26em] text-balance")}>
          {PATH_ASK.same}
        </p>
        <div {...comes(3)} className="path-foot">
          <PathLink href="/history/apostolic-succession">{t(messages, "study.history.succession.title")}</PathLink>
        </div>
      </PathWords>
      <PathThing>
        <div className="path-kin" data-tight={tight || undefined}>
          {/* He stands over them all and is not one of the row: no number, no year. */}
          <div className="path-kin-christ">
            <div {...comes(0, "icon")} className="path-kin-frame">
              <Icon src="/history/line/christ.v1" width={640} height={674} />
            </div>
            <p {...comes(0, "name")} className="path-kin-name">
              {PATH_ASK.called ? <span className="path-kin-called">{t(messages, "study.history.succession.calledBy")}</span> : null}
              {t(messages, "study.history.succession.christ")}
            </p>
          </div>
          <div aria-hidden {...comes()} className={cn(LABEL, "path-kin-heads")}>
            <span>{t(messages, "home.path.apostles")}</span>
            <span>{now}</span>
          </div>
          <ul aria-label={t(messages, "home.path.apostles")} className="path-kin-four">
            {four.map((c, i) => (
              <li key={c.id} {...comes(0, "kin")}>
                <Icon src={`/front/${c.icon}.v1`} width={320} height={384} />
                <Link href={`/saints/${c.saint}`} prefetch={false} className="path-kin-apostle">
                  {c.apostle}
                </Link>{" "}
                <span className="path-kin-church">{c.church}</span>{" "}
                <span className="path-kin-now">
                  <span aria-hidden className="path-kin-way" />
                  {/* On a computer it stands once, over the row of names it is said of. */}
                  {i ? null : (
                    <span aria-hidden className={cn(LABEL, "path-kin-head")}>
                      {now}
                    </span>
                  )}
                  <span className="path-kin-today">
                    <span className="sr-only">{t(messages, "study.history.succession.today")} </span>
                    {c.now}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p {...comes(0, "foot")} className={cn(LABEL, "path-kin-others")}>
            {t(messages, "home.path.lands")}
          </p>
        </div>
      </PathThing>
    </section>
  );
}
