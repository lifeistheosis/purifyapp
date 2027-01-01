"use client";

// Sign-out screen. The account menus (YouMobile, AccountSettingsLinks) link
// here with a plain GET navigation, so this needs to be a real route — a
// missing one is what produced the "error screen on Sign out" tester report.
//
// The session lives in cookies that the SSR middleware reads and refreshes on
// every request. A browser-only signOut clears the client's in-memory session
// but does NOT reliably delete those cookies (the server set them with
// attributes the browser client can't match), so the redirect home just
// rehydrated the reader as still-signed-in — the "it goes to the front page
// but I'm still logged in" bug. So we clear the session where it actually
// lives:
//   1. POST to /api/auth/signout — the server expires the auth cookies with
//      the same attributes it set them with. This is the authoritative clear.
//   2. Also run a client signOut for the native app, whose static bundle has
//      no API routes and keeps its session client-side; there the fetch is a
//      harmless no-op and this is what signs it out. With no answer from the
//      accounts' server the phone forgets the sign-in by itself
//      (lib/accounts/signOutHere.ts).
//   3. Always navigate home, with a hard-timeout fallback, so a wedged call
//      can never trap the reader on "Signing you out…". In the apps the
//      sign-in is forgotten then too: a call still waiting has not ended it.
// Before any of it, in the phone apps, the phone is taken off the account
// (lib/push/native.ts unlinkNative), or it would go on showing that
// account's notifications to whoever holds it next. It needs the session, so
// it goes first, and it gives up well inside the fallback below.
//
// The account switcher (2.0, lib/accounts/): a sign-out takes the account off
// this device's list of accounts, and with it any sign-in kept for it. A
// switch on the website comes through here too (`?switch=1`), and that one
// keeps the account on the list, then goes on to sign the other account in
// (`?next=`, a path on this site only).

import { useEffect } from "react";
import { forgetAccount } from "@/lib/accounts/saved";
import { signOutHere } from "@/lib/accounts/signOutHere";
import { signOutWay } from "@/lib/accounts/switch";
import { isNativeClient } from "@/lib/platform/native";
import { unlinkNative } from "@/lib/push/native";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { forgetNativeSession } from "@/lib/supabase/nativeStore";
import { createClient } from "@/lib/supabase/client";
import { useTranslate } from "@/components/i18n/MessagesProvider";

export default function SignOutPage() {
  const { t } = useTranslate();
  useEffect(() => {
    const native = isNativeClient();
    const { switching, landing } = signOutWay(window.location.search, native);
    const goHome = () => {
      if (native) forgetNativeSession();
      window.location.assign(landing);
    };
    const fallback = window.setTimeout(goHome, 4000);
    if (!switching) {
      const leaving = readLocalSessionUser()?.id;
      if (leaving) forgetAccount(leaving);
    }

    void (async () => {
      // Nothing to do in a browser; in the apps, never longer than
      // UNLINK_WAIT_MS, and never a reason not to sign out.
      await unlinkNative().catch(() => {});
      // Clear the browser session first so any live components read as
      // signed-out immediately (and this is the whole sign-out on native).
      try {
        await signOutHere(createClient().auth, native);
      } catch {
        /* ignore — the server clear below is authoritative on the web */
      }
      // Authoritatively expire the SSR auth cookies. `redirect: "manual"`
      // keeps fetch from following the route's 302 to home (an extra request);
      // the browser still applies the cookie-clearing Set-Cookie headers.
      try {
        await fetch("/api/auth/signout", {
          method: "POST",
          credentials: "same-origin",
          redirect: "manual",
        });
      } catch {
        /* native/static export has no API route, or offline — fall through */
      }
      window.clearTimeout(fallback);
      goHome();
    })();

    return () => window.clearTimeout(fallback);
  }, []);

  return (
    <div className="text-center">
      <h1 className="font-sans text-title font-bold text-paper leading-tight mb-2">
        {t("ui.signingYouOut")}
      </h1>
      <p className="font-serif text-ui text-paper/75">
        {t("ui.oneMomentWeAreTaking")}
      </p>
    </div>
  );
}
