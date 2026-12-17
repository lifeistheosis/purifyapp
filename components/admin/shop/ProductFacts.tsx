"use client";

import type { ReactNode } from "react";

import { ArrowUpRight } from "@/components/ui/icons/ArrowUpRight";
import { Head } from "../money/Head";
import { CATEGORY_LABELS, CLASSIFICATION_LABELS, INVENTORY_LABELS } from "@/lib/shop/format";
import { SHOP_KINDS, isShopKind } from "@/lib/shop/kinds";
import type { ShopCategory, ShopClassification, ShopInventoryStatus } from "@/lib/shop/types";

/**
 * A product's Listing and Sourcing in the admin, minimal (his word, 2026-12-17, over the old two columns of rows:
 * "can you optimize and minimalize this section? looks like a big mess"; docs/plans/shop/product-facts.md).
 *
 * The text design standard (CLAUDE.md): each section one heading and one quiet line; short labels; facts of one
 * kind on one line, set apart by middle dots; a row only for what has a value, the empty details said once; the
 * import's long addresses folded behind their count.
 */

export type FactsProduct = {
  category: string;
  classification: string;
  kind?: string | null;
  inventory_status: string;
  quantity_available: number | null;
  dispatch_min_days: number;
  dispatch_max_days: number;
  materials: string | null;
  dimensions: string | null;
  production_method: string | null;
  maker_name: string | null;
  country_of_origin: string | null;
  subjects: { subject_slug: string }[];
  media: unknown[];
};

export type FactsSourcing = {
  supplier_sku: string | null;
  supplier_cost_cents: number | null;
  supplier_url: string | null;
  lead_time_days: number | null;
  stock_status: string | null;
  attribution_required: boolean;
  resale_rights_confirmed: boolean;
  packaging_notes: string | null;
  internal_notes: string | null;
};

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
const URL_RE = /https?:\/\/[^\s,]+/g;

/** What a product is, in one line: its section and its kind ("Jewelry · Bracelet"), or its classification. */
export function whatItIs(p: Pick<FactsProduct, "category" | "classification" | "kind">): string {
  const section = CATEGORY_LABELS[p.category as ShopCategory] ?? p.category.replace(/_/g, " ");
  const what = isShopKind(p.kind) ? SHOP_KINDS[p.kind].label : (CLASSIFICATION_LABELS[p.classification as ShopClassification] ?? p.classification.replace(/_/g, " "));
  return section === what ? section : `${section} · ${what}`;
}

/**
 * The notes, readable: an address alone becomes its site, linked; a paragraph of several addresses (the import's
 * photo sources) keeps its words and folds its addresses behind their count.
 */
export function noteParts(text: string): { words: string; links: string[] }[] {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .reduce<{ words: string; links: string[] }[]>((out, line) => {
      const links = line.match(URL_RE) ?? [];
      const words = line.replace(URL_RE, "").replace(/[\s,]+$/g, "").replace(/\s{2,}/g, " ").trim();
      // A line of addresses alone belongs to the words before it ("Photos copied into our storage from:").
      if (!words && links.length && out.length) {
        out[out.length - 1].links.push(...links);
        return out;
      }
      out.push({ words, links });
      return out;
    }, []);
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-4 py-1.5">
      <span className="w-24 shrink-0 font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
        {label}
      </span>
      <span className="min-w-0 flex-1 font-sans text-detail" style={{ color: "var(--adm-ink)" }}>
        {children}
      </span>
    </div>
  );
}

export function ProductFacts({
  product: p,
  sourcing: s,
  soldHere,
  soldElsewhere,
}: {
  product: FactsProduct;
  sourcing: FactsSourcing | null;
  /** Real sales on the site (the product's counter). */
  soldHere: number;
  /** The editable count of sales off the site, as the panel has it. */
  soldElsewhere: ReactNode;
}) {
  const status = INVENTORY_LABELS[p.inventory_status as ShopInventoryStatus] ?? p.inventory_status.replace(/_/g, " ");
  const availability = [
    status,
    `ships in ${p.dispatch_min_days} to ${p.dispatch_max_days} days`,
    p.quantity_available != null ? `${p.quantity_available} on hand` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const details: [string, string | null][] = [
    ["Materials", p.materials],
    ["Size", p.dimensions],
    ["Made by", [p.production_method, p.maker_name].filter(Boolean).join(" · ") || null],
    ["Origin", p.country_of_origin],
    ["Subjects", p.subjects.length ? p.subjects.map((x) => x.subject_slug).join(", ") : null],
  ];
  const filled = details.filter(([, v]) => v);
  const missing = details.filter(([, v]) => !v).map(([k]) => k.toLowerCase());

  const supplier = s?.supplier_url ? host(s.supplier_url) : null;
  const notes = s?.internal_notes ? noteParts(s.internal_notes) : [];

  return (
    <div data-product-facts="" className="mx-auto grid max-w-[840px] gap-x-10 gap-y-6 md:grid-cols-2">
      <section>
        <Head title="Listing" desc={whatItIs(p)} />
        <Row label="Availability">{availability}</Row>
        <Row label="Sales">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span>{soldHere} on the site</span>
            {soldElsewhere}
          </span>
        </Row>
        <Row label="Photos">{p.media.length || "None yet"}</Row>
        {filled.map(([k, v]) => (
          <Row key={k} label={k}>
            {v}
          </Row>
        ))}
        {missing.length ? (
          <p className="pt-1.5 font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
            Not filled: {missing.join(", ")}
          </p>
        ) : null}
      </section>

      <section>
        <Head
          title="Sourcing"
          desc={supplier ? `${supplier}${s?.supplier_cost_cents != null ? ` · ${money(s.supplier_cost_cents)} a unit` : ""}` : "No supplier yet"}
          action={
            s?.supplier_url ? (
              <a
                href={s.supplier_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 font-sans text-detail underline underline-offset-4"
                style={{ color: "var(--adm-ink)" }}
              >
                Open
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            ) : null
          }
        />
        {s?.stock_status ? <Row label="At import">{s.stock_status}</Row> : null}
        {s?.supplier_sku ? <Row label="SKU">{s.supplier_sku}</Row> : null}
        {s?.lead_time_days != null ? <Row label="Lead time">{`${s.lead_time_days} days`}</Row> : null}
        <Row label="Rights">
          <span style={{ color: s?.resale_rights_confirmed ? "var(--adm-ink)" : "var(--adm-warn)" }}>
            {s?.resale_rights_confirmed ? "Resale confirmed" : "Resale not confirmed"}
          </span>
          {" · "}
          {s?.attribution_required ? "credit needed" : "no credit needed"}
        </Row>
        {s?.packaging_notes ? <Row label="Packaging">{s.packaging_notes}</Row> : null}
        {notes.length ? (
          <div className="pt-1.5">
            <span className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
              Notes
            </span>
            <div className="mt-1 space-y-1.5">
              {notes.map((n, i) =>
                n.links.length > 1 ? (
                  <details key={i} className="font-sans text-detail" style={{ color: "var(--adm-ink)" }}>
                    <summary className="flex min-h-[44px] cursor-pointer items-center">
                      {(n.words || "Links").replace(/\s*from:?$/i, "").replace(/:$/, "")} · {n.links.length}
                    </summary>
                    <ul className="space-y-1 pb-1">
                      {n.links.map((u) => (
                        <li key={u} className="truncate font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                          <a href={u} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 max-w-full items-center truncate pointer-fine:min-h-0 hover:underline">
                            {u}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : (
                  <p key={i} className="font-sans text-detail" style={{ color: "var(--adm-ink)" }}>
                    {n.links.length === 1 ? (
                      <>
                        {n.words ? `${n.words} ` : null}
                        <a href={n.links[0]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                          {host(n.links[0])}
                        </a>
                      </>
                    ) : (
                      n.words
                    )}
                  </p>
                ),
              )}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
