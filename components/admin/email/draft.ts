// A list email's draft and its one send, shared by the Email page's card and by the Releases page's
// one-tap Send (his word, 2026-12-08: "Make the emails in the drop kit one tap send so I could just
// easily send it out to everyone"). Both send by the one route, app/api/admin/email/campaign, which
// rebuilds the draft and needs the period the preview showed, so nothing goes out unseen and a draft
// that changed underneath cannot go.

import type { JobOrder } from "@/lib/email/audienceOrder";
import type { Budget } from "@/lib/email/budget";
import type { EmailJob } from "@/lib/email/jobs";

export type Kind = "weekly" | "monthly" | "release" | "shop_new" | "shop_feast";

export type Preview = {
  kind: Kind;
  listLabel: string;
  periodKey: string;
  subject: string | null;
  text: string | null;
  /** The email as a reader gets it (absent from a server before 2026-12-08, when the text stands alone). */
  html?: string | null;
  reason: string | null;
  subscribers: number;
  subscribersError: string | null;
  cadenceSkips: number;
  /** Readers at one of Apple's hidden addresses, which wait until Apple accepts our mail. */
  appleHeld?: number;
  alreadySent: { at: string; sent: number } | null;
  postalAddressSet: boolean;
  violations: string[];
  budget: Budget;
  /** The send already started for this period, if there is one. */
  job: EmailJob | null;
  /** False when email_jobs is not applied yet. */
  jobsReady: boolean;
};

export type SendResult = {
  ok: boolean;
  periodKey: string;
  run: {
    counts: Record<string, number>;
    /** Readers still owed it after this share. */
    owed: number;
    /** Owed, but resting under the one-email-a-week rule. */
    resting: number;
    note: string | null;
  };
};

/** One kind's draft from the site: what goes out, as readers get it, and to how many. Reads only. */
export async function readDraft(k: Kind): Promise<{ preview: Preview; error?: undefined } | { preview?: undefined; error: string }> {
  try {
    const res = await fetch(`/api/admin/email/campaign?kind=${k}`, { cache: "no-store" });
    const data = (await res.json().catch(() => null)) as (Preview & { error?: string }) | null;
    if (!res.ok || !data) return { error: data?.error ?? `The draft did not load (${res.status}).` };
    return { preview: data };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/** What stops a draft from going, each in one plain sentence. Empty when it can go. */
export function draftBlockers(preview: Preview): string[] {
  const blockers: string[] = [];
  if (!preview.text) blockers.push(preview.reason ?? "There is nothing to send.");
  if (preview.alreadySent) blockers.push(`This already went out on ${new Date(preview.alreadySent.at).toLocaleDateString()}.`);
  if (preview.job) blockers.push(`This is already ${preview.job.status === "running" ? "going out" : preview.job.status}. See Going out.`);
  if (preview.violations.length) blockers.push("The words do not pass the email rules. See below.");
  if (!preview.postalAddressSet) blockers.push("Held until EMAIL_POSTAL_ADDRESS is set on the server. The law requires it on marketing email.");
  if (preview.subscribersError) blockers.push(`The readers could not be counted: ${preview.subscribersError}`);
  else if (preview.subscribers === 0) blockers.push(`Nobody has turned on "${preview.listLabel}" yet.`);
  return blockers;
}

/** The readers a send reaches now: the list, less those resting under the one-a-week rule and those Apple holds. */
export function draftReach(preview: Preview): number {
  return preview.subscribers - preview.cadenceSkips - (preview.appleHeld ?? 0);
}

/** "1 reader", "1,204 readers". */
export function readersWord(n: number): string {
  return `${n.toLocaleString("en-US")} reader${n === 1 ? "" : "s"}`;
}

/** Sends the draft the preview showed: its first share at once, the rest by themselves on the hour. */
export async function sendDraft(
  preview: Preview,
  order: JobOrder = "oldest",
  perDay: number | null = null,
): Promise<{ result: SendResult; error?: undefined } | { result?: undefined; error: string }> {
  try {
    const res = await fetch("/api/admin/email/campaign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: preview.kind, periodKey: preview.periodKey, confirm: true, order, perDay }),
    });
    const data = (await res.json().catch(() => null)) as (SendResult & { error?: string }) | null;
    if (!res.ok || !data?.ok) return { error: data?.error ?? `The send did not go (${res.status}).` };
    return { result: data };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
