import { sendGoalMail } from "@/lib/admin/goalMail";
import { issueOnTheHour } from "@/lib/eikonBox/issue";
import { NextResponse, after, type NextRequest } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { runMaintenance } from "@/lib/ops/maintenance";
import { deliverRemindersOnce } from "@/lib/push/deliver";
import { computeAutoTarget, measure } from "@/lib/admin/hourlyMeasure";
import { notifyOwner } from "@/lib/admin/ownerAlert";
import {
  evaluateHourly,
  hourKeyUtc,
  minutesIntoHour,
  shouldNotify,
  type HourlyGoal,
  type HourlyMetric,
  type NotifyKind,
} from "@/lib/admin/hourlyGoals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Evaluate the hourly goals and notify the owner about what changed.
 *
 * Wire as a Render cron hitting this every 10 to 15 minutes. It is safe at any
 * interval: the dedupe is a unique index on
 * (goal_id, hour_key, kind), so extra runs cost a query and send nothing.
 *
 * It is also the app's heartbeat: housekeeping (lib/ops/maintenance.ts) and,
 * since 2026-10-04, the hourly prayer reminders (lib/push/deliver.ts) run
 * from this call, each with its own guard against running twice.
 *
 * ── Degrades CLOSED ────────────────────────────────────────────────────
 *
 * Same shape as the other cron routes: with CRON_SECRET unset this
 * refuses rather than running the handler under the service role for any
 * anonymous caller. That route's own comment records that the earlier
 * `if (secret) { ...403... }` form skipped the check entirely when the secret
 * was missing, and that production answered a caller with no credentials at
 * all. Not repeated here.
 *
 * ── Two hours are considered, not one ──────────────────────────────────
 *
 * The current hour, for hits, which are worth saying as they happen. And the
 * hour just finished, for misses, which are only a fact once the hour is over.
 * A cron cannot land exactly on the hour boundary, so a miss check that only
 * looked at "now" would either never fire or fire against an hour still in
 * progress.
 */

/**
 * The target already worked out for this hour, or null to compute it.
 *
 * The baseline reads four past weeks, so within one hour its answer cannot
 * change: every sample it looks at has already happened. Caching it turns four
 * count queries per metric per RUN into four per metric per HOUR.
 */
function cachedTargetFor(row: GoalRow, hourKey: string): number | null {
  // updated_at rather than a dedicated column, which would have meant another
  // migration for a cache. The cron stamps it whenever it writes a target, so
  // "written during this hour" is exactly "computed for this hour".
  //
  // target > 0 is load-bearing, not defensive: the admin POST also touches
  // updated_at, and it writes target 0 when a metric is first watched. Without
  // this the placeholder zero would look like a freshly computed target and
  // the goal would never get a real one.
  if (row.target <= 0) return null;
  return hourKeyUtc(new Date(row.updated_at)) === hourKey ? row.target : null;
}

/** How far past the hour a run may be and still close out the previous one. */
const CLOSEOUT_WINDOW_MIN = 20;

type GoalRow = {
  id: string;
  metric: HourlyMetric;
  target: number;
  paused: boolean;
  notify_on_hit: boolean;
  notify_on_miss: boolean;
  quiet_from_hour: number;
  quiet_to_hour: number;
  timezone: string;
  /** When the row last changed. Doubles as the target's freshness stamp. */
  updated_at: string;
};

const toGoal = (r: GoalRow): HourlyGoal => ({
  id: r.id,
  metric: r.metric,
  target: r.target,
  paused: r.paused,
  notifyOnHit: r.notify_on_hit,
  notifyOnMiss: r.notify_on_miss,
  quietFromHour: r.quiet_from_hour,
  quietToHour: r.quiet_to_hour,
});

/** The hour of day in the goal's own zone, for the quiet window. */
function localHourIn(timezone: string, at: Date): number {
  try {
    const h = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      hour12: false,
    }).format(at);
    const n = Number(h);
    return Number.isFinite(n) ? n % 24 : at.getUTCHours();
  } catch {
    // An invalid zone must not silence notifications. UTC is the wrong hour
    // but it is an hour, and the alternative is throwing inside a cron.
    return at.getUTCHours();
  }
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supa = createAdminClient();

  // Prayer reminders ride this heartbeat (lib/push/deliver.ts). Nothing had
  // run them since 2026-09-26, while onboarding went on asking readers to
  // turn them on. Each heartbeat takes the claim on its own ten-minute step
  // and sends the reminders of that step (a reader's 07:45 comes in the step
  // from 07:40); a step a lost heartbeat left behind is taken by the next one
  // in the same hour. After the response, so a few hundred sends never hold
  // the scheduler's request open.
  after(async () => {
    try {
      const run = await deliverRemindersOnce(createAdminClient(), new Date());
      if (run.claimed) {
        console.log(
          "[cron/hourly-goals] reminders",
          JSON.stringify({ steps: run.steps, web: run.web, native: run.native, campaigns: run.campaigns, night: run.night }),
        );
      }
    } catch (e) {
      console.error("[cron/hourly-goals] reminders failed", e instanceof Error ? e.message : String(e));
    }
  });

  // The goal email (lib/admin/goalMail.ts, his word of 2026-11-24: "build the
  // sender"): once for each goal he reaches, after the response like the
  // reminders, so it never holds this run open and never stops it.
  // The EIKON Box, sent and not claimed (2.0): each hour while a drop is open, a member who joined
  // since has this month's box made (lib/eikonBox/issue.ts). Cheap: one insert of what is missing.
  after(async () => {
    try {
      const issued = await issueOnTheHour(createAdminClient());
      if (issued && issued !== "later" && (issued.made || issued.owed)) {
        console.log("[cron/hourly-goals] eikon boxes made", JSON.stringify(issued));
      }
    } catch (e) {
      console.error("[cron/hourly-goals] eikon boxes failed", e instanceof Error ? e.message : String(e));
    }
  });

  after(async () => {
    try {
      const run = await sendGoalMail(createAdminClient(), new Date());
      if (run.sent.length) console.log("[cron/hourly-goals] goal email", JSON.stringify(run));
    } catch (e) {
      console.error("[cron/hourly-goals] goal email failed", e instanceof Error ? e.message : String(e));
    }
  });

  // Housekeeping on the same heartbeat, BEFORE the goals: a goals table that
  // is missing answers early below, and must not also stop abandoned
  // checkouts being cleared. See lib/ops/maintenance.ts; nothing in it throws.
  // The email jobs' share goes after the response, like the reminders above (lib/ops/maintenance.ts).
  const maintenance = await runMaintenance(supa, Date.now(), { later: (task) => after(task) });

  const { data, error } = await supa
    .from("hourly_goals")
    .select(
      "id, metric, target, updated_at, paused, notify_on_hit, notify_on_miss, quiet_from_hour, quiet_to_hour, timezone",
    )
    .eq("paused", false);

  if (error) {
    const missing = error.code === "42P01";
    return NextResponse.json(
      {
        error: missing
          ? "hourly_goals is not on this database. 20260901000200_hourly_goals.sql has not been applied."
          : "Could not read goals.",
        detail: error.message,
        maintenance,
      },
      { status: missing ? 501 : 500 },
    );
  }

  const goals = (data ?? []) as GoalRow[];
  const now = new Date();
  const mins = minutesIntoHour(now);

  const hourStart = new Date(now);
  hourStart.setUTCMinutes(0, 0, 0);
  const prevStart = new Date(hourStart.getTime() - 3_600_000);

  const sent: { metric: string; kind: NotifyKind }[] = [];
  const skipped: { metric: string; reason: string }[] = [];

  for (const row of goals) {
    const g = toGoal(row);
    const localHour = localHourIn(row.timezone, now);

    // Which hours this run is responsible for. The current one always, for
    // hits. The previous one only while a run is close enough behind the
    // boundary that "just finished" is still true.
    const windows: { start: Date; end: Date; ended: boolean }[] = [
      { start: hourStart, end: now, ended: false },
    ];
    if (mins <= CLOSEOUT_WINDOW_MIN) {
      windows.push({ start: prevStart, end: hourStart, ended: true });
    }

    for (const w of windows) {
      const key = hourKeyUtc(w.start);
      const value = await measure(
        supa,
        g.metric,
        w.start.toISOString(),
        w.end.toISOString(),
      );
      const elapsed = w.ended ? 60 : mins;

      // THE TARGET IS DERIVED, NOT STORED. It comes from what this weekday and
      // hour have actually done over the previous weeks, so it tracks the site
      // as it grows and nobody maintains 168 numbers by hand.
      //
      // COMPUTED ONCE PER HOUR, NOT ONCE PER RUN. The baseline looks at four
      // past weeks, which is four count queries per metric, and its answer
      // cannot change within an hour: the samples it reads are all in the
      // past. Recomputing it on a ten-minute cron did that work six times an
      // hour for an identical result. Cached on the row, keyed by the hour it
      // was computed for.
      let target = cachedTargetFor(row, key);
      if (target === null) {
        const auto = await computeAutoTarget(supa, g.metric, w.start);
        if (auto.target === null) {
          skipped.push({ metric: g.metric, reason: "no baseline yet" });
          continue;
        }
        target = auto.target;
        // ONLY THE CURRENT HOUR IS CACHED, and this guard is the whole point.
        //
        // Each run handles two windows: the hour in progress, and, near the
        // boundary, the hour that just finished. Writing the target from the
        // CLOSED window stamped updated_at with the current hour while storing
        // the previous hour's number, so cachedTargetFor then handed that stale
        // target back as the current hour's for the rest of the hour. An 02:00
        // target of 3 would be used to judge an 09:00 peak, and the goal would
        // read as hit every time.
        //
        // The closed hour still gets its own correct target for the miss
        // decision below; it just never becomes the cache.
        if (!w.ended) {
          await supa
            .from("hourly_goals")
            .update({ target, updated_at: new Date().toISOString() })
            .eq("id", g.id);
        }
      }
      const goalForHour = { ...g, target };

      const evaluation = evaluateHourly(goalForHour, value, elapsed);

      const { data: already } = await supa
        .from("hourly_goal_notifications")
        .select("kind")
        .eq("goal_id", g.id)
        .eq("hour_key", key);
      const alreadySent = ((already ?? []) as { kind: NotifyKind }[]).map(
        (a) => a.kind,
      );

      const decision = shouldNotify(goalForHour, evaluation, {
        localHour,
        alreadySent,
        hourEnded: w.ended,
      });
      if (!decision.notify) {
        skipped.push({ metric: g.metric, reason: decision.reason });
        continue;
      }

      // CLAIM THE SLOT FIRST. The unique index is what makes a concurrent run
      // lose rather than double-send, so the row is written BEFORE the push.
      // The other order would send twice and record once.
      const { error: claimErr } = await supa
        .from("hourly_goal_notifications")
        .insert({
          goal_id: g.id,
          hour_key: key,
          kind: decision.kind,
          value: Math.round(evaluation.value),
          target,
        });
      if (claimErr) {
        // 23505 is the other run getting there first, which is the dedupe
        // working rather than a failure.
        skipped.push({
          metric: g.metric,
          reason: claimErr.code === "23505" ? "already claimed" : claimErr.message,
        });
        continue;
      }

      await notifyOwner({
        title: decision.title,
        body: decision.body,
        url: "/admin#tab=goals",
        kind: `hourly-${decision.kind}`,
      });
      sent.push({ metric: g.metric, kind: decision.kind });
    }
  }

  return NextResponse.json(
    { ok: true, goals: goals.length, sent, skipped, maintenance },
    { headers: { "Cache-Control": "no-store" } },
  );
}
