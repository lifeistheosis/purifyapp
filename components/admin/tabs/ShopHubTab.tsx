"use client";

// The Catalogue: a list of pieces since 2026-12-23 (his word: "revamp the
// catalog specifically", then "do all of it"; docs/plans/v2.1/admin-next/
// README.md), in place of the shelf of photo cards he picked on 2026-10-30.
// The hub's other parts stood in one quiet line over the shelf, six small
// links on a phone; they are rows at the foot of the list now, each a thumb's
// size, with a line saying what is in it.
//
// Sourcing was its own view of this page; its old bookmark (#tab=sourcing)
// lands here and opens it (lib/admin/pages.ts RETIRED_VIEWS,
// lib/admin/handoff.ts). #tab=marketplace opens the Marketplace: the email of
// a store that asks to open leads there (lib/email/ownerLetters.ts).

import { useState } from "react";

import { takeInitialTab } from "@/lib/admin/handoff";

import { Icon } from "../needed/parts";
import { GrowthPanel } from "../shop/GrowthPanel";
import { MarketplaceTab } from "./MarketplaceTab";
import { ApplicationsPanel, ProductsPanel, RequestsPanel, ReviewsPanel } from "./ShopTab";
import { SourcingTab } from "./SourcingTab";

type Part = "list" | "sourcing" | "deals" | "requests" | "applications" | "reviews" | "marketplace";

// The last two are for other sellers, and wait on his word (docs/plans/v2.1/admin-sections.md).
const ALSO: { id: Exclude<Part, "list">; name: string; line: string }[] = [
  { id: "deals", name: "Deals and shipping", line: "What a buyer saves, and what posting costs" },
  { id: "sourcing", name: "Sourcing", line: "The supplier's price of each piece, checked" },
  { id: "requests", name: "Icon requests", line: "Icons buyers asked for" },
  { id: "reviews", name: "Reviews", line: "What buyers said" },
  { id: "applications", name: "Merchant applications", line: "Sellers who asked to join" },
  { id: "marketplace", name: "Marketplace", line: "Other sellers' stores and pieces" },
];

export function ShopHubTab() {
  const [part, setPart] = useState<Part>(() => (takeInitialTab(["sourcing", "marketplace"]) as "sourcing" | "marketplace" | null) ?? "list");
  if (part === "list") return <ProductsPanel also={ALSO.map((a) => ({ name: a.name, line: a.line, onOpen: () => setPart(a.id) }))} />;
  return (
    <div className="space-y-5">
      <button type="button" onClick={() => setPart("list")} className="adm-control -ms-2 inline-flex min-h-11 items-center gap-2 px-2 font-sans text-[13.5px]" style={{ "--_bg": "transparent", "--_bg-hover": "transparent", color: "var(--adm-ink-2)" } as React.CSSProperties}>
        <Icon name="back" size={14} />
        The Catalogue
      </button>
      <h2 className="font-sans text-[17px] font-[650] tracking-[-0.01em]" style={{ color: "var(--adm-ink)" }}>
        {ALSO.find((a) => a.id === part)?.name}
      </h2>
      {part === "sourcing" && <SourcingTab />}
      {part === "deals" && <GrowthPanel />}
      {part === "requests" && <RequestsPanel />}
      {part === "applications" && <ApplicationsPanel />}
      {part === "reviews" && <ReviewsPanel />}
      {part === "marketplace" && <MarketplaceTab />}
    </div>
  );
}
