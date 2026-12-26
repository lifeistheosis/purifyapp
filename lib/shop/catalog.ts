import "server-only";
import { createServerClient } from "@supabase/ssr";

import { pageAllSettled } from "@/lib/supabase/pageAll";

import { hasSupplierImage } from "./imageRights";
import { photoStyle } from "./variants";
import type {
  ShopCategory,
  ShopInventoryStatus,
  ShopProductFull,
  ShopProductVariant,
  ShopStore,
  ShopSubjectType,
} from "./types";

/**
 * Public catalog reads. Everything here runs with the anon-key client,
 * so RLS does the filtering: only published products and live stores can
 * ever come back, and supplier/sourcing tables are simply unreadable.
 * Nothing in this module accepts a price or inventory value from a caller.
 *
 * Deliberately COOKIE-LESS: these are public reads that never need the
 * caller's session, and the catalog is consumed from static contexts
 * (generateStaticParams, generateMetadata on SSG product/store shells)
 * where `cookies()` is unavailable — the cookie-bound server client 500s
 * an on-demand static render on the website. Placeholder fallbacks keep
 * key-less CI builds green (reads just return nothing).
 */
function createClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key",
    { cookies: { getAll: () => [], setAll: () => {} } },
  );
}

/**
 * `!inner` IS THE KILL SWITCH, AND IT IS LOad-BEARING.
 *
 * shop_products' RLS is `status = 'published'` and says nothing about the
 * store (20260704000000_shop_phase1.sql:146-147). Nothing in this file filtered on
 * it either. So a store set back to draft, paused or closed kept every
 * published listing in /shop, in category browse, on its product page, and
 * BUYABLE through checkout, which re-reads through getProduct. Meanwhile the
 * admin console told the operator "Only live stores (and their published
 * listings) are public." Pausing a misbehaving seller did nothing at all.
 *
 * shop_stores' own RLS already hides a non-live store from the anon client
 * this module uses, so the embed was returning null for exactly those rows and
 * the information was in hand the whole time. `!inner` turns that into an
 * INNER JOIN, so the product row itself disappears at the database for every
 * caller of PRODUCT_SELECT at once, including checkout's re-pricing read.
 *
 * `status` is selected as well so the guard is checkable in code rather than
 * resting on an assumption about how PostgREST resolves an embed. If the join
 * semantics ever change, storeIsPublic below still catches it.
 */
const PRODUCT_SELECT = `
  *,
  media:shop_product_media(id, media_url, alt_text, sort_order, is_primary),
  subjects:shop_product_subjects(subject_type, subject_slug),
  store:shop_stores!inner(slug, public_name, ownership_disclosure, status)
`;

/**
 * Belt to the inner join's braces. A listing whose store is not live is not
 * public, whatever the query returned.
 */
function storeIsPublic(p: { store?: { status?: string } | null }): boolean {
  return p.store?.status === "live";
}

/**
 * A deleted product is not public. The admin's delete also sets the status to
 * archived, which RLS already hides, so this is the second lock rather than
 * the only one. Filtered in code after `select *`, never with
 * `.is("deleted_at", null)`: on a database without the column that filter
 * would 400 every catalogue read, where this simply finds nothing to drop.
 */
function notDeleted(p: { deleted_at?: string | null }): boolean {
  return p.deleted_at == null;
}

/** What a type shows the public: everything but its product (it hangs on its product) and whether it is on. */
const TYPE_SELECT = "id, product_id, options, label, price_cents, inventory_status, quantity_available, sku, media_id, is_default, position";
/** With a bundle's retail (docs/plans/shop/bundle-discount.md); read first, and TYPE_SELECT alone where its SQL has not run. */
const TYPE_SELECT_RETAIL = `${TYPE_SELECT}, compare_at_cents`;

/**
 * Each product with choices gets its types, in order (the shop's variants, docs/plans/v2.1/shop-variants.md). A
 * separate read, never an embed in PRODUCT_SELECT: on a database where the variants' SQL has not run, an embed would
 * fail every catalogue read, where this finds nothing to add. A product's `options` say it has types; when its types
 * cannot be read it keeps no `variants` at all, and checkout refuses it rather than sell it without its type
 * (lib/shop/checkout.ts). A product of one type is left exactly as it was.
 */
async function withTypes(
  supabase: ReturnType<typeof createClient>,
  products: ShopProductFull[],
): Promise<ShopProductFull[]> {
  const typed = products.filter((p) => Array.isArray(p.options) && p.options.length > 0);
  if (typed.length === 0) return products;
  try {
    const read = (cols: string) =>
      supabase
        .from("shop_product_variants")
        .select(cols)
        .in("product_id", typed.map((p) => p.id))
        .order("position", { ascending: true });
    let { data, error } = await read(TYPE_SELECT_RETAIL);
    // A database without the retail's column still sells its types, without a struck retail.
    if (error) ({ data, error } = await read(TYPE_SELECT));
    if (error) {
      console.warn("[shop] types read failed", error.message);
      return products;
    }
    const by = new Map<string, ShopProductVariant[]>();
    for (const row of (data ?? []) as unknown as (ShopProductVariant & { product_id: string })[]) {
      const { product_id, ...type } = row;
      by.set(product_id, [...(by.get(product_id) ?? []), type]);
    }
    const withVariants = products.map((p) => (typed.includes(p) ? { ...p, variants: by.get(p.id) ?? [] } : p));
    return await withPhotoStyles(supabase, withVariants, typed.map((p) => p.id));
  } catch (e) {
    console.warn("[shop] types read threw", e instanceof Error ? e.message : e);
    return products;
  }
}

/**
 * Each photo given to a style keeps which (his word, 2026-12-17: "allow me to assign certain photo to a certain
 * style"; docs/plans/v2.1/shop-variants.md, "Photos per style"), on the products with types alone. A separate read,
 * as the types are: on a database without the column it finds nothing, and every photo shows for every type.
 */
async function withPhotoStyles(
  supabase: ReturnType<typeof createClient>,
  products: ShopProductFull[],
  ids: string[],
): Promise<ShopProductFull[]> {
  if (ids.length === 0) return products;
  // Never at the types' cost: a read that fails or throws leaves the photos as they were, the types kept.
  let rows: unknown[] | null = null;
  try {
    const { data, error } = await pageAllSettled((from, to) =>
      supabase
        .from("shop_product_media")
        .select("id, option_value")
        .in("product_id", ids)
        .not("option_value", "is", null)
        .order("id")
        .range(from, to),
    );
    if (error) console.warn("[shop] photo styles read failed", error.message);
    else rows = data;
  } catch (e) {
    console.warn("[shop] photo styles read threw", e instanceof Error ? e.message : e);
  }
  if (!rows) return products;
  const data = rows;
  const styleOf = new Map<string, Record<string, string>>();
  for (const row of (data ?? []) as { id: string; option_value: unknown }[]) {
    const tag = photoStyle(row.option_value);
    if (tag) styleOf.set(row.id, tag);
  }
  if (styleOf.size === 0) return products;
  return products.map((p) =>
    ids.includes(p.id) ? { ...p, media: p.media.map((m) => (styleOf.has(m.id) ? { ...m, option_value: styleOf.get(m.id)! } : m)) } : p,
  );
}

function orderMedia(p: ShopProductFull): ShopProductFull {
  p.media.sort((a, b) =>
    a.is_primary !== b.is_primary
      ? Number(b.is_primary) - Number(a.is_primary)
      : a.sort_order - b.sort_order,
  );
  return withSalesElsewhere(p);
}

/**
 * "N sold" is every real sale (2.0; the owner's word of 2026-11-29): the paid
 * orders the webhook counts, and the sales made off the site that the admin
 * keeps (sold_elsewhere, app/api/admin/shop/products/sold-elsewhere/route.ts),
 * added once here, where every product the public reads is shaped. The split
 * is the admin's, so it leaves the public product; a product shaped twice is
 * counted once, since the second time finds no sold_elsewhere to add.
 */
export function withSalesElsewhere<T extends { units_sold?: number; sold_elsewhere?: number }>(p: T): T {
  if (p.sold_elsewhere === undefined) return p;
  const { sold_elsewhere, ...rest } = p;
  return { ...rest, units_sold: (p.units_sold ?? 0) + Math.max(0, sold_elsewhere ?? 0) } as T;
}

// Rights gate: hasSupplierImage lives in ./imageRights so the admin panel
// can flag exactly what this module hides. It only filters public reads —
// the admin console uses the service-role path and still sees these
// listings so they can be fixed.

// The runtime reads below fail soft the same way the build-time enumerators
// do: supabase-js THROWS on network failure (TypeError: fetch failed) instead
// of returning an error object, and an uncaught throw here 500s the server
// shell (generateMetadata) of an otherwise client-rendered page. Observed on
// CI run #318: /shop/eikon rendered the production error page because the
// placeholder Supabase host is unreachable.
export async function getStore(slug: string): Promise<ShopStore | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("shop_stores")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) {
      console.warn("[shop] getStore failed", error.message);
      return null;
    }
    return data as ShopStore | null;
  } catch (e) {
    console.warn("[shop] getStore threw", e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * Whether the catalog can be read at this moment. A page that finds no piece and no store asks this before it answers
 * "not found" for real (his note 39): getStore and getProduct say null for a thing that is not there and for a database
 * that did not answer, and the second is no reason to tell a search engine that a piece is gone.
 */
export async function catalogAnswers(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("shop_stores").select("slug").limit(1);
    return !error;
  } catch {
    return false;
  }
}

export type ListProductsOptions = {
  category?: ShopCategory;
  inventory?: ShopInventoryStatus;
  storeSlug?: string;
  subjectType?: ShopSubjectType;
  subjectSlug?: string;
  limit?: number;
  offset?: number;
};

export async function listProducts(
  opts: ListProductsOptions = {},
): Promise<ShopProductFull[]> {
  try {
    return await listProductsInner(opts);
  } catch (e) {
    console.warn(
      "[shop] listProducts threw",
      e instanceof Error ? e.message : e,
    );
    return [];
  }
}

async function listProductsInner(
  opts: ListProductsOptions,
): Promise<ShopProductFull[]> {
  const supabase = await createClient();
  const want = Math.min(opts.limit ?? 24, 60);
  const offset = opts.offset ?? 0;

  // Subject filtering goes through the join table first: cheap, and it
  // keeps the main query a straight indexed scan.
  let idFilter: string[] | null = null;
  if (opts.subjectSlug) {
    const { data: subjectRows, error } = await supabase
      .from("shop_product_subjects")
      .select("product_id")
      .eq("subject_slug", opts.subjectSlug)
      .eq("subject_type", opts.subjectType ?? "saint");
    if (error) {
      console.warn("[shop] subject lookup failed", error.message);
      return [];
    }
    idFilter = (subjectRows ?? []).map((r) => r.product_id);
    if (idFilter.length === 0) return [];
  }

  // The supplier-image rights gate (hasSupplierImage) runs in app code, AFTER
  // the query, because it inspects the joined primary-media host. So the DB
  // limit must not double as the visible count: when the newest rows are still
  // on a supplier CDN, limiting in SQL first leaves the storefront short — this
  // is why "Featured Icons" rendered a single icon. Fetch a generous window by
  // recency, drop the supplier-image listings, then apply offset + limit below.
  let query = supabase
    .from("shop_products")
    .select(PRODUCT_SELECT)
    .order("created_at", { ascending: false })
    .limit(60);

  if (idFilter) query = query.in("id", idFilter);
  if (opts.category) query = query.eq("category", opts.category);
  if (opts.inventory) query = query.eq("inventory_status", opts.inventory);
  if (opts.storeSlug) {
    const store = await getStore(opts.storeSlug);
    if (!store) return [];
    query = query.eq("store_id", store.id);
  }

  const { data, error } = await query;
  if (error) {
    console.warn("[shop] listProducts failed", error.message);
    return [];
  }
  // See PRODUCT_SELECT. A paused store's listings leave the shop with it.
  const live = (data ?? []).filter(
    (row) =>
      storeIsPublic(row as unknown as { store?: { status?: string } | null }) &&
      notDeleted(row as unknown as { deleted_at?: string | null }),
  );
  const visible = (live as unknown as ShopProductFull[])
    .map(orderMedia)
    .filter((p) => !hasSupplierImage(p.media));
  return withTypes(supabase, visible.slice(offset, offset + want));
}

export async function getProduct(slug: string): Promise<ShopProductFull | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("shop_products")
      .select(PRODUCT_SELECT)
      .eq("slug", slug)
      .maybeSingle();
    if (error) {
      console.warn("[shop] getProduct failed", error.message);
      return null;
    }
    if (!data) return null;
    // Checkout re-prices through this read, so this is also what stops a
    // deleted product being bought out of a cart that still holds it.
    if (!notDeleted(data as unknown as { deleted_at?: string | null })) return null;
    const product = orderMedia(data as unknown as ShopProductFull);
    // A listing whose store is not live is not for sale. This read is also
    // checkout's re-pricing read (lib/shop/checkout.ts imports getProduct), so
    // returning null here is what stops a paused store taking money.
    if (!storeIsPublic(product as unknown as { store?: { status?: string } | null })) {
      return null;
    }
    // Don't serve a product page for a listing still on a supplier's image.
    if (hasSupplierImage(product.media)) return null;
    // Its types, where it has any: checkout prices the one chosen from these.
    const [whole] = await withTypes(supabase, [product]);
    return whole;
  } catch (e) {
    console.warn("[shop] getProduct threw", e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * Each published piece's address and category, for the sitemap and for whether a category page is listed by search
 * engines (lib/shop/seo.ts). The same read as listPublishedProductSlugs below, and [] on any failure, so a sitemap or
 * a page's head never fails a build over it.
 */
export async function listPublishedProductIndex(): Promise<{ slug: string; category: string | null }[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await pageAllSettled((from, to) =>
      supabase.from("shop_products").select("*").eq("status", "published").order("id").range(from, to),
    );
    if (error) return [];
    return (data ?? [])
      .filter((r) => notDeleted(r as { deleted_at?: string | null }))
      .map((r) => ({ slug: r.slug as string, category: (r.category as string | null | undefined) ?? null }));
  } catch {
    return [];
  }
}

/**
 * Build-time slug enumeration for the static export's generateStaticParams.
 * Returns every published product slug (respectively every live store slug) so
 * output:export can emit a shell per catalog page; the shells fetch live at
 * runtime. Fails soft to [] when the build runner has placeholder keys, so a
 * secret-less CI build still succeeds (those routes just aren't pre-rendered).
 */
export async function listPublishedProductSlugs(): Promise<string[]> {
  try {
    const supabase = await createClient();
    // `*` rather than `slug`, so deleted_at rides along when it exists and a
    // deleted product gets no static shell, without naming a column that a
    // database built before it would reject.
    //
    // In pages. This read named no limit, and one request stops at 1,000 rows
    // without an error: past a thousand published pieces the rest would have
    // had no page in the app at all, since the export builds one per slug.
    const { data, error } = await pageAllSettled((from, to) =>
      supabase.from("shop_products").select("*").eq("status", "published").order("id").range(from, to),
    );
    if (error) return [];
    return (data ?? [])
      .filter((r) => notDeleted(r as { deleted_at?: string | null }))
      .map((r) => r.slug as string);
  } catch {
    return [];
  }
}

/**
 * Every live store, for the shop home and the store directory.
 *
 * This did not exist, and its absence is why /shop hardcoded a link to
 * /shop/eikon labelled "the founding store" and the home API called
 * getStore("eikon") by literal. A second store could be created, provisioned,
 * stocked and made live, and there was no page anywhere that would link to it:
 * it was reachable only by typing its URL.
 *
 * listLiveStoreSlugs() below is the same query and has always existed, used
 * for nothing but generateStaticParams. The data was there the whole time.
 *
 * A named column list, not `select *`: this feeds a public surface, and a
 * wildcard picks up whatever the table grows next.
 */
export async function listLiveStores(): Promise<ShopStore[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("shop_stores")
      .select(
        "id, slug, public_name, tagline, description, ownership_disclosure, operational_disclosure, logo_url, banner_url, support_email, shipping_origin, shipping_policy_md, return_policy_md, status",
      )
      .eq("status", "live")
      // Oldest first, so EIKON stays at the head of the shop home without
      // anybody naming it.
      .order("created_at", { ascending: true });
    if (error) {
      console.warn("[shop] listLiveStores failed", error.message);
      return [];
    }
    return (data ?? []) as ShopStore[];
  } catch (e) {
    console.warn("[shop] listLiveStores threw", e instanceof Error ? e.message : e);
    return [];
  }
}

export async function listLiveStoreSlugs(): Promise<string[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("shop_stores")
      .select("slug")
      .eq("status", "live");
    if (error) return [];
    return (data ?? []).map((r) => r.slug as string);
  } catch {
    return [];
  }
}

/**
 * "You may also like": same primary subject first, then same category, then
 * the rest of the shop by what people actually buy and then look at, never
 * the product itself. Small and deterministic; no recommendation theatre.
 *
 * The third tier is new. With the catalogue spread over more categories a
 * rail filled only from the product's own category was often one card long,
 * and a one-card rail is a dead end on the page most likely to sell.
 */
export async function relatedProducts(
  product: ShopProductFull,
  limit = 6,
): Promise<ShopProductFull[]> {
  const subject = product.subjects[0];
  const seen = new Set<string>([product.id]);
  const out: ShopProductFull[] = [];

  if (subject) {
    const bySubject = await listProducts({
      subjectType: subject.subject_type,
      subjectSlug: subject.subject_slug,
      limit: limit + 1,
    });
    for (const p of bySubject) {
      if (!seen.has(p.id) && out.length < limit) {
        seen.add(p.id);
        out.push(p);
      }
    }
  }
  if (out.length < limit) {
    const byCategory = await listProducts({
      category: product.category,
      limit: limit + 1 + out.length,
    });
    for (const p of byCategory) {
      if (!seen.has(p.id) && out.length < limit) {
        seen.add(p.id);
        out.push(p);
      }
    }
  }
  if (out.length < limit) {
    const views = (p: ShopProductFull) => (p as { view_count?: number | null }).view_count ?? 0;
    const rest = (await listProducts({ limit: 60 }))
      .filter((p) => p.inventory_status !== "out_of_stock")
      .sort((a, b) => (b.units_sold ?? 0) - (a.units_sold ?? 0) || views(b) - views(a));
    for (const p of rest) {
      if (!seen.has(p.id) && out.length < limit) {
        seen.add(p.id);
        out.push(p);
      }
    }
  }
  return out;
}

/**
 * Published product counts per category, for the shop home's category chips.
 * The list of categories grew past what the catalogue fills, and a chip that
 * opens an empty page is a broken promise on the front door.
 */
export async function categoryCounts(): Promise<Partial<Record<ShopCategory, number>>> {
  const all = await listProducts({ limit: 60 });
  const out: Partial<Record<ShopCategory, number>> = {};
  for (const p of all) out[p.category] = (out[p.category] ?? 0) + 1;
  return out;
}
