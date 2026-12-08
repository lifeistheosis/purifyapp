/**
 * The Releases preview's made-up marks and its stand-in routes (app/admin/releases-preview).
 *
 * The marks: a release part way along, its note showing, three of its steps waiting, nothing sent yet.
 * The server page works out the check and the whole note from them, so the notes never ride in a
 * browser's scripts (lib/whatsNew/__tests__/notesStayOffTheClient.test.ts), and hands the result to
 * the client half (components/admin/releases/ReleasesPreview.tsx), which answers the page's taps here.
 *
 * NOTHING LEAVES IT. The page holds real send buttons (the release email and its test, the email run,
 * the notification, a note proposal's accept), and an admin may open the preview on the live site. So
 * every write to the site's own routes is answered in the browser: a tick, a day or a store goes into
 * the sample, and anything else is refused with a line saying so. Only reads go out.
 * lib/admin/__tests__/releasesPreview.test.ts holds it.
 */

import { CURRENT_DROP } from "@/lib/drop/current";
import type { Moment } from "@/lib/drop/kit";
import type { Plan, Store } from "@/lib/drop/live";
import type { Budget } from "@/lib/email/budget";

export const SAMPLE_TODAY = "2026-12-04";

/** The month's email count the preview shows: made up, in the shape the Email page reads. */
export const SAMPLE_BUDGET: Budget = {
  limit: 50_000,
  reserve: 2_300,
  used: 4_272,
  today: 0,
  left: 45_728,
  bulkLeft: 43_428,
  since: "2026-11-27T00:00:00.000Z",
  resetsAt: "2026-12-27T00:00:00.000Z",
  counted: true,
};

export function samplePlan(): Plan {
  return {
    moments: { ready: "2026-11-28", submit: "2026-12-06" },
    done: { "step-pull-notes": { on: "2026-11-29", notes: null } },
    stores: {},
    upcoming: [{ version: "2.0", title: "Purify 2.0", dueOn: "2026-12-20", notes: null, done: false }],
  };
}

/** What the server page hands the preview: worked out once, from the real notes. */
export type ReleasesSample = {
  findings: unknown[];
  counts: unknown;
  whole: string;
  notes: unknown[];
  board: unknown[];
};

export type PreviewAnswer = { status: number; said: unknown };

/** A write the preview keeps to itself: never sent, never stored, and the page says so. */
export const PREVIEW_REFUSAL: PreviewAnswer = { status: 403, said: { error: "This is the preview: it sends and stores nothing." } };

const READS = new Set(["GET", "HEAD"]);

/**
 * The stand-in for one preview: given a request to the site's own routes, what the preview answers,
 * or undefined to let a read go out as it would. Each call starts from the made-up marks.
 */
export function previewRoutes(sample: ReleasesSample): (path: string, method: string, body: Record<string, unknown>) => PreviewAnswer | undefined {
  const plan = samplePlan();
  const drop = CURRENT_DROP;

  const live = () => ({
    release: drop?.release ?? "",
    ready: true,
    plan,
    notes: (drop?.covers ?? []).map((version) => ({ version, published: version === drop?.version })),
    showing: drop?.version ?? null,
    // Worked out once on the server, from the marks the preview starts with.
    findings: sample.findings,
    counts: sample.counts,
    whole: sample.whole,
    today: SAMPLE_TODAY,
  });

  const change = (body: Record<string, unknown>) => {
    if (body.action === "mark" && typeof body.piece === "string") {
      if (body.done) plan.done[body.piece] = { on: SAMPLE_TODAY, notes: null };
      else delete plan.done[body.piece];
    } else if (body.action === "plan") {
      const moment = body.moment as Moment;
      if (typeof body.dueOn === "string") plan.moments[moment] = body.dueOn;
      else delete plan.moments[moment];
    } else if (body.action === "served") {
      const store = body.store as Store;
      if (body.done) plan.stores[store] = SAMPLE_TODAY;
      else delete plan.stores[store];
    }
    return { ok: true, ...live() };
  };

  const read = (path: string): unknown => {
    if (path === "/api/admin/patch-notes")
      return {
        notes: sample.notes,
        revisions: [],
        fromFallback: false,
        tableAbsent: false,
        nameReady: true,
        currentVersion: drop?.version ?? null,
        branchWords: [],
        board: sample.board,
        boardFromFallback: false,
        boardTableAbsent: false,
      };
    if (path === "/api/admin/push/send") return { broadcasts: [] };
    // The month's count in the shape the Email page reads (lib/email/budget.ts, Budget), on made-up figures.
    if (path === "/api/admin/email/jobs") return { jobs: [], budget: SAMPLE_BUDGET, ready: true };
    if (path === "/api/admin/app-release") return { versionName: drop?.version ?? "", android: { told: 0, from: "code" }, ios: { told: 0, from: "code" } };
    return undefined;
  };

  return (path, method, body) => {
    const how = method.toUpperCase();
    if (path === "/api/admin/drop") return { status: 200, said: how === "POST" ? change(body) : live() };
    if (!READS.has(how)) return path.startsWith("/api/") ? PREVIEW_REFUSAL : undefined;
    const said = read(path);
    return said === undefined ? undefined : { status: 200, said };
  };
}
