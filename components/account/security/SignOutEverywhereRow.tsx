"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOutEverywhere } from "@/lib/accounts/signOutEverywhere";
import { isNativeClient } from "@/lib/platform/native";
import { unlinkNative } from "@/lib/push/native";
import { createClient } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SignOut } from "@/components/ui/icons/SignOut";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * Sign-out-everywhere control: ends every session of this account
 * (lib/accounts/signOutEverywhere.ts), then goes to /signin. When the accounts
 * server does not say yes, it says it could not and stays.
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
      if (await signOutEverywhere(createClient().auth, isNativeClient())) {
        router.push("/signin");
        router.refresh();
        return;
      }
    } catch {
      // Said below.
    }
    setError(t("ui.couldntSignOutEverywhere"));
    setPending(false);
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
