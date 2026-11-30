"use client";

// The calendar, clean (his words, 2026-11-30: "a custom calendar for us ... super clean, super
// minimalist ... organic, live, self-updating ... send notifications ... and notices on my email";
// docs/plans/v2.0/calendar.md). One month, phone first: a mark on each day with something on it,
// today held in ink, and the chosen day opened under the month (beside it, on a computer). Done
// things fade. What fills it is Purify's own (the routine, the release, the box, money, the
// Church's feasts) and his own items; this draws whatever it is given.

import { useEffect, useMemo, useState } from "react";

import { Check } from "@/components/ui/icons/Check";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Plus } from "@/components/ui/icons/Plus";

export type CalendarKind = "rhythm" | "release" | "money" | "box" | "church" | "mine";
export type CalendarItem = { id: string; date: string; title: string; kind: CalendarKind; done?: boolean };

export const KIND_WORD: Record<CalendarKind, string> = {
  rhythm: "Routine",
  release: "Release",
  money: "Money",
  box: "EIKON Box",
  church: "The Church",
  mine: "Yours",
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (y: number, m0: number, d: number) => `${y}-${pad(m0 + 1)}-${pad(d)}`;

/** The weeks a month's grid needs, from the Sunday on or before its first: five, or six when it spills over. */
export function monthDays(year: number, month0: number): string[] {
  const first = new Date(Date.UTC(year, month0, 1));
  const start = new Date(first.getTime() - first.getUTCDay() * 86_400_000);
  const inMonth = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const weeks = Math.ceil((first.getUTCDay() + inMonth) / 7);
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(start.getTime() + i * 86_400_000);
    return keyOf(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  });
}

const monthName = (year: number, month0: number) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month0, 1)));
const dayName = (key: string) =>
  new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`));

const INK = { color: "var(--adm-ink)" };
const INK_2 = { color: "var(--adm-ink-2)" };
const INK_3 = { color: "var(--adm-ink-3)" };

export function MonthCalendar({
  items,
  today,
  onAdd,
  onView,
  onOpen,
}: {
  items: readonly CalendarItem[];
  today: string;
  onAdd?: (day: string) => void;
  /** The first and last day the grid shows, each time the month changes: what to fetch. */
  onView?: (from: string, to: string) => void;
  /** Open one of the chosen day's things (its sheet), when it can be opened. */
  onOpen?: (id: string) => void;
}) {
  const [view, setView] = useState(() => ({ year: Number(today.slice(0, 4)), month0: Number(today.slice(5, 7)) - 1 }));
  const [chosen, setChosen] = useState(today);
  const days = useMemo(() => monthDays(view.year, view.month0), [view]);
  useEffect(() => {
    onView?.(days[0], days[days.length - 1]);
  }, [days, onView]);
  const byDay = useMemo(() => {
    const m = new Map<string, CalendarItem[]>();
    for (const it of items) m.set(it.date, [...(m.get(it.date) ?? []), it]);
    return m;
  }, [items]);
  const inMonth = (key: string) => Number(key.slice(5, 7)) - 1 === view.month0;
  const step = (n: number) =>
    setView((v) => {
      const d = new Date(Date.UTC(v.year, v.month0 + n, 1));
      return { year: d.getUTCFullYear(), month0: d.getUTCMonth() };
    });
  const agenda = byDay.get(chosen) ?? [];

  return (
    <section data-month-calendar="" className="grid gap-6 md:grid-cols-[minmax(0,1fr)_300px] md:items-start">
      <div>
        <header className="flex items-center justify-between">
          <h2 className="text-[22px] font-semibold tracking-[-0.01em]" style={INK}>
            {monthName(view.year, view.month0)}
          </h2>
          <div className="flex">
            <button type="button" aria-label="The month before" onClick={() => step(-1)} className="inline-flex h-11 w-11 items-center justify-center rounded-full" style={INK_2}>
              <ChevronLeft size={18} aria-hidden className="rtl:-scale-x-100" />
            </button>
            <button type="button" aria-label="The month after" onClick={() => step(1)} className="inline-flex h-11 w-11 items-center justify-center rounded-full" style={INK_2}>
              <ChevronRight size={18} aria-hidden className="rtl:-scale-x-100" />
            </button>
          </div>
        </header>

        <div className="mt-3 grid grid-cols-7" aria-hidden="true">
          {WEEKDAYS.map((w) => (
            <span key={w} className="pb-2 text-center text-[12px] font-medium" style={INK_3}>
              {w.slice(0, 1)}
            </span>
          ))}
        </div>

        <div role="grid" aria-label={monthName(view.year, view.month0)} className="grid grid-cols-7 gap-y-1">
          {days.map((key) => {
            const list = byDay.get(key) ?? [];
            const isToday = key === today;
            const isChosen = key === chosen;
            const day = Number(key.slice(8, 10));
            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                aria-selected={isChosen}
                aria-label={`${dayName(key)}${list.length ? `, ${list.length} ${list.length === 1 ? "thing" : "things"}` : ""}`}
                onClick={() => setChosen(key)}
                className="flex min-h-[52px] flex-col items-center justify-start gap-1 rounded-[12px] pt-1.5 md:min-h-[88px]"
                style={{ boxShadow: isChosen ? "inset 0 0 0 1.5px var(--adm-ink-2)" : undefined }}
              >
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[14px] font-medium tabular-nums"
                  style={isToday ? { background: "var(--adm-ink)", color: "var(--adm-bg)" } : inMonth(key) ? INK : INK_3}
                >
                  {day}
                </span>
                {/* The marks, on a phone: one for each thing, three at most; a thing done is a ring.
                    A computer names them instead, so each thing is said once (his rule, 2026-11-22). */}
                <span className="flex h-1.5 items-center gap-[3px] md:hidden" aria-hidden="true">
                  {list.slice(0, 3).map((it) => (
                    <span
                      key={it.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={it.done ? { boxShadow: "inset 0 0 0 1px var(--adm-ink-3)" } : { background: "var(--adm-ink-2)" }}
                    />
                  ))}
                </span>
                {/* On a computer, the first two by name. */}
                <span className="hidden w-full flex-col gap-0.5 px-1.5 text-start md:flex">
                  {list.slice(0, 2).map((it) => (
                    <span key={it.id} className="truncate text-[12px] leading-4" style={it.done ? INK_3 : INK_2}>
                      {it.title}
                    </span>
                  ))}
                  {list.length > 2 ? (
                    <span className="text-[12px] leading-4" style={INK_3}>
                      {`${list.length - 2} more`}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div data-month-agenda="" aria-live="polite">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[16px] font-semibold" style={INK}>
            {dayName(chosen)}
          </h3>
          {onAdd ? (
            <button type="button" onClick={() => onAdd(chosen)} aria-label={`Add to ${dayName(chosen)}`} className="inline-flex h-11 w-11 items-center justify-center rounded-full" style={INK_2}>
              <Plus size={18} aria-hidden />
            </button>
          ) : null}
        </div>
        {agenda.length ? (
          <ul className="mt-2">
            {agenda.map((it, i) => {
              const row = (
                <>
                  <span className="mt-[7px] inline-flex h-2 w-2 shrink-0 rounded-full" aria-hidden="true" style={it.done ? { boxShadow: "inset 0 0 0 1px var(--adm-ink-3)" } : { background: "var(--adm-ink-2)" }} />
                  <span className="min-w-0 flex-1 text-start">
                    <span className="block text-[15px] leading-5" style={it.done ? INK_3 : INK}>
                      {it.title}
                    </span>
                    <span className="mt-0.5 block text-[12.5px]" style={INK_3}>
                      {it.done ? "Done" : KIND_WORD[it.kind]}
                    </span>
                  </span>
                  {it.done ? <Check size={16} aria-hidden className="mt-0.5 shrink-0" style={INK_3} /> : null}
                </>
              );
              const openable = onOpen && it.kind !== "church";
              return (
                <li key={it.id} style={{ borderTop: i ? "1px solid var(--adm-line)" : undefined }}>
                  {openable ? (
                    <button type="button" onClick={() => onOpen(it.id)} className="flex min-h-11 w-full items-start gap-3 py-3">
                      {row}
                    </button>
                  ) : (
                    <div className="flex items-start gap-3 py-3">{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-[14px]" style={INK_3}>
            Nothing on this day.
          </p>
        )}
      </div>
    </section>
  );
}
