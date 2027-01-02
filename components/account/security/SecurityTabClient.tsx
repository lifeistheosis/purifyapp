"use client";

import { AccountFacts } from "@/components/profile/AccountFacts";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { PasswordRow } from "@/components/account/security/PasswordRow";
import { EmailRow } from "@/components/account/security/EmailRow";
import { ConnectedRows } from "@/components/account/security/ConnectedRows";
import { SignOutEverywhereRow } from "@/components/account/security/SignOutEverywhereRow";
import { BlockedRow } from "@/components/account/security/BlockedRow";
import { MutedRow } from "@/components/account/security/MutedRow";
import { Section } from "@/components/settings/LitPanel";
import { ProfileDevices } from "@/components/profile/ProfileDevices";
import { communityEnabled } from "@/lib/community/flags";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * Security (2.3, his note 40, "full security design revamp"): what was a tower of cards, with a form of three boxes
 * open on it at all times, is four groups of rows. How this account signs in; where it is signed in, and the way out of
 * everywhere; who is kept out of Community; and the account's own facts. Each thing a reader changes is asked for in a
 * sheet of its own. What each does is as it was.
 *
 * Client-side security tab. Page shell stays server (metadata); the user +
 * has_password + identities read runs client-side here so it works in the
 * native local-first export. AccountAuthGate guarantees a signed-in user.
 */
export function SecurityTabClient() {
  const { t } = useTranslate();
  const [data, setData] = useState<{
    email: string;
    /** A change of email waiting for its links (the account's own new_email). */
    pendingEmail?: string | null;
    hasPassword: boolean;
    // Loose shape to match ConnectedRows's structural Identity type;
    // JSON-cloned so we pass the full UserIdentity fields unlinkIdentity needs.
    identities: Record<string, unknown>[];
  } | null>(null);
  // The password's sheet opens from its row, and from a linked account that has no password yet.
  const [password, setPassword] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Render from the persisted cookie session IMMEDIATELY (sync, no
    // network/refresh/lock) so the tab is never stranded on its loading state
    // (F-13). The has_password flag comes from a DB row and enhances the view
    // when it arrives; until then we assume a password exists (the middleware
    // already forces password-less accounts to /set-password, so a signed-in
    // user on this tab has one or is OAuth).
    const sessionUser = readLocalSessionUser();
    if (sessionUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData({
        email: sessionUser.email ?? "",
        hasPassword: true,
        identities: JSON.parse(
          JSON.stringify(sessionUser.identities ?? []),
        ) as Record<string, unknown>[],
      });
    }
    (async () => {
      const supabase = createClient();
      const user =
        sessionUser ??
        (await supabase.auth.getSession()).data.session?.user ??
        null;
      if (!user || cancelled) return;
      // The session kept on this device carries the address it was given at
      // sign-in, so a change of email finished from a link (in this browser
      // or another) showed the old address here for up to an hour, and read
      // as a change that never finished (a reader's report, 2026-10-31). The
      // account's own record is read, and the session refreshed when it
      // differs, so every screen has the new address.
      const fresh = (await supabase.auth.getUser().catch(() => null))?.data.user ?? null;
      const current = fresh ?? user;
      if (fresh && fresh.email !== user.email) void supabase.auth.refreshSession().catch(() => undefined);
      const { data: profile } = await supabase
        .from("profiles")
        .select("has_password")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      setData({
        email: current.email ?? "",
        pendingEmail: current.new_email ?? null,
        hasPassword: profile?.has_password === true,
        identities: JSON.parse(
          JSON.stringify(current.identities ?? []),
        ) as Record<string, unknown>[],
      });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) {
    return <p className="ui-line py-10 text-center">{t("ui.loadingYourSecuritySettings")}</p>;
  }

  return (
    <div className="ui-narrow">
      <Section>
        <EmailRow currentEmail={data.email} pendingEmail={data.pendingEmail ?? null} />
        <PasswordRow email={data.email} hasPassword={data.hasPassword} open={password} onOpen={setPassword} />
        <ConnectedRows initialIdentities={data.identities} hasPassword={data.hasPassword} onSetPassword={() => setPassword(true)} />
      </Section>
      {/* Phones and the apps only: where this account is signed in, over the
          row that signs all of them out. On the desktop it is the Sessions
          tab beside this one. A phone has no tabs from 1.6 (each account
          screen is a row of Settings), and a fourth row for one list that
          belongs with the passwords was one screen too many. */}
      <div className="mt-9 md:hidden native-md-block" data-security-devices="">
        <ProfileDevices />
      </div>
      <Section under>
        <SignOutEverywhereRow />
      </Section>
      {/* Only where Community exists: a block list for a feature the build
          does not ship would be a row about nothing. */}
      {communityEnabled() ? (
        <Section title={t("community.title")}>
          <BlockedRow />
          <MutedRow />
        </Section>
      ) : null}
      {/* Since when, when last, and the plan. They stood on Profile's face until 1.9, and then over everything here. */}
      <AccountFacts />
    </div>
  );
}
