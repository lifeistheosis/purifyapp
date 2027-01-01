"use client";

import { useState, type KeyboardEvent } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SaintFace } from "@/components/today/SaintFace";
import { FacePlate } from "@/components/ui/CrossPlate";
import { cn } from "@/lib/cn";
import type { PathSaint, PathVerse } from "@/lib/marketing/frontPath.server";
import { COVER_FACES, saintPicture } from "@/lib/today/saintFaces";
import { Held, PathHead, PathLink, Said } from "./bits";
import { ENGLISH, IN_PLACE, LABEL, QUIET, comes } from "./look";
import { PathThing, PathWords } from "./PathStage";
import { useTurn } from "./useTurn";

/** The line under his words, and the room it takes. */
const ON = "mt-3.5 -mb-2.5 min-h-11";

/**
 * Read: the opening of the Gospel of John, and St. John Chrysostom on the verse the visitor taps. One passage, one Father,
 * his own words from the homilies the library holds whole (lib/marketing/frontPath.server.ts).
 */
export function PathRead({ index, long, verses, first, father }: { index: number; long: boolean; verses: readonly PathVerse[]; first: number; father: PathSaint }) {
  const { t } = useTranslate();
  const [at, setAt] = useState(() => Math.max(0, verses.findIndex((v) => v.n === first)));
  const face = saintPicture(father, false);
  const [x, y] = COVER_FACES[father.slug];
  const turn = useTurn(at);
  const said = verses[turn.shown];
  // His edition's own quotation marks stand inside ours.
  const quoted = (words: string) => `“${words.replace(/"([^"]*)"/g, "‘$1’")}”`;
  const his = cn(QUIET, "max-w-[34em] text-pretty text-paper/85");
  const pressed = (i: number) => (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    setAt(i);
  };
  const from = verses[0].n;
  const to = verses[verses.length - 1].n;

  return (
    <section aria-labelledby="path-read" className="path-piece">
      <PathWords index={index}>
        <PathHead id="path-read" word={t("home.path.read")} long={long}>
          {t("home.path.readSays")}
        </PathHead>
        <div className="path-answer">
          <div {...comes(2)} className="flex items-center gap-3">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-full">
              <FacePlate size="disc" />
              {face ? <SaintFace picture={face} centred={{ cover: [x, y] }} width={256} lazy className="relative" /> : null}
            </span>
            <p className="font-sans">
              <PathLink href={`/saints/${father.slug}`} english>
                {father.name}
              </PathLink>
              <span {...ENGLISH} className={cn(LABEL, IN_PLACE, "block")}>{said.work}</span>
            </p>
          </div>
          {/* Where the Gospel leads stands right under his words and turns with them: the room kept for the longest of
              the five is at the piece's end, and no hole stands over the line. */}
          <Held {...comes(3)} className="mt-4" lines={[...verses].sort((a, b) => b.words.length - a.words.length).slice(0, 2).map((v) => [{ set: his, words: quoted(v.words) }, { set: ON, words: "" }])}>
            <blockquote aria-live="polite" lang="en" dir="ltr" className={his}>
              <Said turn={turn} by={said.n}>
                {quoted(said.words)}
              </Said>
            </blockquote>
            <Said turn={turn} by={`on-${said.n}`}>
              <PathLink href="/bible/john/1" className={cn("flex w-fit", ON)}>
                {t("onboard.day1.gospelJohn.title")}
              </PathLink>
            </Said>
          </Held>
        </div>
      </PathWords>
      <PathThing>
        <div className="w-full">
          {/* It comes as far as the verses do, so that it never crosses the first. */}
          <p {...comes(0, "verse")} className={LABEL}>
            {[`${t("bible.books.john")} 1:${from}-${to}`, t("reading.collection.kjv"), t("home.path.readHow")].join(" · ")}
          </p>
          <div lang="en" dir="ltr" className="path-verses">
            {verses.map((v, i) => (
              // Not a button element: a button cannot run on from line to line as a verse does.
              <span key={v.n} {...comes(0, "verse")} data-lights={v.n === first || undefined} role="button" tabIndex={0} aria-pressed={i === at} onClick={() => setAt(i)} onKeyDown={pressed(i)} className="path-verse">
                <span className="path-verse-n">{v.n}</span>
                {v.text}{" "}
              </span>
            ))}
          </div>
        </div>
      </PathThing>
    </section>
  );
}
