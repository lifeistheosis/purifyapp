"use client";

import { StockBoard } from "../shop/StockBoard";
import { useStock } from "../shop/useStock";
import { handTo } from "@/lib/admin/handoff";

/**
 * The shop's stock (docs/plans/shop/stock.md): the Catalogue's second view (#tab=stock), as the way a piece travels
 * since 2026-12-23 (his yes, "do all of it"; docs/plans/v2.1/admin-next/README.md). Edit opens the piece in the
 * Catalogue, and closing it comes back here.
 */
export function StockTab() {
  const { data, error, said, act } = useStock();
  if (!data) {
    return (
      <p role="status" className="font-sans text-detail" style={{ color: error ? "var(--adm-warn)" : "var(--adm-ink-3)" }}>
        {error ?? "Reading the stock…"}
      </p>
    );
  }
  return (
    <div className="space-y-6">
      {error ? (
        <p role="status" className="font-sans text-detail" style={{ color: "var(--adm-warn)" }}>
          {error}
        </p>
      ) : null}
      {said ? (
        <p role="status" className="font-sans text-detail" style={{ color: "var(--adm-good)" }}>
          {said}
        </p>
      ) : null}
      <StockBoard pieces={data.pieces} orders={data.orders} act={act} onEdit={(piece) => handTo("shop", { piece, back: "stock" })} />
    </div>
  );
}
