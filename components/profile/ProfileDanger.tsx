"use client";

import Link from "next/link";
import { useState } from "react";
import { releaseOwner } from "@/lib/accounts/ownership";
import { forgetAccount } from "@/lib/accounts/saved";
import { apiFetch } from "@/lib/api/client";
import { NotConfirmedError, expectOk } from "@/lib/api/expectOk";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Section } from "@/components/settings/LitPanel";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Close } from "@/components/ui/icons/Close";
import { Erase } from "@/components/ui/icons/Erase";
import { SignOut } from "@/components/ui/icons/SignOut";

/**
 * Sign out, clear local data, delete account. Wraps each destructive action
 * in a confirmation step so an errant tap doesn't wipe a praying life.
 *
 * Both server-side actions here used to be plain `<form action="/api/...">`
 * POSTs. Inside the native shell that posts to https://localhost, where
 * app/api has been stashed out of the export and nothing answers: the reader
 * confirmed "delete forever", landed on an error page, and still had an
 * account. A form POST also cannot report failure, which is why deletion is
 * now a fetch whose success is asserted from the response body.
 */
export function ProfileDanger({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslate();
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function deleteAccount() {
    setDeleting(true);
    setDeleteError(null);
    const leaving = readLocalSessionUser()?.id ?? null;
    try {
      const res = await apiFetch("/api/auth/delete", { method: "POST" });
      // Only a JSON body saying ok:true counts. Anything else, including a
      // 200 carrying the shell's HTML fallback, is a deletion that did not
      // happen and must never be reported as one.
      await expectOk(res);
      // Off this device's list of accounts (2.0, lib/accounts/), and the
      // device's things are no one's again.
      if (leaving) {
        forgetAccount(leaving);
        releaseOwner(leaving);
      }
      // The account is gone; drop the local session before leaving so the app
      // does not spend a moment believing it is still signed in.
      try {
        await createClient().auth.signOut();
      } catch {
        // Already invalid server-side. Navigating away is enough.
      }
      window.location.assign("/");
    } catch (e) {
      setDeleteError(
        e instanceof NotConfirmedError
          ? t("ui.deleteAccountNotConfirmed", { message: e.message })
          : t("ui.deleteAccountUnreachable"),
      );
      setDeleting(false);
    }
  }

  function clearLocal() {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k?.startsWith("purify:")) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
    window.dispatchEvent(new CustomEvent("purify:bookmark"));
    window.dispatchEvent(new CustomEvent("purify:annotation"));
    setConfirmClear(false);
    // A tiny pause so the visual confirmation registers.
    setTimeout(() => window.location.reload(), 300);
  }

  return (
    // The id is where Settings' "Delete account" row lands (/account/data#danger).
    <Section id="danger" title={t("ui.dangerZone")}>
      {signedIn ? (
        // /signout, not a POST to /api/auth/signout. The dedicated page already handles the native case correctly with a
        // client signOut({ scope: "local" }); the form POST simply died at https://localhost and left the reader signed
        // in on an error page. Two sign-out affordances, and only one worked.
        <Link href="/signout" className="ui-row">
          <SignOut />
          <Said name={t("common.signOut")} line={t("securityNew.signOut")} />
        </Link>
      ) : null}
      <button type="button" onClick={() => setConfirmClear(true)} className="ui-row">
        <Erase size={20} />
        <Said name={t("ui.clearLocalDataOnThis")} line={t("securityNew.clear")} />
      </button>
      {signedIn ? (
        <div>
          <button type="button" onClick={() => setConfirmDelete(true)} disabled={deleting} className="ui-row text-red disabled:opacity-45" data-delete-account="">
            <Close size={20} className="text-red" />
            <Said name={deleting ? t("ui.deletingAccount") : t("account.deleteAccount")} line={t("securityNew.delete")} />
          </button>
          {deleteError ? (
            <p role="alert" className="ui-line px-4 pb-4 text-red">
              {deleteError}
            </p>
          ) : null}
        </div>
      ) : null}
      <ConfirmDialog
        open={confirmClear}
        title={t("ui.clearLocalDataOnThis")}
        description={t("securityNew.clear")}
        confirmLabel={t("ui.yesWipeLocal")}
        cancelLabel={t("common.cancel")}
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={clearLocal}
      />
      <ConfirmDialog
        open={confirmDelete}
        title={t("account.deleteAccount")}
        description={t("securityNew.delete")}
        confirmLabel={t("ui.yesDeleteForever")}
        cancelLabel={t("common.cancel")}
        destructive
        pending={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          void deleteAccount();
        }}
      />
    </Section>
  );
}

function Said({ name, line }: { name: string; line: string }) {
  return (
    <span className="ui-words">
      <span className="break-words">{name}</span>
      <small>{line}</small>
    </span>
  );
}
