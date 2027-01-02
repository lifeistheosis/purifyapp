"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SaintFace } from "@/components/today/SaintFace";
import { FacePlate } from "@/components/ui/CrossPlate";
import { Book } from "@/components/ui/icons/Book";
import { Share } from "@/components/ui/icons/Share";
import { isNativeClient } from "@/lib/platform/native";
import { COVER_LINES, COVER_TEXT, type DeckPassage } from "@/lib/theology/page";
import { SAINT_FACES } from "@/lib/today/saintFaces";
import { useMounted } from "@/lib/useMounted";

import { PassagePicture, ReadSource } from "./PassageTools";
import { fatherPicture } from "./fatherPicture";
import { useFolds } from "./useFolds";
import "./study.css";

/**
 * A Father's words, which a study opens with (B's "a Father's words as the cover", the owner's pick of r3-13): his portrait
 * whole, his name, the work and the place, and his words under them, never on his face. They are the study's epigraph, the
 * editors' pick where one is set, else its first passage (lib/theology/page.ts, epigraphIndex), word for word; a long one
 * folds, and Read where it's from opens it whole.
 *
 * The portrait is asked of the website in the apps, so it is chosen on the device; its frame stands from the start on the
 * house's plate, and with no signal it holds the icon the app carries. An author with no picture has no frame.
 */
export function StudyWords({ passage }: { passage: DeckPassage }) {
  const { t } = useTranslate();
  const onDevice = useMounted();
  const native = onDevice && isNativeClient();
  const [sharing, setSharing] = useState(false);
  const words = useRef<HTMLElement>(null);
  useFolds(words, passage.text);
  const pictured = Boolean(passage.saintSlug && (passage.saintSlug in SAINT_FACES || passage.iconUrl));
  const picture = onDevice ? fatherPicture(passage, native) : null;

  return (
    <>
      <figure ref={words} data-study-epigraph="" className="ui-card study-words">
        <figcaption>
          {pictured ? (
            <span aria-hidden dir="ltr" className="study-words-face">
              <FacePlate size="thumb" />
              {picture ? <SaintFace key={picture.src} picture={picture} className="relative" /> : null}
            </span>
          ) : null}
          <span lang="en" dir="ltr" className="ui-words min-w-0 flex-1 rtl:text-right">
            {passage.saintSlug ? (
              <Link href={`/saints/${passage.saintSlug}`} prefetch={false} className="hit-44 inline-block hover:underline">
                {passage.name}
              </Link>
            ) : (
              passage.name
            )}
            {passage.work ? <small>{passage.work}</small> : null}
            {passage.place ? <small>{passage.place}</small> : null}
            {passage.inexact ? <small>{t("cite.inexact")}</small> : null}
          </span>
        </figcaption>
        <blockquote
          lang="en"
          dir="ltr"
          data-card-words=""
          className="post-fold font-serif"
          style={{ fontSize: COVER_TEXT.size, lineHeight: COVER_TEXT.lineHeight, "--fold-lines": COVER_LINES, "--fold-lead": COVER_TEXT.lineHeight } as CSSProperties}
        >
          {passage.text}
        </blockquote>
        <div data-quote-tools="">
          {passage.source ? (
            <ReadSource source={passage.source} className="ui-quiet ui-small hit-44">
              <Book size={15} />
              {t("today.saintWords.readSource")}
            </ReadSource>
          ) : null}
          <button type="button" data-quote-share="" onClick={() => setSharing(true)} className="ui-quiet ui-small hit-44">
            <Share size={14} />
            {t("common.share")}
          </button>
        </div>
      </figure>
      <PassagePicture passage={passage} open={sharing} onClose={() => setSharing(false)} onDevice={onDevice} native={native} />
    </>
  );
}
