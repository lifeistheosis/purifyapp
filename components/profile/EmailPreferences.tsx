"use client";

// The two optional email lists, both off until the reader turns them on.
// Beside PushOptIn on the account page, because the settings screen links to
// everything that needs an account rather than duplicating it.

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Skeleton } from "@/components/ui/Skeleton";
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

export function EmailPreferences() {
  const { t } = useTranslate();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  async function toggle(key: keyof Prefs) {
    if (state.kind !== "ready" || saving) return;
    const previous = state.prefs;
    const next = { ...previous, [key]: !(previous[key] ?? false) };
    setState({ kind: "ready", prefs: next });
    setSaving(true);
    setError(null);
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
      setError(t("email.prefs.error"));
    } finally {
      setSaving(false);
    }
  }

  // What the rows say: the reader's own once read; meanwhile what was kept, or every list with
  // its switch still to come (`waiting`), so the card stands in its own shape from the start.
  const shown: Prefs | null = state.kind === "ready" ? state.prefs : state.kind === "loading" ? (kept ?? EVERY_LIST) : null;
  const waiting = state.kind === "loading";
  const guessed = waiting && !kept;
  const rows: { key: keyof Prefs; label: string; hint: string }[] = [
    { key: "productUpdates", label: t("email.prefs.productUpdates"), hint: t("email.prefs.productUpdatesHint") },
    ...(shown && typeof shown.monthlyNote === "boolean"
      ? [{ key: "monthlyNote" as const, label: t("email.prefs.monthlyNote"), hint: t("email.prefs.monthlyNoteHint") }]
      : []),
    { key: "shopOffers", label: t("email.prefs.shopOffers"), hint: t("email.prefs.shopOffersHint") },
    ...(shown && typeof shown.communityDigest === "boolean"
      ? [{ key: "communityDigest" as const, label: t("email.prefs.communityDigest"), hint: t("email.prefs.communityDigestHint") }]
      : []),
    ...(shown && typeof shown.releaseNews === "boolean"
      ? [{ key: "releaseNews" as const, label: t("email.prefs.releaseNews"), hint: t("email.prefs.releaseNewsHint") }]
      : []),
  ];

  return (
    <section id="email" className="rounded-md border border-paper/12 bg-paper/[0.03] p-5">
      <p className="mb-2 font-sans text-caption font-semibold text-paper/55">
        {t("email.prefs.title")}
      </p>
      <p className="mb-4 font-serif text-body leading-[1.6] text-paper/85">{t("email.prefs.hint")}</p>

      {state.kind === "signed-out" && <p className="font-sans text-detail text-paper/55">{t("email.prefs.signIn")}</p>}
      {state.kind === "unavailable" && (
        <p className="font-sans text-detail text-paper/55">{t("email.prefs.unavailable")}</p>
      )}

      {shown && (
        <ul className="divide-y divide-paper/8" aria-busy={waiting || undefined}>
          {rows.map((row) => {
            const on = shown[row.key] === true;
            return (
              <li key={row.key} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="font-sans text-ui text-paper">{row.label}</p>
                  <p className="mt-0.5 font-sans text-caption leading-[1.5] text-paper/55">{row.hint}</p>
                </div>
                {guessed ? (
                  // Read for the first time here: the switch's own room, until it is known.
                  <Skeleton weight="mid" rounded="rounded-full" className="h-6 w-11 shrink-0" />
                ) : (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={row.label}
                    disabled={saving || waiting}
                    onClick={() => void toggle(row.key)}
                    className={
                      "hit-44 relative h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-60 " +
                      (on ? "border-gold/50 bg-gold/40" : "border-paper/20 bg-paper/10")
                    }
                  >
                    <span
                      aria-hidden
                      className={
                        "absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-paper transition-[left,right] " +
                        (on ? "start-[22px]" : "start-[3px]")
                      }
                    />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {error ? <p className="mt-3 font-sans text-detail text-red-300">{error}</p> : null}
    </section>
  );
}
