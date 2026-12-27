"use client";
// The bell on a computer: a wide panel that hangs from it, not the phone's sheet (note 67, his word of 2026-12-26:
// "Make the notifications on desktop horizontal with its own optimized design rather than vertical").
//
//  - Side by side: what is pinned at the start, as one great picture, and what came at the end, one line each.
//  - It hangs under the bar, its edge the bar's own. The page behind stays as it is, and nothing is darkened.
//  - Where a phone writes the time under each line, a computer has the room beside it.
//  - With a pointer on a row, or the keyboard in it, the time gives way to Remove, since a mouse cannot swipe.
//  - Escape, the bell, a click beside it, another page, or the keyboard walking out of it closes it.
//
// The website's alone, from 768 wide. A phone and the apps keep the sheet (NotificationsSheet).

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

import { NoticeAppeal } from "@/components/community/NotificationsInbox";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Line, Mark, useAfter } from "@/components/nav/bell/BellRows";
import { BELL, keyScroll, pressBeside, rowAfter, walkedOut, wheelOver } from "@/components/nav/bell/panelHands";
import { Play } from "@/components/ui/icons/Play";
import { Skeleton } from "@/components/ui/Skeleton";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { cn } from "@/lib/cn";
import { openClergyWelcome } from "@/lib/community/clergyWelcomeOpen";
import { relativeTime } from "@/lib/community/relativeTime";
import type { DayKey, Feed, FeedItem } from "@/lib/notifications/feed";
import { useEscape } from "@/lib/ui/escape";
import { prefersReducedMotion } from "@/lib/ui/motion";
import type { UndoEntry } from "@/lib/ui/useUndo";
import { bannerOf, BANNER_CARRY } from "@/lib/whatsNew/banner";
import { headlineKey } from "@/lib/whatsNew/highlights";

export const DAY_KEYS: Record<DayKey, string> = {
  today: "notifications.day.today",
  yesterday: "notifications.day.yesterday",
  week: "notifications.day.week",
  earlier: "notifications.day.earlier",
};

const WIDE = "(min-width: 768px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
export const useComputerWide = () => useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => false);

const ANIM = 200;
/** Inside what it is round: the panel and a row cut what stands outside them, and the house's 2px (app/globals.css) stood there. */
const RING = "focus-visible:outline-offset-[-3px]!";
/** Over the picture, which lies on its link and covered a ring drawn by the link itself. */
const PICTURE_RING =
  "focus-visible:outline-none! after:pointer-events-none after:absolute after:inset-[3px] after:rounded-[18px] after:border-2 after:border-paper/80 after:opacity-0 focus-visible:after:opacity-100";

function Pinned({ update, video, onOpen }: { update: FeedItem | null; video: FeedItem | null; onOpen: () => void }) {
  const { t } = useTranslate();
  const banner = bannerOf();
  const headline = headlineKey(update?.detail ?? "");
  return (
    // A finger on it moves nothing behind it, as the wheel does not (panelHands.ts); two fingers still make it larger.
    <div className="dark-island flex min-h-0 flex-col bg-night-deep [touch-action:pinch-zoom]">
      {update ? (
        <Link href={update.href ?? "/whats-new"} onClick={onOpen} data-bell-picture="" className={cn("group/pin relative block min-h-0 flex-1 overflow-hidden rounded-ss-[21px]", video ? "" : "rounded-es-[21px]", PICTURE_RING)}>
          {banner ? (
            <picture data-carry={BANNER_CARRY}>
              <source type="image/avif" srcSet={banner.avif} />
              <img src={banner.webp} alt="" width={banner.width} height={banner.height} decoding="async" className="absolute inset-0 h-full w-full object-cover object-[56%_50%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/pin:scale-[1.02] motion-reduce:transition-none" />
            </picture>
          ) : null}
          <span aria-hidden data-pin-shade className="absolute inset-0" />
          <span className="absolute inset-x-0 bottom-0 block px-6 pb-6">
            <span className="block font-sans text-caption font-medium text-paper/80">{t("notifications.updateLine", { version: update.detail ?? "" })}</span>
            <span className="mt-1 block text-pretty font-sans text-body font-semibold leading-snug text-paper">{headline ? t(headline) : (update.title ?? "")}</span>
          </span>
        </Link>
      ) : null}
      {video ? (
        <a href={video.href ?? undefined} target="_blank" rel="noopener noreferrer" onClick={onOpen} className={cn("flex shrink-0 items-center gap-3.5 rounded-es-[21px] border-t border-paper/10 px-6 py-4", RING)}>
          <span className="relative block aspect-video w-[104px] shrink-0 overflow-hidden rounded-lg bg-night-soft">
            {video.picture ? <img src={video.picture.src} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover" /> : null}
            <span aria-hidden className="absolute bottom-1.5 start-1.5 rounded-full bg-night/85 p-1.5 text-paper">
              <Play size={10} />
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-sans text-caption text-paper/60">{t("notifications.newVideo")}</span>
            <span className="mt-0.5 line-clamp-2 block font-sans text-detail font-semibold leading-snug text-paper">{video.title}</span>
          </span>
        </a>
      ) : null}
    </div>
  );
}

const ROW = cn("flex w-full items-start gap-3.5 rounded-xl px-3 py-2.5 text-start", RING);

function WideRow({ item, onOpen, onRemove }: { item: FeedItem; onOpen: () => void; onRemove: () => void }) {
  const { t, locale } = useTranslate();
  const after = useAfter(item);
  const body = (
    <>
      <Mark item={item} />
      <span className="min-w-0 flex-1 self-center">
        <span className="flex items-baseline gap-6">
          {/* Whole, however long: a note that says why something was taken down says it at its end. */}
          <span className={cn("min-w-0 flex-1 [overflow-wrap:anywhere] font-sans text-[15px] leading-snug", item.fresh ? "text-paper" : "text-paper/75")}>
            <Line item={item} />
          </span>
          <span className="shrink-0 font-sans text-caption text-paper/55 transition-opacity group-hover:opacity-0 [.group:has(:focus-visible)_&]:opacity-0">{relativeTime(item.at, locale)}</span>
        </span>
        {after ? (
          // Cut at its own end, whichever way it is written: an English reply in an Arabic list lost its first words.
          <span className="mt-0.5 block pe-24 font-sans text-caption text-paper/55">
            <span dir="auto" className="block truncate text-left [html[dir=rtl]_&]:text-right">
              {after}
            </span>
          </span>
        ) : null}
        {item.notice?.kind === "removed" ? (
          <span className="mt-0.5 block font-sans text-caption text-paper/60">
            <NoticeAppeal n={item.notice} />
          </span>
        ) : null}
      </span>
    </>
  );
  const external = item.href?.startsWith("https://") ?? false;
  return (
    <SwipeRow onRemove={onRemove} removeLabel={t("common.remove")} className="rounded-xl" rowClassName="rounded-xl transition-colors group-hover:bg-night-soft [&>button]:end-1 [&>button]:min-w-11 [&>button]:rounded-lg [&>button]:bg-transparent [&>button]:px-2 [&>button]:text-end [&>button]:focus-visible:outline-offset-[-3px]! [.group:has(:focus-visible)_&>button]:opacity-100">
      {item.kind === "clergy" ? (
        <button
          type="button"
          onClick={() => {
            onOpen();
            openClergyWelcome();
          }}
          data-bell-row={item.key}
          className={ROW}
        >
          {body}
        </button>
      ) : item.href ? (
        external ? (
          <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={onOpen} data-bell-row={item.key} className={ROW}>
            {body}
          </a>
        ) : (
          <Link href={item.href} onClick={onOpen} data-bell-row={item.key} className={ROW}>
            {body}
          </Link>
        )
      ) : (
        <div className={ROW}>{body}</div>
      )}
    </SwipeRow>
  );
}

/** The foot that offers Undo. Gone with the focus in it, by its press or by its time, it says so before it goes. */
function UndoFoot({ entry, onUndo, onGone }: { entry: UndoEntry; onUndo: () => void; onGone: () => void }) {
  const { t } = useTranslate();
  const button = useRef<HTMLButtonElement>(null);
  const gone = useRef(onGone);
  useEffect(() => {
    gone.current = onGone;
  }, [onGone]);
  useLayoutEffect(() => {
    const el = button.current;
    return () => {
      if (el && document.activeElement === el) gone.current();
    };
  }, []);
  return (
    <div className="flex shrink-0 items-center justify-between border-t border-paper/10 px-7 py-1.5">
      {/* Said by the line that stands ready in the panel. */}
      <span aria-hidden className="font-sans text-detail text-paper/80">
        {entry.label}
      </span>
      <button ref={button} type="button" data-bell-undo="" onClick={onUndo} className="inline-flex min-h-11 items-center font-sans text-detail font-semibold text-paper">
        {t("common.undo")}
      </button>
    </div>
  );
}

export function BellPanel({
  open,
  onClose,
  update,
  video,
  days,
  ready,
  signIn,
  onRemove,
  entry,
  onUndo,
  downloads,
}: {
  open: boolean;
  onClose: () => void;
  update: FeedItem | null;
  video: FeedItem | null;
  days: Feed["days"];
  ready: boolean;
  /** For a reader who is not signed in: the line that says so, in place of what has not come. */
  signIn: React.ReactNode;
  onRemove: (item: FeedItem) => void;
  entry: UndoEntry | null;
  onUndo: () => void;
  downloads: React.ReactNode;
}) {
  const { t } = useTranslate();
  const ref = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  /* eslint-disable react-hooks/set-state-in-effect -- the animation's gate, a frame apart, as in AccountMenu. */
  useEffect(() => {
    if (open) {
      setMounted(true);
      const r = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(r);
    }
    // Closed from inside, the bell has the focus back, now and not after the fade: on a slow machine the panel was gone
    // by then, and the focus with it. The bell itself, since a click on a button does not focus it in Safari.
    const panel = ref.current;
    if (panel?.contains(document.activeElement)) panel.parentElement?.querySelector<HTMLElement>(BELL)?.focus({ preventScroll: true });
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), ANIM);
    return () => window.clearTimeout(timer);
  }, [open]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEscape(open, onClose);
  // Another page, by the browser's Back as well as by a link: it goes with the page it was opened on.
  const pathname = usePathname();
  const openedOn = useRef(pathname);
  useEffect(() => {
    if (openedOn.current === pathname) return;
    openedOn.current = pathname;
    if (open) onClose();
  }, [pathname, open, onClose]);
  // Opened, it takes the focus, so a keyboard and a screen reader stand in it.
  useEffect(() => {
    if (visible) ref.current?.focus({ preventScroll: true });
  }, [visible]);
  useEffect(() => {
    if (!open) return;
    return pressBeside(() => ref.current, onClose);
  }, [open, onClose]);
  // The top bar's other menus open under a passing pointer: one stands at a time, so the panel gives way.
  useEffect(() => {
    const header = open && mounted ? ref.current?.closest("header") : null;
    if (!header) return;
    const watch = new MutationObserver(() => {
      const menus = [...header.querySelectorAll("[aria-expanded]")].filter((el) => !el.matches(BELL));
      if (menus.some((el) => el.getAttribute("aria-expanded") === "true")) onClose();
    });
    watch.observe(header, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
    return () => watch.disconnect();
  }, [open, mounted, onClose]);
  // The wheel: a listener of its own, since React's cannot hold the page still.
  useEffect(() => {
    const panel = open && mounted ? ref.current : null;
    if (!panel) return;
    const turn = (e: WheelEvent) => void (list.current && wheelOver(e, list.current));
    panel.addEventListener("wheel", turn, { passive: false });
    return () => panel.removeEventListener("wheel", turn);
  }, [open, mounted]);
  // A row removed takes the focus with it: the next row has it, or the one before, or the panel. Undo is one Tab from
  // there for its five seconds, and not at the end of the list.
  const removed = useRef<string | null>(null);
  const landed = useRef<HTMLElement | null>(null);
  function removeRow(item: FeedItem) {
    const row = document.activeElement?.closest("[data-bell-list] li") ?? null;
    const next = row ? rowAfter([...(list.current?.querySelectorAll("li") ?? [])], row) : null;
    removed.current = item.key;
    onRemove(item);
    if (!row) return;
    landed.current = next?.querySelector<HTMLElement>("a, button") ?? ref.current;
    landed.current?.focus();
  }
  // Undone, the row that came back has the focus; out of time, the row it was left on.
  const undoGone = useCallback(() => {
    requestAnimationFrame(() => {
      const back = removed.current === null ? null : ref.current?.querySelector<HTMLElement>(`[data-bell-row="${CSS.escape(removed.current)}"]`);
      const row = landed.current?.isConnected ? landed.current : null;
      (back ?? row ?? ref.current)?.focus();
    });
  }, []);
  function onKeyDown(e: React.KeyboardEvent) {
    const at = document.activeElement as HTMLElement | null;
    if (e.key === "Tab" && entry) {
      const undo = ref.current?.querySelector<HTMLElement>("[data-bell-undo]");
      const row = landed.current?.isConnected ? landed.current : null;
      const rowsRemove = row?.closest("li")?.querySelector<HTMLElement>("button:last-of-type") ?? null;
      const to = !row ? null : at === row && !e.shiftKey ? undo : at === undo ? (e.shiftKey ? row : rowsRemove) : null;
      if (to) {
        e.preventDefault();
        to.focus();
      }
      return;
    }
    const el = list.current;
    const top = el && keyScroll(e, el, Boolean(at?.closest("button")));
    if (el === null || top === null) return;
    e.preventDefault();
    el.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
  if (!mounted) return null;
  const pinned = update || video;
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the keys that scroll go to its list; nothing here is pressed.
    <div
      ref={ref}
      role="dialog"
      aria-label={t("settings.notifications")}
      tabIndex={-1}
      data-bell-panel=""
      onBlur={(e) => {
        const to = e.relatedTarget as Element | null;
        if (open && walkedOut(to, e.currentTarget)) onClose();
      }}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute top-full z-50 mt-2 w-[min(960px,calc(100%-4rem))] overflow-hidden outline-none rounded-[22px] border border-paper/12 bg-night shadow-overlay",
        "end-[max(2rem,calc((100%-1240px)/2+2rem))] origin-top-right rtl:origin-top-left",
        "transition-[opacity,translate,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        visible ? "opacity-100 translate-y-0 scale-100" : "pointer-events-none opacity-0 -translate-y-1.5 scale-[0.985]",
      )}
    >
      <div className={cn("grid max-h-[min(500px,calc(100dvh-7rem))] min-h-[min(400px,calc(100dvh-7rem))] grid-rows-[minmax(0,1fr)]", pinned ? "grid-cols-[minmax(0,37fr)_minmax(0,63fr)]" : "grid-cols-1")}>
        {pinned ? <Pinned update={update} video={video} onOpen={onClose} /> : null}
        <div className="flex min-h-0 flex-col">
          <p role="heading" aria-level={2} className="shrink-0 px-7 pb-0.5 pt-6 font-sans text-[20px] font-semibold leading-tight tracking-[-0.01em] text-paper">{t("settings.notifications")}</p>
          {/* A line the keyboard comes to stands clear of the soft edge at the foot (app/globals.css, [data-bell-list]). */}
          <div ref={list} data-bell-list="" className="scrollbar-panel min-h-0 flex-1 scroll-pb-14 scroll-pt-10 overflow-y-auto overscroll-contain px-4 pb-12">
            {downloads}
            {days.map(({ day, items }) => (
              <section key={day} data-bell-day={day} className="pt-3">
                <p role="heading" aria-level={3} className="px-3 pb-1 pt-1 font-sans text-caption font-medium text-paper/55">{t(DAY_KEYS[day])}</p>
                <ul>
                  {items.map((item) => (
                    <WideRow key={item.key} item={item} onOpen={onClose} onRemove={() => removeRow(item)} />
                  ))}
                </ul>
              </section>
            ))}
            {signIn ? (
              <div className="px-2">{signIn}</div>
            ) : !ready ? (
              <div aria-hidden className="px-3 pt-4">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="mt-2 h-3 w-1/3" weight="faint" />
              </div>
            ) : days.length === 0 ? (
              <p className="px-3 py-3 font-sans text-detail text-paper/60">{t("notifications.caughtUp")}</p>
            ) : null}
          </div>
          {/* Ready before there is anything to say: a screen reader says what comes into it. */}
          <div role="status" className="sr-only">
            {entry?.label}
          </div>
          {entry ? <UndoFoot entry={entry} onUndo={onUndo} onGone={undoGone} /> : null}
        </div>
      </div>
    </div>
  );
}
