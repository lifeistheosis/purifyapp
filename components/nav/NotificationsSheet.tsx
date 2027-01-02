"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

import { InboxHeading as Heading } from "@/components/community/NotificationsInbox";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { BellPanel, DAY_KEYS, useComputerWide } from "@/components/nav/bell/BellPanel";
import { FeedRow, PinnedCards } from "@/components/nav/bell/BellRows";
import { DownloadsSection } from "@/components/nav/DownloadsSection";
import { Sheet } from "@/components/ui/Sheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { UndoBar } from "@/components/ui/UndoBar";
import { clergyItems } from "@/lib/community/clergyNews";
import { inboxReadFor, useInbox, type CommunityNotification } from "@/lib/community/inbox";
import { campaignNoticeHref, notificationTarget } from "@/lib/community/notificationTarget";
import { postHref } from "@/lib/community/postAddress";
import { buildFeed, gatherLikes, type FeedItem } from "@/lib/notifications/feed";
import { useKeptNotifications } from "@/lib/notifications/kept";
import type { OrderNotice } from "@/lib/notifications/orders";
import { removeFromBell, restoreToBell, useRemovedKeys } from "@/lib/notifications/removed";
import { giftItems, pieceItems, releaseItems, reminderItems, useNewPieces, useVideos, videoItems } from "@/lib/notifications/sources";
import { useIsNative } from "@/lib/platform/native";
import { useUndo } from "@/lib/ui/useUndo";

const NO_KEYS: ReadonlySet<string> = new Set();

/** Where a community row opens: the person, or what was said. Chat opens either on load. */
function hrefOf(n: CommunityNotification): string | null {
  // A notice about a prayer campaign: the campaign's own pages.
  const campaign = campaignNoticeHref(n);
  if (campaign) return campaign;
  const target = notificationTarget(n);
  if (target.kind === "profile") return `/community#@${target.handle}`;
  if (target.kind === "post") return postHref(target.postId, target.replyId);
  return null;
}

/**
 * The bell's sheet, from the phone tab bar (NotificationsButton) and the website's top bar, where from 768 wide the
 * same list stands in a panel that hangs from the bell (./bell/BellPanel.tsx, note 67): one list of
 * everything that came, with its history (2.1, his word of 2026-12-18: "I wanted to show the actual history and I
 * want it to be easily swipeable"; docs/plans/v2.1/notifications-revamp/).
 *
 *  - Pinned: the newest update and the newest YouTube video, side by side. The update before leaves the pin for
 *    the list on its own date ("when we move to version 2.1, the version 2.0 gets unpinned and it gets put down on
 *    the list").
 *  - Then, while there is one, every download on this phone with its state (DownloadsSection): a live tool, not a
 *    history.
 *  - Then everything else, newest first, under its day: other readers (replies, likes gathered, shares, follows,
 *    prayers), the reader's orders, today's prayer reminders, new pieces in the shop, past updates and videos,
 *    the clergy seal once the team gives it (lib/community/clergyNews.ts),
 *    and what Purify's moderators sent about the reader's own posts. Never Purify's own community posts (his word).
 *  - Each row swipes away (components/ui/SwipeRow.tsx), with Undo over the sheet; what was removed stays removed
 *    (lib/notifications/removed.ts).
 *
 * Rows that came in since the reader last looked are written brighter. No dot, and no count: the sheet is already
 * the place the reader chose to look.
 */
export function NotificationsSheet({
  open,
  onClose,
  signedIn,
  account = null,
  fresh,
  whatsNewFresh,
  freshDownloads = NO_KEYS,
  orders = [],
  freshOrders = NO_KEYS,
  desktop = false,
}: {
  /** Opened from the computer's top bar (components/nav/AppNav.tsx): the sheet shows on a wide screen too. */
  desktop?: boolean;
  open: boolean;
  onClose: () => void;
  /** Read from the device as the sheet opened (there is no inbox without an account). */
  signedIn: boolean;
  /**
   * The account signed in as the sheet opened. The inbox is shown only once it has been read for
   * this account (lib/community/inbox.ts, inboxReadFor); until then its rows stand as the skeleton,
   * never as an empty list (build 108 note 6).
   */
  account?: string | null;
  /** The rows that were unread as the sheet opened. Opening marks them read. */
  fresh: ReadonlySet<string>;
  /** Whether this release's notes were new to the device as the sheet opened. */
  whatsNewFresh: boolean;
  /** The downloads whose end was new as the sheet opened. */
  freshDownloads?: ReadonlySet<string>;
  /** The reader's orders as the bell shows them (lib/notifications/orders.ts). */
  orders?: readonly OrderNotice[];
  /** The orders whose word was new as the sheet opened. */
  freshOrders?: ReadonlySet<string>;
}) {
  const { t, tn } = useTranslate();
  const pathname = usePathname() ?? "/";
  const inbox = useInbox();
  // Read for the reader now signed in, or still the skeleton (inboxReadFor).
  const ready = signedIn && inboxReadFor(inbox, account);
  const removed = useRemovedKeys();
  const kept = useKeptNotifications();
  const videos = useVideos();
  const pieces = useNewPieces();
  const native = useIsNative();
  const { entry, offer, undo } = useUndo();
  // The website on a wide screen: a panel that hangs from the bell. The apps keep the sheet, on a tablet too.
  const wide = useComputerWide() && desktop && !native;

  const feed = useMemo(() => {
    const now = new Date();
    const releases = releaseItems(whatsNewFresh);
    const shown = videoItems(videos, null);
    const community = ready
      ? gatherLikes(
          inbox.notifications.map<FeedItem>((n) => ({
            key: `community:${n.id}`,
            kind: "community",
            at: n.created_at,
            href: hrefOf(n),
            fresh: fresh.has(n.id) || !n.read_at,
            notice: n,
          })),
        )
      : [];
    const bought = (signedIn ? orders : []).map<FeedItem>((o) => ({
      key: `order:${o.id}`,
      kind: "order",
      at: o.at,
      href: o.href,
      fresh: freshOrders.has(o.id),
      title: o.more ? `${o.first} ${tn("shop.andMore", o.more)}` : o.first,
      detail: t(o.statusKey),
    }));
    return buildFeed({
      pinned: [releases.pinned, shown.pinned],
      items: [
        ...releases.past,
        ...shown.past,
        ...community,
        ...bought,
        ...reminderItems(kept, now),
        ...pieceItems(pieces, native, null),
        ...giftItems(now, native),
        ...clergyItems(ready ? inbox.clergy : null, account),
      ],
      removed,
      now,
    });
  }, [whatsNewFresh, videos, ready, inbox.notifications, inbox.clergy, account, fresh, signedIn, orders, freshOrders, kept, pieces, native, removed, t, tn]);

  const update = feed.pinned.find((p) => p.kind === "update") ?? null;
  const video = feed.pinned.find((p) => p.kind === "video") ?? null;

  function remove(item: FeedItem) {
    removeFromBell(item.key);
    offer({ label: t("notifications.removed"), restore: () => restoreToBell(item.key) });
  }

  const signIn = signedIn ? null : (
    <div className="px-1 pt-1" data-bell="sign-in">
      <p className="font-sans text-detail leading-snug text-quiet">{t("notifications.signInForReaders")}</p>
      <Link
        href={`/signin?next=${pathname}`}
        onClick={onClose}
        className="inline-flex min-h-11 min-w-11 items-center font-sans text-detail font-semibold text-ink"
      >
        {t("common.signIn")}
      </Link>
    </div>
  );

  // On a phone, in the apps, and wherever the room is narrow, the bell is a sheet; else a panel (note 67).
  if (!wide) {
    return (
      <>
        <Sheet open={open} onClose={onClose} title={t("settings.notifications")} bodyClassName="pt-1" desktop={desktop}>
          {update || video ? (
            <section className="mb-6" data-bell="pinned">
              <Heading>{t("notifications.pinned")}</Heading>
              <PinnedCards update={update} video={video} onOpen={onClose} />
            </section>
          ) : null}
          <DownloadsSection fresh={freshDownloads} />
          {feed.days.map(({ day, items }) => (
            <section key={day} className="mb-5" data-bell-day={day}>
              <Heading>{t(DAY_KEYS[day])}</Heading>
              <ul>
                {items.map((item) => (
                  <FeedRow key={item.key} item={item} onOpen={onClose} onRemove={() => remove(item)} />
                ))}
              </ul>
            </section>
          ))}
          {signIn ? (
            signIn
          ) : !ready ? (
            <ul aria-hidden>
              {[0, 1].map((i) => (
                <li key={i} className={i > 0 ? "border-t border-line py-3" : "py-3"}>
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="mt-2 h-3 w-1/3" weight="faint" />
                </li>
              ))}
            </ul>
          ) : feed.days.length === 0 ? (
            <p className="px-1 py-3 font-sans text-detail text-quiet">{t("notifications.caughtUp")}</p>
          ) : null}
        </Sheet>
        <UndoBar entry={entry} onUndo={undo} overSheet />
      </>
    );
  }

  return (
    <BellPanel
      open={open}
      onClose={onClose}
      update={update}
      video={video}
      days={feed.days}
      ready={ready}
      signIn={signIn}
      onRemove={remove}
      entry={entry}
      onUndo={undo}
      downloads={<DownloadsSection fresh={freshDownloads} />}
    />
  );
}
