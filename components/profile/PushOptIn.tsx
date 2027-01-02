"use client";

// The prayer reminders in Settings, Notifications: morning and evening, each
// with its own switch and its own time, as two windows on their hours
// (components/notifications/PrayerTile.tsx, N55). Uses native push (APNs/FCM)
// inside the Capacitor shell and Web Push in the browser, via the reminders
// facade. No third-party notification provider.
//
// They were one switch for both, and it was the only thing that brought a
// device to Purify at all, so a reader who wanted the evening alone had to
// take the morning with it, and one who wanted neither could be told of
// nothing else either (lib/push/reminders.ts).

import { countReminders } from "@/lib/analytics/moreCount";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  anyReminder,
  changeWaits,
  reminderTimes,
  remindersStatus,
  setReminder,
  updateReminderTimes,
  type EnableWhy,
  type Prayer,
  type ReminderTimes,
} from "@/lib/push/reminders";
import { letGoIfIdle, whyNotBrought } from "@/lib/push/alerts";
import { onDeviceChange } from "@/lib/push/onDeviceChange";
import { isTesting } from "@/lib/onboarding/testing";
import { stepTime, timeChange } from "@/lib/push/times";
import { useTimesBefore } from "@/lib/push/useTimesBefore";
import { useIsNative } from "@/lib/platform/native";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Blocked } from "@/components/notifications/Blocked";
import { PrayerTile } from "@/components/notifications/PrayerTile";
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

/** What is so now, read from the phone or the browser. */
async function readReminders(): Promise<KeptReminders> {
  const status = await remindersStatus();
  return status !== "subscribed" ? { kind: status } : { kind: "subscribed", times: await reminderTimes() };
}

export function PushOptIn() {
  const { t, locale } = useTranslate();
  const native = useIsNative();
  const [state, setState] = useState<State>({ kind: "loading" });
  // The one that was tapped and is not there yet: the phone is asking its reader, or the server is being told.
  const [coming, setComing] = useState<Prayer | null>(null);
  // From the reader's first tap a change moves. Nothing does as the page opens.
  const [live, setLive] = useState(false);
  // Said under the two when a tap did not take. It used to fail in silence:
  // the button went back to "Turn on reminders" as if it had never been pressed.
  // With it, for a tester alone, which wait it was (build 90, note 2).
  const [failed, setFailed] = useState<{ line: string; why: EnableWhy | null } | null>(null);
  // A change the website has not heard yet: kept here, and sent by itself when there is a signal. Until then the old hour
  // can still ring, so it is said (docs/plans/update-notes/test-builds/check-126.md, 12).
  const [waits, setWaits] = useState(false);
  // What was last read here (lib/notifications/kept.ts): the card opens as the reader left it,
  // and its controls wait for the phone's answer before they can be used (build 105 note 1).
  const kept = useKeptNotifications()?.reminders ?? null;
  // When each would come, were it turned on: its time before it was turned off, else its default.
  const before = useTimesBefore();

  /** Says what is so now, and keeps it for the next visit. */
  const settle = useCallback((next: KeptReminders) => {
    setState(next);
    setWaits(changeWaits());
    keepNotifications({ reminders: next });
  }, []);

  // While a tap is on its way, what it did is said by the tap itself, below.
  const turning = useRef(false);
  useEffect(() => {
    let alive = true;
    const read = async () => {
      if (turning.current) return;
      const now = await readReminders();
      if (alive && !turning.current) settle(now);
    };
    void read();
    // An alert that was refused on this page, or the reader back from the phone's settings: read again.
    const stop = onDeviceChange(() => void read());
    return () => {
      alive = false;
      stop();
    };
  }, [settle]);

  /** One prayer on or off, and never the other. */
  async function turn(which: Prayer, on: boolean) {
    const had = state.kind === "subscribed" && anyReminder(state.times);
    // What did not take, said in its own words: turned on, or turned off.
    const notTaken = on ? "prayers.push.failed" : "profile.followFailed";
    turning.current = true;
    setLive(true);
    setComing(which);
    setFailed(null);
    try {
      const result = await setReminder(which, on);
      if (!result.ok) {
        // Null: the reader closed the phone's question, and the same tap asks again.
        const line = await whyNotBrought(result.reason, notTaken);
        // Where the phone lets none through, the card over the two says it, with the way to change it.
        if (result.reason === "unsupported") settle({ kind: "unsupported" });
        else if (result.reason === "denied") settle(line ? { kind: "denied" } : { kind: "not-subscribed" });
        else if (line) setFailed({ line, why: result.why ?? null });
        return;
      }
      const has = anyReminder(result.times);
      settle(has ? { kind: "subscribed", times: result.times } : { kind: "not-subscribed" });
      if (has !== had) countReminders(has ? "on" : "off", "settings");
      // The last of the two: this device is let go, unless an alert still needs it.
      if (!has) await letGoIfIdle();
    } catch {
      setFailed({ line: notTaken, why: null });
    } finally {
      turning.current = false;
      setComing(null);
    }
  }

  // A time set is saved by itself, only when it changed, and never the other
  // one. Both used to go, the other as the screen showed it, which after a
  // reload was its default: moving the evening put the morning back to 07:00
  // (lib/push/times.ts, timeChange).
  async function saveTime(which: Prayer, time: string) {
    if (state.kind !== "subscribed") return;
    const change = timeChange(state.times, which, time);
    if (!change) return;
    setFailed(null);
    // "kept" is the reader's time too: held on this device and sent on by
    // itself, when the signal comes back or after a sign-in.
    if ((await updateReminderTimes(change)) !== "failed") settle({ kind: "subscribed", times: { ...state.times, ...change } });
    else setFailed({ line: "profile.followFailed", why: null });
  }

  // What the card shows: what is so, once read; meanwhile what was kept, its controls waiting.
  const view: State = state.kind === "loading" && kept ? kept : state;
  const waiting = state.kind === "loading";

  const tile = (which: Prayer, name: string) => {
    const at = view.kind === "subscribed" ? view.times[which] : null;
    const time = at ?? before[which];
    return (
      <PrayerTile
        which={which}
        name={name}
        time={stepTime(time) ?? time}
        locale={locale}
        on={at !== null}
        known={view.kind !== "loading"}
        coming={coming === which}
        // Never a dead end: after a try that did not take, or back from the phone's settings, the same switch is the
        // tap again (build 90, note 2).
        waiting={waiting || (coming !== null && coming !== which)}
        disabled={view.kind === "unsupported"}
        onTurn={(next) => void turn(which, next)}
        onTime={(next) => saveTime(which, next)}
      />
    );
  };

  return (
    <section id="reminders" aria-label={t("prayers.push.label")} aria-busy={waiting || undefined} className="scroll-mt-24">
      {view.kind === "denied" || view.kind === "unsupported" ? <Blocked why={view.kind} native={native} /> : null}
      <div className="hour-pair" data-live={live || undefined}>
        {tile("morning", t("onboard.reminders.morningTitle"))}
        {tile("evening", t("onboard.reminders.eveningTitle"))}
      </div>
      <p role="status" className={`ui-line mt-2.5 px-4 empty:hidden ${failed ? "text-red" : ""}`}>
        {failed ? `${t(failed.line)}${failed.why && isTesting() ? ` ${t(`testers.reminders.${failed.why}`)}` : ""}` : waits ? t("player.offline.waitSignal") : null}
      </p>
    </section>
  );
}
