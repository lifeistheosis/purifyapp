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
import { ChevronDown } from "@/components/ui/icons/ChevronDown";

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
    // The id is where Settings' "Delete account" row lands
    // (/account/data#danger); scroll-mt clears the bar fixed to a phone's top.
    <section id="danger" className="mt-12 scroll-mt-24">
      <details className="group rounded-md border border-paper/12 bg-paper/[0.02] open:bg-paper/[0.04] transition-colors">
        <summary className="cursor-pointer list-none px-5 py-3.5 flex items-center justify-between">
          <span className="flex items-baseline gap-3">
            <span className="font-sans text-caption font-semibold text-paper/55">
              {t("ui.dangerZone")}
            </span>
            <span className="font-sans text-caption text-paper/45">
              {t("ui.signOutClearLocalDelete")}
            </span>
          </span>
          <span
            aria-hidden
            className="text-paper/40 group-open:rotate-180 transition-transform motion-reduce:transition-none duration-200 text-caption"
          >
            <ChevronDown size={14} className="block" />
          </span>
        </summary>

        <div className="px-5 pb-5 pt-2 space-y-5">
          {signedIn && (
            <Row title={t("common.signOut")} body={t("ui.dangerSignOutBody")}>
              {/* /signout, not a POST to /api/auth/signout. The dedicated
                  page already handles the native case correctly with a client
                  signOut({ scope: "local" }); the form POST simply died at
                  https://localhost and left the reader signed in on an error
                  page. Two sign-out affordances, and only one worked. */}
              <Link
                href="/signout"
                className="inline-flex min-h-11 items-center font-sans text-detail font-medium border border-paper/25 text-paper rounded-pill px-4 py-2 hover:bg-paper/10 transition-colors"
              >
                {t("common.signOut")}
              </Link>
            </Row>
          )}

          <Row
            title={t("ui.clearLocalDataOnThis")}
            body={t("ui.dangerClearLocalBody")}
          >
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-11 font-sans text-detail font-medium border border-paper/25 text-paper rounded-pill px-4 py-2 hover:bg-paper/10 transition-colors"
              >
                {t("ui.clearLocalData")}
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={clearLocal}
                  className="min-h-11 font-sans text-detail font-semibold bg-crimson text-paper rounded-pill px-4 py-2 hover:bg-[#a31f24] transition-colors"
                >
                  {t("ui.yesWipeLocal")}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-11 font-sans text-detail text-paper/55 hover:text-paper transition-colors px-3 py-2"
                >
                  {t("common.cancel")}
                </button>
              </div>
            )}
          </Row>

          {signedIn && (
            <Row
              title={t("account.deleteAccount")}
              body={t("ui.dangerDeleteAccountBody")}
              destructive
            >
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-11 font-sans text-detail font-medium border border-crimson/40 text-crimson-soft rounded-pill px-4 py-2 hover:bg-crimson/15 transition-colors"
                >
                  {t("ui.deleteAccount")}
                </button>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={deleteAccount}
                      disabled={deleting}
                      className="min-h-11 font-sans text-detail font-semibold bg-crimson text-paper rounded-pill px-4 py-2 hover:bg-[#a31f24] transition-colors disabled:opacity-60"
                    >
                      {deleting
                        ? t("ui.deletingAccount")
                        : t("ui.yesDeleteForever")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      disabled={deleting}
                      className="min-h-11 font-sans text-detail text-paper/55 hover:text-paper transition-colors px-3 py-2 disabled:opacity-60"
                    >
                      {t("common.cancel")}
                    </button>
                  </div>
                  {deleteError && (
                    <p
                      role="alert"
                      className="mt-3 font-sans text-caption text-crimson-soft"
                    >
                      {deleteError}
                    </p>
                  )}
                </div>
              )}
            </Row>
          )}
        </div>
      </details>
    </section>
  );
}

function Row({
  title,
  body,
  destructive,
  children,
}: {
  title: string;
  body: string;
  destructive?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-col md:flex-row md:items-start justify-between gap-4 rounded-md p-4 ${
        destructive ? "border border-crimson/25 bg-crimson/[0.06]" : ""
      }`}
    >
      <div className="min-w-0">
        <p className="font-sans text-ui font-semibold text-paper leading-tight">
          {title}
        </p>
        <p className="mt-1 font-sans text-caption text-paper/65 leading-[1.55] max-w-[560px]">
          {body}
        </p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
