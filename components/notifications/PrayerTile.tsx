"use client";

import { useEffect, useRef, useState } from "react";

import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Print } from "@/components/ui/Print";
import { clockParts } from "@/lib/notifications/clock";
import { TIME_STEP_MINUTES, stepTime, type Prayer } from "@/lib/push/times";
import { HOUR_PICTURES } from "@/lib/today/firstScreen";

import "./notifications.css";

/** What of each drawing stands in the tile, however wide it is: the monk on his rock, the church on its hill. */
const AT: Record<Prayer, string> = { morning: "38% 30%", evening: "72% 52%" };

/** How long a time set with a finger rests before it is saved: an iPhone's wheel says each hour it passes. */
const REST_MS = 700;

/** A mouse writes in the field itself, one part after the other, so its time is saved when it leaves (./notifications.css). */
const byMouse = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * One prayer of Settings, Notifications: its name, the time its reminder comes at, and its own switch, on Today's drawing of
 * that hour (app/pieces.css, "Pictures": in the look's own colors). The drawing is there while the reminder is on.
 *
 * The time is the browser's own field, so a phone opens its own clock. It is drawn here as the reader's language writes a
 * time, and the field lies over it unseen; a mouse gets the field itself.
 */
export function PrayerTile({
  which,
  name,
  time,
  locale,
  on,
  known,
  coming,
  waiting,
  disabled,
  onTurn,
  onTime,
}: {
  which: Prayer;
  name: string;
  /** "HH:MM", on its ten-minute step: when it comes, or, while it is off, when it would. */
  time: string;
  locale: string;
  on: boolean;
  /** Whether anything is known of it yet. The first visit of all begins with a switch that says neither. */
  known: boolean;
  /** Asked for, and not there yet: the phone is asking its reader, or the server is being told. */
  coming: boolean;
  /** What is so is still being read. What was last read here is shown, and cannot be changed yet. */
  waiting: boolean;
  /** This device cannot have reminders at all. */
  disabled: boolean;
  onTurn: (on: boolean) => void;
  /** A time the reader chose, on its step. Settled once it is saved, or has come back as it was. */
  onTime: (time: string) => Promise<void>;
}) {
  const field = useRef<HTMLInputElement>(null);
  const rest = useRef(0);
  // What the field holds while the reader is choosing. Null: it says what is saved.
  const [draft, setDraft] = useState<string | null>(null);
  useEffect(() => () => window.clearTimeout(rest.current), []);
  useEffect(() => {
    const f = field.current;
    if (f && draft === null && f.value !== time) f.value = time;
  }, [draft, time]);

  async function save(f: HTMLInputElement) {
    window.clearTimeout(rest.current);
    // The server sends the reminders of ten minutes together, so a time is kept, and shown, as its step's start. A phone's
    // own clock offers every minute whatever the field asks.
    const chosen = stepTime(f.value);
    if (chosen && chosen !== time) {
      f.value = chosen;
      await onTime(chosen);
    }
    setDraft(null);
  }

  const { clock, half } = clockParts(stepTime(draft) ?? time, locale);
  const picture = HOUR_PICTURES[which].src;
  const words = (
    <span aria-hidden={on || undefined} className="hour-clock">
      {clock}
      {half ? <small>{half}</small> : null}
    </span>
  );
  return (
    <div className="hour-tile" data-prayer={which} data-on={on || undefined}>
      <span aria-hidden className="hour-sky tile">
        <span className="hour-picture">
          <Print src={picture} at={AT[which]} />
          {/* eslint-disable-next-line @next/next/no-img-element -- our own small webp, printed in the look's colors */}
          <img src={picture} alt="" decoding="async" className="printed absolute inset-0 h-full w-full object-cover" style={{ objectPosition: AT[which] }} />
        </span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={name}
        aria-busy={coming || waiting || undefined}
        aria-disabled={coming || waiting || undefined}
        disabled={disabled}
        data-coming={coming || undefined}
        data-unread={!known || undefined}
        onClick={() => {
          if (!coming && !waiting) onTurn(!on);
        }}
        className="ui-switch"
      />
      <div className="hour-words">
        <p className="hour-name">{name}</p>
        {on ? (
          <label className="hour-time">
            {words}
            <ChevronDown size={16} className="hour-arrow" />
            <input
              ref={field}
              type="time"
              step={TIME_STEP_MINUTES * 60}
              defaultValue={time}
              disabled={waiting}
              onChange={(e) => {
                const f = e.currentTarget;
                setDraft(f.value);
                window.clearTimeout(rest.current);
                if (!byMouse()) rest.current = window.setTimeout(() => void save(f), REST_MS);
              }}
              onBlur={(e) => void save(e.currentTarget)}
              aria-label={name}
              className="hour-field"
            />
          </label>
        ) : (
          <p className="hour-time">{words}</p>
        )}
      </div>
    </div>
  );
}
