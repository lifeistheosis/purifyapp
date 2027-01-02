"use client";

import { useId, type ReactNode } from "react";

import "./notifications.css";

/**
 * One thing that can be on or off, in a group of Settings, Notifications: its name, a line under it, and its switch. The
 * whole row is the switch, so a finger has all of it (app/pieces.css, "ui-row", "ui-switch").
 */
export function SwitchRow({
  name,
  line,
  lead,
  on,
  known = true,
  coming = false,
  waiting = false,
  said,
  onTurn,
}: {
  name: string;
  line?: ReactNode;
  /** What stands before the name: a picture that is the thing itself, or nothing. */
  lead?: ReactNode;
  on: boolean;
  /** Whether anything is known of it yet. The first visit of all begins with a switch that says neither. */
  known?: boolean;
  /** Asked for, and not there yet. */
  coming?: boolean;
  /** What is so is still being read, or another one is being saved: shown, and not to be changed yet. */
  waiting?: boolean;
  /** Why the last tap did not take, in place of the line. */
  said?: string | null;
  onTurn: (on: boolean) => void;
}) {
  const id = useId();
  const under = said ?? line;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={`${id}n`}
      aria-describedby={under ? `${id}l` : undefined}
      aria-busy={coming || undefined}
      aria-disabled={coming || waiting || undefined}
      onClick={() => {
        if (!coming && !waiting) onTurn(!on);
      }}
      className="ui-row"
    >
      {lead ?? null}
      <span className="ui-words">
        <span id={`${id}n`}>{name}</span>
        {under ? (
          <small id={`${id}l`} className={said ? "text-red" : undefined}>
            {under}
          </small>
        ) : null}
      </span>
      <span aria-hidden className="ui-switch" data-on={on || undefined} data-coming={coming || undefined} data-unread={!known || undefined} />
    </button>
  );
}
