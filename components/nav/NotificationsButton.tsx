"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NotificationsSheet } from "@/components/nav/NotificationsSheet";
import { Bell } from "@/components/ui/icons/Bell";
import { getInbox, markInboxRead, refreshInbox, useInbox } from "@/lib/community/inbox";
import { hasUnseenEnd, isEnded, markDownloadsSeen, readDownloads, useDownloads } from "@/lib/downloads/log";
import { freshOrders, getOrdersBell, markOrdersSeen, readOrderNoticeRows, readOrdersSeen, refreshOrdersBell, useOrdersBell } from "@/lib/notifications/orders";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { haptic } from "@/lib/ui/motion";
import { useMounted } from "@/lib/useMounted";
import { getSeenSnapshot, markWhatsNewSeen, subscribeSeen } from "@/lib/whatsNew/seenStore";
import { CURRENT_VERSION, whatsNewUnseen } from "@/lib/whatsNew/version";

/** Before the page is live this build's own version stands in, so the bell
 *  is never drawn lit and then put out by the first frame on the device. */
const seenOnServer = () => CURRENT_VERSION;
const NONE: ReadonlySet<string> = new Set();

/**
 * The bell in the phone tab bar (MobileHeader), on all five tabs. It opens
 * one sheet for what other readers sent and what Purify sent (NotificationsSheet).
 *
 * Until 1.7 the bell was on Today alone and was a link to the patch notes,
 * and a reply from another reader reached nobody outside Chat but as a dot on
 * the Discover tab. Now "something new" is either: an unread row in the
 * community inbox, or a release this device has not seen the notes of. It is
 * shown by the bell drawn filled, at the ink's full strength (white on the
 * dark palettes), and from 2.0 by a red circle with how many things are new:
 * his word, 2026-12-06, "make it fully white when there's a notification but
 * add a red circle with a # on how many new notifications it has". Until then
 * the bar drew no dot and no count (CONTRIBUTING's bar on reminders); his word
 * is the rule now. Past nine it reads "9+", so the circle keeps its size.
 *
 * It asks the server nothing on a schedule. The tab bar's badge already keeps
 * the one inbox store fresh in the apps; this asks once, and only where that
 * store has never been filled (a phone's browser, which has no tab bar), and
 * only for a reader with an account, since there is no inbox without one.
 */
export function NotificationsButton() {
  const { t } = useTranslate();
  const inbox = useInbox();
  const seen = useSyncExternalStore(subscribeSeen, getSeenSnapshot, seenOnServer);
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [whatsNewFresh, setWhatsNewFresh] = useState(false);
  const [freshDownloads, setFreshDownloads] = useState<ReadonlySet<string>>(() => new Set());
  const downloads = useDownloads();
  // The rest of the universal bell (2.0, his word 2026-11-28): the reader's
  // orders, lighting it once when new (lib/notifications/orders.ts). Purify's
  // announcement is the release's update pinned in the sheet, which lights it
  // as a release this device has not seen; the weekly board message no longer
  // stands in the bell (his word, 2026-12-05: "Throw away the weekly notes").
  const orders = useOrdersBell();
  const mounted = useMounted();
  const [freshOrderIds, setFreshOrderIds] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    const user = readLocalSessionUser();
    if (user) void refreshOrdersBell(user.id, () => readOrderNoticeRows(createClient()));
  }, []);
  // Read from the device, after the first frame (the server knows none of it).
  // Only the signed-in reader's own: an account signed out on this device lights nothing.
  const ordersNew = mounted && orders.userId && readLocalSessionUser()?.id === orders.userId ? freshOrders(orders.notices, readOrdersSeen(orders.userId)) : NONE;

  useEffect(() => {
    if (!getInbox().loaded && readLocalSessionUser()) void refreshInbox();
  }, []);

  // A download's end the reader has not seen lights it too (1.9, build 95 note 23).
  const lit = inbox.unread > 0 || whatsNewUnseen(seen) || hasUnseenEnd(downloads) || ordersNew.size > 0;
  // How many things are new, each counted once: the inbox's unread rows, this release's notes, each
  // download's end not seen, and each order newly moved (2.0, the red circle).
  const count = inbox.unread + (whatsNewUnseen(seen) ? 1 : 0) + downloads.filter((d) => isEnded(d) && !d.seen).length + ordersNew.size;

  function openSheet() {
    haptic("light");
    const account = Boolean(readLocalSessionUser());
    setSignedIn(account);
    // What was new is decided as the sheet opens, and opening it is reading
    // it: the inbox is marked read and this release's notes as seen, so the
    // bell goes out. The rows keep their brighter words while the sheet is up.
    setWhatsNewFresh(whatsNewUnseen(getSeenSnapshot()));
    markWhatsNewSeen(CURRENT_VERSION);
    setFresh(new Set(getInbox().notifications.filter((n) => !n.read_at).map((n) => n.id)));
    setFreshDownloads(new Set(readDownloads().filter((d) => isEnded(d) && !d.seen).map((d) => d.key)));
    markDownloadsSeen();
    // The orders: new as the sheet opens, then seen.
    const bell = getOrdersBell();
    setFreshOrderIds(ordersNew);
    if (bell.userId) markOrdersSeen(bell.userId, bell.notices);
    setOpen(true);
    if (!account) return;
    const user = readLocalSessionUser();
    if (user) {
      void refreshOrdersBell(user.id, () => readOrderNoticeRows(createClient()), { force: true }).then(() => {
        const now = getOrdersBell();
        const changed = freshOrders(now.notices, readOrdersSeen(user.id));
        if (changed.size > 0) setFreshOrderIds((before) => new Set([...before, ...changed]));
        markOrdersSeen(user.id, now.notices);
      });
    }
    void refreshInbox().then(() => {
      const unread = getInbox().notifications.filter((n) => !n.read_at).map((n) => n.id);
      if (unread.length > 0) setFresh((before) => new Set([...before, ...unread]));
      void markInboxRead();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={openSheet}
        aria-label={lit ? t("nav.notificationsNew") : t("settings.notifications")}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-tour="bell"
        className={
          "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill transition-colors hover:text-paper focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-2 " +
          (lit ? "text-paper" : "text-paper/80")
        }
      >
        <span className="relative inline-flex">
          <Bell size={24} filled={lit} />
          {lit && count > 0 ? (
            <span
              aria-hidden
              data-bell-count=""
              className="absolute -end-2 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-crimson px-1 font-sans text-[11px] font-bold leading-none tabular-nums text-white ring-2 ring-night"
            >
              {count > 9 ? "9+" : count}
            </span>
          ) : null}
        </span>
      </button>
      <NotificationsSheet
        open={open}
        onClose={() => {
          // An end that came while the sheet was up was seen there.
          markDownloadsSeen();
          setOpen(false);
        }}
        signedIn={signedIn}
        fresh={fresh}
        whatsNewFresh={whatsNewFresh}
        freshDownloads={freshDownloads}
        orders={orders.notices}
        freshOrders={freshOrderIds}
      />
    </>
  );
}
