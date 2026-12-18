"use client";
// What reaches the reader's phone from outside the app (2.1, his word of 2026-12-18: "so that someone can customize
// their notifications on what notifications they receive ... distinctions on which notifications. So community, the
// shop, updates"; docs/plans/v2.1/notifications-revamp/). One card of three switches: Community, Shop and Updates.
// His answer the same day: the new two are off until the reader turns them on, as Community is. The bell inside the
// app shows everything whatever they say.
//
// Each is kept on the reader's profile (profiles.push_shop, push_updates), the one place every sender reads. Until
// the database can keep them (20261218103555_notifications_revamp.sql) the two are not drawn: a switch drawn at a
// guess would be a promise about the reader's phone, as CommunityPushSwitch says of its own.

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { CommunityPushSwitch } from "@/components/profile/CommunityPushSwitch";
import { Row, Section, Switch as LitSwitch } from "@/components/settings/LitPanel";
import { Cross } from "@/components/ui/icons/Cross";
import { Tag } from "@/components/ui/icons/Tag";
import { keepNotifications, useKeptNotifications } from "@/lib/notifications/kept";
import { fetchMyProfile, saveMyProfile } from "@/lib/profile/client";
import type { MyProfile } from "@/lib/profile/publicProfile";

type Alerts = { shop: boolean | null; updates: boolean | null };
type State = { kind: "loading" } | { kind: "ready"; alerts: Alerts };

const read = (p: Pick<MyProfile, "settings"> | null | undefined): Alerts => ({
  shop: typeof p?.settings?.pushShop === "boolean" ? p.settings.pushShop : null,
  updates: typeof p?.settings?.pushUpdates === "boolean" ? p.settings.pushUpdates : null,
});

export function AlertSwitches({ className }: { className?: string }) {
  const { t } = useTranslate();
  const kept = useKeptNotifications();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    void fetchMyProfile().then((r) => {
      if (alive) setState({ kind: "ready", alerts: r.ok ? read(r.profile) : { shop: null, updates: null } });
    });
    return () => {
      alive = false;
    };
  }, []);

  async function flip(which: keyof Alerts) {
    if (state.kind !== "ready" || busy) return;
    const was = state.alerts[which];
    if (was === null) return;
    const next = !was;
    setBusy(true);
    setState({ kind: "ready", alerts: { ...state.alerts, [which]: next } });
    const saved = await saveMyProfile(which === "shop" ? { pushShop: next } : { pushUpdates: next });
    // Not taken: the switch goes back to what is kept, never shows a choice the server does not hold.
    const now = saved.ok ? read(saved.profile)[which] ?? was : was;
    setState((s) => (s.kind === "ready" ? { kind: "ready", alerts: { ...s.alerts, [which]: now } } : s));
    if (saved.ok) keepNotifications(which === "shop" ? { shop: now } : { updates: now });
    setBusy(false);
  }

  // While the answer comes, what was last read here; the room for nothing else.
  const alerts: Alerts = state.kind === "ready" ? state.alerts : { shop: kept?.shop ?? null, updates: kept?.updates ?? null };
  const waiting = state.kind === "loading";
  const row = (which: keyof Alerts, icon: React.ReactNode, label: string, hint: string) =>
    alerts[which] === null ? null : (
      <Row
        icon={icon}
        label={label}
        description={hint}
        control={<LitSwitch on={alerts[which] === true} onChange={() => void flip(which)} label={label} disabled={busy || waiting} />}
      />
    );

  return (
    <div className={className} aria-busy={waiting || undefined}>
      <Section id="alerts" title={t("notifications.alertsTitle")} hint={t("notifications.alertsHint")}>
        <CommunityPushSwitch variant="inSection" />
        {row("shop", <Tag size={18} />, t("notifications.alertsShop"), t("notifications.alertsShopHint"))}
        {row("updates", <Cross size={18} />, t("notifications.alertsUpdates"), t("notifications.alertsUpdatesHint"))}
      </Section>
    </div>
  );
}
