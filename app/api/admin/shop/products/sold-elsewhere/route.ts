import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import { logActivity } from "@/lib/admin/activityLog";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Sales of a product made outside the website (2.0; the owner's word of
 * 2026-11-29: "allow us to put custom bought # on product items (admin
 * panel)"). The admin keeps the number here, for real sales made off the site
 * (in person, at a parish table, at an event, through another shop); the
 * public catalog shows it added to the paid orders the webhook counts
 * (lib/shop/catalog.ts). The site's own count is never written here.
 *
 * Its own small save, apart from the product form, so the form keeps working
 * on a database the column has not reached yet: there this one answers what
 * to run (supabase/migrations/20261129212813_shop_sold_elsewhere.sql). Every
 * change goes in the admin activity log with the number it replaced.
 */
const schema = z.object({
  id: z.string().uuid(),
  soldElsewhere: z.number().int().min(0).max(1_000_000),
});

/** Postgres and PostgREST: the column is not there yet. */
const ABSENT = new Set(["42703", "PGRST204"]);

export async function POST(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "A whole number from 0 to 1,000,000." }, { status: 400 });
  }
  const { id, soldElsewhere } = parsed.data;

  const admin = createAdminClient();
  const { data: prior, error: readError } = await admin.from("shop_products").select("slug, sold_elsewhere").eq("id", id).maybeSingle();
  if (readError) {
    if (ABSENT.has(readError.code ?? "")) {
      return NextResponse.json({ error: "Run the SQL for sold elsewhere first (20261129212813_shop_sold_elsewhere.sql)." }, { status: 409 });
    }
    return NextResponse.json({ error: readError.message }, { status: 500 });
  }
  if (!prior) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  const { error } = await admin.from("shop_products").update({ sold_elsewhere: soldElsewhere, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const before = (prior as { slug: string; sold_elsewhere?: number | null }).sold_elsewhere ?? 0;
  void logActivity({
    actorEmail: adminUser.email ?? null,
    action: "product.sold_elsewhere",
    entityType: "shop_product",
    entityId: id,
    detail: { slug: (prior as { slug: string }).slug, before, after: soldElsewhere },
  });
  return NextResponse.json({ ok: true, soldElsewhere });
}
