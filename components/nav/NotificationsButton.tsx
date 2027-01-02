"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NotificationsSheet } from "@/components/nav/NotificationsSheet";
import { Bell } from "@/components/ui/icons/Bell";
import { clergyRowNew } from "@/lib/community/clergyNews";
import { getInbox, inboxReadFor, markInboxRead, refreshInbox, useInbox } from "@/lib/community/inbox";
import { hasUnseenEnd, isEnded, markDownloadsSeen, readDownloads, useDownloads } from "@/lib/downloads/log";
import { freshOrders, getOrdersBell, markOrdersSeen, readOrderNoticeRows, readOrdersSeen, refreshOrdersBell, useOrdersBell } from "@/lib/notifications/orders";
import { useRemovedKeys } from "@/lib/notifications/removed";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { haptic } from "@/lib/ui/motion";
import { useMounted } from "@/lib/useMounted";
import { useAccountHeard } from "@/lib/library/newMarks";
import { toldVersion } from "@/lib/whatsNew/opens";
import { getSeenSnapshot, markWhatsNewSeen, subscribeSeen } from "@/lib/whatsNew/seenStore";
import { CURRENT_VERSION, whatsNewUnseen } from "@/lib/whatsNew/version";

/** Before the page is live this build's own version stands in, so the bell
 *  is never drawn lit and then put out by the first frame on the device. */
const seenOnServer = () => CURRENT_VERSION;
const NONE: ReadonlySet<string> = new Set();

/** What was new as the bell was opened: read once, then marked as seen, so it is handed on and never read again. */
type Opened = {
  signedIn: boolean;
  account: string | null;
  fresh: ReadonlySet<string>;
  whatsNewFresh: boolean;
  freshDownloads: ReadonlySet<string>;
  freshOrderIds: ReadonlySet<string>;
};
type BarBell = { inSight: () => boolean; take: (was: Opened) => void };
const barBells = new Set<BarBell>();

/**
 * The bell in the phone tab bar (MobileHeader), on all five tabs, and from 2.1
 * on the computer's top bar left of Support for a reader signed in (AppNav, his
 * word of 2026-12-11), with `desktop` so its sheet shows there too. It opens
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
export function NotificationsButton({ desktop = false }: { desktop?: boolean } = {}) {
  const { t } = useTranslate();
  const inbox = useInbox();
  const seen = useSyncExternalStore(subscribeSeen, getSeenSnapshot, seenOnServer);
  // The version's notes light the bell once for a reader, not once for each device: the account is asked first.
  // Until its day the version before it is the one told of (lib/whatsNew/opens.ts).
  const news = useAccountHeard() && whatsNewUnseen(seen, toldVersion());
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  // Whose inbox the sheet may show: the account signed in as it opened (inboxReadFor).
  const [account, setAccount] = useState<string | null>(null);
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
  // The orders are read with the inbox, below: at launch and again at a sign-in.
  // Read from the device, after the first frame (the server knows none of it).
  // Only the signed-in reader's own: an account signed out on this device lights nothing.
  const ordersNew = mounted && orders.userId && readLocalSessionUser()?.id === orders.userId ? freshOrders(orders.notices, readOrdersSeen(orders.userId)) : NONE;

  // The clergy seal, new until the welcome that tells them of it has been closed (lib/community/clergyNews.ts).
  const removed = useRemovedKeys();
  const sealNew = mounted && clergyRowNew(inbox.clergy, inbox.owner, removed) && readLocalSessionUser()?.id === inbox.owner;

  // The inbox, read for whoever is signed in: at launch, and again the moment someone signs in, so the
  // first open after signing in finds their rows already there. Read at launch while signed out, the
  // sheet opened on "Nothing from other readers yet" and jumped taller as their rows came (build 108
  // note 6, his word of 2026-12-06: "opening the notifications for the first time after logging in
  // is laggy"). Asked from a timer, never inside the auth callback: an auth call made inside one
  // never returns (components/onboarding/OnboardingFlow.tsx), and the read asks for the session.
  useEffect(() => {
    const readFor = () => {
      const user = readLocalSessionUser();
      if (!user) return;
      if (!inboxReadFor(getInbox(), user.id)) void refreshInbox();
      void refreshOrdersBell(user.id, () => readOrderNoticeRows(createClient()));
    };
    readFor();
    let timer = 0;
    const { data } = createClient().auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "USER_UPDATED") return;
      window.clearTimeout(timer);
      timer = window.setTimeout(readFor, 0);
    });
    return () => {
      window.clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, []);

  // A download's end the reader has not seen lights it too (1.9, build 95 note 23).
  const lit = inbox.unread > 0 || news || hasUnseenEnd(downloads) || ordersNew.size > 0 || sealNew;
  // How many things are new, each counted once: the inbox's unread rows, this release's notes, each
  // download's end not seen, each order newly moved (2.0, the red circle), and the clergy seal just given.
  const count = inbox.unread + (news ? 1 : 0) + downloads.filter((d) => isEnded(d) && !d.seen).length + ordersNew.size + (sealNew ? 1 : 0);
  // The red circle is for a reader signed in alone (2.1, his yes of 2026-12-14 to the minimalist batch, 2:
  // no red "1" for a visitor signed out). Signed out, the bell is still drawn filled when something is new.
  const counted = mounted && readLocalSessionUser() !== null;

  function openSheet() {
    haptic("light");
    const reader = readLocalSessionUser()?.id ?? null;
    const account = reader !== null;
    setSignedIn(account);
    setAccount(reader);
    // What was new is decided as the sheet opens, and opening it is reading
    // it: the inbox is marked read and this release's notes as seen, so the
    // bell goes out. The rows keep their brighter words while the sheet is up.
    setWhatsNewFresh(whatsNewUnseen(getSeenSnapshot(), toldVersion()));
    markWhatsNewSeen(toldVersion());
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

  // The top bar has two bells, one for each width (AppNav). As a tablet turns, or a window is dragged across 1024, the one
  // whose panel is up is hidden and took the panel with it: the bell now in sight takes it over, as it stands.
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!desktop) return;
    const me: BarBell = {
      inSight: () => (button.current?.getClientRects().length ?? 0) > 0,
      take: (was) => {
        setSignedIn(was.signedIn);
        setAccount(was.account);
        setFresh(was.fresh);
        setWhatsNewFresh(was.whatsNewFresh);
        setFreshDownloads(was.freshDownloads);
        setFreshOrderIds(was.freshOrderIds);
        setOpen(true);
      },
    };
    barBells.add(me);
    const el = button.current;
    const seen = new ResizeObserver(() => {
      if (!open || me.inSight()) return;
      const other = [...barBells].find((b) => b !== me && b.inSight());
      if (!other) return;
      other.take({ signedIn, account, fresh, whatsNewFresh, freshDownloads, freshOrderIds });
      setOpen(false);
    });
    if (el) seen.observe(el);
    return () => {
      barBells.delete(me);
      seen.disconnect();
    };
  }, [desktop, open, signedIn, account, fresh, whatsNewFresh, freshDownloads, freshOrderIds]);

  function close() {
    // An end that came while the sheet was up was seen there.
    markDownloadsSeen();
    setOpen(false);
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        // Nothing covers the bell while its panel hangs from it (note 67): it closes what it opened.
        onClick={open ? close : openSheet}
        aria-label={lit ? t("nav.notificationsNew") : t("settings.notifications")}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-tour="bell"
        data-bar-button=""
        className={
          "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2 text-ink"
        }
      >
        <span className="relative inline-flex">
          <Bell size={24} filled={lit} />
          {lit && counted && count > 0 ? (
            <span
              aria-hidden
              data-bell-count=""
              className="absolute -end-2 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-crimson px-1 font-sans text-[calc(11px/var(--letters,1))] font-bold leading-none tabular-nums text-white ring-2 ring-page"
            >
              {count > 9 ? "9+" : count}
            </span>
          ) : null}
        </span>
      </button>
      <NotificationsSheet
        open={open}
        onClose={close}
        signedIn={signedIn}
        account={account}
        fresh={fresh}
        whatsNewFresh={whatsNewFresh}
        freshDownloads={freshDownloads}
        orders={orders.notices}
        freshOrders={freshOrderIds}
        desktop={desktop}
      />
    </>
  );
}
