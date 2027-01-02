"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { unlinkNative } from "@/lib/push/native";
import { createClient } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SignOut } from "@/components/ui/icons/SignOut";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * Sign-out-everywhere control. Uses Supabase's `signOut({ scope:
 * 'global' })` to invalidate every session for this user, then bounces
 * to /signin.
 */
export function SignOutEverywhereRow() {
  const { t } = useTranslate();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  async function go() {
    setPending(true);
    setError(null);
    try {
      // This phone leaves the account with the rest (lib/push/native.ts).
      await unlinkNative().catch(() => {});
      const supabase = createClient();
      const { error: err } = await supabase.auth.signOut({ scope: "global" });
      if (err) throw err;
      router.push("/signin");
      router.refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : t("ui.couldntSignOutEverywhere"),
      );
      setPending(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={() => setConfirming(true)} disabled={pending} className="ui-row text-red disabled:opacity-45">
        <SignOut className="text-red" />
        <span className="ui-words">
          <span className="break-words">{pending ? t("ui.signingOut") : t("account.signOutEverywhere")}</span>
          <small>{t("securityNew.everywhere")}</small>
        </span>
      </button>
      {error ? (
        <p role="alert" className="ui-line px-4 pb-4 text-red">
          {error}
        </p>
      ) : null}
      <ConfirmDialog
        open={confirming}
        title={t("ui.signOutOfEveryDevice")}
        description={t("ui.everyBrowserAndDevice")}
        confirmLabel={t("account.signOutEverywhere")}
        cancelLabel={t("ui.staySignedIn")}
        destructive
        pending={pending}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          go();
        }}
      />
    </div>
  );
}
