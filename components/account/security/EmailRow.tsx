"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Sheet } from "@/components/ui/Sheet";
import { Mail } from "@/components/ui/icons/Mail";
import { ButtonRow } from "@/components/settings/LitPanel";
import { authOrigin } from "@/lib/site";

/**
 * The address a reader signs in with, and the way to change it (his note 40: it was a card with an open form). The row
 * says the address, whole; pressed, a sheet asks for the new one.
 *
 * Supabase's secure email change sends a link to the new address AND one to the current one, and makes the change only
 * when both are opened. This used to name the new one only, so the change waited for a link the reader was never told to
 * open (a reader's report, 2026-10-31). It names both, says when a change is waiting (`pendingEmail`, the account's own
 * new_email), and every link lands on /email/change, which says where the change stands.
 */
export function EmailRow({ currentEmail, pendingEmail = null }: { currentEmail: string; pendingEmail?: string | null }) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const [next, setNext] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSent(false);
    const target = next.trim();
    if (!target) return;
    if (target === currentEmail) {
      setError(t("ui.emailAlreadyOnFile"));
      return;
    }
    setPending(true);
    try {
      const supabase = createClient();
      // Where Supabase's own page sends the reader after a link (its default
      // template); the house's template goes through app/api/auth/callback,
      // which lands on the same page.
      const { error: err } = await supabase.auth.updateUser({ email: target }, { emailRedirectTo: `${authOrigin()}/email/change` });
      if (err) throw err;
      setSent(true);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : t("ui.couldntRequestEmailChange"),
      );
    } finally {
      setPending(false);
    }
  }

  const close = () => {
    setOpen(false);
    setError(null);
  };

  return (
    <div>
      <ButtonRow icon={<Mail />} label={t("common.email")} description={<span className="break-all">{currentEmail}</span>} opens expanded={open} onClick={() => setOpen(true)} />
      <Sheet
        open={open}
        onClose={close}
        title={t("ui.changeEmail")}
        desktop
        keyboard
        bodyClassName="px-5 pb-6 pt-1"
      >
        {sent ? (
          <p role="status" className="ui-line text-ink">
            {t("emailChange.sent", { next: next.trim(), current: currentEmail })}
          </p>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <p className="ui-line">
              {t("ui.current")} <span className="break-all text-ink">{currentEmail}</span>
              <span className="mt-1 block">{t("emailChange.howItWorks")}</span>
            </p>
            {pendingEmail ? (
              <p role="status" className="ui-line text-ink">
                {t("emailChange.pending", { next: pendingEmail })}
              </p>
            ) : null}
            <label className="block">
              <span className="mb-1.5 block font-sans text-caption font-medium text-quiet">{t("ui.newEmail")}</span>
              <input
                id="new-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={next}
                onChange={(e) => setNext(e.target.value)}
                placeholder={t("ui.newSomewhereCom")}
                className="ui-field"
              />
            </label>
            {error ? (
              <p role="alert" className="ui-line text-red">
                {error}
              </p>
            ) : null}
            <button type="submit" disabled={pending} className="ui-full mt-1">
              {pending ? t("forgot.pending") : t("ui.sendConfirmation")}
            </button>
          </form>
        )}
      </Sheet>
    </div>
  );
}
