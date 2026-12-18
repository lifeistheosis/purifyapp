import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import { logActivity } from "@/lib/admin/activityLog";
import { latestChecks } from "@/lib/admin/catalogue";
import { SHOP_CATEGORIES, SHOP_CLASSIFICATIONS } from "@/lib/security/schemas";
import { isOurVideo } from "@/lib/shop/shopVideo";
import { SHOP_KIND_KEYS, SHOP_KINDS } from "@/lib/shop/kinds";
import { createAdminClient } from "@/lib/supabase/admin";
import { pageAllSettled } from "@/lib/supabase/pageAll";
import { scheduleBackInStock } from "@/lib/email/stockAlerts";
import { blocksPublish, NO_PRICE_TO_PUBLISH } from "@/lib/shop/priceGate";
import { bestStatus, MAX_CHOICES, MAX_TYPES, MAX_VALUES, typesProblem, type EditType } from "@/lib/shop/typeEditor";

/**
 * Admin product management. Service-role throughout; this is the ONLY surface
 * where sourcing/supplier data travels, and it never leaves admin-gated
 * responses.
 *
 * IT USED TO BE ABLE TO WRITE TO EXACTLY ONE STORE. The create path looked up
 * `slug = 'eikon'` by literal and attached every product to whatever came
 * back, so an admin could not add a listing to any other store even after
 * creating one, and a database without that exact slug answered "EIKON store
 * row missing. Apply the shop migration first." storeId is now optional and
 * defaults to the oldest live store, which is EIKON today by age rather than
 * by being named here.
 */

const productSchema = z.object({
  id: z.string().uuid().optional(),
  // Which store this belongs to. Optional so the existing admin form, which
  // does not send it, keeps working: absent means the oldest live store.
  storeId: z.string().uuid().optional(),
  slug: z
    .string()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().min(2).max(200),
  subtitle: z.string().max(300).optional().nullable(),
  descriptionMd: z.string().max(8000).optional().nullable(),
  priceCents: z.number().int().min(0).max(5_000_000),
  // Derived from CATEGORY_LABELS, like classification below. This was the
  // fourth hand-typed copy of the list, and adding a category meant finding
  // all four.
  category: z.enum(SHOP_CATEGORIES),
  // The THIRD hand-typed copy of this list, and it was missing `cross` and
  // `textile`. Derived now, like the seller schema, from the same label table
  // the forms render from. See lib/security/__tests__/listingVocabulary.test.ts.
  classification: z.enum(SHOP_CLASSIFICATIONS),
  // The specific thing under its section (lib/shop/kinds.ts). Absent from a
  // save that does not know it; the server sets the classification from it.
  kind: z.enum(SHOP_KIND_KEYS).nullable().optional(),
  inventoryStatus: z.enum([
    "ready_to_ship",
    "special_order",
    "coming_soon",
    "out_of_stock",
  ]),
  quantityAvailable: z.number().int().min(0).nullable().optional(),
  dispatchMinDays: z.number().int().min(0).max(365),
  dispatchMaxDays: z.number().int().min(0).max(365),
  materials: z.string().max(300).optional().nullable(),
  dimensions: z.string().max(200).optional().nullable(),
  productionMethod: z.string().max(300).optional().nullable(),
  makerName: z.string().max(200).optional().nullable(),
  countryOfOrigin: z.string().max(100).optional().nullable(),
  imageIsRepresentative: z.boolean().default(true),
  /**
   * The listing's video (docs/plans/v2.1/listing-video.md): one in our own storage, null to take it away,
   * or absent to leave it as it is. Absent from every save that does not touch it, so a save never names
   * the column before its SQL has run.
   */
  videoUrl: z
    .string()
    .max(1000)
    .nullable()
    .optional()
    .refine((v) => v == null || isOurVideo(v, process.env.NEXT_PUBLIC_SUPABASE_URL), {
      message: "Only a video kept in our own storage can be saved.",
    }),
  status: z.enum(["draft", "published", "paused", "archived"]),
  media: z
    .array(
      z.object({
        mediaUrl: z.string().min(1).max(1000),
        altText: z.string().min(3).max(500),
        // The style the photo shows ({"Style": "Silver"}; docs/plans/v2.1/shop-variants.md, "Photos per style"):
        // kept only where it names one of the product's choices and one of its values, else every type.
        optionValue: z.record(z.string().min(1).max(40), z.string().min(1).max(60)).nullable().optional(),
      }),
    )
    .max(15)
    .default([]),
  subjects: z
    .array(
      z.object({
        subjectType: z.enum(["saint", "christ", "theotokos", "feast", "event", "council"]),
        subjectSlug: z
          .string()
          .min(1)
          .max(100)
          .regex(/^[a-z0-9-]+$/),
      }),
    )
    .max(6)
    .default([]),
  /**
   * The product's choices and its types (the shop's variants, docs/plans/v2.1/shop-variants.md). Absent from every
   * save that does not touch them, so a save never names the columns before their SQL has run and an older editor
   * never wipes a product's types; null or empty takes the types away.
   */
  options: z
    .array(z.object({ name: z.string().min(1).max(40), values: z.array(z.string().min(1).max(60)).min(1).max(MAX_VALUES) }))
    .max(MAX_CHOICES)
    .nullable()
    .optional(),
  variants: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        options: z.record(z.string(), z.string()),
        label: z.string().min(1).max(120),
        priceCents: z.number().int().min(100).max(5_000_000).nullable(),
        // A bundle's retail (docs/plans/shop/bundle-discount.md): absent from a save that does not know it.
        compareAtCents: z.number().int().min(100).max(10_000_000).nullable().optional(),
        inventoryStatus: z.enum(["ready_to_ship", "special_order", "coming_soon", "out_of_stock"]),
        quantityAvailable: z.number().int().min(0).nullable(),
        sku: z.string().max(120).nullable(),
        pictureUrl: z.string().max(1000).nullable(),
        isDefault: z.boolean(),
        active: z.boolean(),
      }),
    )
    .max(MAX_TYPES)
    .optional(),
  sourcing: z
    .object({
      supplierName: z.string().max(200).optional().nullable(),
      supplierSku: z.string().max(120).optional().nullable(),
      supplierCostCents: z.number().int().min(0).nullable().optional(),
      supplierUrl: z.string().max(1000).optional().nullable(),
      leadTimeDays: z.number().int().min(0).max(365).nullable().optional(),
      stockStatus: z.string().max(120).optional().nullable(),
      attributionRequired: z.boolean().default(false),
      resaleRightsConfirmed: z.boolean().default(false),
      packagingNotes: z.string().max(2000).optional().nullable(),
      internalNotes: z.string().max(4000).optional().nullable(),
    })
    .optional()
    .nullable(),
});

export async function GET() {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const admin = createAdminClient();
  // The catalogue and its costs in pages. Neither read named a limit, and one
  // request stops at 1,000 rows without an error, so past a thousand pieces
  // the older ones would have dropped off this list with nothing to say so.
  const [products, sourcing, stores] = await Promise.all([
    pageAllSettled((from, to) =>
      admin
        .from("shop_products")
        .select(
          // The photos whole (*): a photo's style comes with them where its column is, and nothing breaks where not.
          "*, media:shop_product_media(*), subjects:shop_product_subjects(subject_type, subject_slug)",
        )
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
    pageAllSettled((from, to) =>
      admin.from("shop_product_sourcing").select("*").order("product_id").range(from, to),
    ),
    admin.from("shop_stores").select("id, slug, public_name, seller_id"),
  ]);
  if (products.error) {
    return NextResponse.json({ error: products.error.message }, { status: 500 });
  }
  // Soft-deleted rows leave the list, filtered here rather than in SQL so the
  // read works on a database without the column (release/v1.4 filters the
  // same way). Their slugs still come back, because a deleted product keeps
  // its slug: an old link or an order must never start resolving to a
  // different product (docs/DECISIONS.md on release/v1.4).
  const rows = (products.data ?? []) as { id: string; slug: string; title: string; deleted_at?: string | null }[];
  const live = rows.filter((p) => p.deleted_at == null);
  const deleted = rows
    .filter((p) => p.deleted_at != null)
    .sort((a, b) => String(b.deleted_at).localeCompare(String(a.deleted_at)));

  // The latest supplier price check per piece, for the Catalogue's shelf (the
  // owner's r3-16 pick A): a card is dashed when Temu's price moved at the
  // last check and the price has not been looked at since. Four months back
  // is plenty, because the Sourcing list asks for a check every day one is
  // due. A database without the checks table answers with none, never a 500.
  const checks = await pageAllSettled((from, to) =>
    admin
      .from("shop_cost_checks")
      .select("product_id, outcome, cost_cents, price_cents, created_at")
      .gte("created_at", new Date(Date.now() - 120 * 86_400_000).toISOString())
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to),
  );

  // Each product's types (the shop's variants), with each type's picture as its photo's address, which is how the
  // editor holds it. A database without the variants' SQL answers with none, never a 500.
  const typeRows = await pageAllSettled((from, to) =>
    admin.from("shop_product_variants").select("*").order("product_id").order("position").range(from, to),
  );
  if (!typeRows.error && (typeRows.data ?? []).length > 0) {
    const byProduct = new Map<string, Record<string, unknown>[]>();
    for (const t of (typeRows.data ?? []) as Record<string, unknown>[]) {
      const key = String(t.product_id);
      byProduct.set(key, [...(byProduct.get(key) ?? []), t]);
    }
    for (const prod of live as unknown as { id: string; media?: { id: string; media_url: string }[]; variants?: EditType[] }[]) {
      const rows = byProduct.get(prod.id);
      if (!rows) continue;
      prod.variants = rows.map((t) => ({
        id: t.id as string,
        options: (t.options ?? {}) as Record<string, string>,
        label: t.label as string,
        price_cents: (t.price_cents as number | null) ?? null,
        ...("compare_at_cents" in t ? { compare_at_cents: (t.compare_at_cents as number | null) ?? null } : {}),
        inventory_status: t.inventory_status as EditType["inventory_status"],
        quantity_available: (t.quantity_available as number | null) ?? null,
        sku: (t.sku as string | null) ?? null,
        picture_url: prod.media?.find((m) => m.id === t.media_id)?.media_url ?? null,
        is_default: Boolean(t.is_default),
        active: t.active !== false,
      }));
    }
  }

  return NextResponse.json({
    products: live,
    deleted,
    sourcing: sourcing.data ?? [],
    stores: stores.data ?? [],
    lastChecks: checks.error ? {} : latestChecks((checks.data ?? []) as CheckRow[]),
  });
}

type CheckRow = { product_id: string; outcome: string; cost_cents: number | null; price_cents: number; created_at: string };

export async function POST(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product." },
      { status: 400 },
    );
  }
  const p = parsed.data;
  if (p.kind && SHOP_KINDS[p.kind].category !== p.category) {
    return NextResponse.json({ error: "That kind is not in this section." }, { status: 400 });
  }
  if (p.dispatchMaxDays < p.dispatchMinDays) {
    return NextResponse.json(
      { error: "Dispatch max must be at least dispatch min." },
      { status: 400 },
    );
  }
  // Nothing goes live without a price (lib/shop/priceGate.ts).
  if (blocksPublish(p.status, p.priceCents)) {
    return NextResponse.json({ error: NO_PRICE_TO_PUBLISH }, { status: 400 });
  }

  // The product's types, where the save carries them: checked as the editor checks them, and the product's own
  // availability taken from them (sold out only when every type is), its own count left to its types.
  const typesSent = p.options !== undefined;
  const choices = p.options ?? [];
  const types: EditType[] = (p.variants ?? []).map((v) => ({
    id: v.id,
    options: v.options,
    label: v.label,
    price_cents: v.priceCents,
    ...(v.compareAtCents !== undefined ? { compare_at_cents: v.compareAtCents } : {}),
    inventory_status: v.inventoryStatus,
    quantity_available: v.quantityAvailable,
    sku: v.sku,
    picture_url: v.pictureUrl,
    is_default: v.isDefault,
    active: v.active,
  }));
  if (typesSent && choices.length > 0) {
    const problem = typesProblem(choices, types);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });
  }
  const typed = typesSent && choices.length > 0;
  const inventoryStatus = typed ? bestStatus(types) : p.inventoryStatus;

  const admin = createAdminClient();

  // The named store, or the oldest one. Ordering by created_at rather than
  // filtering on a slug means this keeps working whatever the first store is
  // called, and it stops being a special case the moment there are two.
  const storeQuery = admin.from("shop_stores").select("id, seller_id");
  const { data: store, error: storeErr } = p.storeId
    ? await storeQuery.eq("id", p.storeId).maybeSingle()
    : await storeQuery
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
  if (storeErr) {
    return NextResponse.json({ error: storeErr.message }, { status: 500 });
  }
  if (!store) {
    return NextResponse.json(
      {
        error: p.storeId
          ? "That store doesn't exist."
          : "No stores exist yet. Create one from the Marketplace tab first.",
      },
      { status: p.storeId ? 404 : 409 },
    );
  }

  const productRow = {
    store_id: store.id,
    seller_id: store.seller_id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle ?? null,
    description_md: p.descriptionMd ?? null,
    price_cents: p.priceCents,
    category: p.category,
    // A kind files under its own classification, whatever the form sent, so the installed apps read a value they know.
    classification: p.kind ? SHOP_KINDS[p.kind].classification : p.classification,
    ...(p.kind !== undefined ? { kind: p.kind } : {}),
    inventory_status: inventoryStatus,
    quantity_available: typed ? null : (p.quantityAvailable ?? null),
    dispatch_min_days: p.dispatchMinDays,
    dispatch_max_days: p.dispatchMaxDays,
    materials: p.materials ?? null,
    dimensions: p.dimensions ?? null,
    production_method: p.productionMethod ?? null,
    maker_name: p.makerName ?? null,
    country_of_origin: p.countryOfOrigin ?? null,
    image_is_representative: p.imageIsRepresentative,
    status: p.status,
    ...(p.videoUrl !== undefined ? { video_url: p.videoUrl } : {}),
    ...(typesSent ? { options: typed ? choices : null } : {}),
    updated_at: new Date().toISOString(),
  };

  let productId = p.id ?? null;
  // Whether this save brings a sold-out piece back, so the readers who asked
  // to be told can be. Read before the write; a failed read only means no
  // alert fires, never a failed save.
  let wasOutOfStock = false;
  if (productId) {
    const { data: prior } = await admin
      .from("shop_products")
      .select("inventory_status")
      .eq("id", productId)
      .maybeSingle();
    wasOutOfStock = (prior as { inventory_status?: string } | null)?.inventory_status === "out_of_stock";

    const { error } = await admin
      .from("shop_products")
      .update(productRow)
      .eq("id", productId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (wasOutOfStock && inventoryStatus !== "out_of_stock" && p.status === "published") {
      scheduleBackInStock(productId);
    }
  } else {
    const { data, error } = await admin
      .from("shop_products")
      .insert(productRow)
      .select("id")
      .single();
    if (error) {
      // 23505 is a unique violation, and on this table that is the slug. Said
      // in words, because the raw message names a constraint, not a field.
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "That slug is already taken, possibly by a deleted product. Change the slug and save again.", field: "slug" },
          { status: 409 },
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    productId = data.id as string;
  }

  // Replace media + subjects wholesale: small sets, simplest correct thing.
  // The photos' new ids by their addresses, for the types' pictures below.
  const photoIds = new Map<string, string>();
  await admin.from("shop_product_media").delete().eq("product_id", productId);
  if (p.media.length > 0) {
    // Each photo's style, where it names one of the product's choices and one of its values. The column is named
    // only when a photo has one, so a product without styles saves as before on a database without it.
    const styleOf = (m: (typeof p.media)[number]): Record<string, string> | null => {
      const kept = Object.entries(m.optionValue ?? {}).filter(([name, value]) =>
        choices.some((c) => c.name === name && c.values.includes(value)),
      );
      return kept.length > 0 ? Object.fromEntries(kept) : null;
    };
    const styled = p.media.some((m) => styleOf(m) !== null);
    const { data: photos, error } = await admin
      .from("shop_product_media")
      .insert(
        p.media.map((m, i) => ({
          product_id: productId,
          media_url: m.mediaUrl,
          alt_text: m.altText,
          sort_order: i,
          is_primary: i === 0,
          ...(styled ? { option_value: styleOf(m) } : {}),
        })),
      )
      .select("id, media_url");
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    for (const ph of (photos ?? []) as { id: string; media_url: string }[]) photoIds.set(ph.media_url, ph.id);
  }

  // The types, where the save carries them. Each keeps its id (a cart holds it), so a type changed is updated in
  // place, a new one added, and one gone deleted (its sold lines keep its name in their title). The main type is
  // let go first, so the one-main rule holds at every step.
  if (typesSent) {
    const keep = types.filter((t) => t.id).map((t) => t.id as string);
    const gone = admin.from("shop_product_variants").delete().eq("product_id", productId);
    const { error: goneErr } = typed && keep.length > 0 ? await gone.not("id", "in", `(${keep.join(",")})`) : await gone;
    if (goneErr) return NextResponse.json({ error: goneErr.message }, { status: 500 });
    if (typed) {
      await admin.from("shop_product_variants").update({ is_default: false }).eq("product_id", productId);
      const row = (t: EditType, i: number) => ({
        product_id: productId,
        position: i,
        options: t.options,
        label: t.label,
        price_cents: t.price_cents,
        // Written only when the save carries it, so a save never names the column before its SQL has run.
        ...(t.compare_at_cents !== undefined ? { compare_at_cents: t.compare_at_cents } : {}),
        inventory_status: t.inventory_status,
        quantity_available: t.quantity_available,
        sku: t.sku,
        media_id: (t.picture_url && photoIds.get(t.picture_url)) || null,
        is_default: t.is_default,
        active: t.active,
        updated_at: new Date().toISOString(),
      });
      // Every type but the main one first, then the main one, so two are never main at once.
      const ordered = types.map((t, i) => ({ t, i })).sort((a, b) => Number(a.t.is_default) - Number(b.t.is_default));
      for (const { t, i } of ordered) {
        const { error } = t.id
          ? await admin.from("shop_product_variants").update(row(t, i)).eq("id", t.id).eq("product_id", productId)
          : await admin.from("shop_product_variants").insert(row(t, i));
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }
  }

  await admin.from("shop_product_subjects").delete().eq("product_id", productId);
  if (p.subjects.length > 0) {
    const { error } = await admin.from("shop_product_subjects").insert(
      p.subjects.map((s) => ({
        product_id: productId,
        subject_type: s.subjectType,
        subject_slug: s.subjectSlug,
      })),
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (p.sourcing) {
    // Free-text supplier name: find-or-create keeps Phase 1 light while
    // the suppliers table stays the source of truth.
    let supplierId: string | null = null;
    if (p.sourcing.supplierName) {
      const { data: existing } = await admin
        .from("shop_suppliers")
        .select("id")
        .eq("name", p.sourcing.supplierName)
        .maybeSingle();
      if (existing) {
        supplierId = existing.id as string;
      } else {
        const { data: created } = await admin
          .from("shop_suppliers")
          .insert({ name: p.sourcing.supplierName })
          .select("id")
          .single();
        supplierId = (created?.id as string) ?? null;
      }
    }
    const { error } = await admin.from("shop_product_sourcing").upsert({
      product_id: productId,
      // Only when a name was sent. The editor never loads the supplier's name
      // back for a saved product, so its field is blank on every edit, and
      // writing supplier_id: null here unlinked the supplier each time a price
      // or a typo was fixed. A blank name now leaves the link as it was.
      ...(p.sourcing.supplierName ? { supplier_id: supplierId } : {}),
      supplier_sku: p.sourcing.supplierSku ?? null,
      supplier_cost_cents: p.sourcing.supplierCostCents ?? null,
      supplier_url: p.sourcing.supplierUrl ?? null,
      lead_time_days: p.sourcing.leadTimeDays ?? null,
      stock_status: p.sourcing.stockStatus ?? null,
      attribution_required: p.sourcing.attributionRequired,
      resale_rights_confirmed: p.sourcing.resaleRightsConfirmed,
      packaging_notes: p.sourcing.packagingNotes ?? null,
      internal_notes: p.sourcing.internalNotes ?? null,
      updated_at: new Date().toISOString(),
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: productId });
}

/**
 * Delete and restore, the two writes that are not a full save.
 *
 * DELETE IS SOFT. shop_order_items references shop_products with on delete
 * set null, so a hard delete would strip the product off every order that ever
 * bought it. deleted_at hides the row from every list here and from every
 * public read, and status goes to archived in the same write so the
 * storefront drops it even on a policy that has never heard of deleted_at.
 * Carts that still hold it fail at checkout with "isn't available any more",
 * which is the existing path for a paused listing.
 *
 * RESTORE clears deleted_at and leaves the status archived. Bringing a product
 * back into the admin list is not the same decision as putting it back on
 * sale, so the second is left to the Publish button.
 */
const patchSchema = z
  .object({
    id: z.string().uuid(),
    deleted: z.literal(true).optional(),
    restore: z.literal(true).optional(),
  })
  .refine((v) => Boolean(v.deleted) !== Boolean(v.restore), {
    message: "Say delete or restore, one of the two.",
  });

export async function PATCH(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }
  const { id, deleted } = parsed.data;

  const admin = createAdminClient();
  const { data: prior } = await admin
    .from("shop_products")
    .select("slug, title, status")
    .eq("id", id)
    .maybeSingle();
  if (!prior) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  const now = new Date().toISOString();
  const patch: Record<string, unknown> = deleted
    ? { deleted_at: now, status: "archived", updated_at: now }
    : { deleted_at: null, updated_at: now };
  const { error } = await admin.from("shop_products").update(patch).eq("id", id);
  if (error) {
    // 42703 / PGRST204: the column is not there. Production has had it since
    // the v1.4 merge ran 20260905_shop_simple.sql; a database built from main
    // alone gets it from 20260918000000_shop_growth.sql.
    if (error.code === "42703" || error.code === "PGRST204") {
      return NextResponse.json(
        {
          error:
            "Delete needs the deleted_at column (supabase/migrations/20260918000000_shop_growth.sql). Pause the product for now.",
        },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  void logActivity({
    actorEmail: adminUser.email ?? null,
    action: deleted ? "product.delete" : "product.restore",
    entityType: "shop_product",
    entityId: id,
    // The prior status is what a restore cannot recover from the row itself.
    detail: { slug: prior.slug, title: prior.title, priorStatus: prior.status },
  });

  return NextResponse.json({ ok: true, id });
}
