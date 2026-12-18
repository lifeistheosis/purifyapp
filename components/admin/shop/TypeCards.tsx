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
import { cutOut, cutterLine } from "@/lib/shop/cutter";
import { BundlePhoto } from "./BundlePhoto";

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
}) {
  const [prices, setPrices] = useState<Record<number, string>>({});
  // Which types a bundle holds, while it is set (the retail it fills is what is kept).
  const [held, setHeld] = useState<Record<number, string[]>>({});
  const [retails, setRetails] = useState<Record<number, string>>({});
  // The bundle photo maker, open on one bundle's card at a time (docs/plans/shop/bundle-photo.md).
  const [making, setMaking] = useState<number | null>(null);

  /**
   * A photo's background removed in the browser alone (nothing stored until the bundle's photo is saved), its
   * progress said as it goes; a refusal thrown in a sentence.
   */
  async function cutHere(url: string, onStep: (line: string) => void): Promise<string> {
    const got = await fetch(url);
    if (!got.ok) throw new Error("That photo could not be read.");
    const png = await cutOut(await got.blob(), (step) => onStep(cutterLine(step)));
    return URL.createObjectURL(png);
  }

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
    <div data-type-cards="" className="mt-4 space-y-4">
      <div className="space-y-1">
        <span className={labelCls}>Types</span>
        <p className="font-sans text-caption text-paper/55">
          {types.length === 0 ? "One product in several types: a color, a size, a shape." : `${types.length} ${types.length === 1 ? "type" : "types"} · each its own photos, price and stock`}
        </p>
      </div>

      {types.length > 0 ? (
        <div className="space-y-1">
          <span id="type-cards-apart" className={labelCls}>
            What sets them apart
          </span>
          <Select ariaLabelledBy="type-cards-apart" value={apart} onChange={setApart} options={APART_OPTIONS} menuMinWidth={220} />
        </div>
      ) : null}

      <ul className="space-y-3">
        {types.map((t, i) => {
          const name = nameOf(t);
          const mine = photos.filter((p) => ownerOf(p) === name && name !== "").length;
          return (
            <li key={i} className="space-y-3 rounded-[var(--adm-radius-sm)] border border-paper/12 p-3">
              <label className="block space-y-1">
                <span className={labelCls}>{apart}</span>
                <input value={name} placeholder={apart === "Color" ? "Silver" : apart === "Size" ? "Large" : "Name"} onChange={(e) => rename(i, e.target.value)} className={field} />
              </label>

              <div className="space-y-1.5">
                <span className={labelCls}>Photos</span>
                <p className="font-sans text-caption text-paper/55">
                  {name ? (mine ? `${mine} ${mine === 1 ? "photo shows" : "photos show"} ${name} · tap to change` : `Tap the photos that show ${name}`) : "Name it first"}
                </p>
                <div className="flex flex-wrap gap-2">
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
                        className={`relative h-16 w-16 overflow-hidden rounded-[var(--adm-radius-sm)] border ${on ? "border-paper" : "border-paper/12"} bg-night-soft disabled:opacity-50`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- a product photo in the admin, as the photo list shows it */}
                        <img src={p.media_url} alt="" className={`h-full w-full object-contain ${other ? "opacity-40" : ""}`} />
                        {on ? (
                          <span className="absolute end-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-paper text-night">
                            <Check className="h-3.5 w-3.5" aria-hidden />
                          </span>
                        ) : null}
                        {other ? (
                          <span className="absolute inset-x-0 bottom-0 truncate bg-night/80 px-1 text-center font-sans text-[11px] text-paper">{owner}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!t.is_default && t.compare_at_cents != null ? (
                <div data-bundle="" className="space-y-2">
                  <span className={labelCls}>Bundle of</span>
                  <div className="flex flex-wrap gap-2">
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
                  <label className="block space-y-1">
                    <span className={labelCls}>Retail</span>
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
                      className={field}
                    />
                  </label>
                  <div className="space-y-1">
                    <span className={labelCls}>Discount</span>
                    <div className="flex flex-wrap gap-2">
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
                  {heldOf(i).length >= 2 ? (
                    making === i ? (
                      <div className="space-y-2">
                        <BundlePhoto
                          key={heldOf(i).join("+")}
                          pieces={heldOf(i).map((n) => {
                            const own = photos.filter((p) => ownerOf(p) === n).map((p) => p.media_url);
                            return { name: n, photos: own.length ? own : photos.map((p) => p.media_url) };
                          })}
                          cut={cutHere}
                          onSave={(png) => saveBundlePhoto(i, png)}
                          labelClass={labelCls}
                        />
                        <ToolbarButton touch onClick={() => setMaking(null)}>
                          Close the bundle photo
                        </ToolbarButton>
                      </div>
                    ) : (
                      <ToolbarButton touch onClick={() => setMaking(i)}>
                        Make the bundle&apos;s photo
                      </ToolbarButton>
                    )
                  ) : null}
                  {(() => {
                    const price = t.price_cents ?? priceCents;
                    const items = Math.max(1, heldOf(i).length);
                    const floor = costCents != null ? floorPriceCents(costCents * items, 0) : null;
                    if (floor != null && price < floor) {
                      return (
                        <p role="status" className="font-sans text-detail text-[color:var(--adm-warn)]">
                          Below the items&apos; cost and card fees: {money(floor)} at least.
                        </p>
                      );
                    }
                    const pct = savingPercent(price, t.compare_at_cents);
                    return pct != null ? (
                      <p className="font-sans text-caption text-paper/55">
                        You save {money((t.compare_at_cents as number) - price)} · {pct}%
                      </p>
                    ) : null;
                  })()}
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className={labelCls}>Price</span>
                  {t.is_default ? (
                    <span className="flex min-h-[44px] items-center font-sans text-detail text-paper/70 tabular-nums">{money(priceCents)} · the product&apos;s</span>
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
                      className={field}
                    />
                  )}
                </label>
                <div className="space-y-1">
                  <span className={labelCls}>Availability</span>
                  <Select ariaLabel={`Availability of ${name || "this type"}`} value={t.inventory_status} onChange={(v) => setType(i, { inventory_status: v })} options={STATUS_OPTIONS} menuMinWidth={220} />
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
              </div>

              <div className="flex flex-wrap gap-2">
                <ToolbarButton touch variant={t.is_default ? "chosen" : "default"} onClick={() => setType(i, { is_default: true, price_cents: null, active: true })}>
                  {t.is_default ? "Main type" : "Make main"}
                </ToolbarButton>
                <ToolbarButton touch variant={t.active ? "chosen" : "default"} onClick={() => setType(i, { active: !t.active })}>
                  {t.active ? "On sale" : "Off"}
                </ToolbarButton>
                {!t.is_default && types.length > 1 ? (
                  <ToolbarButton touch variant={t.compare_at_cents != null ? "chosen" : "default"} onClick={() => toggleBundle(i)}>
                    Bundle
                  </ToolbarButton>
                ) : null}
                <ToolbarButton touch onClick={() => removeType(i)}>
                  Remove
                </ToolbarButton>
              </div>
            </li>
          );
        })}
      </ul>

      {cardsProblem(apart, types) ? (
        <p role="status" className="font-sans text-detail text-[color:var(--adm-warn)]">
          {cardsProblem(apart, types)}
        </p>
      ) : null}

      <ToolbarButton touch onClick={addType}>
        <Plus className="h-4 w-4" aria-hidden />
        {types.length === 0 ? "Add types" : "Add a type"}
      </ToolbarButton>
    </div>
  );
}
