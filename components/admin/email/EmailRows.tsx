"use client";

// The rest of the Email page as one list (his word, 2026-12-18, through the overseer: "The admin's Email page is
// ugly: redesign it, drawn for his yes first"; docs/plans/v2.1/email-page/): each part one row, its name and one
// quiet line, opened in place one at a time. They were five cards drawn open one under another, the page about
// 23,000px tall on a phone with the release email drawn whole above them.

import { useState, type ReactNode } from "react";

import { LifecycleCard, TermsCard } from "../releases/email";
import { PeopleCard } from "./PeopleCard";
import { SamplesCard } from "./SamplesCard";
import { TrackingCard } from "./TrackingCard";

const ink = { color: "var(--adm-ink)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;
const line = { borderColor: "var(--adm-line)" } as const;

type Row = { id: string; name: string; says: string; part: (onStarted: () => void) => ReactNode };

const ROWS: Row[] = [
  { id: "daily", name: "Account email", says: "Welcome and Plus notices, sent by themselves", part: () => <LifecycleCard /> },
  { id: "terms", name: "Terms notice", says: "Once to every account when the terms change", part: (onStarted) => <TermsCard onStarted={onStarted} /> },
  { id: "samples", name: "Samples", says: "Every email, marked sample, to one address", part: () => <SamplesCard /> },
  { id: "mailings", name: "Mailings", says: "Every send so far, who got it, and its taps", part: () => <TrackingCard /> },
  { id: "people", name: "People", says: "Who Purify has written to", part: () => <PeopleCard /> },
];

export function EmailRows({ onStarted }: { onStarted: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section data-email-rows>
      <h2 className="mb-2 font-sans text-[14px] font-medium leading-5" style={ink}>
        More
      </h2>
      <ul className="divide-y rounded-[var(--adm-radius)] border px-4" style={{ ...line, background: "var(--adm-panel)" }}>
        {ROWS.map((r) => {
          const on = open === r.id;
          return (
            <li key={r.id} style={line}>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : r.id)}
                className="flex min-h-12 w-full items-center gap-3 py-2 text-start font-sans"
                data-email-row
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px]" style={{ ...ink, fontWeight: on ? 600 : 400 }}>
                    {r.name}
                  </span>
                  <span className="mt-0.5 block text-[12px]" style={ink3}>
                    {r.says}
                  </span>
                </span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className={`shrink-0 transition-transform duration-200 ${on ? "rotate-180" : ""}`}
                  style={ink3}
                >
                  <path d="M5 8l5 5 5-5" />
                </svg>
              </button>
              {on ? <div className="pb-3">{r.part(onStarted)}</div> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
