"use client";

// The prayer reminders in Settings, Notifications: morning and evening, each
// with its own switch and its own time. Uses native push (APNs/FCM) inside
// the Capacitor shell and Web Push in the browser, via the reminders facade.
// No third-party notification provider.
//
// They were one switch for both, and it was the only thing that brought a
// device to Purify at all, so a reader who wanted the evening alone had to
// take the morning with it, and one who wanted neither could be told of
// nothing else either (lib/push/reminders.ts).

import { countReminders } from "@/lib/analytics/moreCount";
import { useEffect, useState, type ReactNode } from "react";
import {
  anyReminder,
  reminderTimes,
  remindersStatus,
  setReminder,
  updateReminderTimes,
  type EnableWhy,
  type Prayer,
  type ReminderTimes,
} from "@/lib/push/reminders";
import { letGoIfIdle, whyNotBrought } from "@/lib/push/alerts";
import { isTesting } from "@/lib/onboarding/testing";
import { TIME_STEP_MINUTES, stepTime, timeChange } from "@/lib/push/times";
import { useIsNative } from "@/lib/platform/native";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Row, Section, Switch } from "@/components/settings/LitPanel";
import { Lampada } from "@/components/ui/icons/Lampada";
import { Skeleton } from "@/components/ui/Skeleton";
import { Sun } from "@/components/ui/icons/Sun";
import { keepNotifications, useKeptNotifications, type KeptReminders } from "@/lib/notifications/kept";

type State =
  | { kind: "loading" }
  | { kind: "unsupported" }
  // The times as saved, read before the fields are drawn, so each field
  // starts at the reader's own time. It used to hold nothing after a reload
  // and the fields fell back to 07:00 and 21:00. Null: that prayer is off.
  | { kind: "subscribed"; times: ReminderTimes }
  | { kind: "not-subscribed" }
  | { kind: "denied" };

export function PushOptIn() {
  const { t } = useTranslate();
  // In the apps the notes below speak of the phone, not of a browser: a
  // reader told to open "site settings and refresh" on a phone has nowhere
  // to go, and an iPhone, which never asks twice, can only be answered in
  // its own Settings.
  const native = useIsNative();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  // Said in the row that was tapped, when it did not take. It used to fail in silence:
  // the button went back to "Turn on reminders" as if it had never been pressed.
  // With it, for a tester alone, which wait it was (build 90, note 2).
  const [failed, setFailed] = useState<{ which: Prayer; line: string; why: EnableWhy | null } | null>(null);
  // What was last read here (lib/notifications/kept.ts): the card opens as the reader left it,
  // and its controls wait for the phone's answer before they can be used (build 105 note 1).
  const kept = useKeptNotifications()?.reminders ?? null;

  /** Says what is so now, and keeps it for the next visit. */
  function settle(next: KeptReminders) {
    setState(next);
    keepNotifications({ reminders: next });
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      const status = await remindersStatus();
      const now: KeptReminders = status !== "subscribed" ? { kind: status } : { kind: "subscribed", times: await reminderTimes() };
      if (!alive) return;
      setState(now);
      keepNotifications({ reminders: now });
    })();
    return () => {
      alive = false;
    };
  }, []);

  /** One prayer on or off, and never the other. */
  async function turn(which: Prayer, on: boolean) {
    const had = state.kind === "subscribed" && anyReminder(state.times);
    // What did not take, for its own row: turned on, or turned off.
    const notTaken = on ? "prayers.push.failed" : "profile.followFailed";
    setBusy(true);
    setFailed(null);
    try {
      const result = await setReminder(which, on);
      if (!result.ok) {
        // Null: the reader closed the phone's question, and the same tap asks again.
        const line = await whyNotBrought(result.reason, notTaken);
        if (result.reason === "unsupported") settle({ kind: "unsupported" });
        else if (result.reason === "denied") settle(line ? { kind: "denied" } : { kind: "not-subscribed" });
        if (line) setFailed({ which, line, why: result.why ?? null });
        return;
      }
      const has = anyReminder(result.times);
      settle(has ? { kind: "subscribed", times: result.times } : { kind: "not-subscribed" });
      if (has !== had) countReminders(has ? "on" : "off", "settings");
      // The last of the two: this device is let go, unless an alert still needs it.
      if (!has) await letGoIfIdle();
    } catch {
      setFailed({ which, line: notTaken, why: null });
    } finally {
      setBusy(false);
    }
  }

  // Leaving a field saves that field's time, only when it changed, and never
  // the other one. Both used to go, the other as the screen showed it, which
  // after a reload was its default: moving the evening put the morning back
  // to 07:00 (lib/push/times.ts, timeChange).
  //
  // The field keeps the server's ten-minute step (lib/push/times.ts,
  // stepTime): a time chosen inside a step is shown and saved as its start,
  // which is when the reminder comes. A phone's picker offers every minute
  // whatever the field asks, so the time is set back here when it is left.
  async function saveTime(which: Prayer, input: HTMLInputElement) {
    if (state.kind !== "subscribed") return;
    const stepped = stepTime(input.value);
    if (stepped && stepped !== input.value) input.value = stepped;
    const change = timeChange(state.times, which, input.value);
    if (!change) return;
    setBusy(true);
    try {
      // "kept" is the reader's time too: held on this device and sent on by
      // itself, after a sign-in or at the next visit or launch.
      if ((await updateReminderTimes(change)) !== "failed") {
        settle({ kind: "subscribed", times: { ...state.times, ...change } });
      }
    } finally {
      setBusy(false);
    }
  }

  // What the card shows: what is so, once read; meanwhile what was kept, its controls waiting.
  const view: State = state.kind === "loading" && kept ? kept : state;
  const waiting = state.kind === "loading";

  // What the phone says when reminders cannot be turned on here, over the two rows, until a row says it itself.
  const note =
    view.kind === "unsupported"
      ? native
        ? t("onboard.reminders.unsupported")
        : t("ui.yourBrowserDoesNotSupport")
      : view.kind === "denied" && !failed
        ? native
          ? t("onboard.reminders.blockedPhone")
          : t("ui.notificationsAreBlockedAtThe")
        : null;
  const time = (which: Prayer) => {
    const at = view.kind === "subscribed" ? view.times[which] : null;
    return at === null ? null : (
      <input
        type="time"
        step={TIME_STEP_MINUTES * 60}
        defaultValue={stepTime(at) ?? at}
        disabled={waiting}
        onBlur={(e) => saveTime(which, e.currentTarget)}
        aria-label={t(`prayers.push.${which}`)}
        className="ui-field mt-1.5 block w-auto tabular-nums"
      />
    );
  };
  const row = (which: Prayer, icon: ReactNode) => (
    <Row
      icon={icon}
      label={t(`prayers.push.${which}`)}
      // Under the name, where an alert's own line stands. Beside the switch it covered the name on a narrow phone.
      description={time(which)}
      control={
        <span className="flex min-h-11 shrink-0 items-center">
          {view.kind === "loading" ? (
            // Read for the first time here: the switch's own room, until it is known.
            <Skeleton weight="mid" rounded="rounded-full" className="h-[30px] w-[50px] shrink-0" />
          ) : (
            // Never a dead end: after a try that did not take, or back from the phone's settings, the same switch is the
            // tap again (build 90, note 2).
            <Switch
              on={view.kind === "subscribed" && view.times[which] !== null}
              onChange={(next) => void turn(which, next)}
              label={`${t("prayers.push.label")}: ${t(`prayers.push.${which}`)}`}
              disabled={busy || waiting || view.kind === "unsupported"}
            />
          )}
        </span>
      }
      sub={failed?.which === which ? `${t(failed.line)}${failed.why && isTesting() ? ` ${t(`testers.reminders.${failed.why}`)}` : ""}` : undefined}
    />
  );

  return (
    <div aria-busy={waiting || undefined}>
      <Section id="reminders" title={t("prayers.push.label")} hint={note ?? t("ui.oneNudgeInTheMorning")}>
        {row("morning", <Sun size={18} />)}
        {row("evening", <Lampada size={18} />)}
      </Section>
    </div>
  );
}
