/**
 * A release's own rows on the board, settled as they are read: what a step
 * says once its release has moved on.
 *
 * His note of 2026-12-31 on the owner's brief: "it says DROP V1.9 BUT WE ARE
 * ALREADY IN V2.1" (docs/plans/update-notes/notes.md, N53). A day he plans on
 * the Releases page is an open task in admin_tasks (lib/drop/live.ts), and
 * nothing ever closed it: not ticking every piece of the step, and not the
 * next release, which takes that page over, so that the steps of the one
 * before can be neither ticked nor cleared there. The brief, the strip and the
 * Calendar say each open row of the last six weeks, so each of those steps was
 * asked again every morning for six weeks.
 *
 * lib/admin/plannerRead.ts settles the rows for every reader of the board at
 * once. Nothing is written, so a mark he takes back is asked again:
 *
 *   - a step of a release older than the one being made is over: done when all
 *     its pieces are, and skipped otherwise, since nobody will do it now. What
 *     the Releases page can no longer close, the board no longer asks. No
 *     release has to be tidied for this, so none can leave its tasks behind;
 *   - a step of the release being made is done when each of its pieces is sent,
 *     done, showing or set aside. That is the page's own word (releasePath.ts,
 *     standing), so the page and the brief cannot disagree;
 *   - one of its steps is his turn, never all six. "Nothing later goes before
 *     something earlier is done" (lib/drop/kit.ts), so a step waits while an
 *     earlier one, planned for the same day or before, is not finished. And it
 *     waits while all that is left in it waits, by the drop's own file;
 *   - an update still to come is done once readers have been told of it.
 *
 * Pure: rows in, rows out.
 */

import { MOMENTS, type Drop, type Moment } from "@/lib/drop/kit";
import { readPlan, type DropRow } from "@/lib/drop/live";
import { compareVersions } from "@/lib/whatsNew/version";

import type { StoredTask } from "./planner";
import { standing } from "./releasePath";

/** What the board is told of the releases, read beside the rows (plannerRead.ts). */
export type ReleasesNow = {
  /** Every release's drop that the site carries (lib/drop/current.ts, DROPS). */
  drops: Readonly<Record<string, Drop>>;
  /** The release being made, the only one the Releases page can change (DROP_RELEASE). */
  making: string;
  /** The version readers are told of now (lib/whatsNew/opens.ts, toldVersion). */
  told: string;
  /** That release's own rows, whatever their day: what he marked on the page. */
  marks: readonly DropRow[];
  /** The versions whose note he has accepted, or null when that could not be read. */
  accepted: readonly string[] | null;
};

const STEP = /^drop:(\d+(?:\.\d+)+):m:([a-z]+)$/;
const UPDATE = /^release:(\d+(?:\.\d+)+)$/;

type Step = { row: StoredTask; release: string; moment: string };

/** The step a row plans, when it is one that is still open. */
function openStep(row: StoredTask): Step | null {
  const m = row.status === "open" ? STEP.exec(row.rule_key ?? "") : null;
  return m ? { row, release: m[1], moment: m[2] } : null;
}

const order = (moment: string) => (MOMENTS as readonly string[]).indexOf(moment);
const older = (a: string, b: string) => (compareVersions(a, b) ?? 0) < 0;

/** Whether the rows hold an open step of this release, so that its marks are worth a read. */
export const asksOfRelease = (rows: readonly StoredTask[], release: string): boolean => rows.some((r) => openStep(r)?.release === release);

/** The pieces of a step, and those of them that are not finished. */
function piecesOf(drop: Drop | undefined, moment: string, now: ReleasesNow, rows: readonly DropRow[]) {
  const pieces = (drop?.pieces ?? []).filter((p) => p.moment === (moment as Moment));
  if (!drop) return { pieces, left: pieces };
  const live = {
    plan: readPlan(drop, rows),
    notes: drop.covers.map((version) => ({ version, published: now.accepted ? now.accepted.includes(version) : null })),
  };
  return { pieces, left: pieces.filter((p) => standing(drop, p, live).tone !== "emerald") };
}

/** The stored rows with each release's own settled, every other row as it came. */
export function settleReleaseRows(rows: readonly StoredTask[], now: ReleasesNow): StoredTask[] {
  const marks: DropRow[] = [...rows, ...now.marks];
  const settled = new Map<string, StoredTask>();
  const done = (row: StoredTask) => settled.set(row.id, { ...row, status: "done", byItself: true });
  const skipped = (row: StoredTask) => settled.set(row.id, { ...row, status: "skipped" });

  const inHand: (Step & { waitsByFile: boolean })[] = [];
  for (const row of rows) {
    const update = row.status === "open" ? UPDATE.exec(row.rule_key ?? "") : null;
    if (update) {
      const at = compareVersions(update[1], now.told);
      if (at !== null && at <= 0) done(row);
      continue;
    }
    const step = openStep(row);
    if (!step || older(now.making, step.release)) continue;
    const { pieces, left } = piecesOf(now.drops[step.release], step.moment, now, marks);
    if (pieces.length > 0 && left.length === 0) done(row);
    // Older than the release being made, or a step that release no longer has: the page cannot close it.
    else if (pieces.length === 0 || older(step.release, now.making)) skipped(row);
    else inHand.push({ ...step, waitsByFile: left.every((p) => Boolean(p.waits)) });
  }

  for (const s of inHand) {
    const behind = inHand.some((e) => order(e.moment) < order(s.moment) && e.row.due_on <= s.row.due_on);
    if (s.waitsByFile) settled.set(s.row.id, { ...s.row, waits: "file" });
    else if (behind) settled.set(s.row.id, { ...s.row, waits: "step" });
  }
  return rows.map((r) => settled.get(r.id) ?? r);
}
