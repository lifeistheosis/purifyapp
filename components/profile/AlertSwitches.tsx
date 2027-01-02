"use client";
// What reaches the reader's phone from outside the app (2.1, his word of 2026-12-18: "so that someone can customize
// their notifications on what notifications they receive ... distinctions on which notifications. So community, the
// shop, updates"; docs/plans/v2.1/notifications-revamp/). One group of switches: Community, Shop and Updates.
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
import { SwitchRow } from "@/components/notifications/SwitchRow";
import { CommunityPushSwitch } from "@/components/profile/CommunityPushSwitch";
import { communityEnabled } from "@/lib/community/flags";
import { clockLine, endsOnce } from "@/lib/notifications/clock";
import { keepNotifications, useKeptNotifications } from "@/lib/notifications/kept";
import { fetchMyProfile } from "@/lib/profile/client";
import type { MyProfile } from "@/lib/profile/publicProfile";
import { rowLine, turnAlert } from "@/lib/push/alerts";
import { NIGHT_BEGINS, NIGHT_ENDS } from "@/lib/push/times";
import { useAlertsReach } from "@/lib/push/useAlertsReach";

/** What the reader's profile says of the two. Whether they also arrive is `reach`, below. */
type Alerts = { shop: boolean | null; updates: boolean | null };
type State = { kind: "loading" } | { kind: "ready"; alerts: Alerts };

const read = (p: Pick<MyProfile, "settings"> | null | undefined): Alerts => ({
  shop: typeof p?.settings?.pushShop === "boolean" ? p.settings.pushShop : null,
  updates: typeof p?.settings?.pushUpdates === "boolean" ? p.settings.pushUpdates : null,
});

export function AlertSwitches({ className }: { className?: string }) {
  const { t, locale } = useTranslate();
  const kept = useKeptNotifications();
  const [state, setState] = useState<State>({ kind: "loading" });
  // The one that was tapped and is being saved.
  const [busy, setBusy] = useState<keyof Alerts | null>(null);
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

  async function turn(which: keyof Alerts, next: boolean) {
    if (state.kind !== "ready") return;
    const was = state.alerts[which];
    if (was === null) return;
    const put = (on: boolean) => setState((s) => (s.kind === "ready" ? { kind: "ready", alerts: { ...s.alerts, [which]: on } } : s));
    setBusy(which);
    setFailed(null);
    // At once, but for a device that is not here yet: that one is brought before the switch says on.
    if (!next || reach) put(next);
    const turned = await turnAlert(which === "shop" ? "pushShop" : "pushUpdates", next);
    // Not taken: the switch goes back to what is kept, never shows a choice the server does not hold.
    put(turned.ok ? read(turned.profile)[which] ?? was : was);
    if (!turned.ok && turned.line) setFailed({ which, line: turned.line });
    setBusy(null);
  }

  const row = (which: keyof Alerts, on: boolean | null, name: string, line: string) =>
    on === null ? null : (
      <SwitchRow
        name={name}
        line={line}
        on={on}
        // A device on its way: asked for, and not here yet.
        coming={busy === which && !on && reach !== true}
        waiting={busy !== null || waiting}
        said={failed?.which === which ? t(rowLine(failed.line)) : null}
        onTurn={(next) => void turn(which, next)}
      />
    );

  return (
    <section id="alerts" aria-label={t("notifications.alertsTitle")} aria-busy={waiting || undefined} className={`scroll-mt-24 ${className ?? ""}`}>
      <div className="ui-group">
        <CommunityPushSwitch />
        {row("shop", shop, t("notifications.alertsShop"), t("notifications.alertsShopHint"))}
        {row("updates", updates, t("notifications.alertsUpdates"), t("notifications.alertsUpdatesHint"))}
      </div>
      {communityEnabled() ? (
        <p className="ui-caption mt-2.5 px-4">{endsOnce(t("notices.night", { from: clockLine(NIGHT_BEGINS, locale), to: clockLine(NIGHT_ENDS, locale) }))}</p>
      ) : null}
    </section>
  );
}
