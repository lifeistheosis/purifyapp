"use client";

// Community notifications, beside the prayer reminders in Settings,
// Notifications (1.8). Replies, mentions and greetings reach the reader's
// devices only while this is on (lib/community/push.ts).
//
// On means asked for, and arriving: turning it on brings this device with it
// (lib/push/alerts.ts). It used to reach only a device whose prayer reminders
// were on, so it could say "on" where nothing would ever come.
//
// The switch was in Edit profile alone, three screens from the reminders, so
// a reader looking for "notifications" in Settings found the reminders and
// email and not this. It is kept in one place, profiles.push_community, and
// every screen reads and writes that one value (lib/profile/client.ts,
// communityPushOn): Edit profile keeps its switch as a second way in, and
// the welcome questions offer it beside the reminders as they turn on
// (components/onboarding/RemindersOn.tsx, the "row" look). Off until the
// reader turns it on: asked for, never on by default.

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Row, Section, Switch as LitSwitch } from "@/components/settings/LitPanel";
import { Bell } from "@/components/ui/icons/Bell";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { communityEnabled } from "@/lib/community/flags";
import { keepNotifications, useKeptNotifications } from "@/lib/notifications/kept";
import { communityPushOn, fetchMyProfile } from "@/lib/profile/client";
import { turnAlert } from "@/lib/push/alerts";
import { useAlertsReach } from "@/lib/push/useAlertsReach";

/** `on`: what the reader's profile says. Whether it also arrives is `reach`, below. */
type State = { kind: "loading" } | { kind: "ready"; on: boolean } | { kind: "unavailable" };

export function CommunityPushSwitch({
  variant = "card",
  className,
}: {
  /**
   * "card": a card of its own. "row": a line among others, as beside the reminders. "inSection": one row of
   * Settings' card of alerts (2.1, components/profile/AlertSwitches.tsx), beside Shop and Updates.
   */
  variant?: "card" | "row" | "inSection";
  className?: string;
}) {
  const { t } = useTranslate();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  // Why it did not turn on, or was not saved: said in the row that was tapped. It used to go back without a word.
  const [line, setLine] = useState<string | null>(null);
  const reach = useAlertsReach();
  // What was last shown here (lib/notifications/kept.ts; build 105 note 1).
  const kept = useKeptNotifications()?.community;

  useEffect(() => {
    if (!communityEnabled()) return;
    let alive = true;
    void fetchMyProfile().then((r) => {
      if (alive) setState(r.ok ? { kind: "ready", on: communityPushOn(r.profile) } : { kind: "unavailable" });
    });
    return () => {
      alive = false;
    };
  }, []);

  const waiting = state.kind === "loading" || reach === null;
  const on = waiting ? kept === true : state.kind === "ready" && state.on && reach === true;
  const read = !waiting && state.kind === "ready";
  useEffect(() => {
    if (read) keepNotifications({ community: on });
  }, [read, on]);

  // Nothing to switch where Community is not open, and nothing said once the
  // reader's own setting cannot be read: a switch drawn at a guess would be a
  // promise about their phone. While it is being read, Settings' card stands
  // in its own shape at once (build 105 note 1: it used to come a beat after
  // the page and push the email card down): with what was last read here,
  // waiting to be changed until the answer is in, or with the switch's room
  // held. The welcome's row comes only with its answer, as it did.
  if (!communityEnabled() || state.kind === "unavailable") return null;
  if (waiting && variant === "row") return null;

  async function flip() {
    if (state.kind !== "ready" || waiting || busy) return;
    const was = state.on;
    const next = !on;
    setBusy(true);
    setLine(null);
    // At once, but for a device that is not here yet: that one is brought before the switch says on.
    if (!next || reach) setState({ kind: "ready", on: next });
    const turned = await turnAlert("pushCommunity", next);
    // Not taken: the switch goes back to what is kept, never shows a choice
    // the server does not hold.
    setState({ kind: "ready", on: turned.ok ? communityPushOn(turned.profile) : was });
    if (!turned.ok) setLine(turned.line);
    setBusy(false);
  }

  const toggle =
    waiting && kept === undefined ? (
      <Skeleton weight="mid" rounded="rounded-full" className="my-[7px] h-[30px] w-[52px] shrink-0" />
    ) : (
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={t("profile.pushToggle")}
        disabled={busy || waiting}
        onClick={() => void flip()}
        className="ui-switch shrink-0"
      />
    );

  // Settings' card: the lit panel's own switch, or its room while the answer comes.
  const card =
    waiting && kept === undefined ? (
      <Skeleton weight="mid" rounded="rounded-full" className="h-[30px] w-[50px] shrink-0" />
    ) : (
      <LitSwitch on={on} onChange={() => void flip()} label={t("profile.pushToggle")} disabled={busy || waiting} />
    );

  if (variant === "row") {
    return (
      <div className={cn("flex items-center justify-between gap-4", className)}>
        <div className="min-w-0">
          <p className="font-sans text-ui text-paper">{t("profile.pushToggle")}</p>
          <p className="mt-0.5 font-sans text-caption leading-[1.5] text-paper/55">{t("profile.pushToggleHint")}</p>
          {line ? <p role="status" className="mt-1.5 font-sans text-caption leading-[1.5] text-paper/75">{t(line)}</p> : null}
        </div>
        {toggle}
      </div>
    );
  }

  if (variant === "inSection") {
    return <Row icon={<Bell size={18} />} label={t("notifications.alertsCommunity")} description={t("notifications.alertsCommunityHint")} control={card} sub={line ? t(line) : undefined} />;
  }

  return (
    <div className={className} aria-busy={waiting || undefined}>
      <Section id="community">
        <Row icon={<Bell size={18} />} label={t("profile.pushToggle")} description={t("profile.pushToggleHint")} control={card} sub={line ? t(line) : undefined} />
      </Section>
    </div>
  );
}
