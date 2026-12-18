"use client";

import { useState } from "react";

import { Check } from "@/components/ui/icons/Check";
import { Plus } from "@/components/ui/icons/Plus";
import { ToolbarButton, Select, type SelectOption } from "../primitives";
import { INVENTORY_LABELS } from "@/lib/shop/format";
import type { ShopInventoryStatus } from "@/lib/shop/types";
import { cardsProblem, oneChoice, type EditType } from "@/lib/shop/typeEditor";
import { BUNDLE_PRESETS, bundlePrice, retailOf, savingPercent } from "@/lib/shop/bundles";
import { floorPriceCents } from "@/lib/shop/cartDeals";
import { cutToAddress } from "@/lib/shop/cutter";
import { BundlePhoto } from "./BundlePhoto";
import { Affixed, BARE_INPUT, NO_SPIN, QuietButton, Section } from "./editorParts";

/**
 * A product's types as cards (docs/plans/shop/types-cards.md; his word, 2026-12-17: "One item, item 1, is one single
 * name, right? Silver ... What sets it apart from the other ... it should be apparent. And then I should be able to
 * attach whatever photos is in the photo list to that specific type ... the design should be clean").
 *
 * One choice for the product ("What sets them apart": Color, Size, ...), and one card for each type: its name, its
 * photos (the product's own, tapped to give one to this type), its price, availability, count and SKU. Kept in the
 * shapes the shop already stores: the choice is the product's one option, each type's name its value, and a photo
 * given to a type carries {choice: name} (shop_product_media.option_value), so no column is new.
 */

export type CardPhoto = { media_url: string; alt_text: string; option_value: Record<string, string> | null };

export const SETS_APART = ["Color", "Size", "Shape", "Material", "Style"] as const;

const APART_OPTIONS: SelectOption<string>[] = SETS_APART.map((s) => ({ value: s, label: s }));
const STATUS_OPTIONS: SelectOption<ShopInventoryStatus>[] = (Object.keys(INVENTORY_LABELS) as ShopInventoryStatus[]).map((s) => ({
  value: s,
  label: INVENTORY_LABELS[s],
}));
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export function TypeCards({
  apart,
  types,
  photos,
  priceCents,
  costCents = null,
  inventoryStatus,
  onChange,
  fieldClass: field,
  labelClass: labelCls,
  className = "",
}: {
  /** What sets the types apart: the product's one choice. */
  apart: string;
  types: EditType[];
  photos: CardPhoto[];
  priceCents: number;
  /** The supplier's cost of one item, for a bundle's floor; null when not known. */
  costCents?: number | null;
  inventoryStatus: ShopInventoryStatus;
  onChange: (next: { apart: string; types: EditType[]; photos: CardPhoto[] }) => void;
  fieldClass: string;
  labelClass: string;
  /** Its place in the editor's layout (on a phone, its order among the sections). */
  className?: string;
}) {
  const [prices, setPrices] = useState<Record<number, string>>({});
  // Which types a bundle holds, while it is set (the retail it fills is what is kept).
  const [held, setHeld] = useState<Record<number, string[]>>({});
  const [retails, setRetails] = useState<Record<number, string>>({});
  // The bundle photo maker, open on one bundle's card at a time (docs/plans/shop/bundle-photo.md).
  const [making, setMaking] = useState<number | null>(null);

  /** A bundle's photo saved to the shop's photos and given to the bundle, first of its own photos. */
  async function saveBundlePhoto(i: number, png: Blob): Promise<string | null> {
    const body = new FormData();
    body.append("file", new File([png], "bundle.png", { type: "image/png" }));
    const res = await fetch("/api/admin/shop/media", { method: "POST", body });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !data.url) return data.error ?? `The photo did not save (${res.status}).`;
    const name = nameOf(types[i]);
    const made: CardPhoto = { media_url: data.url, alt_text: `${name}`, option_value: { [apart]: name } };
    const first = photos.findIndex((p) => ownerOf(p) === name);
    const next = first < 0 ? [...photos, made] : [...photos.slice(0, first), made, ...photos.slice(first)];
    emit(types, next);
    return null;
  }
  const nameOf = (t: EditType) => t.options[apart] ?? t.label;
  const ownerOf = (p: CardPhoto) => (p.option_value ? p.option_value[apart] ?? null : null);

  function emit(nextTypes: EditType[], nextPhotos = photos, nextApart = apart) {
    // A type's own picture is the first photo given to it.
    const withPictures = oneChoice(nextTypes, nextApart).map((t) => {
      const first = nextPhotos.find((p) => p.option_value?.[nextApart] === (t.options[nextApart] ?? t.label));
      return { ...t, picture_url: first?.media_url ?? null };
    });
    onChange({ apart: nextApart, types: withPictures, photos: nextPhotos });
  }
  function setType(i: number, patch: Partial<EditType>) {
    emit(types.map((t, j) => (j === i ? { ...t, ...patch } : patch.is_default ? { ...t, is_default: false } : t)));
  }
  // A bundle (docs/plans/shop/bundle-discount.md): its retail is its items' own prices together, a preset takes a
  // share off it, and the price is its own, below the retail.
  function priceOf(name: string): number {
    const t = types.find((x) => nameOf(x) === name);
    return t?.is_default ? priceCents : (t?.price_cents ?? priceCents);
  }
  // What a bundle holds: as tapped, or, opened again, every other type when the retail is their prices together.
  function heldOf(i: number): string[] {
    if (held[i]) return held[i];
    const others = types.filter((_, j) => j !== i).map(nameOf).filter(Boolean);
    const sum = retailOf(others.map((n) => ({ price_cents: priceOf(n) })), priceCents);
    return types[i]?.compare_at_cents === sum ? others : [];
  }
  function setHolds(i: number, names: string[]) {
    setHeld({ ...held, [i]: names });
    const retail = retailOf(names.map((n) => ({ price_cents: priceOf(n) })), priceCents);
    setRetails((all) => {
      const rest = { ...all };
      delete rest[i];
      return rest;
    });
    // With nothing held the retail stays as it was: only Bundle itself turns a bundle off.
    if (names.length) setType(i, { compare_at_cents: retail });
  }
  function toggleBundle(i: number) {
    if (types[i].compare_at_cents != null) {
      setType(i, { compare_at_cents: null });
      return;
    }
    const others = types.filter((_, j) => j !== i).map(nameOf).filter(Boolean);
    setHolds(i, others);
  }

  function rename(i: number, name: string) {
    const old = nameOf(types[i]);
    const nextPhotos = photos.map((p) => (ownerOf(p) === old && old !== "" ? { ...p, option_value: name ? { [apart]: name } : null } : p));
    emit(
      types.map((t, j) => (j === i ? { ...t, label: name, options: { [apart]: name } } : t)),
      nextPhotos,
    );
  }
  function setApart(next: string) {
    emit(
      types.map((t) => ({ ...t, options: { [next]: nameOf(t) } })),
      photos.map((p) => (ownerOf(p) ? { ...p, option_value: { [next]: ownerOf(p) as string } } : p)),
      next,
    );
  }
  function togglePhoto(typeName: string, k: number) {
    if (!typeName) return;
    emit(
      types,
      photos.map((p, j) => (j !== k ? p : ownerOf(p) === typeName ? { ...p, option_value: null } : { ...p, option_value: { [apart]: typeName } })),
    );
  }
  function addType() {
    emit([
      ...types,
      {
        options: { [apart]: "" },
        label: "",
        price_cents: null,
        inventory_status: inventoryStatus,
        quantity_available: null,
        sku: null,
        picture_url: null,
        is_default: types.length === 0,
        active: true,
      },
    ]);
  }
  function removeType(i: number) {
    const name = nameOf(types[i]);
    const rest = types.filter((_, j) => j !== i);
    if (types[i].is_default && rest[0]) rest[0] = { ...rest[0], is_default: true, price_cents: null };
    emit(rest, photos.map((p) => (ownerOf(p) === name ? { ...p, option_value: null } : p)));
  }

  return (
    // Compact cards in the editor's calm design (docs/plans/shop/product-editor.md; his word, 2026-12-18: "massive
    // gaps and ... unoptimization"): a type's name, price and availability on one line, its photos under them, then
    // its count, SKU and what can be done to it, so three types sit in the space one used to.
    <Section
      title="Types"
      desc={types.length === 0 ? "One product in several types: a color, a size, a shape" : `${types.length} ${types.length === 1 ? "type" : "types"} · each its own photos, price and stock`}
      className={className}
      data-type-cards=""
    >
      {types.length > 0 ? (
        <div className="mb-4 max-w-[13rem]">
          <span id="type-cards-apart" className={labelCls}>
            What sets them apart
          </span>
          <Select look="line" ariaLabelledBy="type-cards-apart" value={apart} onChange={setApart} options={APART_OPTIONS} menuMinWidth={220} />
        </div>
      ) : null}

      <ul className="space-y-3">
        {types.map((t, i) => {
          const name = nameOf(t);
          const mine = photos.filter((p) => ownerOf(p) === name && name !== "").length;
          return (
            <li key={i} className="rounded-[var(--adm-radius)] border p-3.5 sm:p-4" style={{ borderColor: "var(--adm-line)" }}>
              <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-[minmax(0,1fr)_6.5rem_10.5rem]">
                <label className="col-span-2 block min-w-0 sm:col-span-1">
                  <span className={labelCls}>{apart}</span>
                  <input value={name} placeholder={apart === "Color" ? "Silver" : apart === "Size" ? "Large" : "Name"} onChange={(e) => rename(i, e.target.value)} className={field} />
                </label>
                <label className="block min-w-0">
                  <span className={labelCls}>Price</span>
                  {t.is_default ? (
                    // The main type's price is the product's, set beside the listing.
                    <span className="flex min-h-11 items-center border-b border-transparent font-sans text-[15px] tabular-nums text-[color:var(--adm-ink-2)] pointer-fine:min-h-10">
                      {money(priceCents)}
                    </span>
                  ) : (
                    <Affixed before="$">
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
                        className={BARE_INPUT}
                      />
                    </Affixed>
                  )}
                </label>
                <div className="min-w-0">
                  <span className={labelCls} aria-hidden>
                    Availability
                  </span>
                  <Select look="line" ariaLabel={`Availability of ${name || "this type"}`} value={t.inventory_status} onChange={(v) => setType(i, { inventory_status: v })} options={STATUS_OPTIONS} menuMinWidth={220} />
                </div>
              </div>

              <div className="mt-3">
                <p className={labelCls}>
                  Photos ·{" "}
                  {name ? (mine ? `${mine} ${mine === 1 ? "shows" : "show"} ${name} · tap to change` : `tap the ones that show ${name}`) : "name it first"}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {photos.map((p, k) => {
                    const owner = ownerOf(p);
                    const on = !!name && owner === name;
                    const other = !!owner && owner !== name;
                    return (
                      <button
                        key={p.media_url}
                        type="button"
                        aria-pressed={on}
                        aria-label={`${p.alt_text}${other ? `, shows ${owner}` : ""}`}
                        disabled={!name}
                        onClick={() => togglePhoto(name, k)}
                        className="relative size-12 overflow-hidden rounded-[var(--adm-radius-sm)] border bg-night-soft disabled:opacity-50 pointer-coarse:size-14"
                        style={{ borderColor: on ? "var(--adm-ink)" : "var(--adm-line)" }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- a product photo in the admin, as the photo list shows it */}
                        <img src={p.media_url} alt="" className={`h-full w-full object-contain ${other ? "opacity-35" : ""}`} />
                        {on ? (
                          <span className="absolute end-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-paper text-night">
                            <Check className="size-3" aria-hidden />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!t.is_default && t.compare_at_cents != null ? (
                <div data-bundle="" className="mt-3 space-y-3 rounded-[var(--adm-radius-sm)] p-3" style={{ background: "var(--adm-panel-2)" }}>
                  <div>
                    <span className={labelCls}>Bundle of</span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {types
                        .filter((_, j) => j !== i)
                        .map(nameOf)
                        .filter(Boolean)
                        .map((n) => {
                          const on = heldOf(i).includes(n);
                          return (
                            <ToolbarButton
                              key={n}
                              touch
                              variant={on ? "chosen" : "default"}
                              onClick={() => setHolds(i, on ? heldOf(i).filter((x) => x !== n) : [...heldOf(i), n])}
                            >
                              {n}
                            </ToolbarButton>
                          );
                        })}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
                    <label className="block w-[6.5rem] min-w-0">
                      <span className={labelCls}>Retail</span>
                      <Affixed before="$">
                        <input
                          type="number"
                          min={1}
                          step="0.01"
                          inputMode="decimal"
                          value={retails[i] ?? (t.compare_at_cents / 100).toFixed(2)}
                          onChange={(e) => {
                            setRetails({ ...retails, [i]: e.target.value });
                            const cents = Math.round(Number(e.target.value) * 100);
                            if (e.target.value !== "" && Number.isFinite(cents) && cents > 0) setType(i, { compare_at_cents: cents });
                          }}
                          className={BARE_INPUT}
                        />
                      </Affixed>
                    </label>
                    <div className="min-w-0">
                      <span className={labelCls}>Discount</span>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {BUNDLE_PRESETS.map((pct) => (
                          <ToolbarButton
                            key={pct}
                            touch
                            variant={savingPercent(t.price_cents ?? priceCents, t.compare_at_cents) === pct ? "chosen" : "default"}
                            onClick={() => {
                              setPrices((all) => {
                                const rest = { ...all };
                                delete rest[i];
                                return rest;
                              });
                              setType(i, { price_cents: bundlePrice(t.compare_at_cents as number, pct) });
                            }}
                          >
                            {pct}%
                          </ToolbarButton>
                        ))}
                      </div>
                    </div>
                  </div>
                  {(() => {
                    const price = t.price_cents ?? priceCents;
                    const items = Math.max(1, heldOf(i).length);
                    const floor = costCents != null ? floorPriceCents(costCents * items, 0) : null;
                    if (floor != null && price < floor) {
                      return (
                        <p role="status" className="font-sans text-[13px] text-[color:var(--adm-warn)]">
                          Below the items&apos; cost and card fees: {money(floor)} at least.
                        </p>
                      );
                    }
                    const pct = savingPercent(price, t.compare_at_cents);
                    return pct != null ? (
                      <p className="font-sans text-[12px] tabular-nums text-[color:var(--adm-ink-3)]">
                        You save {money((t.compare_at_cents as number) - price)} · {pct}%
                      </p>
                    ) : null;
                  })()}
                  {heldOf(i).length >= 2 ? (
                    making === i ? (
                      <div className="space-y-2">
                        <BundlePhoto
                          key={heldOf(i).join("+")}
                          pieces={heldOf(i).map((n) => {
                            const own = photos.filter((p) => ownerOf(p) === n).map((p) => p.media_url);
                            return { name: n, photos: own.length ? own : photos.map((p) => p.media_url) };
                          })}
                          cut={cutToAddress}
                          onSave={(png) => saveBundlePhoto(i, png)}
                          labelClass={labelCls}
                        />
                        <QuietButton onClick={() => setMaking(null)}>Close the bundle photo</QuietButton>
                      </div>
                    ) : (
                      <QuietButton onClick={() => setMaking(i)}>Make the bundle&apos;s photo</QuietButton>
                    )
                  ) : null}
                </div>
              ) : null}

              <div className="mt-3 grid grid-cols-2 items-end gap-x-5 gap-y-2 sm:grid-cols-[6.5rem_8rem_minmax(0,1fr)]">
                <label className="block min-w-0">
                  <span className={labelCls}>Quantity</span>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={t.quantity_available ?? ""}
                    placeholder="Not counted"
                    onChange={(e) => setType(i, { quantity_available: e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value))) })}
                    className={`${field} ${NO_SPIN} tabular-nums`}
                  />
                </label>
                <label className="block min-w-0">
                  <span className={labelCls}>SKU</span>
                  <input value={t.sku ?? ""} onChange={(e) => setType(i, { sku: e.target.value || null })} className={field} spellCheck={false} />
                </label>
                <div className="col-span-2 -me-2 flex flex-wrap items-center justify-end gap-0.5 sm:col-span-1">
                  <QuietButton pressed={t.is_default} onClick={() => setType(i, { is_default: true, price_cents: null, active: true })}>
                    Main type
                  </QuietButton>
                  <QuietButton pressed={t.active} onClick={() => setType(i, { active: !t.active })}>
                    On sale
                  </QuietButton>
                  {!t.is_default && types.length > 1 ? (
                    <QuietButton pressed={t.compare_at_cents != null} onClick={() => toggleBundle(i)}>
                      Bundle
                    </QuietButton>
                  ) : null}
                  <QuietButton danger onClick={() => removeType(i)}>
                    Remove
                  </QuietButton>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {cardsProblem(apart, types) ? (
        <p role="status" className="mt-3 font-sans text-[13px] text-[color:var(--adm-warn)]">
          {cardsProblem(apart, types)}
        </p>
      ) : null}

      <div className="mt-2 -ms-2.5">
        <QuietButton onClick={addType}>
          <Plus className="size-4" aria-hidden />
          {types.length === 0 ? "Add types" : "Add a type"}
        </QuietButton>
      </div>
    </Section>
  );
}
