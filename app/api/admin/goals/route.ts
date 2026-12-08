import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import { GOALS_KEY, GoalsSetting, readGoals, readSetting } from "@/lib/admin/goals.server";
import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * The Goals page's figures, and his settings for it (docs/handoffs/admin-milestones.md).
 *
 * GET: lib/admin/goals.server.ts reads every source and lib/admin/milestones.ts
 * counts. POST: his two marks, the goal email's switch and his goals with a
 * day (lib/admin/goalByDay.ts), kept in public.site_settings under one key as
 * the panel's other settings are kept (the service role, checked input, a rate
 * limit). No migration. The marks and goals are his and live only in the
 * database; the repository is public and never holds them.
 */

export async function GET() {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const read = await readGoals(createAdminClient());
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status });
  return NextResponse.json({ data: read.data, marksSaved: read.marksSaved, costsRead: read.costsRead, costsFrom: read.costsFrom });
}

/** What a save may change: his marks, the email's switch, his goals with a day, or any of them. */
const Change = z.object({
  marks: GoalsSetting.shape.marks.removeDefault().optional(),
  mail: z.boolean().optional(),
  byDay: GoalsSetting.shape.byDay.removeDefault().optional(),
});

export async function POST(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (await rateLimited(`admin-goals-marks:${adminUser.id}`, 60, 20)) {
    return NextResponse.json({ error: "Too many saves just now. Try again in a minute." }, { status: 429 });
  }
  const parsed = Change.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const onDays = parsed.error.issues.some((i) => i.path[0] === "byDay");
    return NextResponse.json(
      {
        error: onDays
          ? "Each goal with a day needs a name, an amount of at least $1 and a day, three at most."
          : "Each mark needs a name and an amount of at least $1 a week.",
      },
      { status: 400 },
    );
  }
  const [first, second] = parsed.data.marks ?? [];
  if (first && second && second.weeklyCents <= first.weeklyCents) {
    return NextResponse.json({ error: "The second mark is higher than the first." }, { status: 400 });
  }
  // A day already gone is refused. Yesterday is allowed: the days are UTC's,
  // and his evening is already tomorrow there.
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  if ((parsed.data.byDay ?? []).some((g) => g.by < yesterday)) {
    return NextResponse.json({ error: "That day has passed. Pick a day still to come." }, { status: 400 });
  }

  const admin = createAdminClient();
  const current = await admin.from("site_settings").select("value").eq("key", GOALS_KEY).maybeSingle();
  // A read that fails is refused rather than guessed: a save on a guess would
  // write over the marks and goals he has.
  if (current.error && !isTableAbsent(current.error)) {
    return NextResponse.json({ error: "Your goals could not be read just now, so nothing was saved. Try again in a minute." }, { status: 503 });
  }
  const was = current.error ? { marks: [], mail: true, byDay: [] } : readSetting(current.data?.value);
  const value = { marks: parsed.data.marks ?? was.marks, mail: parsed.data.mail ?? was.mail, byDay: parsed.data.byDay ?? was.byDay };

  const { error } = await admin
    .from("site_settings")
    .upsert({ key: GOALS_KEY, value, updated_at: new Date().toISOString(), updated_by_email: adminUser.email ?? null }, { onConflict: "key" });
  if (error) {
    return NextResponse.json(
      { error: isTableAbsent(error) ? "site_settings is not on this database yet." : "Your goals could not be saved just now." },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true });
}
