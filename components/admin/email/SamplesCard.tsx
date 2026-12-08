"use client";

import { useState } from "react";

import { Card, ToolbarButton } from "../primitives";

const ink2 = { color: "var(--adm-ink-2)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;

/**
 * Every email, as samples, to one address (his word, 2026-12-08: "send out all
 * the emails to" an address he names). Owner only: the route answers 403 to any
 * other admin (app/api/owner/email-samples). Each goes out marked [Sample],
 * with made-up words and figures.
 */
export function SamplesCard() {
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setBusy(true);
    setDone(null);
    setError(null);
    try {
      const res = await fetch("/api/owner/email-samples", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; sent?: number; of?: number; failed?: string[]; to?: string; error?: string } | null;
      if (!res.ok || !data) setError(data?.error ?? `The samples did not go (${res.status}).`);
      else if (data.failed?.length) setError(`${data.sent} of ${data.of} went to ${data.to}. These did not: ${data.failed.join(", ")}.`);
      else setDone(`All ${data.of} went to ${data.to}.`);
    } catch {
      setError("The samples did not go. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Every email, as samples" subtitle="Each one marked [Sample], with made-up words, to one address">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-label="Send the samples to"
          placeholder="name@example.com"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="min-h-11 w-72 max-w-full rounded-[var(--adm-radius-sm)] border px-3 font-sans text-[13px] outline-none"
          style={{ borderColor: "var(--adm-line)", background: "var(--adm-panel)", color: "var(--adm-ink)" }}
        />
        <ToolbarButton loading={busy} disabled={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())} onClick={send}>
          Send them all
        </ToolbarButton>
      </div>
      {done ? (
        <p className="mt-2 font-sans text-[12px]" style={ink2}>
          {done}
        </p>
      ) : error ? (
        <p className="mt-2 font-sans text-[12px]" style={{ color: "var(--adm-warn)" }}>
          {error}
        </p>
      ) : (
        <p className="mt-2 font-sans text-[12px]" style={ink3}>
          Takes about half a minute. At most three rounds an hour.
        </p>
      )}
    </Card>
  );
}
