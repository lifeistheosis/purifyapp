"use client";

import { useState } from "react";

import { ToolbarButton, Select, type SelectOption } from "../primitives";
import { INVENTORY_LABELS } from "@/lib/shop/format";
import type { ShopInventoryStatus, ShopProductOption } from "@/lib/shop/types";
import { MAX_CHOICES, typesFor, typesProblem, valuesOf, type EditType } from "@/lib/shop/typeEditor";

/**
 * A product's types in the admin's editor (the shop's variants, docs/plans/v2.1/shop-variants.md; his yes of
 * 2026-12-16: up to three choices, each mix its own type, the admin first). Each choice is a name and its values
 * typed with commas ("Color": "Light Grey, Dark Brown"); every mix of the values is a type, listed under them with
 * its own price (blank: the product's), availability, count, SKU, picture (one of the product's photos), on or off,
 * and which one is the main type (the product's own price; what a buyer gets who names none). A choice changed keeps
 * every type whose mix is still there. What cannot be saved is said in one line under the types.
 */
const STATUS_OPTIONS: SelectOption<ShopInventoryStatus>[] = (Object.keys(INVENTORY_LABELS) as ShopInventoryStatus[]).map((s) => ({
  value: s,
  label: INVENTORY_LABELS[s],
}));

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export function ProductTypes({
  options,
  types,
  photos,
  priceCents,
  inventoryStatus,
  onChange,
  fieldClass: field,
  labelClass: labelCls,
}: {
  options: ShopProductOption[] | null | undefined;
  types: EditType[] | undefined;
  photos: { media_url: string; alt_text: string }[];
  /** The product's own price: the main type's. */
  priceCents: number;
  /** What a new type starts as. */
  inventoryStatus: ShopInventoryStatus;
  onChange: (options: ShopProductOption[] | null, types: EditType[]) => void;
  /** The editor's own field and label looks (components/admin/tabs/ShopTab.tsx), kept in one place. */
  fieldClass: string;
  labelClass: string;
}) {
  const choices = options ?? [];
  const list = types ?? [];
  // Each choice's values as typed, so a comma or a space being typed is not rewritten under the cursor.
  const [typed, setTyped] = useState<string[]>(() => choices.map((c) => c.values.join(", ")));
  const [prices, setPrices] = useState<Record<number, string>>({});
  const start = { inventory_status: inventoryStatus, picture_url: photos[0]?.media_url ?? null };
  const photoOptions: SelectOption<string>[] = [
    { value: "", label: "None" },
    ...photos.map((ph, i) => ({ value: ph.media_url, label: `Photo ${i + 1}`, hint: ph.alt_text })),
  ];

  function remake(next: ShopProductOption[], texts: string[]) {
    setTyped(texts);
    if (next.length === 0) {
      onChange(null, []);
      return;
    }
    onChange(next, typesFor(next, list, start));
  }
  function setChoice(i: number, name: string, text: string) {
    const texts = typed.map((t, j) => (j === i ? text : t));
    const next = choices.map((c, j) => (j === i ? { name, values: valuesOf(text) } : c));
    remake(next, texts);
  }
  function addChoice() {
    remake([...choices, { name: "", values: [] }], [...typed, ""]);
  }
  function removeChoice(i: number) {
    remake(
      choices.filter((_, j) => j !== i),
      typed.filter((_, j) => j !== i),
    );
  }
  function setType(i: number, patch: Partial<EditType>) {
    const next = list.map((t, j) => (j === i ? { ...t, ...patch } : patch.is_default ? { ...t, is_default: false } : t));
    onChange(choices, next);
  }

  const problem = choices.length > 0 ? typesProblem(choices, list) : null;

  return (
    <div data-product-types="" className="mt-4 space-y-3">
      <div>
        <span className={labelCls}>Types</span>
        <p className="font-sans text-caption text-paper/55">
          {choices.length === 0
            ? "One product in several types: a color, a size, laminated or not."
            : `${list.length} ${list.length === 1 ? "type" : "types"} · each its own price, stock and picture`}
        </p>
      </div>

      {choices.map((c, i) => (
        <div key={i} className="grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] md:items-end">
          <label className="space-y-1">
            <span className={labelCls}>Choice</span>
            <input value={c.name} placeholder="Color" onChange={(e) => setChoice(i, e.target.value, typed[i] ?? "")} className={field} />
          </label>
          <label className="space-y-1">
            <span className={labelCls}>Values, set apart by commas</span>
            <input
              value={typed[i] ?? ""}
              placeholder="Light Grey, Dark Brown"
              onChange={(e) => setChoice(i, c.name, e.target.value)}
              className={field}
            />
          </label>
          <ToolbarButton touch onClick={() => removeChoice(i)}>
            Remove
          </ToolbarButton>
        </div>
      ))}

      {choices.length < MAX_CHOICES ? (
        <ToolbarButton touch onClick={addChoice}>
          {choices.length === 0 ? "Add types" : "Add a choice"}
        </ToolbarButton>
      ) : null}

      {list.length > 0 ? (
        <ul className="space-y-2.5">
          {list.map((t, i) => (
            <li
              key={t.id ?? t.label}
              className="space-y-2.5 rounded-[var(--adm-radius-sm)] border border-paper/12 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-sans text-detail font-medium text-paper">{t.label}</p>
                <div className="flex items-center gap-2">
                  <ToolbarButton touch variant={t.is_default ? "chosen" : "default"} onClick={() => setType(i, { is_default: true, price_cents: null, active: true })}>
                    {t.is_default ? "Main type" : "Make main"}
                  </ToolbarButton>
                  <ToolbarButton touch variant={t.active ? "chosen" : "default"} onClick={() => setType(i, { active: !t.active })}>
                    {t.active ? "On" : "Off"}
                  </ToolbarButton>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                <label className="space-y-1">
                  <span className={labelCls}>Price</span>
                  {t.is_default ? (
                    <span className="flex min-h-[38px] items-center font-sans text-detail text-paper/70 tabular-nums">{money(priceCents)} · the product&apos;s</span>
                  ) : (
                    <input
                      type="number"
                      min={1}
                      step="0.01"
                      inputMode="decimal"
                      placeholder={(priceCents / 100).toFixed(2)}
                      value={prices[i] ?? (t.price_cents != null ? (t.price_cents / 100).toFixed(2) : "")}
                      onChange={(e) => {
                        setPrices({ ...prices, [i]: e.target.value });
                        const cents = Math.round(Number(e.target.value) * 100);
                        setType(i, { price_cents: e.target.value === "" || !Number.isFinite(cents) ? null : cents });
                      }}
                      onBlur={() =>
                        setPrices((all) => {
                          const rest = { ...all };
                          delete rest[i];
                          return rest;
                        })
                      }
                      className={field}
                    />
                  )}
                </label>
                <div className="space-y-1">
                  <span className={labelCls}>Availability</span>
                  <Select
                    ariaLabel={`Availability of ${t.label}`}
                    value={t.inventory_status}
                    onChange={(v) => setType(i, { inventory_status: v })}
                    options={STATUS_OPTIONS}
                    menuMinWidth={220}
                  />
                </div>
                <label className="space-y-1">
                  <span className={labelCls}>Quantity</span>
                  <input
                    type="number"
                    min={0}
                    value={t.quantity_available ?? ""}
                    placeholder="Not counted"
                    onChange={(e) => setType(i, { quantity_available: e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value))) })}
                    className={field}
                  />
                </label>
                <label className="space-y-1">
                  <span className={labelCls}>SKU</span>
                  <input value={t.sku ?? ""} onChange={(e) => setType(i, { sku: e.target.value || null })} className={field} />
                </label>
                <div className="col-span-2 space-y-1 md:col-span-1">
                  <span className={labelCls}>Picture</span>
                  <Select
                    ariaLabel={`Picture of ${t.label}`}
                    value={t.picture_url ?? ""}
                    onChange={(v) => setType(i, { picture_url: v || null })}
                    options={photoOptions}
                    menuMinWidth={220}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {problem ? (
        <p role="status" className="font-sans text-detail text-[color:var(--adm-warn)]">
          {problem}
        </p>
      ) : null}
    </div>
  );
}
