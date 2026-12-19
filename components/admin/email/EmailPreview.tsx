"use client";

// The Email page (components/admin/email/EmailDesk.tsx) on made-up figures, as drawn for his yes. The page's own
// reads are answered here in the browser, so nothing is read or sent: the 2.0 release email going out as his screen
// showed it on 2026-12-18 (3,766 have it, 3,758 on the list today, a few waiting on Apple), the month's count, and the
// release draft that is already going out. Every figure is made up but those two, which were on his screen.

import { useEffect, useState } from "react";

import { EmailDesk } from "./EmailDesk";
import { mailingLabel } from "@/lib/email/mailings";

const NOW = Date.parse("2026-12-18T19:30:00Z");
const iso = (msAgo: number) => new Date(NOW - msAgo).toISOString();
const DAY = 86_400_000;

const JOB = {
  id: "job-2-0",
  kind: "release",
  mailing_key: "release:2.0",
  subject: "What's new in Purify 2.0",
  audience: "all_accounts",
  audience_order: "oldest",
  per_day: null,
  payload: { type: "campaign" },
  status: "running",
  total: 3758,
  sent: 3766,
  failed: 0,
  note: "12 use Apple's hidden address and wait until Apple accepts our mail.",
  expires_at: null,
  last_run_at: iso(40 * 60_000),
  finished_at: null,
  created_by_email: null,
  created_at: iso(9 * DAY),
};

const BUDGET = {
  limit: 50000,
  reserve: 1300,
  used: 4182,
  today: 31,
  left: 45818,
  bulkLeft: 44518,
  since: "2026-12-09T00:00:00Z",
  resetsAt: "2027-01-09T00:00:00Z",
  counted: true,
};

const LETTER =
  "<!doctype html><html><body style=\"margin:0;background:#0f0f10;color:#f2f2f2;font-family:sans-serif\"><div style=\"max-width:560px;margin:0 auto;padding:32px 20px\"><h1 style=\"font-size:22px\">What's new in Purify 2.0</h1><p style=\"color:#a8a8a8\">A sample letter for the drawing.</p></div></body></html>";

// The Mailings card's answer, with the taps on each mailing's links (lib/email/taps.ts). Made-up figures.
const mailing = (key: string, kind: string, subject: string, daysAgo: number, sent: number, taps: { total: number; links: { path: string; taps: number }[] } | null, job: unknown = null) => ({
  key,
  kind,
  label: mailingLabel(key, kind),
  subject,
  firstAt: new Date(NOW - daysAgo * DAY).toISOString(),
  lastAt: new Date(NOW - Math.max(0, daysAgo - 3) * DAY).toISOString(),
  sent,
  failed: 0,
  skipped: 0,
  pending: 0,
  people: sent,
  audience: job ? 3000 : null,
  neverReceived: job ? 3000 - sent : null,
  job,
  etaDays: job ? 2 : null,
  taps,
});
const TRACKING = {
  totals: { accounts: 3000, emailed: 2900, neverEmailed: 100, optedIn: { shop: 400, updates: 2600 }, historyStart: "2026-09-14T00:00:00Z", rows: 9000 },
  mailings: [
    mailing("release:2.1", "release", "Purify 2.1: the saints by Church, and more chants", 3, 2400, { total: 186, links: [{ path: "/whats-new", taps: 171 }, { path: "/", taps: 15 }] }, { id: "job-2.1", status: "running", audience_order: "active_first", per_day: 800, note: null, expires_at: null, last_run_at: new Date(NOW).toISOString() }),
    mailing("weekly:2026-W51", "weekly", "This week in Purify", 5, 1800, { total: 0, links: [] }),
    mailing("release:2.0", "release", "Purify 2.0: your first weeks, kept day by day", 11, 3000, null),
  ],
  ready: { ledger: true, jobs: true },
};

const RELEASE = {
  kind: "release",
  listLabel: "Release news",
  periodKey: "2.0",
  subject: "What's new in Purify 2.0",
  text: "What's new in Purify 2.0\n\nA sample letter for the drawing.",
  html: LETTER,
  reason: null,
  subscribers: 3758,
  subscribersError: null,
  cadenceSkips: 0,
  appleHeld: 12,
  alreadySent: { at: iso(9 * DAY), sent: 3766 },
  postalAddressSet: true,
  violations: [],
  budget: BUDGET,
  job: JOB,
  jobsReady: true,
};

function install() {
  const w = window as Window & { __emailPreview?: boolean };
  if (w.__emailPreview) return;
  w.__emailPreview = true;
  const real = window.fetch.bind(window);
  const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, window.location.href);
    if (url.origin === window.location.origin && url.pathname.startsWith("/api/admin/email/")) {
      if (url.pathname === "/api/admin/email/jobs" && (!init?.method || init.method === "GET")) return json({ jobs: [JOB], budget: BUDGET, ready: true });
      if (url.pathname === "/api/admin/email/campaign") return json({ ...RELEASE, kind: url.searchParams.get("kind") ?? "release" });
      if (url.pathname === "/api/admin/email/release-words") return json({ words: null });
      if (url.pathname === "/api/admin/email/tracking") return json(TRACKING);
      return json({});
    }
    return real(input, init);
  };
}

export function EmailPreview() {
  useState(() => {
    if (typeof window !== "undefined") install();
    return true;
  });
  // The admin's palette follows the reading mode checkMock sets, as the other previews do.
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
      <main className="mx-auto w-full max-w-[920px] px-4 pb-16 pt-6 font-sans" data-email-preview>
        <h1 className="mb-1 font-sans text-[22px] font-semibold" style={{ color: "var(--adm-ink)" }}>
          Email
        </h1>
        <p className="mb-5 font-sans text-[13px]" style={{ color: "var(--adm-ink-3)" }}>
          What goes out, and what goes by itself.
        </p>
        <EmailDesk />
      </main>
    </div>
  );
}
