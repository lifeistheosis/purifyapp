"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { InboxHeading as Heading, NoticeAppeal, NoticeLine } from "@/components/community/NotificationsInbox";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { DownloadsSection } from "@/components/nav/DownloadsSection";
import { INDEX_LIST_LOOK } from "@/components/mobile/IndexRows";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { Cross } from "@/components/ui/icons/Cross";
import { ReleaseBannerPicture } from "@/components/whats-new/ReleaseBannerPicture";
import { Sheet } from "@/components/ui/Sheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { aboutPrayer, fromPurify, useInbox, type CommunityNotification } from "@/lib/community/inbox";
import { campaignNoticeHref, notificationTarget } from "@/lib/community/notificationTarget";
import { relativeTime } from "@/lib/community/relativeTime";
import type { OrderNotice } from "@/lib/notifications/orders";
import { BANNER_CARRY, RELEASE_BANNER } from "@/lib/whatsNew/banner";
import type { BoardMessage } from "@/lib/whatsNew/board";

/** Rows shown here; the whole inbox is in Chat. */
const SHOWN = 20;

const NO_KEYS: ReadonlySet<string> = new Set();

const ROW = "flex items-center gap-3 px-4 py-3";

/** Where a row opens: the person, or what was said. Chat opens either on load. */
function hrefOf(n: CommunityNotification): string | null {
  // A notice about a prayer campaign: the campaign's own pages.
  const campaign = campaignNoticeHref(n);
  if (campaign) return campaign;
  const target = notificationTarget(n);
  if (target.kind === "profile") return `/community#@${target.handle}`;
  if (target.kind === "post") return `/community#post-${target.postId}`;
  return null;
}

function Forward() {
  return <ChevronLeft size={16} className="shrink-0 rotate-180 text-paper/35 rtl:rotate-0" />;
}

/** One notice as a row: what happened, when, and where it opens. */
function NoticeRow({
  n,
  first,
  fresh,
  locale,
  onClose,
}: {
  n: CommunityNotification;
  first: boolean;
  fresh: ReadonlySet<string>;
  locale: string;
  onClose: () => void;
}) {
  const href = hrefOf(n);
  const isNew = fresh.has(n.id) || !n.read_at;
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className={cn("block font-sans text-detail leading-snug", isNew ? "text-paper" : "text-paper/70")}>
          <NoticeLine n={n} />
        </span>
        <span className="mt-0.5 block truncate font-sans text-caption text-paper/45">
          {relativeTime(n.created_at, locale)}
          {n.excerpt ? (
            <>
              {" · "}
              <span className="font-serif italic">{n.excerpt}</span>
            </>
          ) : null}
        </span>
        {n.kind === "removed" ? (
          <span className="mt-0.5 block font-sans text-caption text-paper/60">
            <NoticeAppeal n={n} />
          </span>
        ) : null}
      </span>
      {href ? <Forward /> : null}
    </>
  );
  return (
    <li className={first ? undefined : "border-t border-paper/[0.06]"}>
      {href ? (
        <Link href={href} onClick={onClose} className={cn(ROW, "transition-colors active:bg-paper/[0.04]")}>
          {body}
        </Link>
      ) : (
        // Nothing left to open (a row from before profiles whose
        // post is gone): said, but not offered as a link.
        <div className={ROW}>{body}</div>
      )}
    </li>
  );
}

/**
 * The bell's sheet, from the phone tab bar (NotificationsButton): what other
 * readers sent (replies, mentions, follows, prayers), then what Purify sent
 * (a post approved or taken down, with its reason, then What's new). One place
 * for both, where the bell used to open the patch notes and the inbox could
 * only be found inside Chat.
 *
 * Rows that came in since the reader last looked are written brighter. No
 * dot, and no count: the sheet is already the place the reader chose to look.
 * The inbox itself is lib/community/inbox.ts, the one store the Chat list and
 * the tab bar read too.
 *
 * Above both, while there is one, every download on this phone with its state
 * and its end (1.9, build 95 note 23; DownloadsSection): the app's own
 * notifications of what the reader asked for, which need no account.
 */
export function NotificationsSheet({
  open,
  onClose,
  signedIn,
  fresh,
  whatsNewFresh,
  freshDownloads = NO_KEYS,
  orders = [],
  freshOrders = NO_KEYS,
  board = null,
  boardFresh = false,
}: {
  open: boolean;
  onClose: () => void;
  /** Read from the device as the sheet opened (there is no inbox without an account). */
  signedIn: boolean;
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
  /** Purify's announcement: the board message, which opens What's New. */
  board?: BoardMessage | null;
  /** Whether it was new as the sheet opened. */
  boardFresh?: boolean;
}) {
  const { t, tn, locale } = useTranslate();
  const pathname = usePathname() ?? "/";
  const inbox = useInbox();
  const rows = inbox.notifications.slice(0, SHOWN);
  // What Purify's moderators sent stands under "From Purify" (lib/community/inbox.ts, fromPurify).
  // One bell for everything (2.0, his word 2026-11-28): the reader's orders,
  // prayer (Pray together), other readers, and Purify, each under its own
  // name, each thing once.
  const prayer = rows.filter(aboutPrayer);
  const fromReaders = rows.filter((n) => !fromPurify(n) && !aboutPrayer(n));
  const purifySent = signedIn && inbox.loaded ? rows.filter(fromPurify) : [];
  const shownOrders = signedIn ? orders : [];

  return (
    <Sheet open={open} onClose={onClose} title={t("settings.notifications")} bodyClassName="pt-1">
      {/* The release, pinned first (2.0, his word 2026-12-05): "One of the notifications that's going to be
          pinned at the top is going to be the new update, and everything else after". It opens What's new,
          where the tour is, and stays until the next release takes its place. */}
      <section className="mb-6" data-bell="pinned">
        <Heading>{t("notifications.pinned")}</Heading>
        <ul className={cn(INDEX_LIST_LOOK, RELEASE_BANNER && "overflow-hidden")}>
          <li>
            {/* The release's own picture over its row (2.0, docs/plans/v2.0/update-images.md): it
                travels into the head of What's new as the page opens. */}
            {RELEASE_BANNER ? (
              <Link href="/whats-new" onClick={onClose} tabIndex={-1} aria-hidden className="block dark-island">
                <ReleaseBannerPicture banner={RELEASE_BANNER} carry={{ from: BANNER_CARRY }} />
              </Link>
            ) : null}
            <Link href="/whats-new" onClick={onClose} className={cn(ROW, "min-h-11 transition-colors active:bg-paper/[0.04]")}>
              {RELEASE_BANNER ? null : (
                <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper/[0.07]">
                  <Cross size={18} className="text-paper/85" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className={cn("block font-heading text-ui font-semibold leading-tight", whatsNewFresh ? "text-paper" : "text-paper/75")}>
                  {t("whatsnew.highlights.eyebrow")}
                </span>
                <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/55">{t("whatsnew.highlights.title")}</span>
              </span>
              <Forward />
            </Link>
          </li>
        </ul>
      </section>
      <DownloadsSection fresh={freshDownloads} />
      {shownOrders.length > 0 ? (
        <section className="mb-6" data-bell="orders">
          <Heading>{t("shop.yourOrders")}</Heading>
          <ul className={INDEX_LIST_LOOK}>
            {shownOrders.map((o, i) => (
              <li key={o.id} className={i > 0 ? "border-t border-paper/[0.06]" : undefined}>
                <Link href={o.href} onClick={onClose} className={cn(ROW, "transition-colors active:bg-paper/[0.04]")}>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block font-heading text-ui font-semibold leading-tight", freshOrders.has(o.id) ? "text-paper" : "text-paper/75")}>
                      {o.first}
                      {o.more ? <span className="font-sans font-medium text-paper/60"> {tn("shop.andMore", o.more)}</span> : null}
                    </span>
                    <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/55">
                      {t(o.statusKey)} · {relativeTime(o.at, locale)}
                    </span>
                  </span>
                  <Forward />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {signedIn && inbox.loaded && prayer.length > 0 ? (
        <section className="mb-6" data-bell="prayer">
          <Heading>{t("community.prayTogether")}</Heading>
          <ul className={INDEX_LIST_LOOK}>
            {prayer.map((n, i) => (
              <NoticeRow key={n.id} n={n} first={i === 0} fresh={fresh} locale={locale} onClose={onClose} />
            ))}
          </ul>
        </section>
      ) : null}
      <section data-bell="readers">
        <Heading>{t("community.notifications")}</Heading>
        {!signedIn ? (
          <div className={cn(INDEX_LIST_LOOK, "px-4 pt-3 pb-1")}>
            <p className="font-sans text-detail leading-snug text-paper/70">{t("notifications.signInForReaders")}</p>
            <Link
              href={`/signin?next=${pathname}`}
              onClick={onClose}
              className="inline-flex min-h-11 min-w-11 items-center font-sans text-detail font-semibold text-paper"
            >
              {t("common.signIn")}
            </Link>
          </div>
        ) : !inbox.loaded ? (
          <ul aria-hidden className={INDEX_LIST_LOOK}>
            {[0, 1].map((i) => (
              <li key={i} className={cn("px-4 py-3", i > 0 && "border-t border-paper/[0.06]")}>
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="mt-2 h-3 w-1/3" weight="faint" />
              </li>
            ))}
          </ul>
        ) : fromReaders.length === 0 ? (
          <p className={cn(INDEX_LIST_LOOK, "px-4 py-3 font-sans text-detail text-paper/55")}>{t("notifications.readersEmpty")}</p>
        ) : (
          <ul className={INDEX_LIST_LOOK}>
            {fromReaders.map((n, i) => (
              <NoticeRow key={n.id} n={n} first={i === 0} fresh={fresh} locale={locale} onClose={onClose} />
            ))}
          </ul>
        )}
      </section>

      {board || purifySent.length > 0 ? (
      <section className="mt-6" data-bell="purify">
        <Heading>{t("notifications.fromPurify")}</Heading>
        <ul className={INDEX_LIST_LOOK}>
          {/* Purify's announcement: the board message, which opens What's New. */}
          {board ? (
            <li>
              <Link href="/whats-new" onClick={onClose} className={cn(ROW, "transition-colors active:bg-paper/[0.04]")}>
                <span className="min-w-0 flex-1">
                  <span className={cn("block font-heading text-ui font-semibold leading-tight", boardFresh ? "text-paper" : "text-paper/75")}>{board.headline}</span>
                  <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/55">{board.eyebrow}</span>
                </span>
                <Forward />
              </Link>
            </li>
          ) : null}
          {/* What Purify's moderators sent this reader, newest first, above What's new. */}
          {purifySent.map((n, i) => (
            <NoticeRow key={n.id} n={n} first={i === 0 && !board} fresh={fresh} locale={locale} onClose={onClose} />
          ))}
        </ul>
      </section>
      ) : null}
    </Sheet>
  );
}
