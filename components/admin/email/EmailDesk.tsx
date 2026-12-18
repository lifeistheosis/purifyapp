"use client";

// The Email page, redrawn at his word (2026-12-18, through the overseer: "The admin's Email page is ugly: redesign
// it, drawn for his yes first"; his yes: "Yes put it live"; docs/plans/v2.1/email-page/). What is going out leads,
// with its counts said honestly; then the next send, its letter folded; then the month's count in one line; then the
// rest as one list, each part opened in place. Its drawing on made-up figures is app/admin/email-preview.

import { useEmailOps } from "../releases/email";
import { CampaignCard } from "./CampaignCard";
import { EmailRows } from "./EmailRows";
import { GoingOut, MonthLine } from "./GoingOut";

export function EmailDesk() {
  const { ops, loading, load } = useEmailOps();
  return (
    <div className="space-y-6">
      {ops?.ready ? <GoingOut jobs={ops.jobs} onChange={load} /> : null}
      <div data-email-send>
        <CampaignCard onStarted={load} calm />
      </div>
      <MonthLine budget={ops?.budget ?? null} onRefresh={load} refreshing={loading} />
      <EmailRows onStarted={load} />
    </div>
  );
}
