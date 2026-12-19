"use client";

import { useCallback, useEffect, useState } from "react";

import { StockPanel } from "../shop/StockPanel";
import type { StockOrder, StockPiece } from "@/lib/shop/stockPlan";

/**
 * The shop's stock, saved (docs/plans/shop/stock.md): the Catalogue's second view (#tab=stock), on
 * /api/admin/shop/stock. Each change is sent, then the page reads it all again, so what it shows is always the
 * database's: the counts, the purchases and the statuses the rule set. A change that fails says so.
 */
export function StockTab() {
  const [data, setData] = useState<{ pieces: StockPiece[]; orders: StockOrder[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/shop/stock", { cache: "no-store" });
    const body = (await res.json().catch(() => ({}))) as { pieces?: StockPiece[]; orders?: StockOrder[]; error?: string };
    if (!res.ok) {
      setError(body.error ?? "The stock did not load.");
      return;
    }
    setError(null);
    setData({ pieces: body.pieces ?? [], orders: body.orders ?? [] });
  }, []);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- the mount read shares its path with every change's
       reload; its writes are past an await, as the EIKON Box's packing reads. */
    void load();
  }, [load]);

  async function send(body: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/shop/stock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const out = (await res.json().catch(() => ({}))) as { error?: string };
      setError(res.ok ? null : (out.error ?? "That did not save."));
    } finally {
      await load();
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <p role="status" className="font-sans text-detail" style={{ color: error ? "var(--adm-warn)" : "var(--adm-ink-3)" }}>
        {error ?? "Reading the stock…"}
      </p>
    );
  }
  const pieceOf = (key: string) => data.pieces.find((p) => p.key === key);
  return (
    <div aria-busy={busy} className="space-y-4">
      {error ? (
        <p role="status" className="font-sans text-detail" style={{ color: "var(--adm-warn)" }}>
          {error}
        </p>
      ) : null}
      <StockPanel
        pieces={data.pieces}
        orders={data.orders}
        onOrder={(key, qty, paidCents) => {
          const p = pieceOf(key);
          if (p) void send({ action: "order", product_id: p.productId, variant_id: p.variantId, qty, paid_cents: paidCents });
        }}
        onReceive={(orderId) => void send({ action: "receive", order_id: orderId })}
        onCancel={(orderId) => void send({ action: "cancel", order_id: orderId })}
        onRecount={(key, count) => {
          const p = pieceOf(key);
          if (p) void send({ action: "recount", product_id: p.productId, variant_id: p.variantId, count });
        }}
      />
    </div>
  );
}
