"use client";

// Opt-in opt-out toggle + time pickers for prayer reminders. Lives in
// the signed-in account page. Uses native push (APNs/FCM) inside the
// Capacitor shell and Web Push in the browser, via the reminders facade.
// No third-party notification provider.

import { countReminders } from "@/lib/analytics/moreCount";
import { useEffect, useState } from "react";
import {
  EVENING_DEFAULT,
  MORNING_DEFAULT,
  disableReminders,
  enableReminders,
  reminderTimes,
  remindersStatus,
  updateReminderTimes,
  type EnableWhy,
  type ReminderTimes,
} from "@/lib/push/reminders";
import { isTesting } from "@/lib/onboarding/testing";
import { TIME_STEP_MINUTES, stepTime, timeChange } from "@/lib/push/times";
import { useIsNative } from "@/lib/platform/native";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Skeleton } from "@/components/ui/Skeleton";
import { keepNotifications, useKeptNotifications, type KeptReminders } from "@/lib/notifications/kept";

/** The button that turns reminders on, and the same tap offered again. */
const TURN_ON =
  "inline-flex min-h-11 items-center rounded-pill border border-gold/40 bg-gold/[0.08] text-gold px-5 py-2 font-sans text-detail font-semibold hover:bg-gold/[0.14] transition-colors disabled:opacity-40";

type State =
  | { kind: "loading" }
  | { kind: "unsupported" }
  // The times as saved, read before the fields are drawn, so each field
  // starts at the reader's own time. It used to hold nothing after a reload
  // and the fields fell back to 07:00 and 21:00.
  | { kind: "subscribed"; times: ReminderTimes }
  | { kind: "not-subscribed" }
  | { kind: "denied" };

export function PushOptIn() {
  const { t } = useTranslate();
  // In the apps the two notes below speak of the phone, not of a browser: a
  // reader told to open "site settings and refresh" on a phone has nowhere
  // to go, and an iPhone, which never asks twice, can only be answered in
  // its own Settings.
  const native = useIsNative();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  // Said when turning reminders on did not work. It used to fail in silence:
  // the button went back to "Turn on reminders" as if it had never been pressed.
  // With it, for a tester alone, which wait it was (build 90, note 2).
  const [failed, setFailed] = useState<{ why: EnableWhy | null } | null>(null);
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

  async function subscribe() {
    setBusy(true);
    setFailed(null);
    try {
      const result = await enableReminders();
      if (!result.ok) {
        if (result.reason === "denied") settle({ kind: "denied" });
        else if (result.reason === "unsupported")
          settle({ kind: "unsupported" });
        else setFailed({ why: result.why ?? null });
        return;
      }
      countReminders("on", "settings");
      settle({
        kind: "subscribed",
        times: { morning: MORNING_DEFAULT, evening: EVENING_DEFAULT },
      });
    } catch {
      setFailed({ why: null });
    } finally {
      setBusy(false);
    }
  }

  async function unsubscribe() {
    setBusy(true);
    try {
      await disableReminders();
      countReminders("off", "settings");
      settle({ kind: "not-subscribed" });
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
  async function saveTime(which: keyof ReminderTimes, input: HTMLInputElement) {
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

  return (
    <section className="rounded-md border border-paper/12 bg-paper/[0.03] p-5" aria-busy={waiting || undefined}>
      <p className="font-sans text-caption font-semibold text-paper/55 mb-2">
        {t("prayers.push.label")}
      </p>
      <p className="font-serif text-body text-paper/85 leading-[1.6] mb-4">
        {t("ui.oneNudgeInTheMorning")}
      </p>
      {view.kind === "loading" && (
        // Read for the first time here: the room of the button that most often comes, until it is known.
        <Skeleton weight="mid" rounded="rounded-pill" className="h-11 w-52" />
      )}
      {view.kind === "unsupported" && (
        <p className="font-sans text-detail text-paper/55">
          {native ? t("onboard.reminders.unsupported") : t("ui.yourBrowserDoesNotSupport")}
        </p>
      )}
      {view.kind === "denied" && (
        <>
          <p className="font-sans text-detail text-paper/55">
            {native ? t("onboard.reminders.blockedPhone") : t("ui.notificationsAreBlockedAtThe")}
          </p>
          {/* Never a dead end: back from the settings, the same tap again
              (build 90, note 2). */}
          <button type="button" onClick={subscribe} disabled={busy || waiting} className={`mt-3 ${TURN_ON}`}>
            {busy ? t("prayers.push.turningOn") : t("error.tryAgain")}
          </button>
        </>
      )}
      {view.kind === "not-subscribed" && (
        <>
          <button type="button" onClick={subscribe} disabled={busy || waiting} className={TURN_ON}>
            {busy ? t("prayers.push.turningOn") : failed ? t("error.tryAgain") : t("prayers.push.turnOn")}
          </button>
          {failed ? (
            <p role="alert" className="mt-3 font-sans text-detail text-crimson-soft">
              {t("prayers.push.failed")}
            </p>
          ) : null}
          {/* For a tester alone: which wait it was, in plain words. */}
          {failed?.why && isTesting() ? (
            <p data-testers-line className="mt-2 font-sans text-caption text-paper/65">
              {t(`testers.reminders.${failed.why}`)}
            </p>
          ) : null}
        </>
      )}
      {view.kind === "subscribed" && (
        <div className="space-y-3">
          <div className="flex gap-4 flex-wrap items-end">
            <label className="flex flex-col gap-1">
              <span className="font-sans text-caption text-paper/55">
                {t("prayers.push.morning")}
              </span>
              <input
                type="time"
                step={TIME_STEP_MINUTES * 60}
                defaultValue={stepTime(view.times.morning) ?? view.times.morning}
                disabled={waiting}
                onBlur={(e) => saveTime("morning", e.currentTarget)}
                className="rounded-md border border-paper/15 bg-night px-3 py-1.5 font-sans text-detail text-paper [color-scheme:dark] focus:outline-none focus:border-paper/45 transition-colors"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-sans text-caption text-paper/55">
                {t("prayers.push.evening")}
              </span>
              <input
                type="time"
                step={TIME_STEP_MINUTES * 60}
                defaultValue={stepTime(view.times.evening) ?? view.times.evening}
                disabled={waiting}
                onBlur={(e) => saveTime("evening", e.currentTarget)}
                className="rounded-md border border-paper/15 bg-night px-3 py-1.5 font-sans text-detail text-paper [color-scheme:dark] focus:outline-none focus:border-paper/45 transition-colors"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={unsubscribe}
            disabled={busy || waiting}
            className="font-sans text-caption text-paper/55 hover:text-paper transition-colors disabled:opacity-40"
          >
            {t("prayers.push.turnOff")}
          </button>
        </div>
      )}
    </section>
  );
}
