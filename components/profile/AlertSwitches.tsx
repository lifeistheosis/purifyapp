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
//
// On means asked for, and arriving: turning one on brings this device with it (lib/push/alerts.ts). They used to
// reach only a device whose prayer reminders were on, and no screen said so.

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { CommunityPushSwitch } from "@/components/profile/CommunityPushSwitch";
import { Row, Section, Switch as LitSwitch } from "@/components/settings/LitPanel";
import { Cross } from "@/components/ui/icons/Cross";
import { Tag } from "@/components/ui/icons/Tag";
import { keepNotifications, useKeptNotifications } from "@/lib/notifications/kept";
import { fetchMyProfile } from "@/lib/profile/client";
import type { MyProfile } from "@/lib/profile/publicProfile";
import { turnAlert } from "@/lib/push/alerts";
import { useAlertsReach } from "@/lib/push/useAlertsReach";

/** What the reader's profile says of the two. Whether they also arrive is `reach`, below. */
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
  // Why one did not turn on, or was not saved: said in the row that was tapped. It used to go back without a word.
  const [failed, setFailed] = useState<{ which: keyof Alerts; line: string } | null>(null);
  const reach = useAlertsReach();

  useEffect(() => {
    let alive = true;
    void fetchMyProfile().then((r) => {
      if (alive) setState({ kind: "ready", alerts: r.ok ? read(r.profile) : { shop: null, updates: null } });
    });
    return () => {
      alive = false;
    };
  }, []);

  // While the answer comes, what was last shown here; the room for nothing else.
  const waiting = state.kind === "loading" || reach === null;
  const shown = (which: keyof Alerts): boolean | null => {
    if (waiting) return kept?.[which] ?? null;
    const asked = state.kind === "ready" ? state.alerts[which] : null;
    return asked === null ? null : asked && reach === true;
  };
  const shop = shown("shop");
  const updates = shown("updates");
  useEffect(() => {
    if (waiting) return;
    keepNotifications({ ...(shop === null ? {} : { shop }), ...(updates === null ? {} : { updates }) });
  }, [waiting, shop, updates]);

  async function flip(which: keyof Alerts) {
    if (state.kind !== "ready" || waiting || busy) return;
    const was = state.alerts[which];
    if (was === null) return;
    const next = !shown(which);
    const put = (on: boolean) => setState((s) => (s.kind === "ready" ? { kind: "ready", alerts: { ...s.alerts, [which]: on } } : s));
    setBusy(true);
    setFailed(null);
    // At once, but for a device that is not here yet: that one is brought before the switch says on.
    if (!next || reach) put(next);
    const turned = await turnAlert(which === "shop" ? "pushShop" : "pushUpdates", next);
    // Not taken: the switch goes back to what is kept, never shows a choice the server does not hold.
    put(turned.ok ? read(turned.profile)[which] ?? was : was);
    if (!turned.ok && turned.line) setFailed({ which, line: turned.line });
    setBusy(false);
  }

  const row = (which: keyof Alerts, on: boolean | null, icon: React.ReactNode, label: string, hint: string) =>
    on === null ? null : (
      <Row
        icon={icon}
        label={label}
        description={hint}
        control={<LitSwitch on={on} onChange={() => void flip(which)} label={label} disabled={busy || waiting} />}
        sub={failed?.which === which ? t(failed.line) : undefined}
      />
    );

  return (
    <div className={className} aria-busy={waiting || undefined}>
      <Section id="alerts" title={t("notifications.alertsTitle")} hint={t("notifications.alertsHint")}>
        <CommunityPushSwitch variant="inSection" />
        {row("shop", shop, <Tag size={18} />, t("notifications.alertsShop"), t("notifications.alertsShopHint"))}
        {row("updates", updates, <Cross size={18} />, t("notifications.alertsUpdates"), t("notifications.alertsUpdatesHint"))}
      </Section>
    </div>
  );
}
