"use client";

/**
 * The clean calendar (app/admin/calendar-preview) on December 2026 as the plan has it: the release's
 * days, the gift, the routine, the box, the Church's feast and two of his own. Every item is a
 * sample of what the calendar fills itself with; nothing is read or stored.
 */

import { useEffect } from "react";

import { MonthCalendar, type CalendarItem } from "./MonthCalendar";

const it = (id: string, date: string, title: string, kind: CalendarItem["kind"], done = false): CalendarItem => ({ id, date, title, kind, done });

const SAMPLE: CalendarItem[] = [
  it("a", "2026-12-01", "The EIKON Box drop opens", "box", true),
  it("b", "2026-12-01", "The month's note", "rhythm", true),
  it("c", "2026-12-02", "Scope frozen", "release"),
  it("d", "2026-12-02", "Paste the database query", "mine"),
  it("e", "2026-12-05", "Faults fixed", "release"),
  it("f", "2026-12-05", "Supabase: pay a month or not", "money"),
  it("g", "2026-12-08", "The test build", "release"),
  it("h", "2026-12-10", "Gift of Plus live", "money"),
  it("i", "2026-12-11", "2.0 sent to the stores", "release"),
  it("j", "2026-12-11", "Supabase's grace ends", "money"),
  it("k", "2026-12-15", "2.0 live", "release"),
  it("l", "2026-12-24", "Christmas edits posted", "mine"),
  it("m", "2026-12-25", "The Nativity of Christ", "church"),
  ...["2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"].map((d, i) => it(`w${i}`, d, "The board message", "rhythm")),
  ...["2026-12-06", "2026-12-13", "2026-12-20", "2026-12-27"].map((d, i) => it(`s${i}`, d, "The Sunday email", "rhythm")),
];

export function CalendarPreview() {
  // The admin's two themes, following the app's palette as the other previews do (CostsLeadPreview).
  useEffect(() => {
    const h = document.documentElement;
    const wear = () => {
      const mode = h.getAttribute("data-reading-mode");
      h.setAttribute("data-adm-theme", mode === null ? "dark" : mode === "parchment" ? "light" : "dark");
    };
    wear();
    const watch = new MutationObserver(wear);
    watch.observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    return () => watch.disconnect();
  }, []);
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <main className="mx-auto w-full max-w-[1040px] px-4 pb-16 pt-6 font-sans" data-calendar-preview>
        <MonthCalendar items={SAMPLE} today="2026-12-02" onAdd={() => {}} />
      </main>
    </div>
  );
}
