"use client";

/**
 * The calendar's month, live (docs/plans/v2.0/calendar.md; his words of 2026-11-30: "super clean,
 * super minimalist ... organic, live, self-updating"). It draws the planner's own feed
 * (/api/admin/planner: the routine the planner makes and ticks when it finds the work done, his own
 * items, the release's moments) as one month, with the Church's great feasts from the shop's own
 * list. Nothing new is read or stored: the week board's feed and its sheets. Tapping a thing opens
 * the week board's sheet; the + on a day adds one. It reads again every minute while it is in view.
 */

import { useCallback, useEffect, useMemo, useState } from "react";

import { adminJson } from "@/lib/admin/fetchJson";
import type { BoardTask, TaskCategory } from "@/lib/admin/planner";
import { useToday } from "@/lib/calendar/useToday";
import { keyOf } from "@/lib/rhythm/dayKey";
import { GREAT_FEASTS, feastDate } from "@/lib/shop/feasts";

import { AddModal, TaskModal } from "../planner/PlanBoard";
import { MonthCalendar, type CalendarItem, type CalendarKind } from "./MonthCalendar";

/** The planner's categories, as the calendar says what kind a thing is. */
const KIND_OF: Record<TaskCategory, CalendarKind> = {
  update: "release",
  notes: "release",
  board: "rhythm",
  email: "rhythm",
  shop: "money",
  eikon: "box",
  task: "mine",
};

type Feed = { tasks: BoardTask[]; ready: boolean; error?: string };

/** One id for a task, stored or still only planned. */
export const taskId = (t: BoardTask): string => t.id ?? `rule:${t.ruleKey ?? `${t.dueOn}:${t.title}`}`;

/** A planner task as the calendar draws it; a skipped one is not drawn. */
export function taskItem(t: BoardTask): CalendarItem | null {
  if (t.status === "skipped") return null;
  const kind = KIND_OF[t.category];
  // The routine's own tasks are the routine, whatever their category says; his own items are his.
  return { id: taskId(t), date: t.dueOn, title: t.title, kind: t.auto && kind === "mine" ? "rhythm" : kind, done: t.status === "done" };
}

/** The Church's great feasts between two days (YYYY-MM-DD), by their calendar names. */
export function feastsBetween(from: string, to: string): CalendarItem[] {
  const years = [...new Set([Number(from.slice(0, 4)), Number(to.slice(0, 4))])];
  return years.flatMap((year) =>
    GREAT_FEASTS.flatMap((feast) => {
      const day = feastDate(feast, year).toISOString().slice(0, 10);
      return day >= from && day <= to ? [{ id: `church:${feast.key}:${day}`, date: day, title: feast.name, kind: "church" as const }] : [];
    }),
  );
}

export function PlanMonth() {
  const todayDate = useToday();
  const today = todayDate ? keyOf(todayDate) : null;
  const [span, setSpan] = useState<{ from: string; to: string } | null>(null);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<BoardTask | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const onView = useCallback((from: string, to: string) => {
    setSpan((s) => (s && s.from === from && s.to === to ? s : { from, to }));
  }, []);

  const load = useCallback(async () => {
    if (!span) return;
    try {
      const next = await adminJson<Feed>(`/api/admin/planner?from=${span.from}&to=${span.to}`);
      setFeed(next);
      setError(null);
    } catch {
      setError("The calendar could not be read just now.");
    }
  }, [span]);

  useEffect(() => {
    // The month's feed, fetched when the month changes; state is set after the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // Live: again every minute while the page is in view.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const tasks = useMemo(() => new Map((feed?.tasks ?? []).map((t) => [taskId(t), t])), [feed]);
  const items = useMemo(() => {
    if (!span) return [];
    const mine = [...tasks.values()].flatMap((t) => {
      const it = taskItem(t);
      return it ? [it] : [];
    });
    return [...feastsBetween(span.from, span.to), ...mine];
  }, [tasks, span]);

  async function change(task: BoardTask, patch: Record<string, unknown>) {
    setError(null);
    const res = await fetch("/api/admin/planner", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task.id ? { id: task.id, ...patch } : { ruleKey: task.ruleKey, ...patch }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? `That did not save (${res.status}).`);
    }
    setOpen(null);
    await load();
  }

  async function remove(task: BoardTask) {
    if (!task.id) return change(task, { status: "skipped" });
    setError(null);
    const res = await fetch(`/api/admin/planner?id=${task.id}`, { method: "DELETE" });
    if (!res.ok) setError("That did not delete.");
    setOpen(null);
    await load();
  }

  if (!today) return null;
  return (
    <div data-plan-month="">
      <MonthCalendar items={items} today={today} onAdd={setAdding} onView={onView} onOpen={(id) => setOpen(tasks.get(id) ?? null)} />
      {error ? (
        <p role="alert" className="mt-3 text-[13px]" style={{ color: "var(--adm-ink-2)" }}>
          {error}
        </p>
      ) : null}
      {feed && !feed.ready ? (
        <p className="mt-3 text-[13px]" style={{ color: "var(--adm-ink-3)" }}>
          {feed.error ?? "Your own items could not be read; the routine is shown."}
        </p>
      ) : null}
      {open ? <TaskModal task={open} today={today} onClose={() => setOpen(null)} onChange={(p) => void change(open, p)} onDelete={() => void remove(open)} /> : null}
      {adding ? (
        <AddModal
          day={adding}
          onClose={() => setAdding(null)}
          onAdded={async () => {
            setAdding(null);
            await load();
          }}
        />
      ) : null}
    </div>
  );
}
