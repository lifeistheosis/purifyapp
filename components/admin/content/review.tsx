"use client";

import { useState } from "react";

import type { ReviewPayload } from "@/app/api/admin/review/route";
import { useAdminFetch } from "../adminFetch";
import { Skeleton } from "../primitives";

/**
 * The clergy review list, under its one line on the Content desk (1.9;
 * #tab=review opens it). Ours only: readers never see a review mark
 * (editorial standards 27). Each marked text by area, with since when and
 * what it rests on, and the file to open in git when a reviewer has read it.
 *
 * Each area is one line with its count, opened one at a time, its texts
 * 25 at a time (the overseer's UI review, 2026-12-17, and his yes to the fix:
 * the whole list, 1,462 texts, was drawn at once, a page 143,000px tall).
 */

const STEP = 25;

const ink = { color: "var(--adm-ink)" } as const;
const ink2 = { color: "var(--adm-ink-2)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;
const line = { borderColor: "var(--adm-line)" } as const;

export function ReviewDetail() {
  const { data, error } = useAdminFetch<ReviewPayload>("/api/admin/review");
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState(STEP);
  if (error) return <p className="font-sans text-[12.5px]" style={ink2}>{error}</p>;
  if (!data) return <Skeleton h={160} />;
  if (data.total === 0) return <p className="font-sans text-[12.5px]" style={ink2}>Nothing waits for review.</p>;
  return (
    <div className="space-y-3">
      <p className="max-w-[72ch] font-sans text-[12.5px] leading-[1.55]" style={ink2}>
        Texts waiting for a priest to read them; readers never see this.
      </p>
      <ul className="divide-y border-y" style={line} data-review-areas>
        {data.areas.map(({ area, count }) => {
          const on = open === area;
          const items = on ? data.items.filter((i) => i.area === area) : [];
          return (
            <li key={area} style={line}>
              <button
                type="button"
                aria-expanded={on}
                data-review-area
                onClick={() => {
                  setOpen(on ? null : area);
                  setShown(STEP);
                }}
                className="flex min-h-11 w-full items-center gap-3 py-2 text-start font-sans text-[12.5px]"
              >
                <span className="min-w-0 flex-1 font-semibold capitalize" style={ink}>
                  {area}
                </span>
                <span className="tabular-nums" style={ink3}>
                  {count.toLocaleString("en-US")}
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
              {on ? (
                <div className="pb-2" data-review-open>
                  <ul className="divide-y border-t" style={line}>
                    {items.slice(0, shown).map((i, n) => (
                      // A chapter of the Fathers' notes can hold several marked notes, so a row is its file and its place.
                      <li key={`${i.file}#${n}`} className="py-2" style={line}>
                        <p className="font-sans text-[12.5px] font-medium" style={ink}>
                          {i.title}
                          {i.since ? <span style={ink3}> · since {i.since}</span> : null}
                        </p>
                        {i.basis ? (
                          <p className="mt-0.5 line-clamp-2 font-sans text-[11.5px] leading-[1.45]" style={ink3}>
                            {i.basis}
                          </p>
                        ) : null}
                        <p className="mt-0.5 break-all font-sans text-[11px] tabular-nums" style={ink3}>
                          {i.file}
                        </p>
                      </li>
                    ))}
                  </ul>
                  {items.length > shown ? (
                    <button
                      type="button"
                      onClick={() => setShown((n) => n + STEP)}
                      className="min-h-11 font-sans text-[12.5px] font-semibold underline underline-offset-[3px]"
                      style={ink}
                    >
                      Show {Math.min(STEP, items.length - shown)} more · {shown} of {items.length.toLocaleString("en-US")}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
