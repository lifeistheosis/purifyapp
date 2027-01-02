"use client";

// The end of Purify 2026 Wrapped (N85): all of it as a film of their own. The phone makes it while they look on
// (lib/wrapped/film/make.ts), and it goes nowhere by itself. Then it plays in its window as often as they like, and a tap
// opens it over the whole screen. Shared or saved, either one, and the look of 2026 is theirs.

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Medal } from "@/components/community/profile/ProfileBadges";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { Play as PlayIcon } from "@/components/ui/icons/Play";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { saveFile, shareFile } from "@/lib/share/shareImage";
import { isSlowDevice } from "@/lib/ui/deviceSpeed";
import { useEscape } from "@/lib/ui/escape";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { haptic } from "@/lib/ui/motion";
import { stoneColors } from "@/lib/wrapped/colors";
import type { Made } from "@/lib/wrapped/film/make";
import { FILM, filmOf } from "@/lib/wrapped/film/plan";
import { useStandsStill } from "@/lib/wrapped/motion";
import type { Hand } from "@/lib/wrapped/stones/pictures";
import type { Scene } from "@/lib/wrapped/story";

/** What it is called on their phone. */
const FILE = "purify-2026-wrapped";
const KINDS = { film: [".mp4", "video/mp4"], picture: [".jpg", "image/jpeg"] } as const;
/** The word on the button is read, and then the story goes on. */
const READ_MS = 800;

type From = { hand: Hand; wall: HTMLElement };
/** Where the window is from the middle of the screen, and how large against the film when it fills it. */
type Grows = { dx: number; dy: number; s: number };

type Props = {
  /** Their story as it is told, without what comes after the film. Null until there is one. */
  story: readonly Scene[] | null;
  /** The look of 2026 was theirs before. */
  had: boolean;
  /** It has gone to another app, or into their gallery. */
  onOut: () => void;
  /** This phone can make neither a film nor a picture of it. */
  onNone: () => void;
};

export function useWrappedFilm({ story, had, onOut, onNone }: Props): { begin: (from: From) => void; makes: boolean; picture: boolean; over: ReactNode; end: ReactNode } {
  const { t } = useTranslate();
  const still = useStandsStill();
  const [from, setFrom] = useState<From | null>(null);
  const [counted, setCounted] = useState(false);
  const ask = useMemo(() => from && story && { ...from, story, counted }, [from, story, counted]);
  const [got, setGot] = useState<{ ask: object; made: Made | null; url: string } | null>(null);
  const there = ask && got?.ask === ask ? got : null;
  // The small pictures of it, as they come. They are drawn past React, on a canvas that stays when its window goes.
  const [looks] = useState(() => Object.assign(document.createElement("canvas"), { width: FILM.w, height: FILM.h }));
  const bar = useRef<HTMLDivElement>(null);
  const aside = useRef<HTMLSpanElement>(null);

  const has = useEffectEvent((asked: object, made: Made | null, url: string) => {
    setGot({ ask: asked, made, url });
    if (!made) onNone();
  });
  const sign = t("wrappedNew.name");
  useEffect(() => {
    if (!ask || !aside.current) return;
    let gone = false;
    let url = "";
    let first: ImageBitmap | null = null;
    const draw = (look: ImageBitmap) => looks.getContext("2d")?.drawImage(look, 0, 0, looks.width, looks.height);
    const [own, other] = [getComputedStyle(ask.wall), getComputedStyle(aside.current)];
    const medals = new Map([...aside.current.querySelectorAll<SVGSVGElement>("svg[data-medal]")].map((svg) => [svg.dataset.medal, svg]));
    void import("@/lib/wrapped/film/make")
      .then(({ make }) =>
        make({
          film: filmOf(ask.story, ask),
          page: {
            colors: stoneColors(ask.wall),
            ink: own.color,
            quiet: other.color,
            sans: own.fontFamily,
            serif: other.fontFamily,
            right: document.documentElement.dir === "rtl",
            sign,
            hand: ask.hand,
            medal: (id) => medals.get(id) ?? null,
          },
          slow: isSlowDevice(),
          stopped: () => gone,
          tell: (share, look) => {
            const track = bar.current;
            track?.setAttribute("aria-valuenow", String(Math.round(share * 100)));
            track?.style.setProperty("--share", String(share));
            if (!look) return;
            // Where nothing is to move, its first picture stands there.
            if (!first || !still) draw(look);
            if (first) look.close();
            else first = look;
          },
        }),
      )
      .catch(() => null)
      .then((made) => {
        if (first && !gone) draw(first);
        first?.close();
        if (gone) return;
        if (made) url = URL.createObjectURL(made.file);
        has(ask, made, url);
      });
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [ask, looks, sign, still]);

  const [plays, setPlays] = useState(!still);
  const [large, setLarge] = useState<Grows | null>(null);
  const [busy, setBusy] = useState<"share" | "save" | null>(null);
  const [saved, setSaved] = useState<Made | null>(null);
  const [wrong, setWrong] = useState<{ made: Made; line: string } | null>(null);
  const made = there?.made ?? null;
  const open = (e: HTMLElement) => {
    const box = e.getBoundingClientRect();
    const { clientWidth: w, clientHeight: h } = from!.wall;
    setLarge({ dx: box.x + box.width / 2 - w / 2, dy: box.y + box.height / 2 - h / 2, s: box.width / Math.min(w, (h * 9) / 16) });
    setPlays(true);
  };
  const go = async (by: "share" | "save") => {
    if (!made || busy) return;
    const [end, type] = KINDS[made.kind];
    setBusy(by);
    setWrong(null);
    const went = await (by === "share" ? shareFile(made.file, FILE + end, "", type) : saveFile(made.file, FILE + end, type));
    setBusy(null);
    if (went === "saved") setSaved(made);
    if (went === "full") setWrong({ made, line: "bible.downloads.failedSpace" });
    if (went === "failed") setWrong({ made, line: by === "save" ? "email.prefs.error" : "together.failed" });
    if (went !== "saved" && went !== "shared") return;
    haptic("medium");
    window.setTimeout(onOut, READ_MS);
  };

  const medals = useMemo(() => [...new Set(story?.flatMap((s) => s.beats.flatMap((b) => (b.over ?? []).flatMap((o) => (o.kind === "medal" ? [o.id] : [])))))], [story]);
  // Their days, their prayers and what they gave are in it once they say so.
  const numbers = !!story?.some((s) => s.beats.some((b) => b.film && (b.hidden || b.film.counted)));
  const told = wrong?.made === made ? wrong : null;
  const lines = [t("wrappedNew.film.making"), had ? t("wrappedNew.film.made") : t("wrappedNew.film.line", { look: t("wrappedNew.look.name") }), told ? t(told.line) : ""];
  const now = told ? 2 : there ? 1 : 0;
  return {
    begin: useCallback((place: From) => setFrom((was) => was ?? place), []),
    makes: !!ask && !there,
    picture: made?.kind === "picture",
    over: (
      <>
        {/* What the film needs of the page, and the page does not show here: the badges, the quiet ink, the letters of its verse. */}
        <span ref={aside} hidden style={{ color: "var(--quiet)", fontFamily: "var(--font-serif)" }}>
          {medals.map((id) => (
            <Medal key={id} id={id} />
          ))}
        </span>
        <button type="button" className="wrapped-window" aria-label={t("shop.videoFullScreen")} disabled={!made} onClick={(e) => open(e.currentTarget)}>
          <Sheet canvas={looks} />
          {made && there && !large ? <Shown made={made} url={there.url} plays={plays} onPlays={setPlays} /> : null}
        </button>
        {there ? null : (
          <div ref={bar} className="wrapped-made ui-track" role="progressbar" aria-label={t("wrappedNew.film.making")} aria-valuemin={0} aria-valuemax={100}>
            <i>
              <b />
            </i>
          </div>
        )}
        {large && made && there && from
          ? createPortal(<Large made={made} url={there.url} grows={large} still={still} plays={plays} onPlays={setPlays} onClose={() => setLarge(null)} />, from.wall)
          : null}
      </>
    ),
    end: (
      <>
        <div className="wrapped-lines">
          {lines.map((line, i) => (
            <p key={i} className="wrapped-line" data-wrong={i === 2 || undefined} aria-hidden={i !== now || undefined}>
              {line}
            </p>
          ))}
        </div>
        {numbers ? (
          <button type="button" role="switch" aria-checked={counted} className="wrapped-choice" disabled={!!busy} onClick={() => setCounted((on) => !on)}>
            {t("wrappedNew.film.numbers")}
            <span aria-hidden data-on={counted || undefined} className="ui-switch" />
          </button>
        ) : null}
        <div className="wrapped-out">
          <button type="button" className="ui-full" disabled={!made} aria-busy={busy === "share" || undefined} onClick={() => void go("share")}>
            {t("common.share")}
          </button>
          <button type="button" className="ui-quiet" disabled={!made} aria-busy={busy === "save" || undefined} onClick={() => void go("save")}>
            {t(made && saved === made ? "common.saved" : "common.save")}
          </button>
        </div>
      </>
    ),
  };
}

/** A canvas that is not React's own, in its place. */
function Sheet({ canvas }: { canvas: HTMLCanvasElement }) {
  return <span ref={useCallback((el: HTMLSpanElement | null) => el?.append(canvas), [canvas])} aria-hidden="true" />;
}

type ShownProps = { made: Made; url: string; plays: boolean; onPlays: (on: boolean) => void; /** How large the sign is that says it waits. */ sign?: number };

/** The film, round and round, without a sound; or the picture, where this phone could make no film. */
function Shown({ made, url, plays, onPlays, sign = 20 }: ShownProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [there, setThere] = useState(false);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!plays) return v.pause();
    // A phone that saves its strength plays nothing by itself: then it waits for a tap.
    const play = () => document.hidden || v.play().catch((e: Error) => e.name === "NotAllowedError" && onPlays(false));
    void play();
    // It stood still while another app lay over this one.
    document.addEventListener("visibilitychange", play);
    return () => document.removeEventListener("visibilitychange", play);
  }, [plays, onPlays]);
  if (made.kind === "picture")
    // The reader's own file, on this phone: next/image has no part in it.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" draggable={false} />;
  return (
    <>
      <video ref={video} src={url} muted playsInline loop preload="auto" data-there={there || undefined} onLoadedData={() => setThere(true)} onPlaying={() => setThere(true)} />
      {plays ? null : (
        <span className="ui-icon" data-over="" aria-hidden="true">
          <PlayIcon size={sign} centered />
        </span>
      )}
    </>
  );
}

/** The film over the whole screen. It grows out of its window, and goes back into it. */
function Large({ grows, still, onClose, ...shown }: ShownProps & { grows: Grows; still: boolean; onClose: () => void }) {
  const { t } = useTranslate();
  const here = useRef<HTMLDivElement>(null);
  const [goes, setGoes] = useState(false);
  const close = useCallback(() => (still ? onClose() : setGoes(true)), [still, onClose]);
  useEscape(true, close);
  useAndroidBack(true, close);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const el = here.current!;
    focusablesIn(el)[0]?.focus({ preventScroll: true });
    // The keys are its own while it is there. Escape finds its way by itself (lib/ui/escape.ts).
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return;
      e.stopPropagation();
      if (e.key !== "Tab") return;
      e.preventDefault();
      const stops = focusablesIn(el);
      stops[nextIndex(stops.length, stops.indexOf(document.activeElement as HTMLElement), e.shiftKey)]?.focus();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      back?.focus({ preventScroll: true });
    };
  }, []);
  const { made, plays, onPlays } = shown;
  return (
    <div
      ref={here}
      role="dialog"
      aria-modal="true"
      aria-label={t("wrappedNew.name")}
      data-own-touch=""
      data-goes={goes || undefined}
      className="wrapped-large"
      style={{ "--dx": `${grows.dx}px`, "--dy": `${grows.dy}px`, "--s": grows.s } as CSSProperties}
      onAnimationEnd={(e) => goes && e.target === e.currentTarget && onClose()}
    >
      <button type="button" className="wrapped-window" aria-label={t(plays ? "wrappedNew.stop" : "wrappedNew.goOn")} disabled={made.kind === "picture"} onClick={() => onPlays(!plays)}>
        <Shown {...shown} sign={28} />
      </button>
      <button type="button" className="ui-icon" data-over="" aria-label={t("wrappedNew.close")} onClick={close}>
        <Close size={22} />
      </button>
    </div>
  );
}
