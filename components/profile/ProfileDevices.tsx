"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api/client";
import { NotConfirmedError, expectOk } from "@/lib/api/expectOk";
import { Row, Section } from "@/components/settings/LitPanel";
import { Phone } from "@/components/ui/icons/Phone";
import { SignOut } from "@/components/ui/icons/SignOut";
import { useTranslate } from "@/components/i18n/MessagesProvider";

function parseUA(ua: string, t: (key: string) => string): string {
  if (!ua) return t("ui.thisDevice");
  if (/iPhone|iPod/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android";
  if (/Macintosh|Mac OS X/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows";
  if (/Linux/.test(ua)) return "Linux";
  return t("ui.deviceWeb");
}

/**
 * Devices section on the account dashboard. v5.3 ships a simplified
 * version: the current device card (parsed from window.navigator.userAgent)
 * plus a "Sign out of all other devices" action that POSTs to
 * `/api/auth/signout-others`. The full per-session list with revoke-
 * individual lives in v5.4 (needs the Supabase admin API).
 */
export function ProfileDevices() {
  const { t } = useTranslate();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function signOutOthers() {
    setBusy(true);
    setMsg(null);
    setFailed(false);
    try {
      // apiFetch, because a relative path inside the native shell reaches
      // https://localhost where app/api is stashed out of the export.
      const res = await apiFetch("/api/auth/signout-others", { method: "POST" });
      // expectOk, not res.ok: the shell can answer that same request with the
      // SPA fallback, HTTP 200 and an HTML body, and this control then said
      // "Signed out of all other devices" while every other session stayed
      // live. A security control that lies is worse than one that is missing.
      await expectOk(res);
      setMsg(t("ui.signedOutOfAllOtherDevices"));
    } catch (e) {
      setFailed(true);
      setMsg(
        e instanceof NotConfirmedError
          ? t("ui.otherSessionsMayStillBeActive", { message: e.message })
          : t("ui.couldntReachServerSessionsActive"),
      );
    } finally {
      setBusy(false);
    }
  }

  const ua = typeof window !== "undefined" ? window.navigator.userAgent : "";
  const label = parseUA(ua, t);

  return (
    <Section title={t("ui.devices")}>
      <Row icon={<Phone />} label={label} description={label === t("ui.thisDevice") ? t("ui.activeSession") : t("ui.thisDevice")} />
      <Row
        icon={<SignOut />}
        label={t("ui.signOutOfAllOther")}
        description={t("securityNew.others")}
      >
        <button type="button" onClick={signOutOthers} disabled={busy} className="ui-quiet ui-small hit-44 ms-[calc(20px+var(--spacing)*3)]">
          {busy ? t("ui.working") : t("ui.signOutOthers")}
        </button>
        {msg && (
          // role="alert" so the outcome of a security action is announced,
          // and a distinct colour so a failure cannot be mistaken for the
          // success it used to always claim.
          <p role="alert" className={`ui-line ms-[calc(20px+var(--spacing)*3)] mt-3 ${failed ? "text-red" : "text-ink"}`}>
            {msg}
          </p>
        )}
      </Row>
    </Section>
  );
}
