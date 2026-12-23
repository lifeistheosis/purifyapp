"use client";

import { useReducedMotion } from "@/lib/ui/motion";

export type Stop<T extends string> = {
  id: T;
  name: string;
  count: number;
  /** What is counted, for a reader who hears it: "jobs", "pieces". */
  unit: string;
  /** Something here waits on him: a bright ring. */
  calls?: boolean;
};

/**
 * One way along a line, each stop with how many stand at it: the pipeline's steps and the stock's (his word on the
 * first, 2026-12-23: "that looks so beautiful"). A tap opens a stop, and a second tap goes back.
 */
export function Track<T extends string>({ label, stops, value, onPick }: { label: string; stops: Stop<T>[]; value: T | null; onPick: (id: T) => void }) {
  const still = useReducedMotion();
  return (
    <div className="relative" role="group" aria-label={label}>
      <span aria-hidden className="absolute top-[21px] h-px overflow-hidden" style={{ insetInline: `${100 / (stops.length * 2)}%`, background: "var(--adm-line-strong)" }}>
        {still ? null : <span className="adm-pipe-light block h-full w-full" />}
      </span>
      <ul className="relative grid" style={{ gridTemplateColumns: `repeat(${stops.length}, minmax(0, 1fr))` }}>
        {stops.map((s) => {
          const on = s.id === value;
          return (
            <li key={s.id} className="grid justify-items-center">
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${s.name}: ${s.count} ${s.unit}${s.calls ? ", waiting on you" : ""}`}
                onClick={() => onPick(s.id)}
                className="adm-control grid min-h-[76px] w-full min-w-11 content-start justify-items-center gap-2 rounded-[10px]"
                style={{ "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties}
              >
                <span
                  className="grid size-[42px] place-items-center rounded-full font-sans text-[16px] font-[650] tabular-nums transition-[background-color,color,box-shadow] duration-200"
                  style={{
                    background: on ? "var(--adm-accent)" : "var(--adm-sheet)",
                    color: on ? "var(--adm-on-accent)" : s.count ? "var(--adm-ink)" : "var(--adm-ink-3)",
                    boxShadow: on || s.calls ? "inset 0 0 0 1.5px var(--adm-accent)" : "inset 0 0 0 1px var(--adm-line-strong)",
                  }}
                >
                  {s.count}
                </span>
                <span
                  className="text-balance px-0.5 text-center font-sans text-[12px] leading-[15px]"
                  style={on ? { color: "var(--adm-ink)", fontWeight: 600 } : { color: "var(--adm-ink-3)" }}
                >
                  {s.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
