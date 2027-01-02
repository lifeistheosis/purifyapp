"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AppleGlyph, GoogleGlyph } from "@/components/auth/OAuthButtons";
import { Row } from "@/components/settings/LitPanel";
import { createClient } from "@/lib/supabase/client";
import { authOrigin } from "@/lib/site";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useIsNative } from "@/lib/platform/native";

// Same gate as components/auth/OAuthButtons.tsx: offering "Connect" while the
// Supabase Apple provider is disabled produces an error, not a connection. The
// row still reports connected state truthfully either way, so an account linked
// through Apple is never described as unlinked.
const APPLE_ENABLED = process.env.NEXT_PUBLIC_APPLE_SIGNIN_ENABLED === "1";

// Mirrors Supabase's UserIdentity loosely. We accept any shape that
// carries identity_id and provider; the full server-side object is
// forwarded as-is to unlinkIdentity which needs all of it.
type Identity = {
  id?: string;
  identity_id?: string;
  user_id?: string;
  provider?: string;
  identity_data?: Record<string, unknown> | null;
  last_sign_in_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  // Allow any other fields the SDK adds in newer versions.
  [key: string]: unknown;
};

/**
 * Lists which OAuth identities are linked to the current user and
 * lets them connect / disconnect Google, and connect Apple: two rows of
 * the group that says how this account signs in (his note 40).
 *
 * Apple used to be rendered permanently as "Coming soon", which was wrong in
 * both directions once the provider went live in Beta 3.1: it told readers a
 * working feature did not exist, and it said "Coming soon" even to someone
 * whose account was already linked through Apple.
 *
 * Linking a new identity hits `supabase.auth.linkIdentity()`, which
 * requires the project's "Manual Linking" setting to be enabled in
 * Supabase Dashboard → Authentication → Settings. If it's off, the
 * SDK throws "Manual linking is disabled", we translate that to a
 * concrete next-step message instead of relaying the raw text.
 */
export function ConnectedRows({
  initialIdentities,
  hasPassword = true,
  onSetPassword,
}: {
  initialIdentities?: Identity[];
  /**
   * Whether the user has a password set on their auth.users row. When
   * false, unlinking the only OAuth identity would leave them with
   * no way to sign in, so Supabase's server-side check would reject
   * the request. We pre-empt that with a clearer "set a password
   * first" affordance instead of letting them hit the raw error.
   */
  hasPassword?: boolean;
  /** Opens the password's sheet, the row above these. */
  onSetPassword: () => void;
}) {
  const { t } = useTranslate();
  const router = useRouter();
  const [identities, setIdentities] = useState<Identity[]>(
    initialIdentities ?? [],
  );
  const [pending, setPending] = useState<"google" | "apple" | null>(null);
  const isNative = useIsNative();
  const [error, setError] = useState<string | null>(null);
  const [confirmingUnlink, setConfirmingUnlink] = useState(false);

  async function load(opts?: { forceRefresh?: boolean }) {
    const supabase = createClient();
    // Force a fresh JWT from the server on mount and after any link /
    // unlink event. Without this, the SDK serves a cached user object
    // whose `identities` array doesn't reflect the link that just
    // completed on the server during the OAuth round-trip.
    if (opts?.forceRefresh) {
      try {
        await supabase.auth.refreshSession();
      } catch {
        // Refresh failures are benign, fall through to getUserIdentities
        // which will fail noisily if the session is genuinely dead.
      }
    }
    // Prefer getUserIdentities(), it's a direct read against the
    // /auth/v1/user/identities endpoint, no cached-user-object layer
    // in the middle. Some SDK versions return a stale .identities
    // array on getUser() after a recent link, even with a fresh
    // session; this avoids that path entirely.
    try {
      const { data } = await supabase.auth.getUserIdentities();
      if (data?.identities) {
        setIdentities(data.identities as Identity[]);
        return;
      }
    } catch {
      // Fall through to the legacy path below.
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setIdentities((user?.identities ?? []) as Identity[]);
  }

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const supabase = createClient();
    // First paint: pull fresh from server so a just-completed link
    // shows up in the UI without requiring a manual reload.
    load({ forceRefresh: true });
    // If the OAuth callback bounced us back here with ?error=...,
    // figure out which case we're in by checking what's actually on
    // the user. Supabase throws "identity_already_exists" for BOTH
    // "already on this user" and "already on a different user" ,
    // the URL error alone can't tell us which.
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const err = params.get("error");
      if (err) {
        // Strip the error from the URL so a refresh doesn't re-fire it.
        const clean = window.location.pathname + window.location.hash;
        window.history.replaceState({}, "", clean);
        if (/identity is already linked/i.test(err) || /identity_already_exists/i.test(err)) {
          // Defer the verdict until we know what's on this user.
          // The initialIdentities prop is the server-side truth at
          // page load; if Google is already there, this error means
          // "you tried to link the account you already have," not
          // "linked to someone else."
          const alreadyOnThisUser = (initialIdentities ?? []).some(
            (i) => i.provider === "google",
          );
          if (!alreadyOnThisUser) {
            setError(t("ui.googleAlreadyLinkedSignIn"));
          }
          // If it IS on this user, fall through: no error, and the
          // initial-identities render already shows Connected.
        } else {
          setError(err);
        }
      }
    }
    // Stay subscribed so any later auth event (link, unlink, refresh,
    // sign-out from another tab) repaints the rows.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      // USER_UPDATED fires after a successful linkIdentity / unlinkIdentity.
      // SIGNED_IN and TOKEN_REFRESHED fire after the OAuth callback returns.
      if (
        event === "USER_UPDATED" ||
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED"
      ) {
        load();
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const googleIdentity =
    identities.find((i) => i.provider === "google") ?? null;
  const appleIdentity =
    identities.find((i) => i.provider === "apple") ?? null;

  /** Web-only: linkIdentity is a redirect flow with no ID-token equivalent, so
   * the native sign-in route cannot be reused for linking. */
  async function connectApple() {
    setPending("apple");
    setError(null);
    try {
      const supabase = createClient();
      const origin = authOrigin();
      const { error: err } = await supabase.auth.linkIdentity({
        provider: "apple",
        options: {
          redirectTo: `${origin}/api/auth/callback?next=/account/security`,
        },
      });
      if (err) throw err;
    } catch (e) {
      const raw = e instanceof Error ? e.message : "";
      if (/manual linking is disabled/i.test(raw)) {
        setError(t("ui.manualLinkingOffApple"));
      } else if (
        /identity is already linked/i.test(raw) ||
        /identity_already_exists/i.test(raw)
      ) {
        await load({ forceRefresh: true });
        setError(null);
      } else {
        setError(raw || t("ui.couldntConnectApple"));
      }
      setPending(null);
    }
  }

  async function connectGoogle() {
    setPending("google");
    setError(null);
    try {
      const supabase = createClient();
      const origin = authOrigin();
      const { error: err } = await supabase.auth.linkIdentity({
        provider: "google",
        options: {
          redirectTo: `${origin}/api/auth/callback?next=/account/security`,
        },
      });
      if (err) throw err;
    } catch (e) {
      const raw = e instanceof Error ? e.message : "";
      // Supabase's stock messages are too cryptic to act on; translate
      // the two we expect to see in production into next-steps.
      if (/manual linking is disabled/i.test(raw)) {
        setError(t("ui.manualLinkingOffGoogle"));
      } else if (
        /identity is already linked/i.test(raw) ||
        /identity_already_exists/i.test(raw)
      ) {
        // Most common reason this fires: the link DID succeed on a
        // previous click but the local state was stale. Refresh from
        // the server and clear the error, if the link is on this
        // user, the row will repaint as "Connected / Unlink." If
        // it's on a *different* Purify account, the identity won't
        // appear and we surface the deeper-link explanation.
        await load({ forceRefresh: true });
        // Re-read identities directly from the response we just set,
        // not from the closed-over `identities` state above which is
        // still the pre-refresh value.
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const fresh = (user?.identities ?? []) as Identity[];
        const linkedHere = fresh.find((i) => i.provider === "google");
        if (linkedHere) {
          setError(null);
        } else {
          setError(t("ui.googleAlreadyLinkedPickAnother"));
        }
      } else {
        setError(raw || t("ui.couldntConnectGoogle"));
      }
      setPending(null);
    }
  }

  async function disconnectGoogle() {
    if (!googleIdentity) return;
    setPending("google");
    setError(null);
    // Watchdog so a hanging SDK call can never leave the button stuck
    // on "Working…". 15s is generous for a single DELETE; any longer
    // and something is genuinely wrong and the user deserves to know.
    const watchdog = setTimeout(() => {
      setPending((p) => (p === "google" ? null : p));
      setError(t("ui.unlinkDidntFinishInTime"));
    }, 15000);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.unlinkIdentity(
        googleIdentity as Parameters<
          typeof supabase.auth.unlinkIdentity
        >[0],
      );
      if (err) throw err;
      // Re-run the security page server-side: the SSR re-reads the
      // user's identities and re-passes them as initialIdentities,
      // which the rows consume as its source of truth. No client
      // SDK refresh is in the critical path.
      router.refresh();
    } catch (e) {
      const raw = e instanceof Error ? e.message : "";
      if (/at least 1 identity|last identity|at_least_one_identity/i.test(raw)) {
        // Supabase refuses to remove the only sign-in path. Mark the
        // error so the UI can render a friendlier callout with a link
        // to the password's row right above.
        setError("needs-password");
      } else {
        setError(raw || t("ui.couldntDisconnectGoogle"));
      }
    } finally {
      clearTimeout(watchdog);
      setPending(null);
    }
  }

  return (
    <>
      {/* With no password Google is the only way in, so it is said before anyone asks to unlink it, and the way to a
          password stands under it. Supabase's own refusal says the same in one more sentence. */}
      <Row
        icon={<Mark><GoogleGlyph /></Mark>}
        label={t("ui.google")}
        description={googleIdentity ? t("ui.connected") : t("ui.notConnected")}
        control={
          googleIdentity ? (
            hasPassword ? (
              <button type="button" onClick={() => setConfirmingUnlink(true)} disabled={pending !== null} className="ui-quiet ui-small hit-44 shrink-0">
                {pending === "google" ? t("ui.working") : t("ui.unlink")}
              </button>
            ) : null
          ) : (
            <button type="button" onClick={connectGoogle} disabled={pending !== null} className="ui-quiet ui-small hit-44 shrink-0">
              {pending === "google" ? t("ui.opening") : t("ui.connect")}
            </button>
          )
        }
      >
        {error === "needs-password" || (googleIdentity && !hasPassword) ? (
          <>
            <p role={error === "needs-password" ? "alert" : undefined} className="ui-line">
              {error === "needs-password" ? `${t("ui.weCanTUnlinkGoogle")} ${t("ui.setAPasswordFirstSo")}` : t("ui.googleIsTheOnlyWay")}
            </p>
            <button type="button" onClick={onSetPassword} className="ui-quiet ui-small hit-44 mt-3">
              {t("ui.setAPassword")}
            </button>
          </>
        ) : null}
      </Row>

      {/* Apple. Live as of Beta 3.1; this row said "Coming soon" even to
          readers who were already signed in through Apple.

          Connecting is web-only, and not because of the App Store: linking
          takes a redirect, and linkIdentity has no ID-token form, so the
          native path that makes sign-in work cannot be used to link. Inside
          the app the row reports state and offers no action, which is honest.
          Unlinking Apple is not offered yet on either surface. */}
      <Row
        icon={<Mark><AppleGlyph /></Mark>}
        label={t("ui.apple")}
        description={appleIdentity ? t("ui.connected") : t("ui.notConnected")}
        control={
          APPLE_ENABLED && !appleIdentity && !isNative ? (
            <button type="button" onClick={connectApple} disabled={pending !== null} className="ui-quiet ui-small hit-44 shrink-0">
              {pending === "apple" ? t("ui.opening") : t("ui.connect")}
            </button>
          ) : null
        }
      />
      {error && error !== "needs-password" ? (
        <p role="alert" className="ui-line px-4 pb-4 pt-1 text-red">
          {error}
        </p>
      ) : null}
      <ConfirmDialog
        open={confirmingUnlink}
        title={t("ui.unlinkGoogle")}
        description={t("ui.unlinkGoogleConfirmBody")}
        confirmLabel={t("ui.unlinkGoogleX")}
        cancelLabel={t("ui.keepLinked")}
        destructive
        pending={pending === "google"}
        onCancel={() => setConfirmingUnlink(false)}
        onConfirm={() => {
          setConfirmingUnlink(false);
          disconnectGoogle();
        }}
      />
    </>
  );
}

/** A maker's own mark, in the room of an icon. */
const Mark = ({ children }: { children: ReactNode }) => (
  <span aria-hidden className="inline-flex w-5 shrink-0 justify-center text-ink">
    {children}
  </span>
);
