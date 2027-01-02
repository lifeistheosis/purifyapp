"use client";

import { useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

import { BackCloses } from "@/components/community/BackCloses";
import { SayContext, SignInAskContext } from "@/components/community/feed/contexts";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { pressPutsAway } from "@/components/nav/bell/panelHands";
import { Candle } from "@/components/ui/icons/Candle";
import { cn } from "@/lib/cn";
import { useResponses } from "@/lib/community/marks";
import {
  RESPONSE_KEYS,
  RESPONSE_KINDS,
  TRAY_GAP,
  answered,
  trayPlace,
  type ResponseCounts,
  type ResponseKind,
  type TrayPlace,
} from "@/lib/community/responses";
import { useGoesSoftly } from "@/lib/ui/goesSoftly";
import { visibleBand } from "@/lib/ui/readingPlace";

/**
 * Amen, Praying, Glory to God, beside the like (lib/community/responses.ts).
 *
 * 1.8, the owner's pick of r3-30, A, "a tray over the row", with the lit
 * candle of r3-30b (note 80 of build 86: "it moves the whole UI when you click
 * on the guy with his hands up").
 *
 *  - The row holds one mark, the candle (components/ui/icons/Candle.tsx),
 *    quiet at rest and in the page's full ink once the reader has answered.
 *  - One tap opens a small tray above it with Amen, Praying and Glory to God,
 *    the reader's own filled. A choice, a tap anywhere else, Escape, the
 *    phone's Back or a scroll closes it. A reader may give all three, each once.
 *  - The tray is drawn at the top of the page, fixed over the candle, never
 *    inside the post, which clips what is drawn outside its box: nothing under
 *    the row moves, ever (scripts/export-walk.mjs, section 49).
 *  - No figures on prayer (his rule): no count beside the candle and none in
 *    the tray. The server still sends the totals; nothing draws them.
 *
 * Signed out the candle is there and says what it takes, as the like does, so
 * the row has the same parts for every reader.
 *
 * What was given is held in lib/community/marks.ts, by the post's id, as the
 * like is. A save that fails puts the candle back and is said in the app's own
 * line at the foot of the screen.
 */

type Props = {
  postId?: string;
  replyId?: string;
  counts: ResponseCounts;
  mine: readonly ResponseKind[];
  canRespond: boolean;
  size?: "post" | "reply";
};

/** The three to choose from, over the candle. `place` is null for the one frame it is drawn hidden to be measured. */
type Tray = { place: TrayPlace | null };

export function ResponseButtons({ postId, replyId, counts, mine, canRespond, size = "post" }: Props) {
  const { t } = useTranslate();
  const say = useContext(SayContext);
  const signIn = useContext(SignInAskContext);
  const { shown, press } = useResponses({ postId, replyId }, { counts, mine }, () => say(t("community.respondFailed")));
  const [tray, setTray] = useState<Tray | null>(null);
  const candleRef = useRef<HTMLButtonElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const trayHere = useGoesSoftly(trayRef);
  // Opened with Enter or Space: focus goes into the tray, and comes back.
  const byKeys = useRef(false);
  const trayId = useId();

  const compact = size === "reply";
  const open = tray !== null;
  const placed = tray?.place != null;

  // Where the tray goes, worked out before paint from the candle and the
  // tray's own size, so it never shows in the wrong place.
  useLayoutEffect(() => {
    if (!tray || tray.place) return;
    const candle = candleRef.current;
    const el = trayRef.current;
    if (!candle || !el) return;
    // The middle of what is drawn, at the size it is laid out: a tap can
    // still be easing the button back from its dip (tap-press), and the
    // dip scales the box the screen reports.
    const r = candle.getBoundingClientRect();
    const box = {
      left: r.left + r.width / 2 - candle.offsetWidth / 2,
      top: r.top + r.height / 2 - candle.offsetHeight / 2,
      width: candle.offsetWidth,
      height: candle.offsetHeight,
    };
    const screen = { width: document.documentElement.clientWidth, ...visibleBand() };
    setTray({ place: trayPlace(box, { width: el.offsetWidth, height: el.offsetHeight }, screen, TRAY_GAP[size]) });
  }, [tray, size]);

  // While it is up: a tap anywhere else, a scroll, a turned phone or Escape
  // puts it down. It is fixed to the screen, so it closes rather than float
  // away from its row when the page moves.
  useEffect(() => {
    if (!open) return;
    const close = () => setTray(null);
    function onDown(e: PointerEvent) {
      const target = e.target as Node;
      if (trayRef.current?.contains(target) || candleRef.current?.contains(target)) return;
      pressPutsAway(target);
      close();
    }
    function onScroll(e: Event) {
      if (trayRef.current && e.target instanceof Node && trayRef.current.contains(e.target)) return;
      close();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      const inside = trayRef.current?.contains(document.activeElement) ?? false;
      close();
      if (inside) candleRef.current?.focus({ preventScroll: true });
    }
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Opened from the keyboard, focus goes to the first of the three.
  useEffect(() => {
    if (!placed || !byKeys.current) return;
    byKeys.current = false;
    trayRef.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
  }, [placed]);

  function choose(kind: ResponseKind) {
    if (!canRespond) return;
    // A choice closes the tray. A reader on the keyboard stays on the candle.
    if (trayRef.current?.contains(document.activeElement)) candleRef.current?.focus({ preventScroll: true });
    setTray(null);
    press(kind);
  }

  const label = t("community.respondCandle");
  const lit = open || answered(shown.mine);
  const place = tray?.place ?? null;

  return (
    <>
      <button
        ref={candleRef}
        type="button"
        data-response-candle={size}
        onClick={(e) => {
          if (!canRespond) return signIn?.(postId);
          // No detail is a press of Enter or Space, not a tap or a click.
          byKeys.current = e.detail === 0;
          setTray((cur) => (cur ? null : { place: null }));
        }}
        disabled={!canRespond && !signIn}
        aria-expanded={open}
        aria-controls={open ? trayId : undefined}
        aria-label={label}
        title={canRespond ? label : t("community.signInToReact")}
        className={cn("post-act tap-press", lit && "text-ink")}
      >
        <Candle size={compact ? 19 : 22} />
      </button>
      {open ? <BackCloses onBack={() => setTray(null)} /> : null}
      {tray && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={trayHere}
              id={trayId}
              role="group"
              aria-label={t("community.respond")}
              data-response-tray={size}
              data-placed={place ? "" : undefined}
              data-below={place?.below ? "" : undefined}
              // Tabbing on past the last of the three puts it down.
              onBlur={(e) => {
                const next = e.relatedTarget as Node | null;
                if (next && !e.currentTarget.contains(next) && !candleRef.current?.contains(next)) setTray(null);
              }}
              className={cn("community-tray", !place && "invisible")}
              style={place ? ({ left: place.left, top: place.top, "--caret": `${place.caret}px` } as CSSProperties) : { left: 0, top: 0 }}
            >
              {RESPONSE_KINDS.map((k) => (
                // Where the three run wider than the screen allows (Filipino, Indonesian at 360), each gives way down
                // to its longest word and wraps the rest, so the tray stays whole.
                <button
                  key={k}
                  type="button"
                  onClick={() => choose(k)}
                  aria-pressed={shown.mine.includes(k)}
                  className="community-tray-choice tap-press"
                >
                  {t(RESPONSE_KEYS[k])}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
