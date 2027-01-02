"use client";

// Email, the second half of Settings, Notifications: the lists a reader can
// have, each with its own switch. What an email is for is said in its row.
// What is not a choice (an order, the membership, a support answer) is said
// in one line under them.

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SwitchRow } from "@/components/notifications/SwitchRow";
import { apiFetch } from "@/lib/api/client";
import { keepNotifications, useKeptNotifications } from "@/lib/notifications/kept";

/**
 * communityDigest is absent until the server has the Community list (20261005),
 * and releaseNews until it has release news (20261011): a new version of
 * Purify, a few times a year, the one row that starts on.
 */
type Prefs = { shopOffers: boolean; productUpdates: boolean; communityDigest?: boolean; releaseNews?: boolean; monthlyNote?: boolean };

/**
 * The lists as the main web has them all, drawn while the reader's own are read for the first
 * time on this device: each row's words at once, only its switch waiting (build 105 note 1).
 */
const EVERY_LIST: Prefs = { productUpdates: false, monthlyNote: false, shopOffers: false, communityDigest: false, releaseNews: false };

type State =
  | { kind: "loading" }
  | { kind: "signed-out" }
  | { kind: "unavailable" }
  | { kind: "ready"; prefs: Prefs };

export function EmailPreferences({ className }: { className?: string }) {
  const { t } = useTranslate();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [saving, setSaving] = useState(false);
  // The list whose last tap was not saved: said in its own row.
  const [failed, setFailed] = useState<keyof Prefs | null>(null);
  // What was last read here (lib/notifications/kept.ts): the page opens as the reader left it,
  // and its switches wait for the answer before they can be changed.
  const kept = useKeptNotifications()?.email ?? null;

  useEffect(() => {
    let alive = true;
    apiFetch("/api/email/preferences")
      .then(async (res) => {
        if (!alive) return;
        if (res.status === 401) return setState({ kind: "signed-out" });
        if (!res.ok) return setState({ kind: "unavailable" });
        const prefs = (await res.json()) as Prefs;
        if (!alive) return;
        setState({ kind: "ready", prefs });
        keepNotifications({ email: prefs });
      })
      .catch(() => alive && setState({ kind: "unavailable" }));
    return () => {
      alive = false;
    };
  }, []);

  async function turn(key: keyof Prefs, on: boolean) {
    if (state.kind !== "ready" || saving) return;
    const previous = state.prefs;
    const next = { ...previous, [key]: on };
    setState({ kind: "ready", prefs: next });
    setSaving(true);
    setFailed(null);
    try {
      const res = await apiFetch("/api/email/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) throw new Error(String(res.status));
      const saved = (await res.json()) as Prefs;
      setState({ kind: "ready", prefs: saved });
      keepNotifications({ email: saved });
    } catch {
      setState({ kind: "ready", prefs: previous });
      setFailed(key);
    } finally {
      setSaving(false);
    }
  }

  // What the rows say: the reader's own once read; meanwhile what was kept, or every list with
  // its switch still to come, so the group stands in its own shape from the start.
  const waiting = state.kind === "loading";
  const shown: Prefs | null = state.kind === "ready" ? state.prefs : waiting ? (kept ?? EVERY_LIST) : null;
  const known = !waiting || kept !== null;

  const list = (key: keyof Prefs) =>
    typeof shown?.[key] === "boolean" ? (
      <SwitchRow
        key={key}
        name={t(`email.prefs.${key}`)}
        line={t(`email.prefs.${key}Hint`)}
        on={known && shown[key] === true}
        known={known}
        waiting={waiting || saving}
        said={failed === key ? t("email.prefs.error") : null}
        onTurn={(on) => void turn(key, on)}
      />
    ) : null;

  return (
    <section id="email" aria-labelledby="email-h" aria-busy={waiting || undefined} className={`scroll-mt-24 ${className ?? ""}`}>
      <h2 id="email-h" className="ui-heading mb-3">
        {t("email.prefs.title")}
      </h2>
      {shown ? (
        <>
          <div className="ui-group">
            {list("productUpdates")}
            {list("monthlyNote")}
            {list("communityDigest")}
            {list("shopOffers")}
            {list("releaseNews")}
          </div>
          <p className="ui-caption mt-2.5 px-4">{t("notices.emailAlways")}</p>
        </>
      ) : (
        <p className="ui-card ui-text">{t(state.kind === "signed-out" ? "email.prefs.signIn" : "email.prefs.unavailable")}</p>
      )}
    </section>
  );
}
