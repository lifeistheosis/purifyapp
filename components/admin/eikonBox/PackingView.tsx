"use client";

import { BoxCost } from "./BoxCost";
import { BoxShelf } from "./BoxShelf";
import { MonthBox } from "./MonthBox";
import { ShoppingList } from "./ShoppingList";
import { EDITOR_FIELD } from "../tabs/ShopTab";
import type { BoxLine, BoxMember } from "@/lib/eikonBox/contents";
import { boughtByItem, withCosts, type Purchase } from "@/lib/eikonBox/costs";
import type { KitLine, StockItem, StockKind } from "@/lib/eikonBox/stock";

/**
 * The EIKON Box's packing screen, drawn from its state (docs/plans/shop/eikon-box-packing.md): the shelf and the kit,
 * this month's box, what it costs against what a member pays, the shopping list, then each member. The admin's page
 * (PackingPanel) saves each change; the drawing (PackingPreview) keeps them on the page. One drawing of the screen for
 * both, so what he says yes to is what he gets.
 */

export type PackingState = {
  items: StockItem[];
  kit: KitLine[];
  month: BoxLine[];
  members: BoxMember[];
  /** Every purchase, newest first; each thing's cost is counted from them. */
  buys: Purchase[];
  /** What a member pays for a box, and what sending one costs (null until he sets it). */
  boxPriceCents: number;
  postageCents: number | null;
  /** False before the costs SQL has run: no purchase or figure can be saved yet, and the screen says so once. */
  costsReady: boolean;
};

export type PackingHandlers = {
  onShelfChange: (next: { items: StockItem[]; kit: KitLine[] }) => void;
  onAdd: (item: { name: string; kind: StockKind; on_hand: number; paid_cents: number | null }) => void;
  onBuy: (itemId: string, qty: number, paidCents: number) => void;
  onRemoveBuy: (purchaseId: string) => void;
  onBoxChange: (next: { month: BoxLine[]; members: BoxMember[] }) => void;
  onShelf: (items: StockItem[]) => void;
  onPack?: (m: BoxMember) => Promise<string | null>;
  onUnpack?: (m: BoxMember) => Promise<string | null>;
  onSettings: (boxPriceCents: number, postageCents: number | null) => void;
};

export function PackingView({ monthName, state, on, error }: { monthName: string; state: PackingState; on: PackingHandlers; error?: string | null }) {
  // Each thing at what it has cost: all paid for it over all that came.
  const shelf = withCosts(state.items, boughtByItem(state.buys));
  const ready = state.costsReady;
  return (
    <div data-packing-panel="" className="space-y-8">
      {error ? (
        <p role="status" className="font-sans text-detail" style={{ color: "var(--adm-warn)" }}>
          {error}
        </p>
      ) : null}
      <BoxShelf
        items={shelf}
        kit={state.kit}
        onChange={on.onShelfChange}
        fieldClass={EDITOR_FIELD}
        buys={state.buys}
        onAdd={ready ? on.onAdd : undefined}
        onBuy={ready ? on.onBuy : undefined}
        onRemoveBuy={ready ? on.onRemoveBuy : undefined}
      />
      <MonthBox
        monthName={monthName}
        goods={shelf.filter((i) => i.kind === "goods")}
        month={state.month}
        members={state.members}
        shelf={shelf}
        kit={state.kit}
        onChange={on.onBoxChange}
        onShelf={on.onShelf}
        onPack={on.onPack}
        onUnpack={on.onUnpack}
        postageCents={state.postageCents}
        boxPriceCents={state.boxPriceCents}
        middle={
          <>
            {ready ? null : (
              <p role="status" className="font-sans text-detail" style={{ color: "var(--adm-warn)" }}>
                Costs wait for their SQL (20261218214247_eikon_box_costs.sql)
              </p>
            )}
            <BoxCost
              monthName={monthName}
              lines={state.month}
              kit={state.kit}
              items={shelf}
              postageCents={state.postageCents}
              boxPriceCents={state.boxPriceCents}
              onSettings={ready ? on.onSettings : undefined}
            />
            <ShoppingList month={state.month} members={state.members} kit={state.kit} items={shelf} postageCents={state.postageCents} boxPriceCents={state.boxPriceCents} />
          </>
        }
      />
    </div>
  );
}
