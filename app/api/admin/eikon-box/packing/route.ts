import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import { parseStoredAddress } from "@/lib/eikonBox/address";
import { packBox, type BoxLine } from "@/lib/eikonBox/contents";
import type { KitLine, StockItem } from "@/lib/eikonBox/stock";
import { linkedPieces, moveShopCount, type ShelfPiece } from "@/lib/shop/stockShelf";
import { createAdminClient } from "@/lib/supabase/admin";
import { costsSqlMissing, packingSqlMissing } from "@/lib/shop/sqlMissing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The EIKON Box's shelf, packing kit and each person's box, for the admin (docs/plans/shop/eikon-box-packing.md;
 * supabase/migrations/20261218061053_eikon_box_packing.sql). GET reads it all for one month; POST makes one change.
 * Admin only; the service role; readers never reach it. Pack is done here, from the shelf as it is now, and a count
 * only falls where it still covers what is taken, so the shelf never goes below zero.
 */

type Admin = ReturnType<typeof createAdminClient>;
const PACKED = new Set(["packed", "shipped", "delivered"]);

export async function GET(req: Request) {
  if (!(await getAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const dropId = new URL(req.url).searchParams.get("dropId");
  const admin = createAdminClient();
  try {
    // The shop's pieces stand on the box's shelf as its goods, one item each, made here when missing (null before the
    // stock SQL has run: the box keeps its own shelf, as before).
    const linked = await linkedPieces(admin, true);
    const [rawItems, kit, lines, claims] = await Promise.all([
      must(admin.from("eikon_stock_items").select("id, name, kind, photo_url, on_hand").eq("archived", false).order("created_at")),
      must(admin.from("eikon_packing_kit").select("item_id, qty, lasts")),
      dropId ? must(admin.from("eikon_box_items").select("claim_id, item_id, qty").eq("drop_id", dropId)) : Promise.resolve([]),
      dropId
        ? must(
            admin
              .from("eikon_drop_claims")
              .select("id, user_id, email, status, shipping_address, own_box, packed_took")
              .eq("drop_id", dropId)
              .neq("status", "cancelled")
              .order("claimed_at"),
          )
        : Promise.resolve([]),
    ]);
    const claimRows = claims as { id: string; user_id: string; email: string | null; status: string; shipping_address: unknown; own_box: boolean; packed_took: BoxLine[] | null }[];
    const [plans, costs] = await Promise.all([planOf(admin, claimRows.map((c) => c.user_id)), costsOf(admin)]);
    const lineRows = lines as { claim_id: string | null; item_id: string; qty: number }[];
    const toLines = (claim: string | null): BoxLine[] => lineRows.filter((l) => l.claim_id === claim).map((l) => ({ item_id: l.item_id, qty: l.qty }));
    const items = withShop(rawItems as StockItem[], linked);
    return NextResponse.json({
      items,
      kit,
      ...costs,
      shopJoined: linked != null,
      month: toLines(null),
      members: claimRows.map((c) => {
        const a = parseStoredAddress(c.shipping_address);
        return {
          id: c.id,
          name: a?.name || (c.email ? c.email.split("@")[0] : "A member"),
          plan: plans.get(c.user_id) ?? null,
          place: a ? [a.address.city, a.address.state].filter(Boolean).join(", ") : null,
          own: c.own_box ? toLines(c.id) : null,
          packed: PACKED.has(c.status) ? { took: c.packed_took ?? [] } : null,
          status: c.status,
        };
      }),
    });
  } catch (e) {
    // A failed read is a 500, never an empty shelf; before its SQL has run, it says so.
    const message = (e as Error).message;
    // Only the packing SQL's own objects missing mean it has not run; any other fault shows its own words (lib/shop/sqlMissing.ts).
    return NextResponse.json({ error: packingSqlMissing(message) ? "Run the packing SQL first (20261218061053_eikon_box_packing.sql)." : message }, { status: 500 });
  }
}

/** Each member's plan: its length from their Pro purchase, and the boxes shipped since it began. */
async function planOf(admin: Admin, userIds: string[]): Promise<Map<string, { kind: "monthly" | "yearly"; sent: number }>> {
  const out = new Map<string, { kind: "monthly" | "yearly"; sent: number }>();
  if (userIds.length === 0) return out;
  const { data, error } = await admin.from("entitlements").select("user_id, pro_period, pro_period_started_at").in("user_id", userIds);
  if (error) return out;
  const rows = (data ?? []) as { user_id: string; pro_period: "monthly" | "yearly" | null; pro_period_started_at: string | null }[];
  const known = rows.filter((r) => r.pro_period);
  if (known.length === 0) return out;
  const { data: sentRows } = await admin
    .from("eikon_drop_claims")
    .select("user_id, claimed_at")
    .in("user_id", known.map((r) => r.user_id))
    .in("status", ["shipped", "delivered"]);
  for (const r of known) {
    const since = r.pro_period_started_at ? Date.parse(r.pro_period_started_at) : 0;
    const sent = ((sentRows ?? []) as { user_id: string; claimed_at: string }[]).filter((s) => s.user_id === r.user_id && Date.parse(s.claimed_at) >= since).length;
    out.set(r.user_id, { kind: r.pro_period as "monthly" | "yearly", sent });
  }
  return out;
}

/** The SQL that adds purchases and the box's figures; until it has run, the packing still loads and costs say so. */
const COSTS_SQL = "20261218214247_eikon_box_costs.sql";

/**
 * Every purchase (newest first) and the box's two figures (lib/eikonBox/costs.ts). Before the costs SQL has run there
 * are none: `costsReady` false, the box price at its default and no postage, so nothing is counted on a guess.
 */
async function costsOf(admin: Admin): Promise<{
  buys: { id: string; item_id: string; delta: number; paid_cents: number | null; at: string }[];
  boxPriceCents: number;
  postageCents: number | null;
  costsReady: boolean;
}> {
  const [buys, settings] = await Promise.all([
    admin.from("eikon_stock_moves").select("id, item_id, delta, paid_cents, at").eq("reason", "buy").order("at", { ascending: false }),
    admin.from("eikon_box_settings").select("box_price_cents, postage_cents").eq("id", true).maybeSingle(),
  ]);
  // Not ready only while the costs SQL has not run; any other fault is thrown, so the page shows its own words.
  const fault = buys.error ?? settings.error;
  if (fault) {
    if (costsSqlMissing(fault.message)) return { buys: [], boxPriceCents: 2000, postageCents: null, costsReady: false };
    throw new Error(fault.message);
  }
  const s = settings.data as { box_price_cents: number; postage_cents: number | null } | null;
  return {
    buys: (buys.data ?? []) as { id: string; item_id: string; delta: number; paid_cents: number | null; at: string }[],
    boxPriceCents: s?.box_price_cents ?? 2000,
    postageCents: s?.postage_cents ?? null,
    costsReady: true,
  };
}

async function must<T>(q: PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data ?? [];
}

const uuid = z.string().uuid();
const lines = z.array(z.object({ item_id: uuid, qty: z.number().int().min(1).max(1000) })).max(100);
const action = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_item"),
    name: z.string().trim().min(1).max(120),
    kind: z.enum(["goods", "packaging"]),
    on_hand: z.number().int().min(0).max(1_000_000),
    photo_url: z.string().max(1000).nullable().optional(),
    /** What was paid for all of `on_hand`, when he adds a thing as he buys it: its first purchase. */
    paid_cents: z.number().int().min(0).max(100_000_000).nullable().optional(),
  }),
  z.object({ action: z.literal("buy"), item_id: uuid, qty: z.number().int().min(1).max(1_000_000), paid_cents: z.number().int().min(0).max(100_000_000) }),
  z.object({ action: z.literal("remove_buy"), move_id: uuid }),
  z.object({ action: z.literal("settings"), box_price_cents: z.number().int().min(0).max(1_000_000), postage_cents: z.number().int().min(0).max(1_000_000).nullable() }),
  z.object({ action: z.literal("set_on_hand"), item_id: uuid, on_hand: z.number().int().min(0).max(1_000_000) }),
  z.object({ action: z.literal("kit_set"), item_id: uuid, qty: z.number().int().min(0).max(100), lasts: z.number().int().min(1).max(10_000) }),
  z.object({ action: z.literal("box_set"), drop_id: uuid, claim_id: uuid.nullable(), lines }),
  z.object({ action: z.literal("own_reset"), drop_id: uuid, claim_id: uuid }),
  z.object({ action: z.literal("pack"), drop_id: uuid, claim_id: uuid }),
  z.object({ action: z.literal("unpack"), claim_id: uuid }),
]);

export async function POST(req: Request) {
  if (!(await getAdminUser())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = action.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid change." }, { status: 400 });
  const p = parsed.data;
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const fail = (m: string, status = 500) => NextResponse.json({ error: m }, { status });

  if (p.action === "add_item") {
    const { data, error } = await admin
      .from("eikon_stock_items")
      .insert({ name: p.name, kind: p.kind, on_hand: p.on_hand, photo_url: p.photo_url ?? null })
      .select("id")
      .single();
    if (error) return fail(error.message);
    if (p.on_hand) {
      const bought = p.paid_cents != null;
      const { error: moveErr } = await admin
        .from("eikon_stock_moves")
        .insert({ item_id: data.id, delta: p.on_hand, reason: bought ? "buy" : "add", ...(bought ? { paid_cents: p.paid_cents } : {}) });
      // The thing is on the shelf either way; a first purchase the costs SQL cannot hold yet says so.
      if (moveErr && bought) return fail(costsSqlMissing(moveErr.message) ? `Added, but its price did not save: run the costs SQL first (${COSTS_SQL}).` : moveErr.message);
    }
    return NextResponse.json({ ok: true, id: data.id });
  }

  if (p.action === "buy") {
    if (await linkOf(admin, p.item_id)) return fail("A shop piece is bought in the Catalogue's Stock, where it goes on order and is received.", 400);
    // The purchase first, so a count never rises with no price behind it; then the shelf, read fresh.
    const { error } = await admin.from("eikon_stock_moves").insert({ item_id: p.item_id, delta: p.qty, reason: "buy", paid_cents: p.paid_cents });
    if (error) return fail(costsSqlMissing(error.message) ? `Run the costs SQL first (${COSTS_SQL}).` : error.message);
    await putBack(admin, { item_id: p.item_id, qty: p.qty }, now);
    return NextResponse.json({ ok: true });
  }

  if (p.action === "remove_buy") {
    // A purchase put in by mistake: gone from the log, and its count off the shelf (never below zero).
    const { data: move, error: readErr } = await admin.from("eikon_stock_moves").select("id, item_id, delta, reason").eq("id", p.move_id).single();
    if (readErr) return fail(readErr.message);
    if (move.reason !== "buy") return fail("Only a purchase can be taken back here.", 400);
    const { error } = await admin.from("eikon_stock_moves").delete().eq("id", p.move_id).eq("reason", "buy");
    if (error) return fail(error.message);
    const { data: item } = await admin.from("eikon_stock_items").select("on_hand").eq("id", move.item_id).single();
    if (item) await admin.from("eikon_stock_items").update({ on_hand: Math.max(0, (item.on_hand as number) - (move.delta as number)), updated_at: now }).eq("id", move.item_id);
    return NextResponse.json({ ok: true });
  }

  if (p.action === "settings") {
    const { error } = await admin.from("eikon_box_settings").upsert({ id: true, box_price_cents: p.box_price_cents, postage_cents: p.postage_cents, updated_at: now });
    return error ? fail(costsSqlMissing(error.message) ? `Run the costs SQL first (${COSTS_SQL}).` : error.message) : NextResponse.json({ ok: true });
  }

  if (p.action === "set_on_hand") {
    const link = await linkOf(admin, p.item_id);
    if (link) {
      const moved = await moveShopCount(admin, link.product_id, link.variant_id, () => p.on_hand, { reason: "set" });
      return "error" in moved ? fail(moved.error) : NextResponse.json({ ok: true });
    }
    const { data: was, error: readErr } = await admin.from("eikon_stock_items").select("on_hand").eq("id", p.item_id).single();
    if (readErr) return fail(readErr.message);
    const { error } = await admin.from("eikon_stock_items").update({ on_hand: p.on_hand, updated_at: now }).eq("id", p.item_id);
    if (error) return fail(error.message);
    const delta = p.on_hand - (was.on_hand as number);
    if (delta) await admin.from("eikon_stock_moves").insert({ item_id: p.item_id, delta, reason: delta > 0 ? "add" : "set" });
    return NextResponse.json({ ok: true });
  }

  if (p.action === "kit_set") {
    const { data: item } = await admin.from("eikon_stock_items").select("kind").eq("id", p.item_id).single();
    if (item?.kind !== "packaging") return fail("Only packaging goes in the kit.", 400);
    const { error } =
      p.qty === 0
        ? await admin.from("eikon_packing_kit").delete().eq("item_id", p.item_id)
        : await admin.from("eikon_packing_kit").upsert({ item_id: p.item_id, qty: p.qty, lasts: p.lasts });
    return error ? fail(error.message) : NextResponse.json({ ok: true });
  }

  if (p.action === "box_set") {
    const gone = p.claim_id
      ? admin.from("eikon_box_items").delete().eq("drop_id", p.drop_id).eq("claim_id", p.claim_id)
      : admin.from("eikon_box_items").delete().eq("drop_id", p.drop_id).is("claim_id", null);
    const { error: delErr } = await gone;
    if (delErr) return fail(delErr.message);
    if (p.lines.length) {
      const { error } = await admin.from("eikon_box_items").insert(p.lines.map((l) => ({ drop_id: p.drop_id, claim_id: p.claim_id, item_id: l.item_id, qty: l.qty })));
      if (error) return fail(error.message);
    }
    if (p.claim_id) await admin.from("eikon_drop_claims").update({ own_box: true, updated_at: now }).eq("id", p.claim_id);
    return NextResponse.json({ ok: true });
  }

  if (p.action === "own_reset") {
    const { error } = await admin.from("eikon_box_items").delete().eq("drop_id", p.drop_id).eq("claim_id", p.claim_id);
    if (error) return fail(error.message);
    await admin.from("eikon_drop_claims").update({ own_box: false, updated_at: now }).eq("id", p.claim_id);
    return NextResponse.json({ ok: true });
  }

  if (p.action === "pack") {
    const { data: claim, error: cErr } = await admin.from("eikon_drop_claims").select("id, status, own_box, shipping_address").eq("id", p.claim_id).single();
    if (cErr) return fail(cErr.message);
    if (claim.status !== "claimed" || !claim.shipping_address) return fail(claim.status === "owed" ? "This box waits for an address." : "This box is not ready to pack.", 409);
    try {
      const linked = await linkedPieces(admin, false);
      const [rawItems, kit, boxLines, packedSoFar] = await Promise.all([
        must(admin.from("eikon_stock_items").select("id, name, kind, photo_url, on_hand")) as Promise<StockItem[]>,
        must(admin.from("eikon_packing_kit").select("item_id, qty, lasts")) as Promise<KitLine[]>,
        claim.own_box
          ? must(admin.from("eikon_box_items").select("item_id, qty").eq("drop_id", p.drop_id).eq("claim_id", p.claim_id))
          : must(admin.from("eikon_box_items").select("item_id, qty").eq("drop_id", p.drop_id).is("claim_id", null)),
        admin.from("eikon_drop_claims").select("id", { count: "exact", head: true }).eq("drop_id", p.drop_id).not("packed_took", "is", null).then((r) => r.count ?? 0),
      ]);
      const items = withShop(rawItems, linked);
      const r = packBox(items, kit, boxLines as BoxLine[], packedSoFar);
      if ("short" in r) return fail(`Short on the shelf: ${r.short.join(", ")}.`, 409);
      // Each count falls only where it still covers its share; one that does not is put back and the pack refused. A
      // shop piece falls on the shop's own count, written against this member's box.
      const done: BoxLine[] = [];
      for (const t of r.took) {
        const piece = linked?.get(t.item_id);
        if (piece) {
          const moved = await moveShopCount(admin, piece.product_id, piece.variant_id, (n) => n - t.qty, { reason: "box", claim_id: p.claim_id }, { refuseBelowZero: true });
          if ("error" in moved) {
            for (const d of done) await putBackAny(admin, d, linked, p.claim_id, now);
            return fail(`The shelf changed while packing; try again (${piece.name}).`, 409);
          }
          done.push(t);
          continue;
        }
        const item = items.find((i) => i.id === t.item_id);
        const { data: hit } = await admin
          .from("eikon_stock_items")
          .update({ on_hand: (item?.on_hand ?? 0) - t.qty, updated_at: now })
          .eq("id", t.item_id)
          .eq("on_hand", item?.on_hand ?? -1)
          .select("id");
        if (!hit?.length) {
          for (const d of done) await putBackAny(admin, d, linked, p.claim_id, now);
          return fail("The shelf changed while packing; try again.", 409);
        }
        done.push(t);
      }
      const own = r.took.filter((t) => !linked?.has(t.item_id));
      if (own.length) await admin.from("eikon_stock_moves").insert(own.map((t) => ({ item_id: t.item_id, delta: -t.qty, reason: "pack", claim_id: p.claim_id })));
      const { error } = await admin.from("eikon_drop_claims").update({ status: "packed", packed_took: r.took, updated_at: now }).eq("id", p.claim_id).eq("status", "claimed");
      if (error) return fail(error.message);
      return NextResponse.json({ ok: true, took: r.took });
    } catch (e) {
      return fail((e as Error).message);
    }
  }

  // unpack
  const { data: claim, error: cErr } = await admin.from("eikon_drop_claims").select("id, status, packed_took").eq("id", p.claim_id).single();
  if (cErr) return fail(cErr.message);
  if (claim.status !== "packed") return fail("Only a packed box that has not shipped can be unpacked.", 409);
  const took = (claim.packed_took ?? []) as BoxLine[];
  const linked = await linkedPieces(admin, false);
  for (const t of took) await putBackAny(admin, t, linked, p.claim_id, now);
  const own = took.filter((t) => !linked?.has(t.item_id));
  if (own.length) await admin.from("eikon_stock_moves").insert(own.map((t) => ({ item_id: t.item_id, delta: t.qty, reason: "unpack", claim_id: p.claim_id })));
  const { error } = await admin.from("eikon_drop_claims").update({ status: "claimed", packed_took: null, updated_at: now }).eq("id", p.claim_id).eq("status", "packed");
  return error ? fail(error.message) : NextResponse.json({ ok: true });
}

/** The box's shelf with the shop's pieces at the shop's own count, name, picture and cost (docs/plans/shop/stock.md). */
function withShop(items: StockItem[], linked: Map<string, ShelfPiece> | null): StockItem[] {
  if (!linked) return items;
  return items.map((i) => {
    const piece = linked.get(i.id);
    return piece ? { ...i, name: piece.name, photo_url: piece.photo_url ?? i.photo_url, on_hand: piece.count, unit_cost_cents: piece.unit_cost_cents, linked: true } : i;
  });
}

/** A box item's shop piece, or null (its own item, or before the stock SQL has run). */
async function linkOf(admin: Admin, itemId: string): Promise<{ product_id: string; variant_id: string | null } | null> {
  const { data, error } = await admin.from("eikon_stock_items").select("product_id, variant_id").eq("id", itemId).single();
  if (error || !data?.product_id) return null;
  return { product_id: data.product_id as string, variant_id: (data.variant_id as string | null) ?? null };
}

/** A packed line put back where it came from: the shop's count for a shop piece, the box's own for its own item. */
async function putBackAny(admin: Admin, t: BoxLine, linked: Map<string, ShelfPiece> | null, claimId: string, now: string) {
  const piece = linked?.get(t.item_id);
  if (piece) await moveShopCount(admin, piece.product_id, piece.variant_id, (n) => n + t.qty, { reason: "unbox", claim_id: claimId });
  else await putBack(admin, t, now);
}

/** Adds a count back to the shelf, read fresh so two puts never undo each other. */
async function putBack(admin: Admin, t: BoxLine, now: string) {
  const { data } = await admin.from("eikon_stock_items").select("on_hand").eq("id", t.item_id).single();
  if (data) await admin.from("eikon_stock_items").update({ on_hand: (data.on_hand as number) + t.qty, updated_at: now }).eq("id", t.item_id);
}
