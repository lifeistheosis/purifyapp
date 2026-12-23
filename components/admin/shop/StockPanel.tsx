"use client";

import { useState } from "react";

import { Head, SubHead } from "../money/Head";
import { Thumb } from "../needed/parts";
import { ToolbarButton } from "../primitives";
import { Affixed, BARE_INPUT, Field, LINE, NO_SPIN, QuietButton } from "./editorParts";
import { centsOf, dollars } from "@/lib/eikonBox/costs";
import { stockPlan, type StockLine, type StockOrder, type StockPiece } from "@/lib/shop/stockPlan";

/**
 * The Stock page until 2026-12-23; the live one is StockBoard.tsx (docs/plans/v2.1/admin-next/README.md). Only its
 * preview (app/admin/stock-preview) draws it now.
 *
 * The shop's stock (docs/plans/shop/stock.md; his word, 2026-12-19: "what is in stock and what is on order; how much to
 * order, the pieces in the shop never ordered yet included; an order takes its unit from stock, assigned to the buyer;
 * when a piece runs out it turns from in stock to special order by itself").
 *
 * Three lists, each piece once: what to order (the buyers waiting first, a piece never ordered named so; a piece in
 * hand that still needs some says its count there), what is on order (Received puts it in stock), and what the shelf
 * covers. The heading's quiet line is the whole of it. A tap on a piece to order opens it in place: how many,
 * prefilled with what to order, and what was paid in all.
 */

type Ordering = { key: string; qty: string; paid: string };

const day = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const nameOf = (l: Pick<StockLine, "title" | "label">) => (l.label ? `${l.title} · ${l.label}` : l.title);

export function StockPanel({
  pieces,
  orders,
  onOrder,
  onReceive,
  onCancel,
  onRecount,
}: {
  pieces: StockPiece[];
  orders: StockOrder[];
  /** A purchase from the supplier, put on order. */
  onOrder: (key: string, qty: number, paidCents: number | null) => void;
  /** A purchase arrived: its pieces join the count. */
  onReceive: (orderId: string) => void;
  /** A purchase put on order by mistake, taken back while still on order. */
  onCancel?: (orderId: string) => void;
  /** A piece counted again on the shelf. */
  onRecount?: (key: string, count: number) => void;
}) {
  const plan = stockPlan(pieces, orders);
  const [ordering, setOrdering] = useState<Ordering | null>(null);
  const [counting, setCounting] = useState<{ key: string; count: string } | null>(null);
  const t = plan.totals;
  // Each piece once: one still to order says its count on its own row above, so In stock holds those it covers.
  const covered = plan.inStock.filter((l) => l.toOrder === 0);

  const qty = ordering ? Math.round(Number(ordering.qty)) : 0;
  const paid = ordering && ordering.paid.trim() ? centsOf(ordering.paid) : null;
  const ready = !!ordering && Number.isFinite(qty) && qty >= 1 && !(ordering.paid.trim() && paid == null);

  const facts = (l: StockLine) =>
    [
      l.never ? "Never ordered" : `${Math.max(0, l.inStock ?? 0)} in stock`,
      l.onOrder ? `${l.onOrder} on order` : null,
      l.waiting ? `${l.waiting} ${l.waiting === 1 ? "buyer waits" : "waiting"}` : null,
      l.boxNeeds ? `${l.boxNeeds} for the box` : null,
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <div data-stock-panel="" className="space-y-8">
      <Head
        title="Stock"
        desc={[
          `${t.inStock} in stock`,
          t.onOrder ? `${t.onOrder} on order` : null,
          t.toOrder ? `${t.toOrder} to order, ${dollars(t.toOrderCents)}${t.unpriced ? ` (${t.unpriced} not priced yet)` : ""}` : "nothing to order",
        ]
          .filter(Boolean)
          .join(" · ")}
      />

      <section className="space-y-2" data-to-order="">
        <SubHead>To order · keeps 2 of each, or a month of its sales</SubHead>
        {plan.toOrder.length === 0 ? (
          <p className="font-sans text-detail" style={{ color: "var(--adm-ink-3)" }}>
            Every piece is covered
          </p>
        ) : (
          <ul>
            {plan.toOrder.map((l) => {
              const open = ordering?.key === l.key;
              return (
                <li key={l.key} className="border-b border-paper/8 py-2.5 last:border-0" data-mock-allow="stripe" data-mock-why="the line between two pieces, a divider of a list">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={`Order ${l.toOrder} of ${nameOf(l)}`}
                    onClick={() => setOrdering(open ? null : { key: l.key, qty: String(l.toOrder), paid: "" })}
                    className="flex min-h-11 w-full items-center gap-3 rounded-[var(--adm-radius-sm)] text-start transition-colors hover:bg-[var(--adm-nav-on)]"
                  >
                    <Thumb src={l.photo} size={44} />
                    <span className="block min-w-0 flex-1 font-sans">
                      {/* Whole, never cut: the row is a control, and a control's name is read whole. */}
                      <span className="block text-detail text-paper [overflow-wrap:anywhere]">{nameOf(l)}</span>
                      <span className="block text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                        {facts(l)}
                      </span>
                    </span>
                    <span className="block shrink-0 text-end font-sans tabular-nums">
                      <span className="block text-detail font-medium text-paper">Order {l.toOrder}</span>
                      <span className="block text-caption" style={{ color: "var(--adm-ink-3)" }}>
                        {l.toOrderCents == null ? "No price yet" : dollars(l.toOrderCents)}
                      </span>
                    </span>
                  </button>
                  {open ? (
                    <div className="mt-3 space-y-3" data-ordering="">
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="How many">
                          <input
                            type="number"
                            min={1}
                            inputMode="numeric"
                            value={ordering.qty}
                            onChange={(e) => setOrdering({ ...ordering, qty: e.target.value })}
                            className={`${LINE} ${NO_SPIN} tabular-nums`}
                          />
                        </Field>
                        <Field label="Paid in all">
                          <Affixed before="$">
                            <input inputMode="decimal" placeholder="0.00" value={ordering.paid} onChange={(e) => setOrdering({ ...ordering, paid: e.target.value })} className={BARE_INPUT} />
                          </Affixed>
                        </Field>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <ToolbarButton
                          touch
                          variant="primary"
                          disabled={!ready}
                          onClick={() => {
                            if (!ready) return;
                            onOrder(l.key, qty, paid);
                            setOrdering(null);
                          }}
                        >
                          Put on order
                        </ToolbarButton>
                        <ToolbarButton touch onClick={() => setOrdering(null)}>
                          Cancel
                        </ToolbarButton>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {plan.open.length ? (
        <section className="space-y-2" data-on-order="">
          <SubHead>On order</SubHead>
          <ul>
            {plan.open.map((o) => (
              <li key={o.id} className="flex items-center gap-3 border-b border-paper/8 py-2.5 last:border-0" data-mock-allow="stripe" data-mock-why="the line between two purchases, a divider of a list">
                <Thumb src={o.line?.photo ?? null} size={44} />
                <div className="min-w-0 flex-1 font-sans">
                  <p className="truncate text-detail text-paper">{o.line ? nameOf(o.line) : "A piece no longer in the shop"}</p>
                  <p className="text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                    {o.qty} ordered {day(o.orderedAt)}
                    {o.paidCents != null ? ` · ${dollars(o.paidCents)}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <ToolbarButton touch onClick={() => onReceive(o.id)}>
                    Received
                  </ToolbarButton>
                  {onCancel ? (
                    <QuietButton onClick={() => onCancel(o.id)} aria-label={`Take back the purchase of ${o.qty} ${o.line ? nameOf(o.line) : "pieces"}`}>
                      Take back
                    </QuietButton>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="space-y-2" data-in-stock="">
        <SubHead>In stock</SubHead>
        {covered.length === 0 ? (
          <p className="font-sans text-detail" style={{ color: "var(--adm-ink-3)" }}>
            {plan.inStock.length ? "Each piece in hand still has some to order, above" : "Nothing in hand yet: every piece is a special order"}
          </p>
        ) : (
          <ul>
            {covered.map((l) => (
              <li key={l.key} className="flex items-center gap-3 border-b border-paper/8 py-2.5 last:border-0" data-mock-allow="stripe" data-mock-why="the line between two pieces, a divider of a list">
                <Thumb src={l.photo} size={44} />
                <div className="min-w-0 flex-1 font-sans">
                  <p className="truncate text-detail text-paper">{nameOf(l)}</p>
                  <p className="text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                    {[l.soldLast30 ? `${l.soldLast30} sold this month` : "None sold this month", l.boxNeeds ? `${l.boxNeeds} for the box` : null].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {onRecount && counting?.key === l.key ? (
                  <span className="flex shrink-0 items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      aria-label={`${nameOf(l)}, counted on the shelf`}
                      value={counting.count}
                      onChange={(e) => setCounting({ key: l.key, count: e.target.value })}
                      className={`${LINE} ${NO_SPIN} w-16 text-end tabular-nums`}
                    />
                    <ToolbarButton
                      touch
                      variant="primary"
                      disabled={!/^\d+$/.test(counting.count)}
                      onClick={() => {
                        onRecount(l.key, Number(counting.count));
                        setCounting(null);
                      }}
                    >
                      Save
                    </ToolbarButton>
                  </span>
                ) : onRecount ? (
                  <QuietButton onClick={() => setCounting({ key: l.key, count: String(l.inStock ?? 0) })} aria-label={`${l.inStock} in stock of ${nameOf(l)}: count again`}>
                    <span className="font-sans text-detail font-medium tabular-nums text-paper">{l.inStock}</span>
                  </QuietButton>
                ) : (
                  <p className="shrink-0 font-sans text-detail font-medium tabular-nums text-paper">{l.inStock}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
        A piece that runs out turns to special order by itself, and back to in stock when its order arrives
      </p>
    </div>
  );
}
