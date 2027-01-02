"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useColumn } from "@/components/account/useColumn";
import { useMyCardAwaited } from "@/lib/profile/myCard";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { INDEX_LIST_LOOK } from "@/components/mobile/IndexRows";
import { KeepTray } from "@/components/profile/KeepTray";
import { ReaderCard } from "@/components/profile/ReaderCard";
import { CardOutline, TrayOutline } from "@/components/profile/ReaderCardOutline";
import { YourLife } from "@/components/profile/YourLife";
import { SyncOnMount } from "@/components/profile/SyncOnMount";
import { AccountSettingsLinks } from "@/components/profile/AccountSettingsLinks";
import { PostSignInBridge } from "@/components/profile/PostSignInBridge";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { LifeKeptHere } from "@/components/you/LifeKept";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * Client-side profile tab. The page shell stays a server component (so it can
 * export `metadata`), but the reader is read client-side here so it works in
 * the native local-first export where there is no server session at build
 * time. AccountAuthGate has already ensured a signed-in user by the time this
 * renders.
 *
 * Two shapes, one for each screen (his note 31, 2026-12-24).
 *
 * On a phone, and in the apps at any width, top to bottom, who the reader is
 * and nothing of the account:
 *
 *   1. The head of their profile, as others see it, from edge to edge under
 *      the bar, the whole of it the way into its editor (ReaderCard).
 *   2. The patron saint and the Church, two rows of one tray (KeepTray).
 *   3. The life kept: the days, the week's knots and the week's line, the
 *      same piece as on You (components/you/LifeKept.tsx).
 *   4. One quiet row to the account, where the address, Member since, Last
 *      signed in and the plan are listed (components/profile/AccountFacts.tsx
 *      on Security). The address is nowhere on this page: people photograph it.
 *
 * On a computer the first two stand in the left column of every section
 * (components/account/AccountFrame.tsx), and this page is the reader's life
 * here (YourLife) with the account's own rows under it. It was the piece You
 * wears, four counts and their newest saves, until 2.1.
 */
export function ProfileTabClient() {
  const { t } = useTranslate();
  const wide = useColumn();
  const awaited = useMyCardAwaited();
  // Identity comes from the persisted cookie, read synchronously — NO
  // network, NO refresh, NO auth lock — so this can never hang (F-13:
  // getUser()/getSession() stalled on re-navigation and stranded this on
  // "Loading your profile…" forever). The server proxy keeps the cookie
  // fresh; getSession() is only a fallback if the raw read can't parse.
  //
  // Read as the screen is first drawn, not a frame after it (1.9): the gate
  // above draws this only in the browser, never on the server, so there is no
  // server render to disagree with, and the reader's picture carried here
  // from You has its place to land on in the frame the page arrives
  // (lib/ui/routeMotion.ts, carryIn).
  const [known, setKnown] = useState(() => readLocalSessionUser() !== null);

  useEffect(() => {
    if (known) return;
    let cancelled = false;
    void createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (!cancelled && data.session?.user) setKnown(true);
      });
    return () => {
      cancelled = true;
    };
  }, [known]);

  // The card and the tray in their places while the session is read, and on
  // a first visit while the website says what the card holds: a line of words
  // here read as a broken screen. On a computer that place is the column's
  // (AccountFrame).
  const outlines = (
    <div aria-busy="true" aria-label={t("ui.loadingYourProfile")} className="space-y-4">
      <CardOutline whole={!wide} />
      <TrayOutline />
    </div>
  );
  if (!known) return outlines;

  return (
    <>
      <SyncOnMount />
      <PostSignInBridge />
      {/* A phone, and the apps at any width: who the reader is, the saint and Church they keep, their days, and one
          quiet row to the account. On a computer the first two stand in the left column (AccountFrame). */}
      {wide ? null : (
        <div className="space-y-4 md:hidden native-md-block">
          {awaited ? (
            outlines
          ) : (
            <>
              <ReaderCard whole />
              <KeepTray />
            </>
          )}
          {/* Their days and the way on are read off this device: they wait for no answer. */}
          <LifeKeptHere className="pt-1" />
          <Link
            href="/account/security"
            data-profile-account=""
            className={`flex min-h-[52px] items-center justify-between gap-4 px-4 py-3 motion-safe:transition-colors active:bg-paper/[0.04] ${INDEX_LIST_LOOK}`}
          >
            <span className="min-w-0 font-sans text-ui text-paper">{t("settings.accountSecurity")}</span>
            <ChevronLeft size={16} aria-hidden className="shrink-0 -scale-x-100 text-quiet rtl:scale-x-100" />
          </Link>
        </div>
      )}
      {/* A computer: their life here, and the account's own rows. */}
      {wide ? (
        <div className="hidden md:block native-md-hidden" data-desktop-only="">
          <h1 className="sr-only">{t("account.tabs.profile")}</h1>
          <YourLife />
          <AccountSettingsLinks />
        </div>
      ) : null}
    </>
  );
}
