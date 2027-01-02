"use client";

import { useId, type ReactNode } from "react";

import { Check } from "@/components/ui/icons/Check";

/**
 * One choice among a few, each a line to tick: how long a prayer is asked
 * for, what it is for, the prayer that goes with the name, how long a reader
 * carries it, the reason on a report (1.9). Drawn as the prayers to tick are
 * (components/prayers/PlaceChips.tsx), which the owner picked over a cloud of
 * pills (2026-10-29: never pills for a choice). There several may be ticked;
 * here one is, so it is a radio group to a screen reader. On a keyboard the
 * arrows go from line to line and Space or Enter takes the one they stand on:
 * a choice may close the sheet it stands in, so it is never made on the way
 * past.
 */
export function TickLines<T extends string | number>({
  value,
  options,
  onChange,
  labelledBy,
}: {
  value: T | null;
  options: readonly { id: T; label: string; desc?: ReactNode }[];
  onChange: (next: T) => void;
  /** The id of the line that names the choice. */
  labelledBy: string;
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="ui-group">
      {options.map((o, i) => {
        const on = o.id === value;
        return (
          <button
            key={String(o.id)}
            type="button"
            role="radio"
            aria-checked={on}
            // One stop for the keyboard: the ticked line, or the first.
            tabIndex={on || (value === null && i === 0) ? 0 : -1}
            onClick={() => onChange(o.id)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const lines = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
              lines?.[(i + step + options.length) % options.length]?.focus();
            }}
            className="ui-row"
          >
            <span aria-hidden className="ui-check" data-on={on ? "" : undefined}>
              <Check size={13} />
            </span>
            <span className="ui-words">
              {o.label}
              {o.desc ? <small>{o.desc}</small> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * One line to tick, on its own: the family's blessing, the rules and the
 * Terms where prayers are asked for, and the two lines a picture needs
 * (components/campaigns/CampaignPictures.tsx).
 *
 * `link` is for a line whose last words open something (the Terms of
 * Service, in their sheet). A link cannot stand inside a button, so with one
 * the tick is the button and the words are its label beside it: a tap on the
 * tick or on the words ticks, as before, and a tap on the link opens it and
 * ticks nothing (the browser's own rule for a link inside a label). It reads
 * to a screen reader as one line, the link's words in it.
 */
export function TickBox({ on, onChange, children, link }: { on: boolean; onChange: (next: boolean) => void; children: ReactNode; link?: ReactNode }) {
  const id = useId();
  if (link) {
    return (
      <div className="flex min-h-11 w-full items-start gap-3 py-2 text-start">
        <button id={id} type="button" role="checkbox" aria-checked={on} onClick={() => onChange(!on)} className="hit-44 flex-none">
          <span aria-hidden className="ui-check" data-on={on ? "" : undefined}>
            <Check size={13} />
          </span>
        </button>
        <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer font-sans text-ui leading-[1.45] text-ink">
          {children} {link}
        </label>
      </div>
    );
  }
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={() => onChange(!on)} className="ui-row">
      <span aria-hidden className="ui-check" data-on={on ? "" : undefined}>
        <Check size={13} />
      </span>
      <span className="min-w-0 flex-1 font-sans text-ui leading-[1.45] text-ink">{children}</span>
    </button>
  );
}
