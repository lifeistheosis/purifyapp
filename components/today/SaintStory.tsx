"use client";

// A saint's story, over the whole screen (N33; the system's "story", docs/plans/update-notes/system/system.md, 5): one
// card at a time, thin tracks at the top, a tap goes on and a tap at the start side goes back. No clock drives it: a slow
// reader is never hurried. His icon stands whole on the first card and the last, in its frame, and no word runs over it.
// Between them a card shows the kind of place it tells of: an old photograph from the shelf (lib/today/stories/scenes.ts)
// that fills the screen from the top and falls into the dark where the words begin. What the Lord, the saint and Scripture
// say is in the book's letters, what is told in the app's own, so the eye sees what is quoted; and under it stands the app's
// own line that says where it is written, and opens it there (his word of October 17, 2026). Who comes back from the book
// finds the story at the card they left.
//
// A screen that a picture fills is dark on every palette, as Now playing is (.dark-island).

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { createPortal } from "react-dom";

import { SourceLine } from "@/components/citations/SourceLine";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SayingPicture } from "@/components/today/TodaySayingCard";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Close } from "@/components/ui/icons/Close";
import { Share } from "@/components/ui/icons/Share";
import { cn } from "@/lib/cn";
import { creditLine, saintPictureCredit } from "@/lib/credits/saintPictures";
import { useTapPart } from "@/lib/errors/useTapPart";
import { avifFor, streamedUrl } from "@/lib/media/streamed";
import type { ReaderType } from "@/lib/onboarding/readerType";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { isEngraving } from "@/lib/saints/engravings";
import { sayingWith } from "@/lib/today/saying";
import type { SaintPicture } from "@/lib/today/saintFaces";
import { storyPart } from "@/lib/today/stories";
import { SCENES, type SceneWord } from "@/lib/today/stories/scenes";
import { lastWordsOf, type SaintStory as Story } from "@/lib/today/stories/words";
import { useEscape } from "@/lib/ui/escape";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { useReducedMotion } from "@/lib/ui/motion";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { useIsoLayoutEffect } from "@/lib/ui/useIsoLayoutEffect";

import "./engraved.css";
import "./story.css";

/** His words, and what is told of him, apart. */
function Voices({ text }: { text: string }) {
  // Three dots stay with the word before them, at a line's end and never at its start.
  return text.replaceAll(" ...", "\u00a0...").split(/(“[^”]*”)/).map((part, i) => (part.startsWith("“") ? <span key={i} className="story-said">{part}</span> : part));
}

/** The room under the last words, px: a card that is longer than the stage by no more than that hides nothing. */
const ROLLS = 12;

/** The card that was left to read the book it quotes, kept while the app is open. */
let left: { slug: string; at: number } | null = null;

/** His icon from the website, as AVIF and then as its JPEG; when neither can be had, or there is none, the one the app carries. */
type IconFile = { src: string; avif: string | null; carried?: true };
function filesOf(picture: SaintPicture): IconFile[] {
  if (picture.kind === "icon") return [{ src: picture.src, avif: null, carried: true }];
  const { src, avif, fallback } = picture;
  return [...(avif ? [{ src, avif }] : []), { src, avif: null }, ...(fallback ? [{ src: fallback, avif: null, carried: true as const }] : [])];
}

/**
 * The story's scenes, one over another behind the cards. Only the one being told is seen. `onHere`: it has arrived whole, so
 * it is shown in one piece and never line by line.
 */
function Scenes({ words, seen, onHere }: { words: readonly SceneWord[]; seen: SceneWord | null; onHere: (word: SceneWord) => void }) {
  return (
    <div className="story-scenes">
      {words.map((word) => {
        const src = streamedUrl(SCENES[word].file);
        return (
          <picture key={word} data-on={word === seen || undefined} style={{ "--focus": `${SCENES[word].focus}%` } as CSSProperties}>
            <source type="image/avif" srcSet={avifFor(src) ?? undefined} />
            <img
              lang="en"
              dir="ltr"
              src={src}
              alt={word === seen ? SCENES[word].alt : ""}
              title={SCENES[word].credit}
              decoding="async"
              onLoad={(e) => {
                e.currentTarget.decode().then(() => onHere(word), () => {});
              }}
            />
          </picture>
        );
      })}
    </div>
  );
}

type Opened = {
  picture: SaintPicture;
  /** His icon as the registry names it: the picture that is sent takes his face from it. */
  iconUrl?: string;
  /** Where his icon stood on Today: it grows out of its place. `carried`: with no connection the app's own small one stood there. */
  from: { box: DOMRect | null; carried: boolean };
  /** What the last card opens goes by who is reading. */
  reader: ReaderType;
  /** What comes after his story: his own Gospel, or the day's (lib/today/firstScreen.ts, `gospelAfterStory`). */
  next: { label: string; href: string; onClick?: () => void } | null;
  /** The last card was reached. */
  onRead: () => void;
  onClose: () => void;
};

/** The story of this saint, once its words are here: Today fetches them a moment before the tap, and the tap asks again. */
export function SaintStory({ slug, ...opened }: Opened & { slug: string }) {
  const story = useTapPart(storyPart(slug), true, opened.onClose);
  return story ? <Cards story={story} {...opened} /> : null;
}

function Cards({ story, picture, iconUrl, from, reader, next, onRead, onClose }: Opened & { story: Story }) {
  const { t } = useTranslate();
  const [at, setAt] = useState(() => (left?.slug === story.slug ? Math.min(left.at, story.cards.length - 1) : 0));
  const [making, setMaking] = useState(false);
  const [here, setHere] = useState<readonly SceneWord[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const icon = useRef<HTMLSpanElement>(null);
  // The app's own small icon stands in another shape here than on Today: it comes with the screen, and does not grow.
  const was = useRef<DOMRect | null>(from.carried ? null : from.box);
  const still = useReducedMotion();
  const files = filesOf(picture);
  const [tried, setTried] = useState(from.carried ? files.length - 1 : 0);
  const file = files[tried];
  const last = story.cards.length - 1;
  const card = story.cards[at];
  // A card that is one quotation and nothing else stands alone: no icon, larger letters.
  const alone = /^“[^”]*”$/.test(card.text);
  // A saint of whom little is known may have one card alone: it is the end as well.
  const kind = at === last ? "end" : at === 0 ? "cover" : alone ? "alone" : "told";
  // A scene is asked for two cards ahead: it is there when its card comes, and who leaves early has not fetched the rest.
  const [far, setFar] = useState(at);
  if (at > far) setFar(at);
  const scenes = useMemo(() => [...new Set(story.cards.slice(0, far + 3).flatMap((c) => c.scene ?? []))], [story, far]);
  // Until its picture has arrived, and with no signal, his icon stands in the scene's place.
  const scene = card.scene && here.includes(card.scene) ? card.scene : null;
  // A picture whose licence asks that its maker be named says so where it stands large, once.
  const credit = at === 0 ? saintPictureCredit(file?.src) : null;
  const door = story.doors[reader];
  // The words it leaves with the reader, to send as a picture: whole where the app's own checked sayings have them, else as
  // they stand on the card, with whose they are and where they are written.
  const sent = useMemo(() => {
    const words = lastWordsOf(story);
    const known = words ? sayingWith(story.slug, words) : null;
    if (known) return { saying: known };
    const { cite, shown, by } = story.cards[story.cards.length - 1];
    return words && cite ? { saying: { text: words.slice(1, -1), attribution: by ?? "", cite, shown }, saint: { slug: story.slug, iconUrl } } : null;
  }, [story, iconUrl]);
  const go = (by: 1 | -1) => setAt((n) => Math.min(last, Math.max(0, n + by)));

  useEscape(!making, onClose);
  useAndroidBack(!making, onClose);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    left = null;
    setOverlayOpen(true);
    lockBodyScroll();
    root.current?.focus({ preventScroll: true });
    return () => {
      setOverlayOpen(false);
      unlockBodyScroll();
      back?.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (at === last) onRead();
  }, [at, last, onRead]);

  // The keyboard: the arrows turn the cards, and Tab stays inside the story.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const by = (e.key === "ArrowRight") === (document.documentElement.dir !== "rtl") ? 1 : -1;
        setAt((n) => Math.min(last, Math.max(0, n + by)));
      }
      if (e.key === "Tab" && root.current) {
        const stops = focusablesIn(root.current);
        e.preventDefault();
        stops[nextIndex(stops.length, stops.indexOf(document.activeElement as HTMLElement), e.shiftKey)]?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [last]);

  // A card opens at its head, however far the one before it was rolled. And where its words are longer than their room (large
  // letters on a low phone) its edge says so: they fade into the side where more of them waits.
  useIsoLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    el.scrollTop = 0;
    const look = () => {
      el.toggleAttribute("data-above", el.scrollTop > ROLLS);
      el.toggleAttribute("data-below", el.scrollHeight - el.clientHeight - el.scrollTop > ROLLS);
    };
    look();
    el.addEventListener("scroll", look, { passive: true });
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(look);
    for (const part of [el, ...el.children]) sizes?.observe(part);
    return () => {
      el.removeEventListener("scroll", look);
      sizes?.disconnect();
    };
  }, [at]);

  // The icon goes from one place to its next in one movement: out of Today, and then to its smaller place.
  useIsoLayoutEffect(() => {
    const el = icon.current;
    const now = el && el.offsetParent !== null ? el.getBoundingClientRect() : null;
    const before = was.current;
    was.current = now;
    if (!el || !now || !before || still || (Math.abs(before.width - now.width) < 1 && Math.abs(before.top - now.top) < 1)) return;
    el.animate(
      // Its corner is its origin by the style sheet: an origin named here would take the movement off the phone's chip.
      [{ transform: `translate(${before.left - now.left}px, ${before.top - now.top}px) scale(${before.width / now.width})` }, { transform: "none" }],
      { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [at, still]);

  const tap = (e: MouseEvent<HTMLElement>) => {
    const on = e.target as Element;
    if (on.closest("button")) return;
    // The line under a quotation, and the maker's under a picture: what it names opens in the story's place.
    if (on.closest("a")) {
      left = { slug: story.slug, at };
      onClose();
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    const share = (e.clientX - box.left) / box.width;
    go((document.documentElement.dir === "rtl" ? 1 - share : share) < 0.3 ? -1 : 1);
  };

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={story.cards[0].title}
      tabIndex={-1}
      data-card={kind}
      data-scene={scene ?? undefined}
      data-made={credit ? "" : undefined}
      className="story dark-island"
    >
      <Scenes words={scenes} seen={scene} onHere={(word) => setHere((was) => [...was, word])} />
      <div className="story-top">
        <div role="img" aria-label={`${at + 1} / ${story.cards.length}`} className="ui-track">
          {story.cards.map((_, i) => (
            <i key={i} data-on={i <= at || undefined} />
          ))}
        </div>
        <button type="button" aria-label={t("common.close")} onClick={onClose} className="ui-icon story-close">
          <Close size={22} />
        </button>
      </div>
      {/* The stage answers a tap anywhere, as every story does; the two buttons after it say the same to a keyboard and a screen reader. */}
      <div ref={stage} role="presentation" className="story-stage" onClick={tap}>
        <span ref={icon} data-carried={file?.carried} className={cn("story-icon", file && !file.carried && isEngraving(file.src) && "engraved")}>
          {file ? (
            <picture key={tried}>
              {file.avif ? <source type="image/avif" srcSet={file.avif} /> : null}
              <img
                src={file.src}
                alt={at === 0 ? t("todayNew.storyIcon", { name: story.cards[0].title ?? "" }) : ""}
                decoding="async"
                onError={() => setTried((n) => n + 1)}
              />
            </picture>
          ) : null}
        </span>
        <div key={at} aria-live="polite" lang="en" dir="ltr" className="story-words">
          {card.title ? <h2 className="story-title">{card.title}</h2> : null}
          {card.day ? <p className="story-quiet">{card.day}</p> : null}
          <p className="story-text" data-long={card.text.length > 120 || undefined}>
            <Voices text={card.text} />
          </p>
          {card.gloss ? <p className="story-quiet">{card.gloss}</p> : null}
          {card.shown ? (
            <p className="story-cite">
              <SourceLine cite={card.shown} />
            </p>
          ) : null}
        </div>
      </div>
      {/* Its foot answers as the stage does, and the words that say to tap with it: on the last card alone it holds buttons. */}
      <div role="presentation" className="story-foot" onClick={kind === "end" ? undefined : tap}>
        {kind === "cover" ? <p className="story-quiet">{t("todayNew.tap")}</p> : null}
        {credit ? (
          <p className="story-made">
            <Link href="/credits" prefetch={false} onClick={kind === "end" ? onClose : undefined}>
              <span>{creditLine(credit, t)}</span>
            </Link>
          </p>
        ) : null}
        {scene ? (
          <p lang="en" dir="ltr" className="story-source">
            {SCENES[scene].line}
          </p>
        ) : null}
        {kind === "end" ? (
          <>
            <Link href={door.href} onClick={onClose} className="ui-full tap-press">
              {door.label}
            </Link>
            <div className="story-after">
              {next ? (
                <Link
                  href={next.href}
                  onClick={() => {
                    next.onClick?.();
                    onClose();
                  }}
                  className="story-next tap-press"
                >
                  {next.label}
                  <ChevronRight size={17} aria-hidden className="rtl:-scale-x-100" />
                </Link>
              ) : null}
              {sent ? (
                <button type="button" aria-label={t("today.verse.shareAsPicture")} aria-haspopup="dialog" onClick={() => setMaking(true)} className="ui-icon story-share">
                  <Share size={21} />
                </button>
              ) : null}
            </div>
          </>
        ) : null}
        <button type="button" onClick={() => go(-1)} disabled={at === 0} className="story-step">
          {t("common.back")}
        </button>
        <button type="button" onClick={() => go(1)} disabled={at === last} className="story-step">
          {t("common.next")}
        </button>
      </div>
      {making && sent ? <SayingPicture {...sent} onClose={() => setMaking(false)} /> : null}
    </div>,
    document.body,
  );
}
