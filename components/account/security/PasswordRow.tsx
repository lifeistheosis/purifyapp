"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { ButtonRow } from "@/components/settings/LitPanel";
import { Sheet } from "@/components/ui/Sheet";
import { Lock } from "@/components/ui/icons/Lock";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * The password, as a row, and its form in a sheet (his note 40: three boxes stood open on the page at all times). The
 * sheet is opened from here and from the row of a linked account that has no password yet (ConnectedRows), so the page
 * holds whether it is open. Two modes:
 *
 *  - Change mode (`hasPassword: true`), old + new + confirm. We
 *    re-authenticate with the old password before calling
 *    `updateUser({ password })` so a stolen session can't silently
 *    rotate.
 *  - Set mode (`hasPassword: false`), new + confirm only. For any
 *    account without a password: Google/Apple sign-ins, accounts
 *    Purify set up, and legacy magic-link users. Same path as the
 *    /set-password interstitial: `updateUser({ password })` +
 *    `mark_password_set`. (OAuth accounts never see the forced
 *    interstitial — this row is where they opt in.)
 */
export function PasswordRow({
  email,
  hasPassword,
  open,
  onOpen,
}: {
  email: string;
  hasPassword: boolean;
  open: boolean;
  onOpen: (open: boolean) => void;
}) {
  const { t } = useTranslate();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);
    if (next.length < 8) {
      setError(t("ui.passwordMinLength"));
      return;
    }
    if (next !== confirm) {
      setError(t("ui.passwordsDontMatch"));
      return;
    }
    if (hasPassword && next === current) {
      setError(t("ui.newPasswordMustDiffer"));
      return;
    }
    setPending(true);
    try {
      const supabase = createClient();
      // Re-auth gate (change mode only, set mode has no old password).
      if (hasPassword) {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password: current,
        });
        if (signInErr) {
          throw new Error(t("ui.currentPasswordIncorrect"));
        }
      }
      const { error: updErr } = await supabase.auth.updateUser({
        password: next,
      });
      if (updErr) throw updErr;
      await supabase.rpc("mark_password_set");
      setDone(true);
      setCurrent("");
      setNext("");
      setConfirm("");
      // Done is said on the row: the sheet has nothing left to ask.
      if (hasPassword) onOpen(false);
      // Reload so the server-rendered Security page re-reads
      // hasPassword and flips this row into change mode.
      if (!hasPassword && typeof window !== "undefined") {
        window.location.reload();
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : hasPassword
            ? t("ui.couldntChangePassword")
            : t("ui.couldntSetPassword"),
      );
    } finally {
      setPending(false);
    }
  }

  const close = () => {
    onOpen(false);
    setError(null);
  };

  return (
    <div id="change-password" className="scroll-mt-24">
      <ButtonRow
        icon={<Lock size={20} />}
        label={hasPassword ? t("common.password") : t("ui.setAPassword")}
        description={done && hasPassword ? <span role="status">{t("ui.passwordUpdated")}</span> : undefined}
        opens
        expanded={open}
        onClick={() => {
          setDone(false);
          onOpen(true);
        }}
      />
      <Sheet open={open} onClose={close} title={hasPassword ? t("ui.changePassword") : t("ui.setAPassword")} desktop keyboard bodyClassName="px-5 pb-6 pt-1">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <p className="ui-line">{hasPassword ? t("ui.weLlVerifyYourCurrent") : t("ui.yourAccountDoesnTHaveX")}</p>
          {/* A password manager keeps the new password with the address it belongs to. */}
          <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
          {hasPassword ? <PasswordInput label={t("ui.currentPassword")} value={current} onChange={setCurrent} autoComplete="current-password" /> : null}
          <PasswordInput
            label={hasPassword ? t("ui.newPassword") : t("ui.chooseAPassword")}
            value={next}
            onChange={setNext}
            autoComplete="new-password"
            showStrength
          />
          <PasswordInput label={hasPassword ? t("ui.confirmNewPassword") : t("common.confirmPassword")} value={confirm} onChange={setConfirm} autoComplete="new-password" />
          {error ? (
            <p role="alert" className="ui-line text-red">
              {error}
            </p>
          ) : null}
          {done && !hasPassword ? (
            <p role="status" className="ui-line text-green">
              {t("ui.passwordSetReloading")}
            </p>
          ) : null}
          <button type="submit" disabled={pending} className="ui-full mt-1">
            {pending ? t("shop.storeSaving") : hasPassword ? t("ui.updatePassword") : t("reset.submit")}
          </button>
        </form>
      </Sheet>
    </div>
  );
}
