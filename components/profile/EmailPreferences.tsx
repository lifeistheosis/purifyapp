"use client";

// The two optional email lists, both off until the reader turns them on.
// Beside PushOptIn on the account page, because the settings screen links to
// everything that needs an account rather than duplicating it.

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Row, Section, Switch } from "@/components/settings/LitPanel";
import { Bells } from "@/components/ui/icons/Bells";
import { Book } from "@/components/ui/icons/Book";
import { Cart } from "@/components/ui/icons/Cart";
import { ChatBubble } from "@/components/ui/icons/ChatBubble";
import { Church } from "@/components/ui/icons/Church";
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

/** Each list's glyph: what it is (Sunday's note, the library's month, the shop, Community's week, a new version). */
const GLYPH: Record<keyof Prefs, React.ReactNode> = {
  productUpdates: <Church size={18} />,
  monthlyNote: <Book size={18} />,
  shopOffers: <Cart size={18} />,
  communityDigest: <ChatBubble size={18} />,
  releaseNews: <Bells size={18} />,
};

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
    <Section id="email" title={t("email.prefs.title")} hint={t("email.prefs.hintLists")}>
      {state.kind === "signed-out" || state.kind === "unavailable" ? (
        <Row label={t("email.prefs.title")} description={t(state.kind === "signed-out" ? "email.prefs.signIn" : "email.prefs.unavailable")} />
      ) : null}
      {shown
        ? rows.map((row) => (
            <Row
              key={row.key}
              icon={GLYPH[row.key]}
              label={row.label}
              description={row.hint}
              control={
                guessed ? (
                  // Read for the first time here: the switch's own room, until it is known.
                  <Skeleton weight="mid" rounded="rounded-full" className="h-[30px] w-[50px] shrink-0" />
                ) : (
                  <Switch on={shown[row.key] === true} onChange={() => void toggle(row.key)} label={row.label} disabled={saving || waiting} />
                )
              }
            />
          ))
        : null}
      {error ? <Row label={t("email.prefs.title")} description={<span className="text-crimson-soft">{error}</span>} /> : null}
    </Section>
  );
}
