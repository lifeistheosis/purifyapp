/**
 * Public shapes for the shop. These mirror the PUBLIC columns of the
 * shop_ tables only — supplier/sourcing data and reviewer notes have no
 * types here on purpose: they must never cross into client code. Admin
 * routes type their own payloads locally.
 */

export type ShopCategory =
  | "christ"
  | "theotokos"
  | "saints"
  | "feasts"
  | "prayer_corner"
  | "crosses"
  | "sets"
  // The shop outgrew icons: a beanie was filed under Crosses and a ring under
  // Sets because there was nowhere else to put them, and the product page
  // then offered them as "Related icons". 20260918000000_shop_growth.sql widens the
  // CHECK to match.
  | "prayer_ropes"
  | "incense"
  | "jewelry"
  | "apparel"
  | "flags"
  | "home_decor"
  | "books";

export type ShopClassification =
  | "printed_mounted"
  | "standard_reproduction"
  | "laminated"
  | "wooden"
  | "hand_finished_reproduction"
  // Non-icon devotional goods (dropshipped): prayer ropes, incense, beads,
  // metal crosses on a chain, woven textiles (prostration mats).
  | "prayer_rope"
  | "incense"
  | "beaded"
  | "cross"
  | "textile"
  // What the thing physically is, for the goods that are not icons at all.
  | "apparel"
  | "jewelry"
  | "flag"
  | "home_decor"
  | "candle"
  | "book";

export type ShopInventoryStatus =
  | "ready_to_ship"
  | "special_order"
  | "coming_soon"
  | "out_of_stock";

export type ShopFulfillmentType =
  | "eikon_two_stage"
  | "seller_fulfilled"
  | "supplier_direct"
  | "purify_fulfilled"
  | "made_to_order"
  | "custom_commission";

export type ShopSubjectType =
  | "saint"
  | "christ"
  | "theotokos"
  | "feast"
  | "event"
  | "council";

export type ShopStore = {
  id: string;
  slug: string;
  public_name: string;
  tagline: string | null;
  description: string | null;
  ownership_disclosure: string;
  operational_disclosure: string | null;
  logo_url: string | null;
  banner_url: string | null;
  support_email: string | null;
  shipping_origin: string | null;
  shipping_policy_md: string | null;
  return_policy_md: string | null;
  status: "draft" | "live" | "paused" | "closed";
  // Denormalized store-level review counters (reviews of the store itself, not
  // of its products). store_rating_total is the sum of stars; the average is
  // store_rating_total / store_review_count. Carried by the catalog `select *`.
  store_review_count?: number;
  store_rating_total?: number;
};

export type ShopProductMedia = {
  id: string;
  media_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
  /**
   * The value of one of the product's choices this photo shows ({"Style": "Silver"}), or null for every type (his
   * word, 2026-12-17: "allow me to assign certain photo to a certain style"). Read apart from the photo, with the
   * types (lib/shop/catalog.ts), so it is absent where a product has no types.
   */
  option_value?: Record<string, string> | null;
};

export type ShopProductSubject = {
  subject_type: ShopSubjectType;
  subject_slug: string;
};

export type ShopProduct = {
  id: string;
  store_id: string;
  seller_id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description_md: string | null;
  price_cents: number;
  currency: string;
  category: ShopCategory;
  classification: ShopClassification;
  /** The specific thing under its section (lib/shop/kinds.ts); absent until its SQL has run. */
  kind?: string | null;
  fulfillment_type: ShopFulfillmentType;
  inventory_status: ShopInventoryStatus;
  quantity_available: number | null;
  dispatch_min_days: number;
  dispatch_max_days: number;
  materials: string | null;
  dimensions: string | null;
  production_method: string | null;
  maker_name: string | null;
  country_of_origin: string | null;
  image_is_representative: boolean;
  /**
   * The listing's video in our own storage (docs/plans/v2.1/listing-video.md), or null. Optional: a
   * catalog answer from before its SQL ran has no such field.
   */
  video_url?: string | null;
  status: "draft" | "published" | "paused" | "archived";
  created_at: string;
};

/**
 * A product's choice and its values, in their order ("Color": "Light Grey", "Dark Brown"). The shop's variants
 * (his word, 2026-12-15: "variants is going to be a same product but different type. (i.e colors, size, laminated
 * etc)"; docs/plans/v2.1/shop-variants.md).
 */
export type ShopProductOption = { name: string; values: string[] };

/** One type of a product: one value of each of its choices, with its own price, stock, picture and SKU. */
export type ShopProductVariant = {
  id: string;
  /** Its value for each of the product's choices ({ "Color": "Light Grey" }). */
  options: Record<string, string>;
  /** Its name as shown after the product's ("Light Grey", "8 x 10 in · Laminated"). */
  label: string;
  /** Its own price, or null for the product's. */
  price_cents: number | null;
  /** A bundle's retail, its items' own prices together, shown struck through; absent before its SQL has run. */
  compare_at_cents?: number | null;
  inventory_status: ShopInventoryStatus;
  quantity_available: number | null;
  sku: string | null;
  /** Its picture: one of the product's own photos (ShopProductMedia.id), or null. */
  media_id: string | null;
  /** The main type: what a buyer gets who names none (the 1.9 and 2.0 apps), at the product's own price. */
  is_default: boolean;
  position: number;
};

/** Product joined with its media, subjects, and selling store. */
export type ShopProductFull = ShopProduct & {
  /** Its choices, in order; absent or empty for a product of one type (and in answers from before its SQL). */
  options?: ShopProductOption[] | null;
  /** Its types, in order; absent or empty for a product of one type. */
  variants?: ShopProductVariant[];
  media: ShopProductMedia[];
  subjects: ShopProductSubject[];
  store: Pick<ShopStore, "slug" | "public_name" | "ownership_disclosure">;
  // Denormalized rating + sales counters (Phase C), carried by the catalog
  // `select *`. rating_total is the sum of stars; the average is
  // rating_total / review_count (computed in the UI, exact for store rollups).
  units_sold?: number;
  /**
   * Real sales made off the site, kept by the admin (2.0,
   * app/api/admin/shop/products/sold-elsewhere/route.ts). The public catalog
   * adds it to units_sold and leaves it out (lib/shop/catalog.ts); the admin
   * reads the two apart.
   */
  sold_elsewhere?: number;
  review_count?: number;
  rating_total?: number;
};

// Response shapes for the public catalog read APIs (app/api/shop/catalog/*).
// The native shell fetches these live from purifyapp.net; keeping the shapes
// here lets the client components type the JSON without re-declaring it.
export type ShopHomeData = {
  featured: ShopProductFull[];
  readyToShip: ShopProductFull[];
  recent: ShopProductFull[];
  /** Every live store, oldest first. */
  stores: ShopStore[];
  /**
   * The first live store, which is EIKON today by age.
   *
   * Kept for ONE release. A native shell running the previous bundle reads
   * this field, and dropping it would blank that card mid-upgrade for anyone
   * who has not updated. `stores` is what the current client renders; delete
   * this once the store count in the wild is what you expect.
   */
  eikon: ShopStore | null;
  /**
   * Published products per category. Optional: an older API has no such
   * field, and the home then shows every category chip as it always did.
   */
  categories?: Partial<Record<ShopCategory, number>>;
};

/** A subject chip, resolved server-side so the saints/history registries stay
 *  out of the shop client bundle. `href` links into Purify's own content. */
export type ShopSubjectChip = { label: string; href: string | null };

/** "From the Purify library" saint card, resolved server-side. */
export type ShopSaintCard = {
  name: string;
  slug: string;
  shortBio: string;
} | null;

export type ShopProductDetail = {
  product: ShopProductFull;
  related: ShopProductFull[];
  chips: ShopSubjectChip[];
  saint: ShopSaintCard;
  // The selling store's policies, for the product page's shipping/returns block.
  storeShippingMd: string | null;
  storeReturnMd: string | null;
};

export type ShopStoreData = {
  store: ShopStore;
  products: ShopProductFull[];
  /**
   * True when this body came from the owner's own preview rather than the
   * public read, so the page can say the storefront is not public yet and
   * that the drafts shown are invisible to buyers.
   */
  preview?: boolean;
};

/** Public shop configuration the client can't derive from server-only env:
 *  whether checkout is live and the flat shipping rate for non-Plus buyers. */
export type ShopConfig = {
  checkoutEnabled: boolean;
  flatShippingCents: number;
  /** Orders at or over this ship free. Null (or absent, from an older API) is off. */
  freeShippingThresholdCents?: number | null;
  /** Whether product pages show "N other people have this in their cart". */
  showCartDemand?: boolean;
  /**
   * The standing offers (lib/shop/promotions.ts). Absent, from an older API,
   * means none: that server's checkout does not give them either.
   */
  promotions?: {
    setPercent: number | null;
    /** `steps`, from 1.8: higher steps, more pieces and more off. */
    multiBuy: { minItems: number; percent: number; steps?: { minItems: number; percent: number }[] | null } | null;
  };
};

/** /api/shop/cart/insights, per viewer. */
export type ShopCartInsights = {
  /** Other shoppers holding each asked-about slug. Absent slug means not asked. */
  demand: Record<string, number>;
  /** Deals live on the caller's own cart, by slug. */
  deals: Record<
    string,
    { percent: number; unitCents: number; listCents: number; discountCents: number; endsAt: number }
  >;
  /** The server's clock, so a countdown is not at the mercy of the device's. */
  now: number;
};

/** A public review row (reviewer identity is not exposed; every review is a
 *  verified purchase, shown as such). */
export type ShopReview = {
  id: string;
  stars: number;
  body: string | null;
  created_at: string;
  // Reviewer identity. Null display_name / location render as "Anonymous" / "?"
  // (either because the reviewer chose anonymous, or left the field blank).
  display_name: string | null;
  location: string | null;
  anonymous: boolean;
  // Optional until the 20260722000100_shop_review_seeds_photos migration is
  // applied; the API falls back to [] when the column is absent.
  photo_urls?: string[] | null;
  // The delivered order this review came from, or null for an operator seed.
  // The "Verified buyer" badge is gated on this being non-null: only a review
  // with a real purchase behind it may claim one.
  order_id?: string | null;
};

export type ShopReviewsData = {
  reviews: ShopReview[];
  reviewCount: number;
  avgStars: number | null;
};

/** A public store-level review row (a review of the store itself, e.g. EIKON).
 *  Same shape as ShopReview.
 *
 *  This used to say "every one is from a buyer with a delivered order from
 *  the store". That was not true: the admin seeding route inserts rows with
 *  `order_id` null, bypassing the delivered-order gate, and the badge was
 *  rendered unconditionally on top of that assumption. */
export type ShopStoreReview = {
  id: string;
  stars: number;
  body: string | null;
  created_at: string;
  display_name: string | null;
  location: string | null;
  anonymous: boolean;
  photo_urls?: string[] | null;
  // The delivered order this review came from, or null for an operator seed.
  // The "Verified buyer" badge is gated on this being non-null: only a review
  // with a real purchase behind it may claim one.
  order_id?: string | null;
};

export type ShopStoreReviewsData = {
  reviews: ShopStoreReview[];
  reviewCount: number;
  avgStars: number | null;
};

export type ShopIconRequestStatus =
  | "new"
  | "reviewing"
  | "sourced"
  | "contacted"
  | "closed";

export type ShopBudgetBand =
  | "under_50"
  | "50_100"
  | "100_250"
  | "250_500"
  | "500_plus"
  | "unsure";

export type ShopIconRequest = {
  id: string;
  subject: string;
  saint_slug: string | null;
  request_type: "ready_made" | "custom" | "either";
  preferred_size: string | null;
  product_preference: string | null;
  budget_band: ShopBudgetBand | null;
  desired_date: string | null;
  notes: string | null;
  notify_when_available: boolean;
  status: ShopIconRequestStatus;
  created_at: string;
};

export type ShopApplicationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "more_info_required"
  | "approved"
  | "store_setup"
  | "live"
  | "declined"
  | "suspended";

export type ShopMerchantApplication = {
  id: string;
  proposed_store_name: string;
  seller_type: "independent_iconographer" | "monastery" | "workshop" | "retailer";
  legal_name: string;
  email: string;
  phone: string | null;
  country: string;
  shipping_origin: string | null;
  portfolio_url: string | null;
  product_methods: string[];
  fulfillment_offerings: string[];
  processing_time: string | null;
  countries_served: string | null;
  return_policy: string | null;
  rights_declaration: boolean;
  seller_description: string | null;
  agreed_standards: boolean;
  status: ShopApplicationStatus;
  created_at: string;
  updated_at: string;
};

/** Internal fulfillment pipeline; buyers never see these raw values. */
export type ShopFulfillmentStatus =
  | "pending"
  | "supplier_order_needed"
  | "supplier_order_placed"
  | "inbound_to_eikon"
  | "received_for_inspection"
  | "packaged"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type ShopOrder = {
  id: string;
  items_total_cents: number;
  shipping_cents: number;
  tax_cents: number;
  total_cents: number;
  currency: string;
  payment_status: "pending" | "paid" | "refunded" | "cancelled";
  fulfillment_status: ShopFulfillmentStatus;
  outbound_tracking: string | null;
  created_at: string;
  items: { title: string; unit_price_cents: number; quantity: number }[];
};

/** The seller's view of an order adds what fulfillment needs. */
export type ShopSellerOrder = ShopOrder & {
  email: string | null;
  shipping_address: unknown;
  updated_at: string;
  items: {
    product_id: string | null;
    title: string;
    unit_price_cents: number;
    quantity: number;
  }[];
};

export type ShopSeller = {
  id: string;
  seller_type:
    | "purify_owned"
    | "independent_iconographer"
    | "monastery"
    | "workshop"
    | "retailer";
  public_name: string;
  status: "active" | "suspended" | "closed";
  verification_status: "unverified" | "verified" | "purify_operated";
};

export type ShopConversation = {
  id: string;
  store_id: string;
  seller_id: string;
  buyer_user_id: string;
  order_id: string | null;
  product_id: string | null;
  subject: string;
  status: "open" | "closed";
  buyer_last_read_at: string | null;
  seller_last_read_at: string | null;
  last_message_at: string;
  created_at: string;
};

export type ShopMessage = {
  id: string;
  conversation_id: string;
  sender: "buyer" | "seller";
  body: string;
  created_at: string;
  /** Optional single reaction emoji (double-tap to heart). Absent until
   * the 20260718 migration is applied. */
  reaction?: string | null;
};

export type ShopRefundReason =
  | "damaged"
  | "not_as_described"
  | "never_arrived"
  | "wrong_item"
  | "change_of_mind"
  | "other";

export type ShopRefundStatus =
  | "requested"
  | "approved"
  | "declined"
  | "processed"
  | "cancelled";

export type ShopRefundRequest = {
  id: string;
  order_id: string;
  reason: ShopRefundReason;
  details: string | null;
  amount_cents: number | null;
  status: ShopRefundStatus;
  resolution_note: string | null;
  decided_at: string | null;
  processed_at: string | null;
  created_at: string;
};
