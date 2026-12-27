"use client";
// The bell's rows (2.1, his word of 2026-12-18: "revamp the design so it easily shows the notifications, it shows
// it good, minimalist, clean, and in a swipeable format"; docs/plans/v2.1/notifications-revamp/).
//
//  - PinnedCards: the newest update and the newest YouTube video, side by side, each on its own picture with its
//    words under it, never on it. With no video, the update takes the whole width, as it did.
//  - FeedRow: one thing that came, on the sheet's own ground: a small round mark for its kind, one line saying what
//    happened, a quiet line with when. The house's swipe row takes it away (components/ui/SwipeRow.tsx: left, or
//    right in Arabic and Urdu; Remove on a faint ground, no red, no icon; a Remove button for the keyboard), and
//    the house's undo bar offers it back.

import Link from "next/link";

import { ClergySeal } from "@/components/community/ClergySeal";
import { KindGlyph, NoticeAppeal, NoticeLine } from "@/components/community/NotificationsInbox";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Candle } from "@/components/ui/icons/Candle";
import { Cross } from "@/components/ui/icons/Cross";
import { Gift } from "@/components/ui/icons/Gift";
import { Play } from "@/components/ui/icons/Play";
import { Tag } from "@/components/ui/icons/Tag";
import { Truck } from "@/components/ui/icons/Truck";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { ReleaseBannerPicture } from "@/components/whats-new/ReleaseBannerPicture";
import { cn } from "@/lib/cn";
import { openClergyWelcome } from "@/lib/community/clergyWelcomeOpen";
import { relativeTime } from "@/lib/community/relativeTime";
import { giftPrice } from "@/lib/gifts/season";
import { dateLocale } from "@/lib/i18n/deviceDates";
import type { FeedItem } from "@/lib/notifications/feed";
import { clergyLabelKey, isClergyMark, type ClergyMark } from "@/lib/profile/clergy";
import { BANNER_CARRY, bannerOf } from "@/lib/whatsNew/banner";
import { headlineKey } from "@/lib/whatsNew/highlights";

const ROW = "flex w-full items-center gap-3 py-3 pe-1 text-start";

/** What the seal says, on the row that says the reader now carries it. */
function sealOf(item: FeedItem): ClergyMark {
  return isClergyMark(item.title) ? item.title : "clergy";
}

export function Mark({ item }: { item: FeedItem }) {
  const glyph =
    item.kind === "community" && item.notice ? (
      <KindGlyph kind={item.notice.kind} />
    ) : item.kind === "update" ? (
      <Cross size={16} />
    ) : item.kind === "video" ? (
      <Play size={16} />
    ) : item.kind === "reminder" ? (
      <Candle size={17} />
    ) : item.kind === "shop" ? (
      <Tag size={17} />
    ) : item.kind === "gift" ? (
      <Gift size={17} />
    ) : item.kind === "clergy" ? (
      <ClergySeal mark={sealOf(item)} size={19} />
    ) : (
      <Truck size={17} />
    );
  return (
    <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper/[0.07] text-paper/80">
      {glyph}
    </span>
  );
}

/** What the row says first, in the reader's language. */
export function Line({ item }: { item: FeedItem }) {
  const { t, tn } = useTranslate();
  if (item.kind === "community" && item.notice) {
    if (item.notice.kind === "like" && item.gathered) {
      return (
        <>
          <span className="font-semibold">{item.gathered.first}</span> {tn("notifications.likedOthers", item.gathered.others)}
        </>
      );
    }
    return <NoticeLine n={item.notice} />;
  }
  if (item.kind === "update") return <>{t("notifications.updateLine", { version: item.detail ?? "" })}</>;
  if (item.kind === "video") return <>{item.title}</>;
  if (item.kind === "reminder") return <>{t(item.title === "evening" ? "notifications.reminderEvening" : "notifications.reminderMorning")}</>;
  if (item.kind === "shop") return <>{t("notifications.newPiece", { name: item.title ?? "" })}</>;
  if (item.kind === "gift") return <>{t("giveGift.eyebrowChristmas")}</>;
  if (item.kind === "clergy") return <>{t("clergy.welcome.notice")}</>;
  return <>{item.title}</>;
}

/** What was said, or what it is: the words after the time. */
export function useAfter(item: FeedItem): string | null {
  const { t, locale } = useTranslate();
  return item.kind === "community"
    ? item.notice?.excerpt ?? null
    : item.kind === "update"
      ? item.title ?? null
      : item.kind === "video"
        ? t("notifications.videoOn")
        : item.kind === "order"
          ? item.detail ?? null
          : item.kind === "gift"
            ? t("giveGift.give", { price: giftPrice(dateLocale(locale)) })
            : item.kind === "clergy"
              ? t(clergyLabelKey(sealOf(item)))
              : null;
}

/** The quiet line: when, then what was said or what it is. */
function Quiet({ item }: { item: FeedItem }) {
  const { locale } = useTranslate();
  const when = relativeTime(item.at, locale);
  const after = useAfter(item);
  return (
    <span className="mt-0.5 block truncate font-sans text-caption text-paper/50">
      {when}
      {after ? (
        <>
          {" · "}
          {item.kind === "community" ? <span className="font-serif italic">{after}</span> : after}
        </>
      ) : null}
    </span>
  );
}

export function FeedRow({ item, onOpen, onRemove }: { item: FeedItem; onOpen: () => void; onRemove: () => void }) {
  const { t } = useTranslate();
  const body = (
    <>
      <Mark item={item} />
      <span className="min-w-0 flex-1">
        <span className={cn("block font-sans text-detail leading-snug", item.fresh ? "text-paper" : "text-paper/70")}>
          <Line item={item} />
        </span>
        <Quiet item={item} />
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
    <SwipeRow onRemove={onRemove} removeLabel={t("common.remove")} className="border-t border-paper/[0.06] first:border-t-0">
      {item.kind === "clergy" ? (
        // No page of its own: it opens the welcome again, over whatever page the bell was on.
        <button
          type="button"
          onClick={() => {
            onOpen();
            openClergyWelcome();
          }}
          className={cn(ROW, "active:opacity-80")}
        >
          {body}
        </button>
      ) : item.href ? (
        external ? (
          <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={onOpen} className={cn(ROW, "active:opacity-80")}>
            {body}
          </a>
        ) : (
          <Link href={item.href} onClick={onOpen} className={cn(ROW, "active:opacity-80")}>
            {body}
          </Link>
        )
      ) : (
        <div className={ROW}>{body}</div>
      )}
    </SwipeRow>
  );
}

function PinnedCard({
  item,
  eyebrow,
  title,
  onOpen,
  update,
}: {
  item: FeedItem;
  eyebrow: string;
  title: string;
  onOpen: () => void;
  update?: boolean;
}) {
  const banner = update ? bannerOf() : null;
  const picture =
    banner ? (
      <ReleaseBannerPicture banner={banner} carry={{ from: BANNER_CARRY }} />
    ) : item.picture ? (
      <span className="relative block aspect-[16/9] w-full overflow-hidden bg-night-soft">
        <img src={item.picture.src} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <span aria-hidden className="absolute bottom-2 start-2 grid h-7 w-7 place-items-center rounded-full bg-night/80 text-paper">
          <Play size={13} />
        </span>
      </span>
    ) : null;
  const words = (
    <>
      <span className="dark-island block">{picture}</span>
      <span className="block px-3 pb-3 pt-2.5">
        <span className="block font-sans text-caption text-paper/55">{eyebrow}</span>
        <span className={cn("mt-0.5 line-clamp-2 block font-sans text-detail font-semibold leading-snug", item.fresh ? "text-paper" : "text-paper/75")}>{title}</span>
      </span>
    </>
  );
  const look = "block min-h-11 overflow-hidden rounded-2xl border border-paper/10 bg-paper/[0.03] transition-colors active:bg-paper/[0.06]";
  return item.href?.startsWith("https://") ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={onOpen} className={look}>
      {words}
    </a>
  ) : (
    <Link href={item.href ?? "/whats-new"} onClick={onOpen} className={look}>
      {words}
    </Link>
  );
}

export function PinnedCards({ update, video, onOpen }: { update: FeedItem | null; video: FeedItem | null; onOpen: () => void }) {
  const { t } = useTranslate();
  if (!update && !video) return null;
  const headline = headlineKey(update?.detail ?? "");
  return (
    <div className={cn("grid gap-3", update && video ? "grid-cols-2" : "grid-cols-1")}>
      {update ? <PinnedCard item={update} update eyebrow={t("notifications.updateLine", { version: update.detail ?? "" })} title={headline ? t(headline) : (update.title ?? "")} onOpen={onOpen} /> : null}
      {video ? <PinnedCard item={video} eyebrow={t("notifications.newVideo")} title={video.title ?? ""} onOpen={onOpen} /> : null}
    </div>
  );
}
