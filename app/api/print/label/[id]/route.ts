import { NextResponse } from "next/server";

import { printGate } from "@/lib/print/auth";
import { labelOf, printable, SAMPLE_ORDER, type LabelOrder } from "@/lib/print/label";
import { labelImage } from "@/lib/print/labelImage";
import { createAdminClient } from "@/lib/supabase/admin";

// One order's packing slip as a 4 by 6 label picture, for the print helper on his PC (his word,
// 2026-12-10; docs/shop/print-helper.md). "sample" draws a made-up order for the helper's test
// print. Only the helper's key opens it, and only for an order the queue would print.

export const dynamic = "force-dynamic";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = printGate(req.headers.get("authorization"));
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status });

  const { id } = await params;
  let order: LabelOrder;
  if (id === "sample") order = SAMPLE_ORDER;
  else {
    if (!ID.test(id)) return NextResponse.json({ error: "Not an order." }, { status: 404 });
    const { data, error } = await createAdminClient()
      .from("shop_orders")
      .select("id, created_at, payment_status, fulfillment_status, shipping_address, items:shop_order_items(title, quantity)")
      .eq("id", id)
      .maybeSingle();
    if (error) return NextResponse.json({ error: "The order did not load." }, { status: 502 });
    if (!data || !printable(data, new Date())) return NextResponse.json({ error: "Not an order to print." }, { status: 404 });
    order = data as LabelOrder;
  }

  const image = labelImage(labelOf(order));
  image.headers.set("Cache-Control", "no-store");
  return image;
}
