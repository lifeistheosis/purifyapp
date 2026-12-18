"use client";

// What is going out now, and the month's count, redrawn (his word, 2026-12-18, through the overseer: "The admin's
// Email page is ugly: redesign it, drawn for his yes first"; docs/plans/v2.1/email-page/).
//
// One card a send: its subject, what it is and who it goes to, how many have it as one figure, the list today
// beside it, the line that says why it is not finished, and its controls in one row with the rest folded.
//
// "3766 sent of 3758, everyone has it" (the 2.0 release email, 2026-12-18) was the old card's own sum. Sent counts
// everyone it reached since it began (one row each in email_sends, under a key that refuses a second copy); the list
// is who it would go to today; a reader who has turned it off since is in the first and not the second. So the two
// are said as two facts, and "everyone has it" is never worked out from them.

import { useState } from "react";

import { JOB_ORDER_LABEL, JOB_ORDERS, type JobOrder } from "@/lib/email/audienceOrder";
import type { Budget } from "@/lib/email/budget";
import type { EmailJob } from "@/lib/email/jobs";
import { Head } from "../money/Head";
import { ToolbarButton } from "../primitives";
import { Select } from "../Select";

const ink = { color: "var(--adm-ink)" } as const;
const ink2 = { color: "var(--adm-ink-2)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;
const panel = { borderColor: "var(--adm-line)", background: "var(--adm-panel)" } as const;

const n = (value: number) => value.toLocaleString("en-US");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const KIND_WORD: Record<string, string> = {
  release: "Release email",
  weekly: "Sunday calendar",
  monthly: "Monthly note",
  shop_new: "New in the shop",
  shop_feast: "Feast window",
  terms_changed: "Terms notice",
};

const AUDIENCE_WORD: Record<string, string> = {
  all_accounts: "every account",
  shop_offers: "New in the shop",
  product_updates: "the Sunday note",
  monthly_note: "the monthly note",
};

/** The sends still going, each a card of its own. Nothing is drawn when none is going. */
export function GoingOut({ jobs, onChange }: { jobs: EmailJob[]; onChange: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmStop, setConfirmStop] = useState<string | null>(null);

  async function patch(id: string, body: Record<string, unknown>) {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/email/jobs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) setError(data?.error ?? `That did not work (${res.status}).`);
      onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
      setConfirmStop(null);
    }
  }

  const open = jobs.filter((j) => j.status === "running" || j.status === "paused");
  if (open.length === 0) return null;

  return (
    <section data-email-going-out>
      <Head title="Going out" desc="A share each hour, never twice to anyone." />
      {error ? (
        <p role="alert" className="mb-3 font-sans text-[12.5px]" style={{ color: "var(--adm-critical)" }}>
          {error}
        </p>
      ) : null}
      <ul className="space-y-3">
        {open.map((j) => {
          const left = Math.max(0, (j.total || 0) - j.sent);
          const share = j.total > 0 ? Math.min(1, j.sent / j.total) : 0;
          const facts = [
            left > 0 ? `${n(left)} still to go` : null,
            j.total ? `${n(j.total)} on the list today` : null,
            j.failed ? `${n(j.failed)} failed` : null,
          ].filter(Boolean);
          const what = [
            KIND_WORD[j.kind] ?? "Email",
            `to ${AUDIENCE_WORD[j.audience] ?? j.audience}`,
            j.status === "paused" ? "paused" : `since ${day(j.created_at)}`,
          ].join(" · ");
          return (
            <li key={j.id} className="rounded-[var(--adm-radius)] border p-4" style={panel}>
              <p className="font-sans text-[14px] font-medium leading-5" style={ink}>
                {j.subject}
              </p>
              <p className="mt-0.5 font-sans text-[12px] leading-4" style={ink3}>
                {what}
              </p>

              <p className="mt-3 flex items-baseline gap-2">
                <span className="adm-fig text-[28px]">{n(j.sent)}</span>
                <span className="font-sans text-[13px]" style={ink2}>
                  have it
                </span>
              </p>
              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                style={{ background: "var(--adm-panel-2)" }}
                role="img"
                aria-label={`${n(j.sent)} have it${j.total ? `, ${n(j.total)} on the list today` : ""}`}
              >
                <span className="block h-full rounded-full" style={{ width: `${(share * 100).toFixed(1)}%`, background: "var(--adm-ink)" }} />
              </div>
              {facts.length ? (
                <p className="mt-2 font-sans text-[12.5px]" style={ink3}>
                  {facts.join(" · ")}
                </p>
              ) : null}
              {j.sent > j.total && j.total > 0 ? (
                <p className="mt-1 font-sans text-[12.5px]" style={ink3}>
                  Some who have it have left the list since.
                </p>
              ) : null}
              {j.note ? (
                <p className="mt-1 font-sans text-[12.5px]" style={{ color: "var(--adm-warn)" }}>
                  {j.note}
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ToolbarButton touch loading={busy === j.id} onClick={() => patch(j.id, { action: "run_now" })}>
                  Send the next share
                </ToolbarButton>
                <ToolbarButton touch loading={busy === j.id} onClick={() => patch(j.id, { action: j.status === "running" ? "pause" : "resume" })}>
                  {j.status === "running" ? "Pause" : "Resume"}
                </ToolbarButton>
                {confirmStop === j.id ? (
                  <>
                    <ToolbarButton touch variant="danger" loading={busy === j.id} onClick={() => patch(j.id, { action: "cancel" })}>
                      Stop it for good
                    </ToolbarButton>
                    <ToolbarButton touch onClick={() => setConfirmStop(null)}>
                      Keep it
                    </ToolbarButton>
                  </>
                ) : (
                  <ToolbarButton touch onClick={() => setConfirmStop(j.id)}>
                    Stop
                  </ToolbarButton>
                )}
              </div>

              <details className="mt-2 font-sans text-[12.5px]" style={ink2}>
                <summary className="inline-flex min-h-11 cursor-pointer items-center pointer-fine:min-h-8" style={ink3}>
                  Who first, and how many a day
                </summary>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <Select<JobOrder>
                    value={j.audience_order}
                    onChange={(order) => patch(j.id, { order })}
                    options={JOB_ORDERS.map((o) => ({ value: o, label: JOB_ORDER_LABEL[o] }))}
                    ariaLabel="Who gets it first"
                    size="sm"
                    className="w-auto"
                  />
                  <label className="flex items-center gap-2 font-sans text-[12.5px]" style={ink3}>
                    <span>Most a day</span>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      defaultValue={j.per_day ?? ""}
                      placeholder="all"
                      onBlur={(e) => {
                        const raw = e.target.value.trim();
                        const next = raw === "" ? null : Number(raw);
                        if (next === (j.per_day ?? null)) return;
                        if (next !== null && (!Number.isInteger(next) || next < 1)) return;
                        void patch(j.id, { perDay: next });
                      }}
                      className="min-h-11 w-20 rounded-[var(--adm-radius-sm)] border px-2 font-sans text-[12.5px] tabular-nums outline-none pointer-fine:min-h-8"
                      style={{ borderColor: "var(--adm-line-strong)", background: "var(--adm-control)", color: "var(--adm-ink)" }}
                    />
                  </label>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The month's count in one figure and one bar; the sends going out are not said again here. */
export function MonthLine({ budget, onRefresh, refreshing }: { budget: Budget | null; onRefresh: () => void; refreshing: boolean }) {
  return (
    <section className="rounded-[var(--adm-radius)] border p-4" style={panel} data-email-month>
      <Head
        title="This month"
        desc={budget ? `Starts again ${day(budget.resetsAt)}` : "Reading the month's count."}
        action={
          <ToolbarButton touch onClick={onRefresh} loading={refreshing}>
            Refresh
          </ToolbarButton>
        }
      />
      {budget ? (
        <>
          <p className="flex items-baseline gap-2">
            <span className="adm-fig text-[22px]">{n(budget.used)}</span>
            <span className="font-sans text-[13px]" style={ink2}>
              of {n(budget.limit)} sent
            </span>
          </p>
          <div
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
            style={{ background: "var(--adm-panel-2)" }}
            role="img"
            aria-label={`${n(budget.used)} of ${n(budget.limit)} sent this month`}
          >
            <span
              className="block h-full rounded-full"
              style={{ width: `${Math.min(100, (budget.used / Math.max(1, budget.limit)) * 100).toFixed(1)}%`, background: "var(--adm-ink)" }}
            />
          </div>
          <p className="mt-2 font-sans text-[12.5px]" style={ink3}>
            {n(budget.today)} today · {n(budget.bulkLeft)} left for sends · {n(budget.reserve)} kept for receipts
          </p>
          {!budget.counted ? (
            <p className="mt-1 font-sans text-[12.5px]" style={{ color: "var(--adm-warn)" }}>
              The send log did not load, so sends wait; readers&apos; own emails still go.
            </p>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
