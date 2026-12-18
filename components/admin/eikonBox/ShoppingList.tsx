"use client";

import { useState } from "react";

import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";
import { Head } from "../money/Head";
import { linesFor, type BoxLine, type BoxMember } from "@/lib/eikonBox/contents";
import { dollars, monthMoney, shoppingList } from "@/lib/eikonBox/costs";
import type { KitLine, StockItem } from "@/lib/eikonBox/stock";

/**
 * The month's shopping list (docs/plans/shop/eikon-box-packing.md, part 5; his word, 2026-12-18: "A shopping list for
 * the month: what to buy and how many, and its total, kept inside the margin").
 *
 * For the boxes still to pack (each member's own box or the month's; he can plan for more or fewer before the month
 * opens), every thing they take against the shelf: what to buy, how many and what it comes to. Under it, the month in
 * three figures: what its boxes cost all together, what members pay for them, and what is kept, or how far over.
 */

const STEP = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] border border-paper/12";

export function ShoppingList({
  month,
  members,
  kit,
  items,
  postageCents,
  boxPriceCents,
}: {
  month: BoxLine[];
  members: BoxMember[];
  kit: KitLine[];
  /** The shelf with each thing's cost (lib/eikonBox/costs.ts, withCosts). */
  items: StockItem[];
  postageCents: number | null;
  boxPriceCents: number;
}) {
  const toPack = members.filter((m) => !m.packed);
  // How many boxes to shop for: the members still to pack, until he plans for more or fewer.
  const [planned, setPlanned] = useState<number | null>(null);
  const n = planned ?? toPack.length;
  const boxes: BoxLine[][] = [...toPack.slice(0, n).map((m) => linesFor(m, month)), ...Array.from({ length: Math.max(0, n - toPack.length) }, () => month)];
  const list = shoppingList(boxes, kit, items);
  const money = monthMoney(boxes, kit, items, postageCents, boxPriceCents);
  const toBuy = list.lines.filter((l) => l.toBuy > 0);

  const desc =
    n === 0
      ? "No boxes to pack"
      : toBuy.length === 0
        ? "The shelf covers every box"
        : list.unknown.length
          ? `${dollars(list.totalCents)} to buy so far · ${list.unknown.length} without a price`
          : `${dollars(list.totalCents)} to buy`;

  return (
    <section data-shopping-list="" className="space-y-3">
      <Head title="Shopping list" desc={desc} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Plan for one box fewer" className={STEP} disabled={n === 0} onClick={() => setPlanned(Math.max(0, n - 1))}>
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <span className="min-w-8 text-center font-sans text-detail tabular-nums text-paper" aria-live="polite">
          {n}
        </span>
        <button type="button" aria-label="Plan for one box more" className={STEP} onClick={() => setPlanned(n + 1)}>
          <Plus className="h-4 w-4" aria-hidden />
        </button>
        <span className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
          {n === 1 ? "box" : "boxes"}
          {planned != null && planned !== toPack.length ? ` · ${toPack.length} ${toPack.length === 1 ? "member" : "members"} still to pack` : " to pack"}
        </span>
      </div>

      {list.lines.length ? (
        <ul className="font-sans">
          {list.lines.map((l) => (
            <li
              key={l.item.id}
              className="flex min-h-11 items-center gap-3 border-b border-paper/8 py-2 last:border-0"
              data-mock-allow="stripe"
              data-mock-why="the line between two things on the list, a divider of a list"
            >
              {/* Words alone: the pictures are the shelf's, and a list where some rows have one does not line up. */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-detail text-paper">{l.item.name}</p>
                <p className="text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                  {l.need} needed · {l.onHand} on the shelf
                </p>
              </div>
              <div className="shrink-0 text-end tabular-nums">
                {l.toBuy > 0 ? (
                  <>
                    <p className="text-detail font-medium text-paper">Buy {l.toBuy}</p>
                    <p className="text-caption" style={{ color: "var(--adm-ink-3)" }}>
                      {l.costCents != null ? dollars(l.costCents) : "No price yet"}
                    </p>
                  </>
                ) : (
                  <p className="text-caption" style={{ color: "var(--adm-ink-3)" }}>
                    Covered
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {n > 0 ? (
        money ? (
          <dl data-month-money="" className="grid grid-cols-3 gap-3 pt-1 font-sans tabular-nums">
            <div>
              <dt className="text-caption" style={{ color: "var(--adm-ink-3)" }}>
                Boxes cost
              </dt>
              <dd className="text-[15px] font-medium text-paper">{dollars(money.costCents)}</dd>
            </div>
            <div>
              <dt className="text-caption" style={{ color: "var(--adm-ink-3)" }}>
                Members pay
              </dt>
              <dd className="text-[15px] font-medium text-paper">{dollars(money.payCents)}</dd>
            </div>
            <div>
              <dt className="text-caption" style={{ color: "var(--adm-ink-3)" }}>
                {money.over ? "Over" : "Kept"}
              </dt>
              <dd className="text-[15px] font-medium" style={{ color: money.over ? "var(--adm-warn)" : "var(--adm-ink)" }}>
                {dollars(Math.abs(money.keptCents))}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
            The month&apos;s cost shows once every price is in
          </p>
        )
      ) : null}
    </section>
  );
}
