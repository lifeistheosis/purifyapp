"use client";

// ShopTab — EIKON product management, icon-request triage, and merchant
// application review. All reads/writes go through /api/admin/shop/*
// (admin-gated, service role). This is the only UI where sourcing and
// supplier data appear.

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

import {
  deleteDraft,
  draftAge,
  getDraft,
  newDraftId,
  saveDraft,
  type ProductDraft,
  type ProductDraftKind,
} from "@/lib/admin/productDrafts";
import { draftStorage, notifyDraftsChanged, useProductDrafts } from "@/lib/admin/useProductDrafts";
import { invalidateShopCatalog } from "@/lib/shop/catalogClient";
import { CATEGORY_LABELS, CLASSIFICATION_LABELS, INVENTORY_LABELS } from "@/lib/shop/format";
import { SHOP_KINDS, isShopKind, kindsFor, type ShopKind } from "@/lib/shop/kinds";
import type { ShopCategory, ShopClassification, ShopInventoryStatus, ShopProductOption } from "@/lib/shop/types";
import { hasSupplierImage, orderedMedia } from "@/lib/shop/imageRights";
import { slugify, uniqueSlug } from "@/lib/shop/importListing";
import { hostOf, listingKey, toFinish, usualMargin, usualShipping } from "@/lib/shop/importAuto";
import { ProductMediaManager } from "../ProductMediaManager";
import { TypeCards } from "../shop/TypeCards";
import { ProductFacts } from "../shop/ProductFacts";
import { SizeChart } from "../shop/SizeChart";
import { Affixed, BARE_INPUT, Field, FieldOf, Grow, LABEL, LINE, LINE_SHORT, NO_SPIN, QuietButton, Section } from "../shop/editorParts";
import { DimsField, Preset } from "../shop/DimsField";
import { presetsFor } from "@/lib/shop/presets";
import { ArrowUpRight } from "@/components/ui/icons/ArrowUpRight";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { cutToAddress } from "@/lib/shop/cutter";
import type { EditType } from "@/lib/shop/typeEditor";
import { ImportListingPanel, useTemuOnComputer, type ImportDraftRequest } from "../ImportListingPanel";
import { ImportWaiting, type WaitingPiece } from "../shop/ImportWaiting";
import { Icon } from "../needed/parts";
import { OpenRow } from "../parts";
import { Head } from "../money/Head";
import { CatalogueBoard, type Listing } from "../shop/CatalogueBoard";
import { LowStockCard } from "../shop/LowStockCard";
import { useStock } from "../shop/useStock";
import { handTo, take, takeInitial } from "@/lib/admin/handoff";
import { listingWords, soldOut, stockView } from "@/lib/shop/stockPlaces";
import {
  SHELF_VIEWS,
  inShelfView,
  matchesPiece,
  needsLook,
  shelfCounts,
  shelfState,
  shelfWarning,
  type LastCheck,
  type ShelfView,
} from "@/lib/admin/catalogue";

import {
  Card,
  DataTable,
  Disclosure,
  FilterBar,
  FilterChips,
  FilterSelect,
  Modal,
  Pill,
  SearchInput,
  Select,
  SubTabs,
  ToolbarButton,
  Email,
  Mark,
  StatusDot,
  type SelectOption,
  type StatusTone,
} from "../primitives";
import {
  findShopIssues,
  type IntegrityProduct,
  type IntegritySourcing,
} from "@/lib/shop/integrity";
import { gradePrice, unitEconomics } from "@/lib/shop/pricing";
import { productHref } from "@/lib/shop/productHref";

/* ── Types (admin payload shapes, deliberately local to this tab) ─────── */

type MediaRow = {
  id?: string;
  media_url: string;
  alt_text: string;
  /** The style the photo shows ({"Style": "Silver"}), or none: every type (docs/plans/v2.1/shop-variants.md). */
  option_value?: Record<string, string> | null;
  // Carried by the admin select; the rights gate needs them to find the
  // primary image the storefront would show.
  sort_order?: number | null;
  is_primary?: boolean | null;
};
type SubjectRow = { subject_type: string; subject_slug: string };

type AdminProduct = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description_md: string | null;
  price_cents: number;
  category: string;
  classification: string;
  /** The specific thing under its section (lib/shop/kinds.ts); undefined until its SQL has run. */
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
  image_is_representative: boolean;
  status: string;
  /** The listing's video in our own storage; undefined until its SQL has run (docs/plans/v2.1/listing-video.md). */
  video_url?: string | null;
  // Denormalized counters (carried by the catalog select *). Optional so
  // rows still type before the view_count migration is applied.
  view_count?: number | null;
  units_sold?: number | null;
  /** Real sales made off the site, kept here (2.0); undefined until its SQL has run. */
  sold_elsewhere?: number | null;
  media: MediaRow[];
  subjects: SubjectRow[];
  /**
   * Its choices and its types (the shop's variants, docs/plans/v2.1/shop-variants.md): undefined until their SQL has
   * run, null or absent for a product of one type. `types_touched` is the editor's own: a save carries the types
   * only when they were changed or the product has some, so no save names the columns before their SQL has run.
   */
  options?: ShopProductOption[] | null;
  variants?: EditType[];
  types_touched?: boolean;
};

/** A soft-deleted product, as the admin GET returns it (lib/shop/catalog.ts
 *  and the public policies hide it everywhere else). */
type DeletedProduct = AdminProduct & { deleted_at: string };

type Sourcing = {
  product_id: string;
  supplier_id: string | null;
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

type IconRequest = {
  id: string;
  subject: string;
  saint_slug: string | null;
  request_type: string;
  preferred_size: string | null;
  product_preference: string | null;
  budget_band: string | null;
  desired_date: string | null;
  notes: string | null;
  email: string | null;
  notify_when_available: boolean;
  status: string;
  created_at: string;
};

type Application = {
  id: string;
  proposed_store_name: string;
  seller_type: string;
  legal_name: string;
  email: string;
  phone: string | null;
  country: string;
  portfolio_url: string | null;
  product_methods: string[];
  fulfillment_offerings: string[];
  seller_description: string | null;
  status: string;
  created_at: string;
};

type AppNote = {
  id: string;
  application_id: string;
  note: string;
  admin_email: string;
  created_at: string;
};

const field =
  "w-full rounded-[var(--adm-radius-sm)] border border-paper/15 bg-night px-3 py-2 font-sans text-detail text-paper placeholder:text-paper/56 focus:outline-none focus:border-paper/40";
const labelCls = "font-sans text-caption text-paper/55";
/** The editor's field and label looks, for its parts drawn on their own (components/admin/shop/TypesPreview.tsx). */
export { field as EDITOR_FIELD, labelCls as EDITOR_LABEL };

const REQUEST_STATUSES = ["new", "reviewing", "sourced", "contacted", "closed"];
const APPLICATION_STATUSES = [
  "submitted",
  "under_review",
  "more_info_required",
  "approved",
  "store_setup",
  "live",
  "declined",
  "suspended",
];
// ── The listing vocabulary, read off the label tables ─────────────────────
// These three lists were typed out here by hand, and the classification one
// had five of the ten values the server accepted: a prayer rope opened in the
// editor showed "printed mounted" and could not be set back. Every list below
// now comes from lib/shop/format.ts, the table the storefront renders from,
// so a value added there reaches this picker with nothing to remember.
const INVENTORY_STATUSES = Object.keys(INVENTORY_LABELS) as ShopInventoryStatus[];
const PRODUCT_STATUSES = ["published", "draft", "paused", "archived"];
const PRODUCT_CATEGORIES = Object.keys(CATEGORY_LABELS) as ShopCategory[];


/** The picker's grouping, mark and one-line meaning for each category. */
const CATEGORY_META: Record<ShopCategory, { group: string; icon: string; hint: string }> = {
  christ: { group: "Icons", icon: "🖼️", hint: "Icons of Christ" },
  theotokos: { group: "Icons", icon: "🖼️", hint: "Icons of the Mother of God" },
  saints: { group: "Icons", icon: "🖼️", hint: "Icons of saints and angels" },
  feasts: { group: "Icons", icon: "🖼️", hint: "Feast day icons" },
  crosses: { group: "Devotional", icon: "☦️", hint: "Wall, hand and standing crosses" },
  prayer_ropes: { group: "Devotional", icon: "📿", hint: "Komboskini, chotki, prayer beads" },
  prayer_corner: { group: "Devotional", icon: "🕯️", hint: "Lampadas, shelves, stands" },
  incense: { group: "Devotional", icon: "🔥", hint: "Resin, charcoal, censers" },
  jewelry: { group: "Wear and home", icon: "💍", hint: "Rings, pendants, bracelets" },
  apparel: { group: "Wear and home", icon: "🧢", hint: "Hats, shirts, patches" },
  flags: { group: "Wear and home", icon: "🚩", hint: "Flags and church banners" },
  home_decor: { group: "Wear and home", icon: "🏠", hint: "Statues, plaques, ornaments" },
  books: { group: "More", icon: "📖", hint: "Prayer books and reading" },
  sets: { group: "More", icon: "🎁", hint: "Bundles and gift sets" },
};

/** Picker order for classifications, grouped. Anything the label table gains
 *  that is not placed here still appears, at the end, rather than vanishing. */
const CLASSIFICATION_ORDER: ShopClassification[] = [
  "printed_mounted",
  "standard_reproduction",
  "laminated",
  "wooden",
  "hand_finished_reproduction",
  "prayer_rope",
  "beaded",
  "cross",
  "incense",
  "candle",
  "book",
  "apparel",
  "jewelry",
  "textile",
  "flag",
  "home_decor",
];

const CLASSIFICATION_META: Partial<Record<ShopClassification, { group: string; hint: string }>> = {
  printed_mounted: { group: "Icons", hint: "A print mounted on board" },
  standard_reproduction: { group: "Icons", hint: "A printed reproduction, unmounted" },
  laminated: { group: "Icons", hint: "A print sealed in laminate" },
  wooden: { group: "Icons", hint: "An icon printed on or mounted to wood" },
  hand_finished_reproduction: { group: "Icons", hint: "A print with finishing applied by hand" },
  prayer_rope: { group: "Devotional goods", hint: "Knotted rope or cord" },
  beaded: { group: "Devotional goods", hint: "Beads on a string or chain" },
  cross: { group: "Devotional goods", hint: "A cross worn on a chain or cord" },
  incense: { group: "Devotional goods", hint: "Resin, powder or cones" },
  candle: { group: "Devotional goods", hint: "Beeswax or vigil candles" },
  book: { group: "Devotional goods", hint: "A printed book" },
  apparel: { group: "Wear and home", hint: "Clothing, hats, knitwear" },
  jewelry: { group: "Wear and home", hint: "Rings, pendants, bracelets" },
  textile: { group: "Wear and home", hint: "Woven cloth: a mat, a patch" },
  flag: { group: "Wear and home", hint: "Flags and banners" },
  home_decor: { group: "Wear and home", hint: "Wall crosses, statues, ornaments" },
};

// The mark beside each option. A shape, not a colour: solid when the thing is
// live and buyable, a ring while it is waiting on something (stock to arrive,
// the operator to bring it back), quiet when it is out of play. The hint says
// the rest.
const INVENTORY_META: Record<ShopInventoryStatus, { tone: StatusTone; hint: string }> = {
  ready_to_ship: { tone: "good", hint: "In hand, dispatches in days" },
  special_order: { tone: "wait", hint: "Bought in after the order" },
  coming_soon: { tone: "wait", hint: "Shown, not yet buyable" },
  out_of_stock: { tone: "idle", hint: "Shown, not buyable, alerts on return" },
};

const STATUS_META: Record<string, { tone: StatusTone; hint: string }> = {
  published: { tone: "good", hint: "Live in the shop" },
  draft: { tone: "idle", hint: "Only here, never public" },
  paused: { tone: "wait", hint: "Hidden for now, keeps its place" },
  archived: { tone: "idle", hint: "Retired, kept for the record" },
};

export const CATEGORY_OPTIONS: SelectOption<ShopCategory>[] = PRODUCT_CATEGORIES.map((c) => ({
  value: c,
  label: CATEGORY_LABELS[c],
  icon: CATEGORY_META[c]?.icon,
  hint: CATEGORY_META[c]?.hint,
  group: CATEGORY_META[c]?.group,
}));

/** The specific kinds of a section, for "What it is" (lib/shop/kinds.ts). */
function kindOptions(category: string): SelectOption<ShopKind>[] {
  return kindsFor(category).map((k) => ({ value: k, label: SHOP_KINDS[k].label, group: CATEGORY_LABELS[SHOP_KINDS[k].category] }));
}

export const CLASSIFICATION_OPTIONS: SelectOption<ShopClassification>[] = [
  ...CLASSIFICATION_ORDER.filter((c) => c in CLASSIFICATION_LABELS),
  ...(Object.keys(CLASSIFICATION_LABELS) as ShopClassification[]).filter(
    (c) => !CLASSIFICATION_ORDER.includes(c),
  ),
].map((c) => ({
  value: c,
  label: CLASSIFICATION_LABELS[c],
  hint: CLASSIFICATION_META[c]?.hint,
  group: CLASSIFICATION_META[c]?.group ?? "Other",
}));

const INVENTORY_OPTIONS: SelectOption<ShopInventoryStatus>[] = INVENTORY_STATUSES.map((s) => ({
  value: s,
  label: INVENTORY_LABELS[s],
  hint: INVENTORY_META[s].hint,
  icon: <StatusDot tone={INVENTORY_META[s].tone} />,
}));

const STATUS_OPTIONS: SelectOption<string>[] = PRODUCT_STATUSES.map((s) => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1),
  hint: STATUS_META[s]?.hint,
  icon: <StatusDot tone={STATUS_META[s]?.tone ?? "idle"} />,
}));

/** "out_of_stock" -> "out of stock" for labels. */
const pretty = (s: string) => s.replace(/_/g, " ");

function money(cents: number | null | undefined): string {
  if (cents == null) return "";
  return `$${(cents / 100).toFixed(2)}`;
}

/** Short label for a supplier listing URL ("temu.com", "aliexpress.com").
 * Supplier URLs are long and full of tracking params, so the product table
 * shows the host and hangs the full URL off the link's title. Falls back to
 * the raw string when it will not parse as a URL, since the field is free
 * text and an admin may have pasted a bare domain. */
/** Under the price: what it keeps after the seller and the card fee, or what checkout charges. */
/** The linked pages, one per line as "type | slug", read from the words as typed; an empty line is no page. */
function subjectsOf(text: string): SubjectRow[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [type, slug] = l.split("|");
      return { subject_type: (type ?? "").trim(), subject_slug: (slug ?? "").trim() };
    });
}

/** What one sale makes, from the price and the supplier's cost: profit, ROI (profit / cost), margin (profit / price). */
function unitEconomicsLine(priceCents: number, costCents: number) {
  const profit = priceCents - costCents;
  const roi = (profit / costCents) * 100;
  const margin = priceCents > 0 ? (profit / priceCents) * 100 : 0;
  const tone = roi < 0 ? "text-[color:var(--adm-critical)]" : roi < 100 ? "text-[color:var(--adm-warn)]" : "text-[color:var(--adm-good)]";
  return { profit, roi, margin, tone };
}

function priceEcho(priceCents: number, costCents: number | null, supplierName: string): string {
  const e = unitEconomics(priceCents, costCents);
  const charged = `$${(priceCents / 100).toFixed(2)}`;
  if (!e.costKnown || e.marginPct === null || priceCents <= 0) return `${charged} at checkout`;
  const seller = supplierName ? supplierName.replace(/^www[.]/, "").split(".")[0] : "";
  const who = seller ? seller.charAt(0).toUpperCase() + seller.slice(1) : "Seller";
  return `Keeps ${Math.round(e.marginPct * 100)}% · ${who} $${((costCents ?? 0) / 100).toFixed(2)}`;
}

/* ── The panels ────────────────────────────────────────────────────────────
 * The Catalogue page (components/admin/tabs/ShopHubTab.tsx) composes these:
 * the shelf, and the quiet line of its other parts (the owner's pick A,
 * r3-16, 2026-10-30). They were five sub-tabs here, under two more on the
 * hub. */

/* ── Products: the shelf ───────────────────────────────────────────────── */

export function ProductsPanel({ also = [] }: { also?: readonly { name: string; line: string; onOpen: () => void }[] } = {}) {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [sourcing, setSourcing] = useState<Sourcing[]>([]);
  // Stores were already in the response and were being thrown away. The
  // integrity check needs them: a published listing whose store is not live is
  // invisible to shoppers, and that is only knowable by joining the two.
  const [stores, setStores] = useState<{ id: string; status: string }[]>([]);
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  /**
   * A listing read off a distributor's page, waiting to be opened in the
   * editor. Separate from `editing` because it is not a product yet: it has no
   * id, nothing has been written, and closing the editor throws it away.
   */
  const [draft, setDraftState] = useState<ImportedDraft | null>(null);
  /**
   * The on-device draft the open editor writes to (lib/admin/productDrafts).
   * "edit:<id>" for an existing product, "new:<random>" for a listing that has
   * no row yet. Closing the editor no longer throws the work away: the draft
   * stays, and the Unsaved listings card offers it back.
   */
  const [draftId, setDraftId] = useState<string | null>(null);
  /** A stored draft the editor starts from, when one is being resumed. */
  const [resume, setResume] = useState<ProductDraft | null>(null);
  const [deleted, setDeleted] = useState<DeletedProduct[]>([]);
  const [pendingDelete, setPendingDelete] = useState<AdminProduct | null>(null);
  const unsaved = useProductDrafts();
  const [status, setStatus] = useState<string | null>(null);
  /** What just happened, in the good colour. `status` is for what went wrong. */
  const [notice, setNotice] = useState<string | null>(null);

  function setDraft(d: ImportedDraft) {
    setDraftState(d);
    setDraftId(newDraftId());
    setResume(null);
    setEditing("new");
  }

  function startNew() {
    setDraftState(null);
    setDraftId(newDraftId());
    setResume(null);
    setEditing("new");
  }

  function openProduct(p: AdminProduct) {
    setDraftState(null);
    setDraftId(`edit:${p.id}`);
    setResume(null);
    setEditing(p);
  }

  function resumeDraft(d: ProductDraft) {
    if (d.kind === "edit") {
      const p = products.find((x) => x.id === d.productId);
      if (!p) {
        // Deleted, or saved from another device since. The draft points at
        // nothing it could be applied to.
        const storage = draftStorage();
        if (storage) deleteDraft(storage, d.id);
        notifyDraftsChanged();
        setStatus("That product is no longer in the list, so its unsaved changes were dropped.");
        return;
      }
      setDraftState(null);
      setDraftId(d.id);
      setResume(d);
      setEditing(p);
      return;
    }
    setDraftState({
      product: d.product as AdminProduct,
      sourcing: d.sourcing as Partial<Sourcing>,
      supplierName: d.supplierName,
    });
    setDraftId(d.id);
    setResume(d);
    setEditing("new");
  }

  function discardDraft(id: string) {
    const storage = draftStorage();
    if (storage) deleteDraft(storage, id);
    notifyDraftsChanged();
  }

  async function restore(p: AdminProduct) {
    try {
      const res = await fetch("/api/admin/shop/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id, restore: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus(data.error ?? `Restore failed (${res.status}).`);
        return;
      }
      setNotice(`Restored "${p.title}". It is archived; publish it when it is ready.`);
      invalidateShopCatalog();
      load();
    } catch {
      setStatus("Restore failed: network dropped. Try again.");
    }
  }
  // A piece another page asked to open (the Stock's Edit), and the page to go back to once it is closed.
  const [asked] = useState(() => {
    const note = take("shop");
    const piece = note?.piece ?? takeInitial(["shop"], "piece");
    return piece ? { piece, back: note?.back ?? null } : null;
  });
  const askedOpen = useRef(false);
  const goBack = () => {
    if (askedOpen.current && asked?.back) handTo(asked.back, {});
    askedOpen.current = false;
  };

  // The shelf's switch and search (the owner's pick A, r3-16: a four-part
  // switch in place of the status chips). Catalogue-scale data, so the
  // filtering runs inline on every render.
  const [query, setQuery] = useState("");
  const [view, setView] = useState<ShelfView | "deleted">("live");
  const [importOpen, setImportOpen] = useState(false);
  // Finish: the To finish draft the import is open on (his pick A, 2026-12-13); null for a new import.
  const [finishing, setFinishing] = useState<WaitingPiece | null>(null);
  const canFinish = !useTemuOnComputer();
  // The extension's Send to Purify opens the admin at ?import=1#tab=shop (lib/shop/importHandoff.ts): the import
  // opens by itself to take the listing, and the address drops the mark so a reload does not open it again.
  useEffect(() => {
    const at = new URL(window.location.href);
    if (at.searchParams.get("import") !== "1") return;
    at.searchParams.delete("import");
    window.history.replaceState(window.history.state, "", `${at.pathname}${at.search}${at.hash}`);
    queueMicrotask(() => setImportOpen(true));
  }, []);
  // The latest supplier price check per piece, which dashes a card whose
  // Temu price moved (lib/admin/catalogue.ts shelfWarning).
  const [lastChecks, setLastChecks] = useState<Record<string, LastCheck>>({});

  const [loaded, setLoaded] = useState(false);
  const alive = useRef(true);
  const answered = useRef(false);
  const read = useCallback(async () => {
    const r = await fetch("/api/admin/shop/products", { cache: "no-store" }).catch(() => null);
    if (!alive.current) return;
    if (!r?.ok) {
      setStatus(r ? "Couldn't load products (is the shop migration applied?)." : "Couldn't load products: the network dropped.");
      return;
    }
    const data = (await r.json()) as {
      products: AdminProduct[];
      deleted?: DeletedProduct[];
      sourcing: Sourcing[];
      stores?: { id: string; status: string }[];
      lastChecks?: Record<string, LastCheck>;
    };
    if (!alive.current) return;
    setProducts(data.products);
    setDeleted(data.deleted ?? []);
    setSourcing(data.sourcing);
    setStores(data.stores ?? []);
    setLastChecks(data.lastChecks ?? {});
    setStatus(null);
    setLoaded(true);
    if (asked && !answered.current) {
      answered.current = true;
      const p = data.products.find((x) => x.id === asked.piece);
      if (p) {
        askedOpen.current = true;
        openProduct(p);
      }
    }
  }, [asked]);
  useEffect(() => {
    alive.current = true;
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- the first read is the read every save makes again;
       each write in it is past an await. */
    void read();
    return () => {
      alive.current = false;
    };
  }, [read]);
  // The counts, the purchases and the sales, for each piece's panel. A change there reads the listings again before
  // its buttons come back, so the editor never opens on an old count (components/admin/shop/useStock.ts).
  const stock = useStock(read);
  const load = () => {
    void read();
    void stock.reload();
  };

  async function quickUpdate(p: AdminProduct, patch: Partial<AdminProduct>) {
    // Quick actions reuse the full upsert with the row's current values.
    try {
      const merged = { ...p, ...patch };
      const s = sourcing.find((x) => x.product_id === p.id);
      const res = await fetch("/api/admin/shop/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(merged, s)),
      });
      if (res.ok) {
        invalidateShopCatalog();
        load();
      } else setStatus("Update failed.");
    } catch {
      setStatus("Update failed: network dropped. Try again.");
    }
  }

  const sourcingOf = (id: string) => sourcing.find((x) => x.product_id === id);
  // The Temu drafts that wait for his computer's Chrome (lib/shop/importAuto.ts, toFinish).
  const waiting: WaitingPiece[] = products.flatMap((p) => {
    const url = sourcingOf(p.id)?.supplier_url ?? null;
    return url && toFinish({ status: p.status, photos: p.media.length, supplierUrl: url })
      ? [{ id: p.id, slug: p.slug, title: p.title, url }]
      : [];
  });
  // The shop's own piece for a listing, by its link or another (listingKey): a draft takes the import's saves,
  // a piece on sale or hidden is named; an archived one is let go, so it can come back as a new draft.
  const findListing = (url: string) => {
    const key = listingKey(url);
    if (!key) return null;
    const hit = products.find((p) => p.status !== "archived" && listingKey(sourcingOf(p.id)?.supplier_url) === key);
    return hit ? { id: hit.id, slug: hit.slug, title: hit.title, draft: hit.status === "draft" } : null;
  };

  // Published in the DB but filtered out of the storefront by the
  // supplier-image rights gate: "published" must never overcount what a
  // shopper can actually see.
  const gatedHidden = (p: AdminProduct) =>
    p.status === "published" && hasSupplierImage(p.media);

  // A piece's state on the shelf. Published but hidden by the image-rights
  // gate is Hidden, dashed, because the shop does not show it.
  const stateOf = (p: AdminProduct) => shelfState(p, gatedHidden(p));
  const counts = shelfCounts(products.map(stateOf));
  // "deleted" swaps the shelf for the deleted pieces rather than filtering
  // the live ones, so a restore is one tap from where it is found.
  const showingDeleted = view === "deleted";
  const visible = (showingDeleted ? deleted : products).filter((p) => {
    if (!showingDeleted && !inShelfView(stateOf(p), view)) return false;
    const s = sourcingOf(p.id);
    return matchesPiece(p, [p.maker_name, s?.supplier_sku, s?.supplier_url], query);
  });
  // So an imported listing cannot land on a slug the shop already uses. The
  // deleted ones count: a deleted product keeps its slug for good, so an old
  // link or an order never starts pointing at something else.
  const takenSlugs = [...products, ...deleted].map((p) => p.slug);

  // What an import fills in by itself (lib/shop/importAuto.ts): the margin his listings keep, and the
  // shipping time he gives each seller's pieces (his word, 2026-12-12: "more i say automatic").
  const margin = usualMargin(products.map((p) => ({ priceCents: p.price_cents, costCents: sourcingOf(p.id)?.supplier_cost_cents ?? null })));
  const shippingRows = products.map((p) => ({ host: hostOf(sourcingOf(p.id)?.supplier_url), min: p.dispatch_min_days, max: p.dispatch_max_days }));

  /** Save as draft, from the import card: the same row the editor's Save writes, never published. */
  // The import card saves itself as a draft once it has what a draft needs, and again after each change, to the
  // same draft (req.productId); it stays open for his touches (his word, 2026-12-12: "no need to the extra 2 clicks
  // after i click import").
  async function saveImport(req: ImportDraftRequest): Promise<{ id: string; slug: string } | { error: string }> {
    const d = draftFromImport(req, takenSlugs);
    try {
      const res = await fetch("/api/admin/shop/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(savePayload(d.product, d.sourcing, d.supplierName)),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; id?: string };
      if (!res.ok || !data.ok || !data.id) return { error: data.error ?? `That did not save (${res.status}).` };
      invalidateShopCatalog();
      setNotice(`Saved as a draft: ${d.product.title}`);
      load();
      return { id: data.id, slug: d.product.slug };
    } catch {
      return { error: "The network dropped. Nothing was saved; try again." };
    }
  }

  // The shop checked against itself. See lib/shop/integrity.ts for what each
  // kind means and why markup is reported rather than judged.
  const issues = findShopIssues({
    products: products as unknown as IntegrityProduct[],
    sourcing: sourcing as unknown as IntegritySourcing[],
    stores,
  });
  const faults = issues.filter((i) => i.severity !== "note");
  const notes = issues.filter((i) => i.severity === "note");

  const plan = stock.data ? stockView(stock.data.pieces, stock.data.orders) : null;
  const listings: Listing[] = visible.map((p) => {
    const state = stateOf(p);
    const lines = plan?.lines.filter((l) => l.productId === p.id) ?? [];
    // What he paid, once he has bought one, as the Stock says it; until then the supplier's price.
    const cost = (lines.length === 1 ? lines[0].unitCostCents : null) ?? sourcingOf(p.id)?.supplier_cost_cents ?? null;
    // Before the stock is read, and for a piece not on sale, the listing's own count speaks.
    const held = lines.length ? lines : [{ status: p.inventory_status as ShopInventoryStatus, inStock: p.quantity_available }];
    return {
      id: p.id,
      title: p.title,
      photo: orderedMedia(p.media)[0]?.media_url ?? null,
      priceCents: p.price_cents,
      costCents: cost,
      under: showingDeleted ? "Deleted" : (NOT_ON_SALE[state] ?? listingWords(held)),
      look: showingDeleted ? null : needsLook({ state, soldOut: soldOut(held), costKnown: cost != null, warning: shelfWarning(p, cost, lastChecks[p.id]), faults: faults.filter((i) => i.slugs.includes(p.slug)).map((i) => i.kind) }),
      lines,
      coming: plan?.coming.filter((o) => lines.some((l) => l.key === o.key)) ?? [],
    };
  });
  const listingOf = (id: string) => products.find((p) => p.id === id);

  return (
    <div className="space-y-6">
      {status || stock.error ? <p className="font-sans text-detail text-[color:var(--adm-critical)]">{status ?? stock.error}</p> : null}
      {notice || stock.said ? (
        <p role="status" className="font-sans text-detail text-[color:var(--adm-good)]">
          {stock.said ?? notice}
        </p>
      ) : null}

      {/* The list. What the shop's own check finds (lib/shop/integrity.ts) is said on the piece it is about, under
          Needs a look; a note, which its own words call no fault, stays one quiet line at the foot. */}
      <CatalogueBoard<ShelfView | "deleted">
        listings={listings}
        views={[...SHELF_VIEWS.map(([id, label]) => [id, `${label} ${counts[id]}`] as const), ...(deleted.length || showingDeleted ? ([["deleted", `Deleted ${deleted.length}`]] as const) : [])]}
        view={view}
        onView={setView}
        query={query}
        onQuery={setQuery}
        act={stock.act}
        onEdit={(id) => {
          const p = listingOf(id);
          if (p) openProduct(p);
        }}
        onLink={() => setImportOpen(true)}
        onHand={startNew}
        onRestore={
          showingDeleted
            ? (id) => {
                const p = deleted.find((x) => x.id === id);
                if (p) void restore(p);
              }
            : undefined
        }
        empty={!loaded ? (status ? "Not read." : "Reading the pieces…") : query ? "No piece by that name." : showingDeleted ? "Nothing deleted." : products.length ? "Nothing here." : "No pieces yet. Add one from a link, or by hand."}
        above={
          waiting.length || unsaved.length ? (
            <div className="space-y-8">
              <ImportWaiting
                pieces={waiting}
                canFinish={canFinish}
                onFinish={(piece) => {
                  setFinishing(piece);
                  setImportOpen(true);
                }}
              />
              {unsaved.length ? <Unsaved drafts={unsaved} onResume={resumeDraft} onDiscard={discardDraft} /> : null}
            </div>
          ) : null
        }
        also={also}
        foot={
          <div className="space-y-4">
            <Disclosure title="Restock lines" hint="Each piece's stock against the line that sends you a push.">
              <LowStockCard />
            </Disclosure>
            {notes.length > 0 ? (
              <details className="group font-sans text-caption text-paper/60">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 hover:text-paper [&::-webkit-details-marker]:hidden">
                  {`${notes.length} note${notes.length === 1 ? "" : "s"} on the catalogue`}
                  <span aria-hidden className="text-paper/40 transition-transform group-open:rotate-180">
                    <Icon name="down" size={12} />
                  </span>
                </summary>
                <ul className="mt-1.5 space-y-1.5">
                  {notes.map((issue) => (
                    <IssueLine key={`${issue.kind}:${issue.slugs.join(",")}`} issue={issue} />
                  ))}
                </ul>
              </details>
            ) : null}
          </div>
        }
      />

      {/* Paste a distributor's link, get a draft. The panel does the reading
          and this owns the one thing it must not: turning what was read into a
          product the editor can save. */}
      {importOpen ? (
        <Modal
          title={finishing ? "Finish a product" : "Import a product"}
          subtitle={finishing ? "Chrome reads its photos and price into the draft." : "Paste its link. It fills itself in for you to check."}
          onClose={() => {
            setImportOpen(false);
            setFinishing(null);
          }}
          wide
        >
          <ImportListingPanel
            key={finishing?.id ?? "new"}
            finish={finishing ?? undefined}
            findListing={findListing}
            onDraft={(req) => {
              setImportOpen(false);
              setFinishing(null);
              setDraft(draftFromImport(req, takenSlugs));
            }}
            onSave={saveImport}
            onOpenSaved={(id) => {
              const p = products.find((x) => x.id === id);
              if (!p) {
                setStatus("The draft is still on its way to the list. Try again in a moment.");
                return;
              }
              setImportOpen(false);
              setFinishing(null);
              openProduct(p);
            }}
            usualMargin={margin}
            shippingFor={(host) => usualShipping(shippingRows, host)}
            categoryOptions={CATEGORY_OPTIONS}
            classificationOptions={CLASSIFICATION_OPTIONS}
          />
        </Modal>
      ) : null}

      {editing && draftId ? (
        <ProductSheet
          key={draftId}
          product={editing === "new" ? null : editing}
          sourcing={
            editing === "new"
              ? null
              : (sourcing.find((s) => s.product_id === editing.id) ?? null)
          }
          draft={editing === "new" ? draft : null}
          draftId={draftId}
          resume={resume}
          onClose={() => {
            // The draft stays on the device; Not saved yet has it.
            setEditing(null);
            setDraftState(null);
            setResume(null);
            goBack();
          }}
          onSaved={() => {
            setEditing(null);
            setDraftState(null);
            setResume(null);
            load();
            goBack();
          }}
          onToggleStatus={(p) =>
            void quickUpdate(p, {
              status: p.status === "published" ? "paused" : "published",
            })
          }
          onDelete={(p) => {
            // Close the sheet first: two dialogs open at once would both
            // answer the same Escape press.
            setEditing(null);
            setResume(null);
            askedOpen.current = false;
            setPendingDelete(p);
          }}
        />
      ) : null}

      {pendingDelete ? (
        <ConfirmDeleteDialog
          product={pendingDelete}
          onCancel={() => setPendingDelete(null)}
          onDeleted={(p) => {
            setPendingDelete(null);
            discardDraft(`edit:${p.id}`);
            setNotice(`Deleted "${p.title}". It is out of the shop; find it under the deleted filter to restore it.`);
            invalidateShopCatalog();
            load();
          }}
        />
      ) : null}
    </div>
  );
}

/** How a piece not on sale stands, in the list. */
const NOT_ON_SALE: Partial<Record<ReturnType<typeof shelfState>, string>> = {
  draft: "A draft, not in the shop yet",
  paused: "Paused, not in the shop",
  archived: "Archived, not in the shop",
};

/** Listings typed and never saved, kept on this device: one row each, opened to carry on or let go. */
function Unsaved({ drafts, onResume, onDiscard }: { drafts: readonly ProductDraft[]; onResume: (d: ProductDraft) => void; onDiscard: (id: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section>
      <Head title="Not saved yet" desc="Kept on this device as you typed." />
      <ul>
        {drafts.map((d) => (
          <OpenRow
            key={d.id}
            always
            words={{ title: d.title || "Untitled", under: d.kind === "import" ? `From ${d.supplierHost ?? "a link"}` : d.kind === "edit" ? "Changes to a saved piece" : "A new piece", note: draftAge(d.savedAt) }}
            open={open === d.id}
            shown={false}
            onToggle={() => setOpen(open === d.id ? null : d.id)}
          >
            <div className="flex flex-wrap gap-2">
              <ToolbarButton touch variant="primary" onClick={() => onResume(d)}>
                Carry on
              </ToolbarButton>
              <ToolbarButton touch onClick={() => onDiscard(d.id)}>
                Throw it away
              </ToolbarButton>
            </div>
          </OpenRow>
        ))}
      </ul>
    </section>
  );
}

function toPayload(p: AdminProduct, s: Sourcing | null | undefined) {
  return {
    id: p.id || undefined,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    descriptionMd: p.description_md,
    priceCents: p.price_cents,
    category: p.category,
    classification: p.classification,
    // Sent only when it has one or had one: a save never names the column before its SQL has run.
    ...(p.kind !== undefined ? { kind: p.kind } : {}),
    inventoryStatus: p.inventory_status,
    quantityAvailable: p.quantity_available,
    dispatchMinDays: p.dispatch_min_days,
    dispatchMaxDays: p.dispatch_max_days,
    materials: p.materials,
    dimensions: p.dimensions,
    productionMethod: p.production_method,
    makerName: p.maker_name,
    countryOfOrigin: p.country_of_origin,
    imageIsRepresentative: p.image_is_representative,
    status: p.status,
    // Sent only when the product has the field: a save never names the column before its SQL has run.
    ...(p.video_url !== undefined ? { videoUrl: p.video_url } : {}),
    // The types, only when they were changed or the product has some (the same rule, for the variants' SQL).
    ...(p.types_touched || (p.options?.length ?? 0) > 0
      ? {
          options: p.options?.length ? p.options : null,
          variants: (p.options?.length ? p.variants ?? [] : []).map((t) => ({
            ...(t.id ? { id: t.id } : {}),
            options: t.options,
            label: t.label,
            priceCents: t.is_default ? null : t.price_cents,
            ...(t.compare_at_cents !== undefined ? { compareAtCents: t.compare_at_cents } : {}),
            inventoryStatus: t.inventory_status,
            quantityAvailable: t.quantity_available,
            sku: t.sku,
            pictureUrl: t.picture_url,
            isDefault: t.is_default,
            active: t.active,
          })),
        }
      : {}),
    // A photo's style is sent only where it has one: a save never names the column before its SQL has run.
    media: p.media.map((m) => ({
      mediaUrl: m.media_url,
      altText: m.alt_text,
      ...(m.option_value ? { optionValue: m.option_value } : {}),
    })),
    subjects: p.subjects.map((x) => ({
      subjectType: x.subject_type,
      subjectSlug: x.subject_slug,
    })),
    sourcing: s
      ? {
          supplierName: null, // supplier link preserved server-side by id when unchanged
          supplierSku: s.supplier_sku,
          supplierCostCents: s.supplier_cost_cents,
          supplierUrl: s.supplier_url,
          leadTimeDays: s.lead_time_days,
          stockStatus: s.stock_status,
          attributionRequired: s.attribution_required,
          resaleRightsConfirmed: s.resale_rights_confirmed,
          packagingNotes: s.packaging_notes,
          internalNotes: s.internal_notes,
        }
      : undefined,
  };
}

/** A listing read off a distributor's page, in the shapes this tab edits. */
type ImportedDraft = {
  product: AdminProduct;
  sourcing: Partial<Sourcing>;
  supplierName: string;
};

/**
 * Turn what the importer read into a product the editor can open.
 *
 * Only the facts that came off the page are filled in. CATEGORY AND
 * CLASSIFICATION ARE LEFT AT THEIR DEFAULTS on purpose: a distributor's page
 * has no idea whether a cross is a feast icon or a prayer corner piece, and a
 * guess in those two fields is the kind of wrong that reaches the storefront
 * looking deliberate. The owner picks them, which is one dropdown each.
 *
 * The price is what the owner set in the import panel, and the distributor's
 * own price goes to the sourcing row as the cost, never to the shop price.
 */
function draftFromImport(req: ImportDraftRequest, takenSlugs: string[]): ImportedDraft {
  const { imported, retailCents, ownsImages } = req;
  const l = imported.listing;
  // The card's name when it gave one (lib/shop/importAuto.ts cleans the seller's), else the seller's own.
  const named = req.title?.trim();
  const title = (named || l.title || "").slice(0, 200);
  const alt = title.length >= 3 ? title : "Distributor photo";
  // The photos as he set them on the card (cover first, cut-outs in place, left-out ones gone); else as they came.
  const urls = req.photos ?? (ownsImages ? imported.images.map((i) => i.url) : l.images);

  const photoNote = ownsImages
    ? `Photos copied into our storage from: ${imported.images.map((i) => i.sourceUrl).join(", ")}`
    : "Photos still point at the distributor's server, so the shop keeps this listing hidden until they are replaced.";

  return {
    supplierName: imported.supplierHost,
    product: {
      ...EMPTY_PRODUCT,
      // From the shop's name, so the address never carries the seller's ("...-necklace-men-women-temu").
      // A draft the card saved before keeps its id and its address, so a later save updates it, never a second one.
      ...(req.productId ? { id: req.productId } : {}),
      slug: req.slug ?? uniqueSlug(named ? slugify(title) : imported.slug || slugify(title), takenSlugs),
      title,
      description_md: l.description,
      price_cents: retailCents,
      // What the card settled. A section it could not tell is left empty, for him to pick, never filed
      // under a default that is wrong (Saints, Printed & Mounted, for a necklace).
      ...(req.title !== undefined ? { category: req.category ?? "", classification: req.classification ?? "" } : {}),
      ...(req.dispatch ? { dispatch_min_days: req.dispatch.min, dispatch_max_days: req.dispatch.max } : {}),
      ...(req.videoUrl ? { video_url: req.videoUrl } : {}),
      materials: l.material,
      dimensions: l.dimensions,
      maker_name: l.brand,
      media: urls.slice(0, 15).map((u) => ({ media_url: u, alt_text: alt })),
      status: "draft",
    },
    sourcing: {
      supplier_sku: l.sku,
      // What it costs him with shipping, as he typed it on the card; the page's price when he did not.
      supplier_cost_cents: req.costCents !== undefined ? req.costCents : l.priceCents,
      supplier_url: imported.supplierUrl,
      stock_status: l.availability,
      // Ticking "copy the photos" in the import panel IS the rights claim, so
      // it is recorded as one rather than left for the owner to remember.
      resale_rights_confirmed: ownsImages,
      internal_notes: `Imported ${new Date().toISOString().slice(0, 10)} from ${imported.supplierUrl}\n${photoNote}`,
    },
  };
}

/** What a save sends: the product, and its sourcing in the route's words. The editor and the import card both. */
function savePayload(p: AdminProduct, src: Partial<Sourcing>, supplierName: string) {
  return {
    ...toPayload(p, null),
    sourcing: {
      supplierName: supplierName || null,
      supplierSku: src.supplier_sku ?? null,
      supplierCostCents: src.supplier_cost_cents ?? null,
      supplierUrl: src.supplier_url ?? null,
      leadTimeDays: src.lead_time_days ?? null,
      stockStatus: src.stock_status ?? null,
      attributionRequired: Boolean(src.attribution_required),
      resaleRightsConfirmed: Boolean(src.resale_rights_confirmed),
      packagingNotes: src.packaging_notes ?? null,
      internalNotes: src.internal_notes ?? null,
    },
  };
}

const EMPTY_PRODUCT: AdminProduct = {
  id: "",
  slug: "",
  title: "",
  subtitle: null,
  description_md: null,
  price_cents: 0,
  category: "saints",
  classification: "printed_mounted",
  inventory_status: "special_order",
  quantity_available: null,
  dispatch_min_days: 14,
  dispatch_max_days: 28,
  materials: null,
  dimensions: null,
  production_method: null,
  maker_name: null,
  country_of_origin: null,
  image_is_representative: true,
  status: "draft",
  media: [],
  subjects: [],
};

/* ── Delete, confirmed ─────────────────────────────────────────────────────
 * Soft delete (app/api/admin/shop/products PATCH): the product leaves the shop
 * and this list at once, orders keep their record of it, and the deleted
 * filter can bring it back. Its own dialog rather than a native confirm(),
 * so it reads in the panel's voice and says what will and will not happen. */
function ConfirmDeleteDialog({
  product,
  onCancel,
  onDeleted,
}: {
  product: AdminProduct;
  onCancel: () => void;
  onDeleted: (p: AdminProduct) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/shop/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id, deleted: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) onDeleted(product);
      else setError(data.error ?? `Delete failed (${res.status}).`);
    } catch {
      setError("Delete failed: network dropped. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={`Delete "${product.title}"?`} subtitle={product.slug} onClose={onCancel}>
      <ul className="ml-4 list-disc space-y-1.5 font-sans text-detail text-paper/75">
        <li>It leaves the shop at once, and carts holding it can no longer check out.</li>
        <li>Orders that already bought it keep their record of it.</li>
        <li>Its address stays reserved, so an old link never opens a different product.</li>
        <li>The deleted filter above the table can restore it.</li>
      </ul>
      {error ? (
        <p className="mt-3 font-sans text-detail text-[color:var(--adm-critical)]">{error}</p>
      ) : null}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <ToolbarButton onClick={onCancel}>Keep it</ToolbarButton>
        <ToolbarButton variant="danger" loading={busy} onClick={() => void remove()}>
          Delete product
        </ToolbarButton>
      </div>
    </Modal>
  );
}

/* ── Product sheet: overview + edit in one dialog ──────────────────────── */

/**
 * Clicking a product opens this dialog instead of pushing a form under the
 * table (which left the row you clicked scrolled off screen). It lands in
 * read-only Overview — margin, engagement, sourcing at a glance — and only
 * becomes an editable form when you ask for it, so a quick look can't
 * accidentally rewrite a listing. A brand new product skips straight to Edit
 * since there is nothing to view yet.
 */
export function ProductSheet({
  product,
  sourcing,
  draft,
  draftId,
  resume,
  onClose,
  onSaved,
  onToggleStatus,
  onDelete,
}: {
  product: AdminProduct | null;
  sourcing: Sourcing | null;
  /** A listing imported from a distributor's page, not yet saved. */
  draft?: ImportedDraft | null;
  /** Where the editor keeps its on-device draft. */
  draftId: string;
  /** A stored draft to start from instead of the saved values. */
  resume?: ProductDraft | null;
  onClose: () => void;
  onSaved: () => void;
  onToggleStatus: (p: AdminProduct) => void;
  onDelete: (p: AdminProduct) => void;
}) {
  // A resumed draft opens straight into the editor, where its changes are.
  const [mode, setMode] = useState<"overview" | "edit">(
    product && !resume ? "overview" : "edit",
  );
  const kind: ProductDraftKind = product ? "edit" : draft || resume?.kind === "import" ? "import" : "custom";

  return (
    <Modal
      wide
      title={product ? product.title : (draft?.product.title || "New product")}
      subtitle={
        product
          ? mode === "edit"
            ? undefined
            : product.slug
          : draft
            ? `Imported from ${draft.supplierName}. Kept on this device until you press Save.`
            : "Create an EIKON listing"
      }
      onClose={onClose}
      header={
        product ? (
          <SubTabs
            tabs={
              [
                ["overview", "Overview"],
                ["edit", "Edit"],
              ] as const
            }
            active={mode}
            onChange={setMode}
          />
        ) : null
      }
    >
      {product && mode === "overview" ? (
        <ProductOverview
          product={product}
          sourcing={sourcing}
          onEdit={() => setMode("edit")}
          onToggleStatus={onToggleStatus}
          onDelete={onDelete}
        />
      ) : (
        <ProductEditor
          product={product}
          sourcing={sourcing}
          draft={draft}
          draftId={draftId}
          draftKind={kind}
          resume={resume ?? null}
          supplierHost={draft?.supplierName ?? resume?.supplierHost ?? null}
          onSaved={onSaved}
          onDiscard={onClose}
        />
      )}
    </Modal>
  );
}

/** One label + value pair in the overview's detail lists.
 *
 * Two columns rather than `justify-between`: at the dialog's full width the
 * latter flung the label and its value to opposite edges of a ~490px column
 * with a canyon of dead space between them, which is what made the panel look
 * unfinished. A fixed label column keeps the pair readable at any width. */
/**
 * Real sales of a piece made off the site (2.0; the owner's word of
 * 2026-11-29: "allow us to put custom bought # on product items (admin
 * panel)"): in person, at a parish table, at an event, through another shop.
 * The shop shows them added to the site's own count, in "N sold"
 * (lib/shop/catalog.ts). Saved on its own, apart from the product form
 * (app/api/admin/shop/products/sold-elsewhere/route.ts), and logged.
 */
export function SoldElsewhere({ product: p }: { product: Pick<AdminProduct, "id" | "sold_elsewhere"> }) {
  const [value, setValue] = useState(String(p.sold_elsewhere ?? 0));
  // The number last saved, so Save wakes only for a change.
  const [kept, setKept] = useState(p.sold_elsewhere ?? 0);
  const [state, setState] = useState<"idle" | "saving" | "saved" | string>("idle");
  const [open, setOpen] = useState(false);
  const n = Number(value);
  const valid = value.trim() !== "" && Number.isInteger(n) && n >= 0 && n <= 1_000_000;
  const changed = valid && n !== kept;
  async function save(): Promise<boolean> {
    if (!valid) return false;
    setState("saving");
    const res = await fetch("/api/admin/shop/products/sold-elsewhere", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, soldElsewhere: n }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setState(data.error ?? `Save failed (${res.status}).`);
      return false;
    }
    setKept(n);
    invalidateShopCatalog();
    setState("saved");
    return true;
  }
  // Quiet until asked (his word, 2026-12-17: "minimalize this section"): the count and Change; the box opens on Change.
  if (!open) {
    return (
      <span className="inline-flex items-center gap-3">
        <span>{kept} elsewhere</span>
        <ToolbarButton touch onClick={() => setOpen(true)}>
          Change
        </ToolbarButton>
        {state === "saved" ? <span className="font-sans text-caption text-paper/60">Saved</span> : null}
      </span>
    );
  }
  return (
    <span className="flex flex-col gap-1">
      <span className="flex items-center gap-2">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={1000000}
          step={1}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setState("idle");
          }}
          aria-label="Sold elsewhere: in person, at events, another shop"
          className={field + " max-w-[8rem]"}
        />
        <ToolbarButton
          touch
          variant="primary"
          onClick={async () => {
            if (await save()) setOpen(false);
          }}
          disabled={!changed || state === "saving"}
          loading={state === "saving"}
        >
          Save
        </ToolbarButton>
        <ToolbarButton
          touch
          onClick={() => {
            setValue(String(kept));
            setState("idle");
            setOpen(false);
          }}
        >
          Cancel
        </ToolbarButton>
      </span>
      {state !== "idle" && state !== "saving" && state !== "saved" ? (
        <span className="font-sans text-caption text-[color:var(--adm-critical)]">{state}</span>
      ) : null}
    </span>
  );
}

/** One big number in the overview's metric strip. */
function Metric({
  label,
  value,
  tone,
  hint,
}: {
  label: string;
  value: string;
  tone?: string;
  hint?: string;
}) {
  return (
    <div className="rounded-[var(--adm-radius-sm)] border border-white/8 bg-night-soft/40 px-3 py-2.5">
      <p className="flex items-center gap-1.5 font-sans text-caption font-medium text-[color:var(--adm-ink-3)]">
        {/* A tile asked to be amber or red gets the mark for it. The figure
            used to change colour and nothing else did, so with one ink "3
            out of stock" was set exactly like "3 products". */}
        {tone?.includes("--adm-warn") ? <StatusDot tone="wait" /> : null}
        {tone?.includes("--adm-critical") ? <StatusDot tone="bad" /> : null}
        {label}
      </p>
      <p
        className={
          "mt-0.5 font-sans text-title-sm font-semibold tabular-nums " +
          (tone ?? "text-paper")
        }
      >
        {value}
      </p>
      {hint ? (
        <p className="font-sans text-eyebrow text-paper/35">{hint}</p>
      ) : null}
    </div>
  );
}

function ProductOverview({
  product: p,
  sourcing: s,
  onEdit,
  onToggleStatus,
  onDelete,
}: {
  product: AdminProduct;
  sourcing: Sourcing | null;
  onEdit: () => void;
  onToggleStatus: (p: AdminProduct) => void;
  onDelete: (p: AdminProduct) => void;
}) {
  const cost = s?.supplier_cost_cents ?? null;
  // AFTER THE PROCESSING FEE. This computed price minus cost, which on a small
  // item is not profit at all: card processing is 2.9% plus a flat 30c, so a
  // $3.00 item costing $2.80 showed "$0.20, ROI 7%" and was painted warn,
  // while lib/shop/pricing.ts on the very same supplier cost returns a fee of
  // 39c, a contribution of MINUS 19c, and grades it "Loses money".
  //
  // Two tabs of one panel disagreeing about whether an item makes money is bad
  // enough; the tone ladder grading the loss as a warning is what let it keep
  // selling. SourcingTab was the only importer of the pricing module.
  const econ = unitEconomics(p.price_cents, cost);
  const grade = gradePrice(econ);
  const profit = econ.costKnown ? econ.contributionCents : null;
  const roi = cost != null && cost > 0 ? (econ.contributionCents / cost) * 100 : null;
  const views = p.view_count ?? 0;
  const sold = p.units_sold ?? 0;
  const conv = views > 0 ? (sold / views) * 100 : null;
  const hero = orderedMedia(p.media)[0] ?? null;
  // Driven off the graded band rather than a raw ROI threshold, so a unit that
  // loses money paints critical instead of warn.
  const roiTone =
    !econ.costKnown
      ? undefined
      : grade.band === "loss"
        ? "text-[color:var(--adm-critical)]"
        : grade.band === "thin"
          ? "text-[color:var(--adm-warn)]"
          : "text-[color:var(--adm-good)]";

  return (
    <div className="space-y-6">
      {hasSupplierImage(p.media) ? (
        <div className="rounded-[var(--adm-radius)] border border-dashed border-[color-mix(in_oklab,var(--adm-warn),transparent_55%)] bg-[color-mix(in_oklab,var(--adm-warn),transparent_95%)] p-3">
          <p className="font-sans text-detail font-semibold text-[color:var(--adm-warn)]">
            Not shown in the public shop
          </p>
          <p className="mt-0.5 font-sans text-caption text-[color:color-mix(in_oklab,var(--adm-warn),transparent_20%)]">
            Hidden from shoppers: its main photo is the supplier&apos;s. Upload your own to make it live.
          </p>
        </div>
      ) : null}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-[var(--adm-radius-sm)] border border-white/8 bg-night-soft/60">
          {hero ? (
            <Image
              src={hero.media_url}
              alt={hero.alt_text}
              fill
              sizes="128px"
              className="object-contain p-2"
            />
          ) : (
            <span className="flex h-full items-center justify-center font-sans text-eyebrow text-paper/25">
              No image
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Pill
              tone={
                p.status === "published"
                  ? "emerald"
                  : p.status === "paused"
                    ? "rose"
                    : "neutral"
              }
            >
              {p.status}
            </Pill>
            <Pill>{p.inventory_status.replace(/_/g, " ")}</Pill>
            {p.image_is_representative ? <Pill tone="gold">Stock image</Pill> : null}
          </div>
          {p.subtitle ? (
            <p className="mt-2 font-sans text-detail text-paper/70">{p.subtitle}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-pill bg-paper px-4 py-1.5 font-sans text-detail font-semibold text-night min-h-11 pointer-fine:min-h-0"
            >
              Edit product
            </button>
            <button
              type="button"
              onClick={() => onToggleStatus(p)}
              className="rounded-pill border border-paper/20 px-4 py-1.5 font-sans text-detail text-paper/75 hover:text-paper min-h-11 pointer-fine:min-h-0"
            >
              {p.status === "published" ? "Pause" : "Publish"}
            </button>
            {/* productHref, not /shop/<slug>: that path is the store route,
                so every product opened "Store not found". The admin is
                web-only, so the website form of the link. */}
            <a
              href={productHref(p, false)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-pill border border-paper/20 px-4 py-1.5 font-sans text-detail text-paper/75 hover:text-paper min-h-11 pointer-fine:min-h-0"
            >
              View on site ↗
            </a>
            <button
              type="button"
              onClick={() => onDelete(p)}
              className="rounded-pill border border-[color:color-mix(in_oklab,var(--adm-critical),transparent_60%)] px-4 py-1.5 font-sans text-detail text-[color:var(--adm-critical)] hover:bg-[color:color-mix(in_oklab,var(--adm-critical),transparent_90%)] min-h-11 pointer-fine:min-h-0"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric label="Price" value={money(p.price_cents)} />
        <Metric
          label="Cost"
          value={cost == null ? "—" : money(cost)}
          tone={cost == null ? "text-paper/30" : undefined}
        />
        <Metric
          label="Profit / unit"
          value={profit == null ? "—" : money(profit)}
          tone={profit == null ? "text-paper/30" : roiTone}
        />
        <Metric
          label="ROI"
          value={roi == null ? "—" : `${roi.toFixed(0)}%`}
          tone={roi == null ? "text-paper/30" : roiTone}
        />
        <Metric label="Views" value={String(views)} />
        <Metric
          label="Units sold"
          value={String(sold)}
          tone={sold > 0 ? "text-[color:var(--adm-good)]" : undefined}
        />
        <Metric
          label="Conversion"
          value={conv == null ? "—" : `${conv.toFixed(1)}%`}
          tone={conv == null ? "text-paper/30" : undefined}
          hint={views > 0 ? `${sold} of ${views}` : "no views yet"}
        />
        {/* See the strip above: today's price times a counter that never
            goes down, which is not revenue. */}
        <Metric
          label="Sold at today's price"
          value={money(sold * p.price_cents)}
          hint={profit != null ? `contribution ${money(sold * profit)}` : undefined}
        />
      </div>

      {/* Listing and Sourcing, minimal (docs/plans/shop/product-facts.md). */}
      <ProductFacts product={p} sourcing={s} soldHere={p.units_sold ?? 0} soldElsewhere={<SoldElsewhere product={p} />} />
    </div>
  );
}

/** Nothing typed, nothing imported: a form with no work in it to keep. */
function isBlankListing(p: AdminProduct, src: Partial<Sourcing>): boolean {
  return (
    !p.title.trim() &&
    !p.price_cents &&
    p.media.length === 0 &&
    !(p.description_md ?? "").trim() &&
    !src.supplier_url &&
    !src.supplier_cost_cents
  );
}

function ProductEditor({
  product,
  sourcing,
  draft,
  draftId,
  draftKind,
  resume,
  supplierHost,
  onSaved,
  onDiscard,
}: {
  product: AdminProduct | null;
  sourcing: Sourcing | null;
  /** Starting values read off a distributor's page. Nothing is saved yet. */
  draft?: ImportedDraft | null;
  /** Where this editor keeps its on-device draft (lib/admin/productDrafts). */
  draftId: string;
  draftKind: ProductDraftKind;
  /** A stored draft to start from instead of the saved values. */
  resume: ProductDraft | null;
  supplierHost: string | null;
  onSaved: () => void;
  /** Throw the draft away and close. */
  onDiscard: () => void;
}) {
  // Everything the form starts from, captured once, plus its serialised form:
  // "untouched" is this string, and an untouched edit has nothing to keep.
  const [initial] = useState(() => {
    const p0: AdminProduct = resume
      ? (resume.product as AdminProduct)
      : product
        ? {
            ...product,
            // Cover-first for the media manager, flags stripped: the draft's
            // ORDER is the single source of truth, and the server rewrites
            // sort_order/is_primary from it on save.
            media: orderedMedia(product.media).map((m) => ({
              media_url: m.media_url,
              alt_text: m.alt_text,
              ...(m.option_value ? { option_value: m.option_value } : {}),
            })),
          }
        : (draft?.product ?? EMPTY_PRODUCT);
    const src0: Partial<Sourcing> =
      (resume?.sourcing as Partial<Sourcing> | undefined) ?? sourcing ?? draft?.sourcing ?? {};
    const name0 = resume?.supplierName ?? draft?.supplierName ?? "";
    return { p: p0, src: src0, supplierName: name0, key: JSON.stringify({ p: p0, src: src0, supplierName: name0 }) };
  });
  const [p, setP] = useState<AdminProduct>(initial.p);
  /** A tool open in the editor's place (the size chart maker), with its way back. */
  const [tool, setTool] = useState<"size-chart" | null>(null);
  /**
   * A size chart stored with the shop's photos, then put in the place of the photo it replaces (keeping that photo's
   * type, such as Hodegetria) or added last; the product's Save keeps it, as with every photo.
   */
  async function saveSizeChart(png: Blob, replace: string | null): Promise<string | null> {
    const body = new FormData();
    body.append("file", new File([png], "size-chart.png", { type: "image/png" }));
    const res = await fetch("/api/admin/shop/media", { method: "POST", body });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !data.url) return data.error ?? `The chart did not save (${res.status}).`;
    const url = data.url;
    setP((prev) => ({
      ...prev,
      media:
        replace && prev.media.some((m) => m.media_url === replace)
          ? prev.media.map((m) => (m.media_url === replace ? { ...m, media_url: url, alt_text: `${prev.title}, size chart` } : m))
          : [...prev.media, { media_url: url, alt_text: `${prev.title}, size chart` }],
    }));
    // Back to the listing, where the chart now stands among the photos and Save has come up.
    setTool(null);
    return null;
  }
  const [supplierName, setSupplierName] = useState(initial.supplierName);
  const [src, setSrc] = useState<Partial<Sourcing>>(initial.src);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── The on-device draft ───────────────────────────────────────────────
  // Changes from an earlier session on a SAVED product are offered back, not
  // applied silently: the saved listing may have moved on since.
  const [waiting, setWaiting] = useState<ProductDraft | null>(() => {
    if (resume || draftKind !== "edit") return null;
    const storage = draftStorage();
    const found = storage ? getDraft(storage, draftId) : null;
    return found && JSON.stringify({ p: found.product, src: found.sourcing, supplierName: found.supplierName }) !== initial.key
      ? found
      : null;
  });
  const [kept, setKept] = useState<{ at: number } | "failed" | null>(resume ? { at: resume.savedAt } : null);

  function writeDraft(cur: { p: AdminProduct; src: Partial<Sourcing>; supplierName: string }): boolean | null {
    const storage = draftStorage();
    if (!storage) return null;
    const untouched = JSON.stringify(cur) === initial.key;
    // An import is kept at once, untouched or not: the scan is the work.
    if (untouched && draftKind !== "import") {
      // Every edit undone by hand: nothing left to keep.
      if (draftKind === "edit") deleteDraft(storage, draftId);
      return null;
    }
    if (draftKind === "custom" && isBlankListing(cur.p, cur.src)) return null;
    return saveDraft(storage, {
      id: draftId,
      kind: draftKind,
      productId: product?.id ?? null,
      title: cur.p.title.trim() || "Untitled listing",
      supplierHost,
      savedAt: Date.now(),
      product: cur.p,
      sourcing: cur.src,
      supplierName: cur.supplierName,
    });
  }

  // Every change lands on the device within 600ms. Paused while an older
  // draft is being offered back, so typing cannot overwrite it unseen.
  useEffect(() => {
    if (waiting) return;
    const t = setTimeout(() => {
      const ok = writeDraft({ p, src, supplierName });
      if (ok !== null) setKept(ok ? { at: Date.now() } : "failed");
      notifyDraftsChanged();
    }, 600);
    return () => clearTimeout(t);
    // writeDraft closes over props that do not change for this editor's life
    // (it is keyed on draftId by its parent).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, src, supplierName, waiting]);

  // And the last 600ms, when the tab is closed or hidden mid-keystroke.
  const latest = useRef({ p, src, supplierName, waiting });
  useEffect(() => {
    latest.current = { p, src, supplierName, waiting };
  }, [p, src, supplierName, waiting]);
  useEffect(() => {
    const flush = () => {
      const cur = latest.current;
      if (!cur.waiting) writeDraft({ p: cur.p, src: cur.src, supplierName: cur.supplierName });
    };
    const onHidden = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHidden);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function discard() {
    const storage = draftStorage();
    if (storage) deleteDraft(storage, draftId);
    notifyDraftsChanged();
    onDiscard();
  }
  /**
   * The price box's raw text while it is being typed in.
   *
   * Null means "show the stored value". Without it, deriving the input's value
   * from price_cents on every keystroke rewrites the box under the cursor: a
   * half-typed "24." formats to "24.00" and the caret jumps, and clearing the
   * field puts a 0 back instantly. Released on blur, so the box settles to the
   * canonical two-decimal form once the owner leaves it.
   */
  const [dollarsDraft, setDollarsDraft] = useState<string | null>(null);
  /** The supplier's cost as it is typed, in dollars (it was asked in cents); null shows the stored value. */
  const [costDraft, setCostDraft] = useState<string | null>(null);
  /** The linked pages as they are typed, so a new line stays while it is written; null shows the stored pages. */
  const [subjectsDraft, setSubjectsDraft] = useState<string | null>(null);
  /** Counts each start-over, so the parts that keep their own typing (the types' prices) start over with the form. */
  const [rev, setRev] = useState(0);
  /** Something differs from what the editor opened with: the calm rule's "Save comes up only when something changed". */
  const dirty = JSON.stringify({ p, src, supplierName }) !== initial.key;

  /** An edit's changes undone, here, without closing: the form as it opened, and no draft kept. */
  function revert() {
    setP(initial.p);
    setSrc(initial.src);
    setSupplierName(initial.supplierName);
    setDollarsDraft(null);
    setCostDraft(null);
    setSubjectsDraft(null);
    setError(null);
    setKept(null);
    setRev((n) => n + 1);
    const storage = draftStorage();
    if (storage) deleteDraft(storage, draftId);
    notifyDraftsChanged();
  }

  function set<K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) {
    setP((prev) => ({ ...prev, [key]: value }));
  }

  async function save() {
    // An import that could not tell its section leaves it empty: say so here, not in the route's words.
    // Say exactly what is missing, beside which field (his word, 2026-12-17, on "Pick its section and what it is first").
    const kinds = kindsFor(p.category);
    if (!p.category) {
      setError("Pick its Section first.");
      return;
    }
    if (kinds.length > 0 ? !isShopKind(p.kind) : !p.classification) {
      setError(
        kinds.length > 0
          ? `Pick "What it is", beside Section: ${kinds.map((k) => SHOP_KINDS[k].label).join(", ")}.`
          : `Pick "What it is", beside Section.`,
      );
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const payload = savePayload(p, src, supplierName);
      const res = await fetch("/api/admin/shop/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        // Saved for real, so the device copy has done its job.
        const storage = draftStorage();
        if (storage) deleteDraft(storage, draftId);
        notifyDraftsChanged();
        invalidateShopCatalog();
        onSaved();
      } else setError(data.error ?? `Save failed (${res.status}). Your draft is still on this device.`);
    } catch {
      setError("Save failed: network dropped. Your edits are still here; try again.");
    } finally {
      setBusy(false);
    }
  }

  // The editor in the admin's calm design (docs/plans/shop/product-editor.md; his word, 2026-12-18: "make sure the UI
  // and UX experience is high quality and everything's just kept together"). On a computer two columns: what a
  // reader sees (the listing, its photos, its types, its details) and beside it what sets it out (status, price,
  // section, stock, sourcing). On a phone one column, in the order a listing is made: words, photos, price, then
  // the rest. Every field a line, every section one heading. No Card wrapper: the title, close control, and
  // Overview/Edit toggle all live in the hosting Modal (ProductSheet).
  const hasTypes = (p.options?.length ?? 0) > 0;
  const subjectsText = subjectsDraft ?? p.subjects.map((s) => `${s.subject_type} | ${s.subject_slug}`).join("\n");
  const costCents = src.supplier_cost_cents;
  const hasCost = typeof costCents === "number" && costCents > 0;
  const econ = hasCost ? unitEconomicsLine(p.price_cents, costCents as number) : null;
  const barShown = draftKind !== "edit" || dirty || busy || Boolean(error);
  // Presets for this kind of piece (lib/shop/presets.ts): materials, production and the common sizes.
  const presets = presetsFor(p.classification);
  return (
    <div>
      {waiting ? (
        <div
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--adm-radius)] border p-3"
          style={{
            borderColor: "color-mix(in oklab, var(--adm-accent-line), transparent 60%)",
            background: "color-mix(in oklab, var(--adm-accent), transparent 92%)",
          }}
        >
          <p className="font-sans text-detail text-paper">
            <Mark>📝</Mark> Unsaved changes to this product are on this device, from {draftAge(waiting.savedAt)}.
          </p>
          <div className="flex gap-2">
            <ToolbarButton
              variant="primary"
              onClick={() => {
                setP(waiting.product as AdminProduct);
                setSrc(waiting.sourcing as Partial<Sourcing>);
                setSupplierName(waiting.supplierName);
                setKept({ at: waiting.savedAt });
                setWaiting(null);
              }}
            >
              Restore them
            </ToolbarButton>
            <ToolbarButton
              onClick={() => {
                const storage = draftStorage();
                if (storage) deleteDraft(storage, draftId);
                notifyDraftsChanged();
                setWaiting(null);
              }}
            >
              Discard
            </ToolbarButton>
          </div>
        </div>
      ) : null}

      {tool === "size-chart" ? (
        // One thing open at a time, in the editor's place, with its way back (the admin's calm rule 3).
        <div data-editor-tool="size-chart" className="space-y-2">
          <div className="-ms-2.5">
            <QuietButton onClick={() => setTool(null)}>
              <ChevronLeft size={14} className="rtl:-scale-x-100" aria-hidden />
              Back to the listing
            </QuietButton>
          </div>
          <SizeChart
            photos={p.media.map((m) => m.media_url)}
            material={p.materials}
            cut={cutToAddress}
            onSave={saveSizeChart}
            labelClass={LABEL}
            fieldClass={LINE}
          />
        </div>
      ) : (
        <div
          key={rev}
          data-product-editor=""
          className="flex flex-col gap-9 md:grid md:grid-cols-[minmax(0,1fr)_17.5rem] md:items-start md:gap-x-12 lg:grid-cols-[minmax(0,1fr)_18.5rem]"
        >
          {/* What a reader sees. */}
          <div className="contents md:flex md:min-w-0 md:flex-col md:gap-10">
            <Section title="Listing" className="order-1 md:order-none" data-section="listing">
              <div className="space-y-4">
                <Field label="Title">
                  <input value={p.title} onChange={(e) => set("title", e.target.value)} className={LINE} />
                </Field>
                <Field label="Subtitle">
                  <input value={p.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value || null)} className={LINE} />
                </Field>
                <Field label="Description">
                  <Grow value={p.description_md ?? ""} onChange={(e) => set("description_md", e.target.value || null)} className={LINE} />
                </Field>
                <Field label="Web address">
                  <Affixed before="/shop/">
                    <input value={p.slug} onChange={(e) => set("slug", e.target.value)} className={BARE_INPUT} spellCheck={false} />
                  </Affixed>
                </Field>
              </div>
            </Section>

            <Section
              title="Photos"
              className="order-2 md:order-none"
              data-section="photos"
              action={
                p.media.length ? (
                  <QuietButton onClick={() => setTool("size-chart")} aria-label="Make a size chart">
                    Size chart
                  </QuietButton>
                ) : undefined
              }
            >
              <ProductMediaManager
                rows={p.media}
                onChange={(rows) => set("media", rows)}
                defaultAlt={p.title}
                // A photo is given to a type inside its card (Types, below), so the photo list carries no style picker.
                options={null}
                // The listing's video (docs/plans/v2.1/listing-video.md), one more square among the photos, so nothing
                // in the section stands loose (his word, 2026-12-18: "nothing in the sheet should float").
                video={p.video_url ? { url: p.video_url, poster: p.media[0]?.media_url ?? null, onRemove: () => set("video_url", null) } : null}
              />
              {/* Whether the photos show this very piece: a line of the section, as its fields are. */}
              <label className="mt-3 flex min-h-11 items-center gap-2.5 border-b border-[color:var(--adm-line-strong)] pb-1.5 pt-1 pointer-fine:min-h-10">
                <input
                  type="checkbox"
                  className="hit-44"
                  checked={p.image_is_representative}
                  onChange={(e) => set("image_is_representative", e.target.checked)}
                />
                <span className="min-w-0 flex-1 font-sans text-[15px] text-[color:var(--adm-ink)]">Representative photos</span>
                <span className="font-sans text-[12px] text-[color:var(--adm-ink-3)]">not the exact piece</span>
              </label>
            </Section>

            {/* The product's types as cards, each with its photos (docs/plans/shop/types-cards.md, his yes of 2026-12-17). */}
            <TypeCards
              className="order-7 md:order-none"
              apart={p.options?.[0]?.name || "Color"}
              types={p.variants ?? []}
              photos={p.media.map((m) => ({ media_url: m.media_url, alt_text: m.alt_text, option_value: m.option_value ?? null }))}
              priceCents={p.price_cents}
              costCents={src.supplier_cost_cents ?? null}
              inventoryStatus={p.inventory_status as ShopInventoryStatus}
              onChange={({ apart, types, photos }) =>
                setP((prev) => ({
                  ...prev,
                  options: types.length ? [{ name: apart, values: types.map((t) => t.options[apart] ?? t.label) }] : null,
                  variants: types,
                  // The photos as the cards hand them back, in their order: each keeps its own row (found by its address),
                  // with the type it shows; a photo the cards made (a bundle's photo) joins as a new row.
                  media: photos.map((ph) => {
                    const was = prev.media.find((m) => m.media_url === ph.media_url);
                    return was ? { ...was, option_value: ph.option_value ?? null } : { media_url: ph.media_url, alt_text: ph.alt_text, option_value: ph.option_value ?? null };
                  }),
                  types_touched: true,
                }))
              }
              fieldClass={LINE}
              labelClass={LABEL}
            />

            <Section title="Details" className="order-8 md:order-none" data-section="details">
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <div className="col-span-2">
                  <DimsField value={p.dimensions} onChange={(line) => set("dimensions", line)} sizes={presets.sizes} />
                </div>
                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <Field label="Materials">
                    <input value={p.materials ?? ""} onChange={(e) => set("materials", e.target.value || null)} className={LINE} />
                  </Field>
                  <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Materials, one tap">
                    {presets.materials.map((m) => (
                      <Preset key={m} on={p.materials === m} onClick={() => set("materials", m)}>
                        {m}
                      </Preset>
                    ))}
                  </div>
                </div>
                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <Field label="Production">
                    <input value={p.production_method ?? ""} onChange={(e) => set("production_method", e.target.value || null)} className={LINE} />
                  </Field>
                  <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Production, one tap">
                    {presets.production.map((m) => (
                      <Preset key={m} on={p.production_method === m} onClick={() => set("production_method", m)}>
                        {m}
                      </Preset>
                    ))}
                  </div>
                </div>
                <Field label="Maker">
                  <input value={p.maker_name ?? ""} onChange={(e) => set("maker_name", e.target.value || null)} className={LINE} />
                </Field>
                <Field label="Made in">
                  <input value={p.country_of_origin ?? ""} onChange={(e) => set("country_of_origin", e.target.value || null)} className={LINE} />
                </Field>
              </div>
            </Section>

            <Section title="Linked pages" desc="One per line · saint | st-nicholas" className="order-9 md:order-none" data-section="linked">
              <Grow
                aria-label="Linked pages"
                value={subjectsText}
                spellCheck={false}
                onChange={(e) => {
                  // The words as typed are kept while they are written, so a new line stays (it used to vanish as it
                  // was made, the empty line read away at once); the pages are read from them on every change.
                  setSubjectsDraft(e.target.value);
                  set("subjects", subjectsOf(e.target.value));
                }}
                onBlur={() => setSubjectsDraft(null)}
                className={LINE}
              />
            </Section>
          </div>

          {/* What sets it out. */}
          <div className="contents md:flex md:min-w-0 md:flex-col md:gap-10">
            <Section title="Status" className="order-4 md:order-none" data-section="status">
              <Select
                look="line"
                ariaLabel="Listing status"
                value={p.status}
                onChange={(v) => set("status", v)}
                options={STATUS_OPTIONS}
                menuMinWidth={260}
              />
            </Section>

            {/* ── Price, in dollars ────────────────────────────────────────
                Stored in cents, as it must be: money is integer cents everywhere in this codebase and
                lib/shop/checkout.ts re-prices from the database regardless. Only the input speaks dollars, and
                what it keeps is said under it, so a slipped digit shows as a margin that cannot be right. */}
            <Section title="Price" className="order-3 md:order-none" data-section="price">
              <Affixed before="$">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  aria-label="Price"
                  value={dollarsDraft ?? (p.price_cents / 100).toFixed(2)}
                  onChange={(e) => {
                    // The raw string is kept while typing, so "24." and a cleared box do not get rewritten under the
                    // cursor. It is only parsed into cents on the way to state.
                    setDollarsDraft(e.target.value);
                    const cents = Math.round(Number(e.target.value) * 100);
                    set("price_cents", Number.isFinite(cents) && cents >= 0 ? cents : 0);
                  }}
                  onBlur={() => setDollarsDraft(null)}
                  className={BARE_INPUT}
                />
              </Affixed>
              <p className="mt-1 font-sans text-[12px] tabular-nums text-[color:var(--adm-ink-3)]">
                {priceEcho(p.price_cents, src.supplier_cost_cents ?? null, supplierName)}
              </p>
            </Section>

            {/* Divs, not labels: each is the panel's Select, which is a button, and a <label> around a button
                forwards its clicks twice. */}
            <Section title="Section" className="order-5 md:order-none" data-section="section">
              <div className="space-y-4">
                <Select
                  look="line"
                  ariaLabel="Section"
                  value={p.category as ShopCategory}
                  onChange={(v) =>
                    // A kind belongs to its section: moving the product to another section lets it go.
                    setP((prev) => ({ ...prev, category: v, ...(prev.kind && !kindsFor(v).includes(prev.kind as ShopKind) ? { kind: null } : {}) }))
                  }
                  options={CATEGORY_OPTIONS}
                  menuMinWidth={280}
                />
                <FieldOf id={`${draftId}-classification`} label="What it is">
                  {kindsFor(p.category).length > 0 ? (
                    // A section with kinds names the specific thing (Bracelet under Jewelry), and files it under
                    // the broad classification the installed apps know (lib/shop/kinds.ts).
                    <Select
                      look="line"
                      ariaLabelledBy={`${draftId}-classification`}
                      value={(isShopKind(p.kind) && SHOP_KINDS[p.kind].category === p.category ? p.kind : "") as ShopKind}
                      onChange={(v) => setP((prev) => ({ ...prev, kind: v, classification: SHOP_KINDS[v].classification }))}
                      options={kindOptions(p.category)}
                      menuMinWidth={300}
                    />
                  ) : (
                    <Select
                      look="line"
                      ariaLabelledBy={`${draftId}-classification`}
                      value={p.classification as ShopClassification}
                      onChange={(v) => setP((prev) => ({ ...prev, classification: v, ...(prev.kind ? { kind: null } : {}) }))}
                      options={CLASSIFICATION_OPTIONS}
                      menuMinWidth={300}
                    />
                  )}
                </FieldOf>
              </div>
            </Section>

            <Section
              title="Stock"
              // A product with types: its availability and count are each type's, set on its card.
              desc={hasTypes ? "Each type has its own, on its card" : undefined}
              className="order-6 md:order-none"
              data-section="stock"
            >
              <div className="space-y-4">
                {hasTypes ? null : (
                  <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-x-5">
                    <FieldOf id={`${draftId}-availability`} label="Availability">
                      <Select
                        look="line"
                        ariaLabelledBy={`${draftId}-availability`}
                        value={p.inventory_status as ShopInventoryStatus}
                        onChange={(v) => set("inventory_status", v)}
                        options={INVENTORY_OPTIONS}
                        menuMinWidth={280}
                      />
                    </FieldOf>
                    <Field label="On hand">
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        placeholder="Not counted"
                        value={p.quantity_available ?? ""}
                        onChange={(e) => set("quantity_available", e.target.value === "" ? null : Number(e.target.value))}
                        className={`${LINE} ${NO_SPIN} tabular-nums`}
                      />
                    </Field>
                  </div>
                )}
                <div>
                  <span className={LABEL}>Ships in</span>
                  <div className="flex items-center gap-2 font-sans text-[13px] text-[color:var(--adm-ink-3)]">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      aria-label="Ships in, at least (days)"
                      value={p.dispatch_min_days}
                      onChange={(e) => set("dispatch_min_days", Number(e.target.value) || 0)}
                      className={`${LINE_SHORT} ${NO_SPIN} w-14 text-center tabular-nums`}
                    />
                    <span>to</span>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      aria-label="Ships in, at most (days)"
                      value={p.dispatch_max_days}
                      onChange={(e) => set("dispatch_max_days", Number(e.target.value) || 0)}
                      className={`${LINE_SHORT} ${NO_SPIN} w-14 text-center tabular-nums`}
                    />
                    <span>days</span>
                  </div>
                </div>
              </div>
            </Section>

            {/* Sourcing: the supplier, what one costs, where it comes from. Never shown to a reader. */}
            <Section title="Sourcing" desc="Only you see this" className="order-10 md:order-none" data-section="sourcing">
              <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                <Field label="Supplier">
                  <input value={supplierName} onChange={(e) => setSupplierName(e.target.value)} className={LINE} />
                </Field>
                <Field label="SKU">
                  <input
                    value={src.supplier_sku ?? ""}
                    onChange={(e) => setSrc((s) => ({ ...s, supplier_sku: e.target.value || null }))}
                    className={LINE}
                    spellCheck={false}
                  />
                </Field>
                <Field label="Cost">
                  {/* In dollars, as the price beside it (it was asked in cents); kept in cents. */}
                  <Affixed before="$">
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      inputMode="decimal"
                      value={costDraft ?? (typeof costCents === "number" ? (costCents / 100).toFixed(2) : "")}
                      onChange={(e) => {
                        setCostDraft(e.target.value);
                        const cents = Math.round(Number(e.target.value) * 100);
                        setSrc((s) => ({ ...s, supplier_cost_cents: e.target.value === "" || !Number.isFinite(cents) ? null : Math.max(0, cents) }));
                      }}
                      onBlur={() => setCostDraft(null)}
                      className={BARE_INPUT}
                    />
                  </Affixed>
                </Field>
                <Field label="Lead time">
                  <Affixed after="days">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={src.lead_time_days ?? ""}
                      onChange={(e) => setSrc((s) => ({ ...s, lead_time_days: e.target.value === "" ? null : Number(e.target.value) }))}
                      className={BARE_INPUT}
                    />
                  </Affixed>
                </Field>
                <div className="col-span-2 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`${draftId}-supplier-url`} className={LABEL}>
                      Link
                    </label>
                    {src.supplier_url ? (
                      <a
                        href={src.supplier_url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="inline-flex min-h-11 items-center gap-1 font-sans text-[12px] font-medium text-[color:var(--adm-ink-2)] hover:text-[color:var(--adm-ink)] pointer-fine:min-h-0"
                      >
                        Open
                        <ArrowUpRight size={12} className="rtl:-scale-x-100" aria-hidden />
                      </a>
                    ) : null}
                  </div>
                  <input
                    id={`${draftId}-supplier-url`}
                    value={src.supplier_url ?? ""}
                    onChange={(e) => setSrc((s) => ({ ...s, supplier_url: e.target.value || null }))}
                    placeholder="https://"
                    spellCheck={false}
                    className={LINE}
                  />
                </div>
              </div>
              {/* What one sale makes, live as the price or the cost changes: one line of facts. */}
              <p className="mt-4 font-sans text-[13px] tabular-nums text-[color:var(--adm-ink-2)]" data-economics="">
                {econ ? (
                  <>
                    Profit <b className={`font-medium ${econ.tone}`}>{money(econ.profit)}</b> · ROI{" "}
                    <b className={`font-medium ${econ.tone}`}>{econ.roi.toFixed(0)}%</b> · Margin {econ.margin.toFixed(0)}%
                  </>
                ) : (
                  <span className="text-[color:var(--adm-ink-3)]">Add a cost to see the profit</span>
                )}
              </p>
              <div className="mt-2 flex flex-col">
                <label className="flex min-h-11 items-center gap-2.5 pointer-fine:min-h-8">
                  <input
                    type="checkbox"
                    className="hit-44"
                    checked={Boolean(src.resale_rights_confirmed)}
                    onChange={(e) => setSrc((s) => ({ ...s, resale_rights_confirmed: e.target.checked }))}
                  />
                  <span className="font-sans text-[13px] text-[color:var(--adm-ink-2)]">Resale rights confirmed</span>
                </label>
                <label className="flex min-h-11 items-center gap-2.5 pointer-fine:min-h-8">
                  <input
                    type="checkbox"
                    className="hit-44"
                    checked={Boolean(src.attribution_required)}
                    onChange={(e) => setSrc((s) => ({ ...s, attribution_required: e.target.checked }))}
                  />
                  <span className="font-sans text-[13px] text-[color:var(--adm-ink-2)]">Supplier asks for credit</span>
                </label>
              </div>
              <Field label="Notes" className="mt-3">
                <Grow
                  value={src.internal_notes ?? ""}
                  onChange={(e) => setSrc((s) => ({ ...s, internal_notes: e.target.value || null }))}
                  className={LINE}
                />
              </Field>
            </Section>
          </div>
        </div>
      )}

      {error ? <p className="mt-4 font-sans text-detail text-[color:var(--adm-critical)]">{error}</p> : null}

      {/* ── Save, when there is something to save ────────────────────────
          The admin's calm rule 7: it comes up from the foot once something changed (a new listing has nothing
          saved yet, so it is up from the start), sticky to the bottom of the sheet's own scroll area, so a change
          to the title is saved without scrolling past every field. Opaque, with a real top line, because fields
          scrolling under a see-through bar read as a fault. The negative margins cancel the dialog body's own
          padding (px-5 py-5, md:px-6 in Modal), so the bar spans its full width. */}
      {barShown && tool === null ? (
        <div
          data-save-bar=""
          className="sticky -bottom-5 -mx-5 mt-8 flex items-center gap-3 border-t px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:-mx-6 md:px-6"
          style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line)" }}
        >
          <button
            type="button"
            onClick={() => void save()}
            disabled={busy}
            className="rounded-pill bg-paper px-6 py-2.5 font-sans text-ui font-semibold text-night disabled:opacity-60 min-h-11 pointer-fine:min-h-0"
          >
            {busy ? "Saving…" : "Save product"}
          </button>
          {/* The price, spelled out next to the button that commits it: the last thing seen before saving is what the
              shop will charge. */}
          <span className="font-sans text-detail text-paper/45 tabular-nums">${(p.price_cents / 100).toFixed(2)}</span>
          {/* Where the work is, said plainly: an edit not saved yet, or a new listing kept on this device until Save
              puts it in the shop. A browser that refuses storage is said out loud, so nobody closes the tab trusting a
              draft that does not exist. */}
          <span className="ms-auto flex min-w-0 items-center gap-1 font-sans text-[12px] text-[color:var(--adm-ink-3)]">
            {kept === "failed" ? (
              <span className="text-[color:var(--adm-warn)]">This browser will not keep a draft. Save before closing.</span>
            ) : draftKind === "edit" ? (
              <span className="truncate">Not saved yet</span>
            ) : kept ? (
              <span className="truncate">
                Draft on this device, {new Date(kept.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
              </span>
            ) : null}
            <QuietButton onClick={draftKind === "edit" ? revert : discard}>Discard</QuietButton>
          </span>
        </div>
      ) : null}
    </div>
  );
}

/* ── Requests ──────────────────────────────────────────────────────────── */

export function RequestsPanel() {
  const [requests, setRequests] = useState<IconRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const load = () => setVersion((v) => v + 1);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let alive = true;
    async function run() {
      const r = await fetch("/api/admin/shop/requests", { cache: "no-store" });
      if (!alive) return;
      if (!r.ok) {
        setError("Couldn't load requests.");
        return;
      }
      const data = (await r.json()) as { requests: IconRequest[] };
      if (alive) setRequests(data.requests);
    }
    run();
    return () => {
      alive = false;
    };
  }, [version]);

  async function setStatus(id: string, status: string) {
    const r = await fetch("/api/admin/shop/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (r.ok) load();
  }

  const q = query.trim().toLowerCase();
  const visible = requests.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (!q) return true;
    return [r.subject, r.email, r.saint_slug, r.request_type, r.notes]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  return (
    <Card title="Icon requests" subtitle="Demand collection; answer by email">
      {error ? <p className="mb-3 font-sans text-detail text-[color:var(--adm-critical)]">{error}</p> : null}
      <FilterBar
        matched={visible.length}
        total={requests.length}
        noun="requests"
        onClear={
          q || statusFilter !== "all"
            ? () => {
                setQuery("");
                setStatusFilter("all");
              }
            : null
        }
      >
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search subject, email, notes…"
          className="w-full sm:w-72"
        />
        <FilterChips
          options={[
            { id: "all", label: "All", count: requests.length },
            ...REQUEST_STATUSES.map((s) => ({
              id: s,
              label: s,
              count: requests.filter((r) => r.status === s).length,
            })),
          ]}
          active={statusFilter}
          onChange={setStatusFilter}
        />
      </FilterBar>
      <DataTable<IconRequest>
        rows={visible}
        rowKey={(r) => r.id}
        empty={
          requests.length ? "No requests match these filters." : "No requests yet."
        }
        csvFilename="icon-requests.csv"
        columns={[
          {
            key: "subject",
            label: "Subject",
            render: (r) => (
              <div>
                <p className="font-medium text-paper">{r.subject}</p>
                <p className="font-sans text-eyebrow text-paper/40">
                  {r.request_type}
                  {r.preferred_size ? ` · ${r.preferred_size}` : ""}
                  {r.budget_band ? ` · ${r.budget_band}` : ""}
                  {r.notify_when_available ? " · notify" : ""}
                </p>
                {r.notes ? (
                  <p className="mt-1 max-w-[360px] font-sans text-eyebrow text-paper/55">
                    {r.notes}
                  </p>
                ) : null}
              </div>
            ),
            csv: (r) => r.subject,
          },
          {
            key: "email",
            label: "Contact",
            render: (r) => <Email value={r.email} fallback="(account)" />,
            csv: (r) => r.email ?? "",
          },
          {
            key: "created",
            label: "Received",
            render: (r) => new Date(r.created_at).toLocaleDateString(),
            csv: (r) => r.created_at,
          },
          {
            key: "status",
            label: "Status",
            render: (r) => (
              <Select
                size="sm"
                value={r.status}
                onChange={(v) => void setStatus(r.id, v)}
                ariaLabel={`Status for request ${r.subject}`}
                options={REQUEST_STATUSES.map((s) => ({ value: s, label: s }))}
              />
            ),
            csv: (r) => r.status,
          },
        ]}
      />
    </Card>
  );
}

/* ── Applications ──────────────────────────────────────────────────────── */

export function ApplicationsPanel() {
  const [apps, setApps] = useState<Application[]>([]);
  const [notes, setNotes] = useState<AppNote[]>([]);
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const load = () => setVersion((v) => v + 1);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let alive = true;
    async function run() {
      const r = await fetch("/api/admin/shop/applications", { cache: "no-store" });
      if (!alive) return;
      if (!r.ok) {
        setError("Couldn't load applications.");
        return;
      }
      const data = (await r.json()) as { applications: Application[]; notes: AppNote[] };
      if (!alive) return;
      setApps(data.applications);
      setNotes(data.notes);
    }
    run();
    return () => {
      alive = false;
    };
  }, [version]);

  async function patch(id: string, payload: { status?: string; note?: string }) {
    const r = await fetch("/api/admin/shop/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (r.ok) {
      setNoteDraft((d) => ({ ...d, [id]: "" }));
      load();
    }
  }

  const q = query.trim().toLowerCase();
  const visible = apps.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (!q) return true;
    return [
      a.proposed_store_name,
      a.legal_name,
      a.email,
      a.country,
      a.seller_type,
      a.seller_description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const appTone = (s: string) =>
    s === "approved" || s === "live"
      ? ("emerald" as const)
      : s === "declined" || s === "suspended"
        ? ("rose" as const)
        : s === "more_info_required"
          ? ("gold" as const)
          : ("neutral" as const);

  return (
    <Card
      title="Merchant applications"
      subtitle="Manual review only; approval never auto-creates a store"
    >
      {error ? <p className="mb-3 font-sans text-detail text-[color:var(--adm-critical)]">{error}</p> : null}
      <FilterBar
        matched={visible.length}
        total={apps.length}
        noun="applications"
        onClear={
          q || statusFilter !== "all"
            ? () => {
                setQuery("");
                setStatusFilter("all");
              }
            : null
        }
      >
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search store, name, email, country…"
          className="w-full sm:w-72"
        />
        <FilterChips
          options={[
            { id: "all", label: "All", count: apps.length },
            ...APPLICATION_STATUSES.map((s) => ({
              id: s,
              label: pretty(s),
              count: apps.filter((a) => a.status === s).length,
            })),
          ]}
          active={statusFilter}
          onChange={setStatusFilter}
        />
      </FilterBar>
      {apps.length === 0 ? (
        <p className="font-sans text-detail text-paper/50">No applications yet.</p>
      ) : visible.length === 0 ? (
        <p className="font-sans text-detail text-paper/50">
          No applications match these filters.
        </p>
      ) : (
        <ul className="space-y-4">
          {visible.map((a) => {
            const appNotes = notes.filter((n) => n.application_id === a.id);
            return (
              <li key={a.id} className="rounded-[var(--adm-radius)] border border-paper/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="flex flex-wrap items-center gap-2 font-medium text-paper">
                      {a.proposed_store_name}
                      <Pill tone={appTone(a.status)}>{pretty(a.status)}</Pill>
                      <span className="font-sans text-eyebrow text-paper/45">
                        {pretty(a.seller_type)} · {a.country}
                      </span>
                    </p>
                    <p className="font-sans text-eyebrow text-paper/50">
                      {a.legal_name} · <Email value={a.email} />
                      {a.phone ? ` · ${a.phone}` : ""}
                    </p>
                    {a.portfolio_url ? (
                      <a
                        href={a.portfolio_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-sans text-eyebrow text-gold-pale underline underline-offset-2"
                      >
                        {a.portfolio_url}
                      </a>
                    ) : null}
                  </div>
                  <Select
                    size="sm"
                    align="end"
                    value={a.status}
                    onChange={(v) => void patch(a.id, { status: v })}
                    ariaLabel={`Status for ${a.proposed_store_name}`}
                    options={APPLICATION_STATUSES.map((s) => ({ value: s, label: s.replace(/_/g, " ") }))}
                  />
                </div>
                {a.seller_description ? (
                  <p className="mt-2 font-sans text-detail text-paper/65">
                    {a.seller_description}
                  </p>
                ) : null}
                <p className="mt-1 font-sans text-eyebrow text-paper/45">
                  Methods: {a.product_methods.join(", ") || "n/a"} · Offers:{" "}
                  {a.fulfillment_offerings.join(", ") || "n/a"} · Applied{" "}
                  {new Date(a.created_at).toLocaleDateString()}
                </p>

                {appNotes.length > 0 ? (
                  <ul className="mt-3 space-y-1 border-t border-white/6 pt-3">
                    {appNotes.map((n) => (
                      <li key={n.id} className="font-sans text-eyebrow text-paper/55">
                        <span className="text-paper/35">
                          {new Date(n.created_at).toLocaleDateString()} ·{" "}
                          <Email value={n.admin_email} />:
                        </span>{" "}
                        {n.note}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="mt-3 flex gap-2">
                  <input
                    value={noteDraft[a.id] ?? ""}
                    onChange={(e) => setNoteDraft((d) => ({ ...d, [a.id]: e.target.value }))}
                    placeholder="Reviewer note (never shown to the applicant)"
                    className={field}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const note = (noteDraft[a.id] ?? "").trim();
                      if (note) void patch(a.id, { note });
                    }}
                    className="shrink-0 rounded-pill border border-paper/20 px-4 font-sans text-caption text-paper/70 hover:text-paper"
                  >
                    Add note
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/* ── Reviews ───────────────────────────────────────────────────────────── */
// Seed and remove REAL reviews on any product or store, skipping the buyer +
// delivered gates the public RPCs enforce. For testing how ratings render live.

type AdminReviewProduct = { slug: string; title: string } | null;
type AdminReviewStore = { slug: string; public_name: string } | null;

type AdminProductReview = {
  id: string;
  stars: number;
  body: string | null;
  created_at: string;
  display_name: string | null;
  location: string | null;
  anonymous: boolean;
  order_id: string | null;
  photo_urls?: string[] | null;
  product: AdminReviewProduct;
  store: AdminReviewStore;
};

type AdminStoreReview = {
  id: string;
  stars: number;
  body: string | null;
  created_at: string;
  display_name: string | null;
  location: string | null;
  anonymous: boolean;
  order_id: string | null;
  photo_urls?: string[] | null;
  store: AdminReviewStore;
};

type ReviewsData = {
  productReviews: AdminProductReview[];
  storeReviews: AdminStoreReview[];
  products: { id: string; slug: string; title: string }[];
  stores: { id: string; slug: string; public_name: string }[];
};

function starLabel(n: number): string {
  return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
}

export function ReviewsPanel() {
  const [data, setData] = useState<ReviewsData | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const load = () => setVersion((v) => v + 1);
  const [seeding, setSeeding] = useState(false);

  // Filters shared by both tables.
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("all");
  const [starsFilter, setStarsFilter] = useState("all");
  const [source, setSource] = useState("all");

  useEffect(() => {
    let alive = true;
    async function run() {
      const r = await fetch("/api/admin/shop/reviews", { cache: "no-store" });
      if (!alive) return;
      if (!r.ok) {
        setStatus("Couldn't load reviews (is the reviews v2 migration applied?).");
        return;
      }
      const d = (await r.json()) as ReviewsData;
      if (!alive) return;
      setData(d);
      setStatus(null);
    }
    run();
    return () => {
      alive = false;
    };
  }, [version]);

  async function remove(t: "product" | "store", id: string) {
    try {
      const res = await fetch("/api/admin/shop/reviews", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: t, id }),
      });
      if (res.ok) {
        invalidateShopCatalog();
        load();
      } else setStatus("Delete failed.");
    } catch {
      setStatus("Delete failed: network dropped. Try again.");
    }
  }

  const productReviews = data?.productReviews ?? [];
  const storeReviews = data?.storeReviews ?? [];

  const q = query.trim().toLowerCase();
  function passes(
    r: {
      stars: number;
      body: string | null;
      display_name: string | null;
      location: string | null;
      order_id: string | null;
    },
    name: string,
  ) {
    if (starsFilter !== "all" && r.stars !== Number(starsFilter)) return false;
    if (source === "verified" && !r.order_id) return false;
    if (source === "seeded" && r.order_id) return false;
    if (!q) return true;
    return [name, r.display_name, r.location, r.body]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q);
  }
  const visibleProduct = productReviews.filter((r) =>
    passes(r, r.product?.title ?? ""),
  );
  const visibleStore = storeReviews.filter((r) =>
    passes(r, r.store?.public_name ?? ""),
  );
  const matched =
    (scope === "stores" ? 0 : visibleProduct.length) +
    (scope === "products" ? 0 : visibleStore.length);
  const total = productReviews.length + storeReviews.length;
  const filtersActive =
    q !== "" || scope !== "all" || starsFilter !== "all" || source !== "all";

  const avgOf = (rows: { stars: number }[]) =>
    rows.length ? rows.reduce((sum, r) => sum + r.stars, 0) / rows.length : null;
  const avgProduct = avgOf(productReviews);
  const avgStore = avgOf(storeReviews);
  const verified =
    productReviews.filter((r) => r.order_id).length +
    storeReviews.filter((r) => r.order_id).length;
  const seeded = total - verified;

  const sourcePill = (orderId: string | null) =>
    orderId ? <Pill tone="emerald">verified</Pill> : <Pill tone="gold">seeded</Pill>;

  const sectionHeading =
    "mb-1 font-sans text-detail font-medium text-[color:var(--adm-ink-3)]";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Metric
          label="Product reviews"
          value={String(productReviews.length)}
          hint={avgProduct != null ? `${avgProduct.toFixed(1)} ★ average` : undefined}
        />
        <Metric
          label="Store reviews"
          value={String(storeReviews.length)}
          hint={avgStore != null ? `${avgStore.toFixed(1)} ★ average` : undefined}
        />
        <Metric
          label="Verified"
          value={String(verified)}
          tone={verified > 0 ? "text-[color:var(--adm-good)]" : undefined}
          hint="tied to a real order"
        />
        <Metric
          label="Seeded"
          value={String(seeded)}
          tone={seeded > 0 ? "text-gold-pale" : undefined}
          hint="admin-created"
        />
      </div>

      <Card
        title="Reviews"
        subtitle="Everything currently live on products and stores"
        action={
          <ToolbarButton variant="primary" onClick={() => setSeeding(true)}>
            Seed test review
          </ToolbarButton>
        }
      >
        {status ? (
          <p className="mb-3 font-sans text-detail text-[color:var(--adm-critical)]">{status}</p>
        ) : null}
        <FilterBar
          matched={matched}
          total={total}
          noun="reviews"
          onClear={
            filtersActive
              ? () => {
                  setQuery("");
                  setScope("all");
                  setStarsFilter("all");
                  setSource("all");
                }
              : null
          }
        >
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search product, store, reviewer, text…"
            className="w-full sm:w-72"
          />
          <FilterChips
            options={[
              { id: "all", label: "All", count: total },
              { id: "products", label: "Products", count: productReviews.length },
              { id: "stores", label: "Stores", count: storeReviews.length },
            ]}
            active={scope}
            onChange={setScope}
          />
          <FilterSelect
            label="Rating"
            value={starsFilter}
            onChange={setStarsFilter}
            options={[
              ["all", "All"],
              ["5", "5 stars"],
              ["4", "4 stars"],
              ["3", "3 stars"],
              ["2", "2 stars"],
              ["1", "1 star"],
            ]}
          />
          <FilterSelect
            label="Source"
            value={source}
            onChange={setSource}
            options={[
              ["all", "All"],
              ["verified", "Verified purchase"],
              ["seeded", "Seeded"],
            ]}
          />
        </FilterBar>

        {scope !== "stores" ? (
          <div className="mt-4">
            <p className={sectionHeading}>Product reviews</p>
            <DataTable<AdminProductReview>
              rows={visibleProduct}
              rowKey={(r) => r.id}
              csvFilename="product-reviews.csv"
              empty={
                productReviews.length
                  ? "No product reviews match these filters."
                  : "No product reviews yet."
              }
              columns={[
                {
                  key: "product",
                  label: "Product",
                  render: (r) => (
                    <span className="text-paper/85">{r.product?.title ?? "—"}</span>
                  ),
                  csv: (r) => r.product?.title ?? "",
                },
                {
                  key: "stars",
                  label: "Rating",
                  render: (r) => (
                    <span className="text-gold-pale">{starLabel(r.stars)}</span>
                  ),
                  csv: (r) => r.stars,
                },
                {
                  key: "who",
                  label: "Reviewer",
                  render: (r) => (
                    <span>
                      <span className="block text-paper/85">
                        {r.anonymous ? "Anonymous" : r.display_name || "—"}
                      </span>
                      {r.location && !r.anonymous ? (
                        <span className="block font-sans text-eyebrow text-paper/40">
                          {r.location}
                        </span>
                      ) : null}
                    </span>
                  ),
                  csv: (r) => (r.anonymous ? "Anonymous" : r.display_name || ""),
                },
                {
                  key: "body",
                  label: "Review",
                  render: (r) => (
                    <span>
                      <span className="line-clamp-2 text-paper/70">{r.body || "—"}</span>
                      {r.photo_urls && r.photo_urls.length > 0 ? (
                        <span className="mt-0.5 block font-sans text-eyebrow text-paper/40">
                          {r.photo_urls.length === 1
                            ? "1 photo"
                            : `${r.photo_urls.length} photos`}
                        </span>
                      ) : null}
                    </span>
                  ),
                  csv: (r) => r.body ?? "",
                },
                {
                  key: "source",
                  label: "Source",
                  render: (r) => sourcePill(r.order_id),
                  csv: (r) => (r.order_id ? "verified" : "seeded"),
                },
                {
                  key: "posted",
                  label: "Posted",
                  render: (r) => new Date(r.created_at).toLocaleDateString(),
                  csv: (r) => r.created_at,
                },
                {
                  key: "actions",
                  label: "",
                  align: "right",
                  render: (r) => (
                    <ToolbarButton
                      variant="danger"
                      onClick={() => void remove("product", r.id)}
                    >
                      Delete
                    </ToolbarButton>
                  ),
                },
              ]}
            />
          </div>
        ) : null}

        {scope !== "products" ? (
          <div className="mt-6">
            <p className={sectionHeading}>Store reviews</p>
            <DataTable<AdminStoreReview>
              rows={visibleStore}
              rowKey={(r) => r.id}
              csvFilename="store-reviews.csv"
              empty={
                storeReviews.length
                  ? "No store reviews match these filters."
                  : "No store reviews yet."
              }
              columns={[
                {
                  key: "store",
                  label: "Store",
                  render: (r) => (
                    <span className="text-paper/85">
                      {r.store?.public_name ?? "—"}
                    </span>
                  ),
                  csv: (r) => r.store?.public_name ?? "",
                },
                {
                  key: "stars",
                  label: "Rating",
                  render: (r) => (
                    <span className="text-gold-pale">{starLabel(r.stars)}</span>
                  ),
                  csv: (r) => r.stars,
                },
                {
                  key: "who",
                  label: "Reviewer",
                  render: (r) => (
                    <span>
                      <span className="block text-paper/85">
                        {r.anonymous ? "Anonymous" : r.display_name || "—"}
                      </span>
                      {r.location && !r.anonymous ? (
                        <span className="block font-sans text-eyebrow text-paper/40">
                          {r.location}
                        </span>
                      ) : null}
                    </span>
                  ),
                  csv: (r) => (r.anonymous ? "Anonymous" : r.display_name || ""),
                },
                {
                  key: "body",
                  label: "Review",
                  render: (r) => (
                    <span>
                      <span className="line-clamp-2 text-paper/70">{r.body || "—"}</span>
                      {r.photo_urls && r.photo_urls.length > 0 ? (
                        <span className="mt-0.5 block font-sans text-eyebrow text-paper/40">
                          {r.photo_urls.length === 1
                            ? "1 photo"
                            : `${r.photo_urls.length} photos`}
                        </span>
                      ) : null}
                    </span>
                  ),
                  csv: (r) => r.body ?? "",
                },
                {
                  key: "source",
                  label: "Source",
                  render: (r) => sourcePill(r.order_id),
                  csv: (r) => (r.order_id ? "verified" : "seeded"),
                },
                {
                  key: "posted",
                  label: "Posted",
                  render: (r) => new Date(r.created_at).toLocaleDateString(),
                  csv: (r) => r.created_at,
                },
                {
                  key: "actions",
                  label: "",
                  align: "right",
                  render: (r) => (
                    <ToolbarButton
                      variant="danger"
                      onClick={() => void remove("store", r.id)}
                    >
                      Delete
                    </ToolbarButton>
                  ),
                },
              ]}
            />
          </div>
        ) : null}
      </Card>

      {seeding ? (
        <SeedReviewSheet
          data={data}
          onClose={() => setSeeding(false)}
          onSaved={() => {
            setSeeding(false);
            load();
          }}
        />
      ) : null}
    </div>
  );
}

/* ── Seed review sheet ─────────────────────────────────────────────────────
 * The seed form used to sit permanently at the top of the panel, pushing the
 * actual reviews below the fold. It is an occasional testing tool, so it now
 * lives behind a button in a dialog. */
function SeedReviewSheet({
  data,
  onClose,
  onSaved,
}: {
  data: ReviewsData | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [target, setTarget] = useState<"product" | "store">("product");
  const [productId, setProductId] = useState(data?.products[0]?.id ?? "");
  const [storeId, setStoreId] = useState(data?.stores[0]?.id ?? "");
  const [stars, setStars] = useState(5);
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [date, setDate] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addPhoto(file: File) {
    setUploading(true);
    setError(null);
    // try/finally: a thrown fetch (flaky network) must never strand the
    // dialog on "Uploading…" with no error — that is exactly how a seed
    // ends up saved without its photo.
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/shop/media", { method: "POST", body: form });
      const d = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (res.ok && d.url) setPhotos((p) => [...p, d.url as string]);
      else setError(d.error ?? `Upload failed (${res.status}). Try again.`);
    } catch {
      setError("Upload failed: network dropped. Try again.");
    } finally {
      setUploading(false);
    }
  }

  async function seed() {
    setBusy(true);
    setError(null);
    try {
      const common = {
        stars,
        body: body.trim() || null,
        displayName: name.trim() || null,
        location: location.trim() || null,
        anonymous,
        createdAt: date || null,
        photoUrls: photos,
      };
      const payload =
        target === "product"
          ? { target, productId, ...common }
          : { target, storeId, ...common };
      const res = await fetch("/api/admin/shop/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        invalidateShopCatalog();
        onSaved();
      } else {
        const e = (await res.json().catch(() => ({}))) as { error?: string };
        setError(e.error ?? `Couldn't save the review (${res.status}).`);
      }
    } catch {
      setError("Couldn't save: network dropped. Your fields are still here; try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title="Seed a test review"
      subtitle="A real review, skipping the buyer + delivered gate. It shows live immediately."
      onClose={onClose}
    >
      {error ? (
        <p className="mb-3 font-sans text-detail text-[color:var(--adm-critical)]">{error}</p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="block">
          <span className={labelCls}>Target</span>
          <Select
            ariaLabel="Target"
            value={target}
            onChange={setTarget}
            options={[
              { value: "product", label: "A product" },
              { value: "store", label: "A store" },
            ]}
          />
        </div>
        {target === "product" ? (
          <div className="block">
            <span className={labelCls}>Product</span>
            {/* Searchable once the catalogue passes ten, which it has. */}
            <Select
              ariaLabel="Product"
              value={productId}
              onChange={setProductId}
              options={(data?.products ?? []).map((p) => ({ value: p.id, label: p.title, hint: p.slug }))}
            />
          </div>
        ) : (
          <div className="block">
            <span className={labelCls}>Store</span>
            <Select
              ariaLabel="Store"
              value={storeId}
              onChange={setStoreId}
              options={(data?.stores ?? []).map((s) => ({ value: s.id, label: s.public_name }))}
            />
          </div>
        )}
        <div className="block">
          <span className={labelCls}>Stars</span>
          <Select
            ariaLabel="Stars"
            value={String(stars)}
            onChange={(v) => setStars(Number(v))}
            options={[5, 4, 3, 2, 1].map((n) => ({
              value: String(n),
              label: `${n} ${n === 1 ? "star" : "stars"}`,
              icon: <span className="text-gold-pale">{starLabel(n)}</span>,
            }))}
          />
        </div>
        <label className="block">
          <span className={labelCls}>Review date (blank = today)</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={new Date().toISOString().slice(0, 10)}
            className={field}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Display name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={anonymous}
            maxLength={80}
            placeholder="e.g. Markos V."
            className={field + (anonymous ? " opacity-50" : "")}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Location</span>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={anonymous}
            maxLength={80}
            placeholder="e.g. Chicago, IL"
            className={field + (anonymous ? " opacity-50" : "")}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className={labelCls}>Review body (optional)</span>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
            maxLength={4000}
            placeholder="What the reviewer wrote"
            className={field}
          />
        </label>
        <div className="sm:col-span-2">
          <span className={labelCls}>Photos (optional)</span>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {photos.map((u, i) => (
              <span
                key={`${u}-${i}`}
                className="relative h-16 w-16 overflow-hidden rounded-[var(--adm-radius-sm)] border border-white/10 bg-night"
              >
                <Image src={u} alt="" fill sizes="64px" unoptimized className="object-cover" />
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                  className="absolute right-0.5 top-0.5 rounded-full bg-night/80 px-1 font-sans text-eyebrow text-paper/80 hover:text-[color:var(--adm-critical)]"
                >
                  ✕
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => photoRef.current?.click()}
              disabled={uploading || photos.length >= 12}
              className="rounded-pill border adm-outline bg-[var(--adm-control)] px-3 py-1.5 font-sans text-caption font-semibold text-gold-pale disabled:opacity-50 min-h-11 pointer-fine:min-h-0"
            >
              {uploading ? "Uploading…" : "Add photo"}
            </button>
            <input
              ref={photoRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="hidden"
              onChange={(e) => {
                // One after another; addPhoto appends with a functional
                // update, so every photo lands.
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                void (async () => {
                  for (const f of files) await addPhoto(f);
                })();
              }}
            />
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={anonymous}
            onChange={(e) => setAnonymous(e.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          <span className="font-sans text-detail text-paper/75">
            Post anonymously
          </span>
        </label>
        <button
          type="button"
          onClick={() => void seed()}
          disabled={busy || uploading}
          title={uploading ? "Wait for the photo upload to finish" : undefined}
          className="rounded-pill border adm-outline bg-[var(--adm-control)] px-4 py-1.5 font-sans text-caption font-semibold text-gold-pale disabled:opacity-50 min-h-11 pointer-fine:min-h-0"
        >
          {busy ? "Saving…" : uploading ? "Photo uploading…" : "Add review"}
        </button>
      </div>
    </Modal>
  );
}

/** One thing the catalogue check found: a dot in its weight's colour, the pieces, and what it is. */
function IssueLine({ issue }: { issue: ReturnType<typeof findShopIssues>[number] }) {
  const tone = issue.severity === "error" ? "var(--adm-bad)" : issue.severity === "warning" ? "var(--adm-warn)" : "var(--adm-ink-3)";
  return (
    <li className="flex items-baseline gap-2 font-sans text-caption text-paper/75">
      <span aria-hidden className="inline-block h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full" style={{ background: tone }} />
      <span>
        <span className="font-medium text-paper">{issue.slugs.join(" + ")}</span> {issue.detail}
      </span>
    </li>
  );
}
