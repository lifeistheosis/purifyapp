import { z } from "zod";

import { MILESTONES } from "@/lib/ab/milestones";
import { isAbArm, readsMilestone } from "@/lib/ab/tests";
import { APP_VERSION, BIBLE_ID, PLAN_ID } from "@/lib/analytics/featureCounting";
import { BOUGHT_PLANS, LOCKS } from "@/lib/analytics/lockCounting";
import {
  ACCOUNT_PLACES,
  ACT_DAYS,
  CARD_DID,
  FIRST_ACTS,
  PLUS_STEPS,
  PRICING_PLANS,
  REMINDER_PLACES,
  STEP_DID,
  TODAY_CARDS,
} from "@/lib/analytics/moreCounting";
import { OPEN_SPANS } from "@/lib/analytics/screenCounting";
import { SCREENS } from "@/lib/analytics/screens";
import { cleanTag } from "@/lib/analytics/tag";
import {
  COUNT_PLATFORMS,
  COUNT_QUESTIONS,
  COUNT_ROUTES,
  ONBOARDING_STEPS,
  isCountAnswer,
} from "@/lib/onboarding/counting";
import { BACKGROUNDS, DAY_ONE_KEYS, INTENTS, LEVELS } from "@/lib/onboarding/space";
import { CATEGORY_LABELS, CLASSIFICATION_LABELS } from "@/lib/shop/format";
import type { ShopCategory, ShopClassification } from "@/lib/shop/types";

// Central registry for request-body schemas. One per route. Keeps validation
// logic out of route handlers and reusable from tests.

/**
 * The listing vocabulary, read off the label table the FORM renders from
 * rather than retyped beside it. Retyping is how the seller listing schema
 * came to accept five classifications while the form offered ten.
 *
 * z.enum needs a non-empty tuple, hence the assertion; CLASSIFICATION_LABELS
 * is a Record over the full union, so it can never actually be empty.
 */
export const SHOP_CATEGORIES = Object.keys(CATEGORY_LABELS) as [ShopCategory, ...ShopCategory[]];

export const SHOP_CLASSIFICATIONS = Object.keys(CLASSIFICATION_LABELS) as [
  ShopClassification,
  ...ShopClassification[],
];

/** /api/track POST body. */
export const trackSchema = z.object({
  // 16–64 chars, URL-safe alphabet. UUID + a few extras.
  sessionId: z
    .string()
    .min(16)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/, "sessionId must be url-safe"),
  // Site-relative paths only. Reject newline / null / parent-segment / scheme.
  path: z
    .string()
    .min(1)
    .max(512)
    .startsWith("/", "path must start with /")
    .refine(
      (s) => !/[\r\n\0]/.test(s) && !s.includes("..") && !s.startsWith("//"),
      "path contains forbidden characters",
    ),
  referrer: z.string().max(512).optional().nullable(),
  // The link tag the page read off its address (lib/analytics/tag.ts), and
  // whether the page is inside the Windows app. Both are loose here on
  // purpose: a word the route does not know is dropped by the route, where a
  // strict rule here would refuse the whole page view with it.
  tag: z.string().max(64).optional().nullable(),
  app: z.string().max(16).optional().nullable(),
});

/** /api/shop/cart/sync POST body — a client-generated cart token plus the
 * cart snapshot. Analytics/recovery only; never trusted for money. */
export const cartSyncSchema = z.object({
  cartToken: z.string().uuid(),
  items: z
    .array(
      z.object({
        slug: z.string().min(1).max(200),
        title: z.string().max(200).optional().default(""),
        quantity: z.number().int().min(1).max(10),
        unitPriceCents: z.number().int().min(0).max(10_000_000),
      }),
    )
    .max(50),
  subtotalCents: z.number().int().min(0).max(100_000_000),
  currency: z.string().max(8).optional().nullable(),
});

/** CSP report body (browsers send "application/csp-report" with this shape). */
export const cspReportSchema = z.object({
  "csp-report": z
    .object({
      "document-uri": z.string().max(2048).optional(),
      referrer: z.string().max(2048).optional(),
      "violated-directive": z.string().max(256).optional(),
      "effective-directive": z.string().max(256).optional(),
      "blocked-uri": z.string().max(2048).optional(),
      "source-file": z.string().max(2048).optional(),
      "line-number": z.number().int().optional(),
      "column-number": z.number().int().optional(),
      disposition: z.string().max(32).optional(),
    })
    .passthrough(),
});

/** /api/shop/requests POST body (Request an Icon). Anonymous allowed:
 * email is required only when the caller is signed out — the route
 * enforces that pairing, the schema validates shapes. */
export const shopIconRequestSchema = z.object({
  subject: z.string().min(2).max(200),
  saintSlug: z
    .string()
    .max(100)
    .regex(/^[a-z0-9-]+$/, "slug format")
    .optional()
    .nullable(),
  requestType: z.enum(["ready_made", "custom", "either"]),
  preferredSize: z.string().max(100).optional().nullable(),
  productPreference: z.string().max(200).optional().nullable(),
  budgetBand: z
    .enum(["under_50", "50_100", "100_250", "250_500", "500_plus", "unsure"])
    .optional()
    .nullable(),
  desiredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD")
    .optional()
    .nullable(),
  notes: z.string().max(2000).optional().nullable(),
  email: z.string().email().max(320).optional().nullable(),
  notify: z.boolean().optional(),
});

/** /api/shop/applications POST body (Sell on Purify). Signed-in only;
 * the route derives user identity from the session, never the body. */
export const shopMerchantApplicationSchema = z.object({
  proposedStoreName: z.string().min(2).max(120),
  sellerType: z.enum([
    "independent_iconographer",
    "monastery",
    "workshop",
    "retailer",
  ]),
  legalName: z.string().min(2).max(200),
  email: z.string().email().max(320),
  phone: z.string().max(40).optional().nullable(),
  country: z.string().min(2).max(100),
  shippingOrigin: z.string().max(200).optional().nullable(),
  portfolioUrl: z
    .string()
    .url()
    .max(500)
    .refine(
      (u) => u.startsWith("https://") || u.startsWith("http://"),
      "portfolio must be an http(s) link",
    )
    .optional()
    .nullable(),
  productMethods: z.array(z.string().max(100)).max(20).default([]),
  fulfillmentOfferings: z
    .array(z.enum(["ready_made", "made_to_order", "commission"]))
    .max(3)
    .default([]),
  processingTime: z.string().max(200).optional().nullable(),
  countriesServed: z.string().max(500).optional().nullable(),
  returnPolicy: z.string().max(2000).optional().nullable(),
  rightsDeclaration: z.literal(true),
  sellerDescription: z.string().max(3000).optional().nullable(),
  agreedStandards: z.literal(true),
});

/** /api/shop/checkout POST body. Deliberately tiny: the server looks up
 * price, availability, and shipping itself — a client can only say WHAT
 * it wants, never what it costs. `termsAccepted` must be literally true:
 * the checkout checkbox is clickwrap and the server refuses without it.
 * Two accepted shapes: buy-now (a single productSlug, the original form)
 * and the cart (items[]). */
const shopCheckoutItem = z.object({
  productSlug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "slug format"),
  quantity: z.number().int().min(1).max(10).default(1),
  /** The type chosen, for a product with types (docs/plans/v2.1/shop-variants.md). Never a price: the server prices
   *  the type from the database. Absent from the 1.9 and 2.0 apps, whose lines buy the main type. */
  variantId: z.string().uuid().optional().nullable(),
});

/** The device's cart token (lib/shop/cartSync.ts). It names a cart, never a
 * price: checkout reads that cart's server-stamped times to decide whether a
 * cart deal is live, and a token that names nothing simply finds no deal. */
const cartToken = z.string().uuid().optional().nullable();

export const shopCheckoutSchema = z.union([
  shopCheckoutItem.extend({ termsAccepted: z.literal(true), cartToken }),
  z.object({
    items: z.array(shopCheckoutItem).min(1).max(20),
    termsAccepted: z.literal(true),
    cartToken,
  }),
]);

/** /api/legal/accept POST body: records a signup clickwrap acceptance.
 * Email-keyed because with confirm-email on there is no session yet. */
export const legalAcceptSchema = z.object({
  context: z.literal("signup"),
  email: z.string().email().max(320).optional(),
});

/** /api/shop/conversations POST body: a buyer opens a thread with a
 * store, anchored to an order or product they can name but the server
 * verifies ownership of. */
export const shopConversationStartSchema = z.object({
  orderId: z.string().uuid().optional().nullable(),
  productSlug: z
    .string()
    .max(120)
    .regex(/^[a-z0-9-]+$/, "slug format")
    .optional()
    .nullable(),
  storeSlug: z
    .string()
    .max(120)
    .regex(/^[a-z0-9-]+$/, "slug format")
    .optional()
    .nullable(),
  subject: z.string().min(2).max(200),
  body: z.string().min(1).max(4000),
});

/** /api/shop/messages POST body: a reply into an existing thread. */
export const shopMessageSchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().min(1).max(4000),
});

/** /api/shop/orders/refund-request POST body (buyer). Amounts are never
 * accepted from the client: a request is for the order, and the money
 * figure is resolved server-side at decision time. */
export const shopRefundRequestSchema = z.object({
  orderId: z.string().uuid(),
  reason: z.enum([
    "damaged",
    "not_as_described",
    "never_arrived",
    "wrong_item",
    "change_of_mind",
    "other",
  ]),
  details: z.string().max(2000).optional().nullable(),
});

/**
 * /api/shop/seller/store PATCH body: the store page, edited by the person
 * whose store it is.
 *
 * WHAT IS NOT HERE IS THE POINT. public_name, slug and status are absent, and
 * so are ownership_disclosure and operational_disclosure. Those five are what
 * a buyer relies on to know WHO they are buying from and how the goods reach
 * them, and a seller rewriting their own disclosure is the whole failure mode
 * disclosure exists to prevent. They stay on the admin route.
 *
 * Images are pinned to Purify's own storage with the same refinement the
 * campaign image uses. Without it a seller could point their banner at any
 * server on the internet, which hotlinks unreviewed content onto a Purify page
 * and leaks every viewer's IP to whoever is hosting it.
 *
 * Everything is `.optional()` and nullable so the form can send one field or
 * all of them, and so clearing a field is expressible. The route rejects an
 * entirely empty body rather than writing nothing and reporting success.
 */
export const shopSellerStoreSchema = z.object({
  tagline: z.string().max(200).optional().nullable(),
  description: z.string().max(4000).optional().nullable(),
  support_email: z.string().email().max(320).optional().nullable(),
  shipping_origin: z.string().max(200).optional().nullable(),
  shipping_policy_md: z.string().max(8000).optional().nullable(),
  return_policy_md: z.string().max(8000).optional().nullable(),
  logo_url: z
    .string()
    .url()
    .max(1000)
    .refine(isSupabaseStorageUrl, "Image must be uploaded through Purify.")
    .optional()
    .nullable(),
  banner_url: z
    .string()
    .url()
    .max(1000)
    .refine(isSupabaseStorageUrl, "Image must be uploaded through Purify.")
    .optional()
    .nullable(),
});

/** /api/shop/seller/refunds POST body (seller decision). */
export const shopRefundDecisionSchema = z.object({
  refundId: z.string().uuid(),
  decision: z.enum(["approved", "declined"]),
  note: z.string().max(2000).optional().nullable(),
});

/** /api/shop/seller/orders PATCH body. */
export const shopSellerOrderUpdateSchema = z.object({
  orderId: z.string().uuid(),
  fulfillmentStatus: z.enum([
    "packaged",
    "shipped",
    "delivered",
    "cancelled",
  ]),
  tracking: z.string().max(200).optional().nullable(),
});

/** Seller listing create/update. Prices arrive in cents and are bounded;
 * category/classification reuse the catalog vocabulary. The seller can
 * never set store_id or seller_id — the route derives both from the
 * session. */
export const shopListingSchema = z.object({
  title: z.string().min(2).max(200),
  subtitle: z.string().max(300).optional().nullable(),
  descriptionMd: z.string().max(8000).optional().nullable(),
  priceCents: z.number().int().min(100).max(10_000_000),
  // Derived for the same reason as classification below: the label table is
  // what every form renders, so it is the list the server accepts.
  category: z.enum(SHOP_CATEGORIES),
  // DERIVED, not retyped. This enum listed five values while the form rendered
  // all ten from CLASSIFICATION_LABELS, so a seller who picked Prayer Rope,
  // Incense, Prayer Beads, Cross & Chain or Woven Textile got a 400 with no
  // explanation of which field was wrong.
  //
  // The database already accepts all ten. Probed 2026-08-24 with the service
  // role: of 18 products in production, 7 carry `incense`, `prayer_rope` or
  // `beaded`. So supabase/migrations/20260704000000_shop_phase1.sql:111-112, which
  // still lists five, no longer describes the table it created; the CHECK was
  // widened outside this repo. The five-value list here was the only thing
  // actually rejecting those listings.
  //
  // Reading the keys off CLASSIFICATION_LABELS is what stops the three lists
  // drifting again. lib/security/__tests__/listingVocabulary.test.ts asserts
  // it stays that way.
  classification: z.enum(SHOP_CLASSIFICATIONS),
  inventoryStatus: z.enum([
    "ready_to_ship",
    "special_order",
    "coming_soon",
    "out_of_stock",
  ]),
  quantityAvailable: z.number().int().min(0).max(100000).optional().nullable(),
  dispatchMinDays: z.number().int().min(0).max(120),
  dispatchMaxDays: z.number().int().min(0).max(120),
  materials: z.string().max(500).optional().nullable(),
  dimensions: z.string().max(300).optional().nullable(),
  productionMethod: z.string().max(500).optional().nullable(),
  makerName: z.string().max(200).optional().nullable(),
  countryOfOrigin: z.string().max(100).optional().nullable(),
  imageIsRepresentative: z.boolean().default(true),
  status: z.enum(["draft", "published", "paused", "archived"]).default("draft"),
  media: z
    .array(
      z.object({
        url: z.string().url().max(1000),
        alt: z.string().min(3).max(500),
      }),
    )
    .max(8)
    .default([]),
});

/** Reusable: validate a `next=` redirect target is a safe site-relative path. */
export function isSafeNext(value: string | null | undefined): value is string {
  if (!value) return false;
  if (value.length > 512) return false;
  if (!value.startsWith("/")) return false;
  // Reject protocol-relative ("//evil.com"), backslash quirks, control chars.
  if (value.startsWith("//") || value.startsWith("/\\")) return false;
  if (/[\r\n\0]/.test(value)) return false;
  return true;
}

/** Reusable: is this URL served by our own Supabase storage?
 *
 *  Uploads come back from /api/campaigns/image as a public storage URL, and
 *  the client hands that URL to the create call. Without this check a client
 *  could post any absolute URL and have it rendered as a campaign image on a
 *  public page. Reads the project host from NEXT_PUBLIC_SUPABASE_URL rather
 *  than hardcoding the ref, so it follows the project if it ever moves. */
export function isSupabaseStorageUrl(value: string): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    if (url.host !== new URL(base).host) return false;
    return url.pathname.startsWith("/storage/v1/object/public/");
  } catch {
    return false;
  }
}

/**
 * /api/campaigns POST body: start a prayer campaign (the rework of 1.9,
 * lib/campaigns/model.ts). The client proposes the human fields and nothing
 * else: who made it, its state, its dates past the first day and every
 * moderation column are the server's.
 *
 * `blessing` is the tick before Create, and `rules` the reader's agreement
 * to the rules of praying together: both literals, as the checkout clickwrap
 * is, so a request without them is not a request.
 */
export const campaignCreateSchema = z
  .object({
    forWhom: z.enum(["living", "departed"]),
    kind: z.enum(["healing", "study", "travel", "thanksgiving", "comfort", "guidance", "persecuted", "other", "departed"]),
    title: z.string().trim().min(3).max(120),
    // Who it prays for: a first name, as the Church remembers them. Held to
    // its length here and to first names by the page's own words and a
    // moderator's eye.
    name: z.string().trim().min(1).max(80),
    // What the creator asks prayers for, in their own words.
    words: z.string().trim().max(600).optional().nullable(),
    // One to forty days (lib/campaigns/model.ts, MAX_DAYS).
    days: z.number().int().min(1).max(40),
    // Its first day on the creator's own calendar. The route holds it to a
    // day that can be today somewhere.
    startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    // A prayer of the app's own by reference, or none. The route holds it
    // to the prayers a campaign may carry (lib/campaigns/model.ts,
    // CAMPAIGN_PRAYERS).
    prayer: z
      .object({ rule: z.string().regex(/^[a-z0-9-]{1,80}$/), id: z.string().regex(/^[a-z0-9-]{1,80}$/) })
      .optional()
      .nullable(),
    // Where it is, if the creator says: a country's code and a town or
    // region as typed. The route holds the country to the app's own list and
    // the town to letters (lib/campaigns/model.ts, cleanTown).
    place: z
      .object({ country: z.string().regex(/^[A-Z]{2}$/), town: z.string().trim().max(60).optional().nullable() })
      .optional()
      .nullable(),
    consent: z.enum(["self", "blessing", "guardian", "family"]),
    blessing: z.literal(true),
    rules: z.literal(true),
    // "I agree to the Terms of Service", ticked. Literally true, as
    // checkout's is: his word of 2026-11-10 is that whoever starts a campaign
    // accepts the Terms, so a campaign is its creator's own and not
    // Purify's. The route keeps the moment with the campaign.
    termsAccepted: z.literal(true),
    // The writer has seen which of their words the filter will mask, and
    // sends it all the same (as a post does).
    confirmFiltered: z.boolean().optional(),
    // Kept to one circle of the writer's own, or none: everyone in Community.
    // The route takes it only from a member (lib/campaigns/circles.ts).
    circleId: z.string().uuid().optional().nullable(),
  })
  .refine((c) => (c.forWhom === "departed") === (c.kind === "departed"), { message: "That kind does not fit." })
  .refine((c) => (c.forWhom === "departed") === (c.consent === "family"), { message: "That blessing does not fit." })
  .refine((c) => c.forWhom === "living" || !c.prayer, { message: "A campaign for the reposed names no prayer of its own." });

/**
 * /api/campaigns/[id]/report POST body: a reason to tick, and words when the
 * reader has some.
 */
export const campaignReportSchema = z.object({
  // "picture" is a reason for a report of one picture only; the route holds each list to its own.
  reason: z.enum(["about_me", "private_details", "money", "unkind", "not_prayer", "picture", "other"]),
  words: z.string().trim().max(500).optional().nullable(),
  /** One of the campaign's pictures, when it is the picture that is reported and not the campaign. */
  picture: z.string().uuid().optional(),
});

/**
 * /api/campaigns/[id] PATCH body: the creator closes their own campaign
 * early with one of the two closings, or chooses whether it stays on their
 * profile once it has ended.
 */
export const campaignStatusSchema = z
  .object({
    status: z.enum(["answered", "memory_eternal"]).optional(),
    keepAfterEnd: z.boolean().optional(),
    /** Whether readers may comment (his yes to item 126: its creator can close comments). */
    commentsOpen: z.boolean().optional(),
    /** Whether it may stand in "Prayed by many" (his yes to item 118: a creator can stay out). */
    listed: z.boolean().optional(),
  })
  .refine((c) => c.status !== undefined || c.keepAfterEnd !== undefined || c.commentsOpen !== undefined || c.listed !== undefined, { message: "Nothing to change." });

/**
 * /api/campaigns/[id]/words POST body: its creator changes a waiting
 * campaign's title, name and words (lib/campaigns/server.ts,
 * changeCampaign). The same three fields, held to the same lengths, as a
 * campaign is started with; nothing else of a campaign is changed here.
 */
export const campaignChangeSchema = z.object({
  /** Sent by the 1.9 apps with every change; taken only when it is the title the campaign has (it stays as it was started). */
  title: z.string().trim().min(1).max(120).optional(),
  /** Likewise who it prays for. */
  name: z.string().trim().min(1).max(80).optional(),
  words: z.string().trim().max(600).optional().nullable(),
  /** One of the prayer book's icons for its picture (lib/campaigns/banner.ts), or null for its kind's. */
  banner: z.string().trim().max(64).optional().nullable(),
  /** The writer has seen which of their words the filter will mask, and sends them all the same. */
  confirmFiltered: z.boolean().optional(),
});

/**
 * /api/campaigns/[id]/thread POST body: the creator's update, or a reader's
 * comment. Words only, a thousand characters (lib/campaigns/model.ts,
 * NOTE_MAX). Who wrote it and whether it is held are the server's.
 */
export const campaignNoteSchema = z.object({
  kind: z.enum(["update", "comment"]),
  body: z.string().trim().min(1).max(1000),
  /** The writer saw the word-filter warning and chose to send it anyway. */
  confirmFiltered: z.boolean().optional(),
});

const PRAY_PLACE = z.enum(["morning", "midday", "evening", "hours", "compline", "mine"]);

/**
 * /api/campaigns/[id]/join POST body: the prayers a signed-in reader carries
 * it in, and their own last day when it is sooner than the campaign's.
 */
export const campaignJoinSchema = z.object({
  places: z.array(PRAY_PLACE).min(1).max(6),
  until: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
});

/** /api/campaigns/[id]/join PATCH body: a reader who carries a campaign asks to be told of its updates, or stops. */
export const campaignTellSchema = z.object({ tellMe: z.boolean() });

/** /api/campaigns/state POST body: the campaigns a device carries, by id. */
export const campaignStateSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(24),
});

/** /api/campaigns/[id]/groups POST body (start a parish group in a campaign).
 *  The server owns the invite code, both counters and every timestamp; a
 *  client only proposes the name. */
export const campaignGroupCreateSchema = z.object({
  name: z.string().min(2).max(60),
});

/** /api/campaigns/groups POST body (join by invite code).
 *
 *  The code is normalised client-side before it gets here, but the pattern is
 *  enforced again because a client is not a validator. It matches the check
 *  constraint on prayer_campaign_groups.invite_code exactly, so anything that
 *  passes here can be looked up and anything that fails could never match a
 *  row anyway. */
export const campaignGroupJoinSchema = z.object({
  inviteCode: z.string().regex(/^[A-Z0-9]{6}$/, "That code is not right."),
});

/** /api/circles POST body (Read together, 1.8): a circle for a reading path. */
export const circleCreateSchema = z.object({
  name: z.string().trim().min(2).max(60),
  kind: z.enum(["parish", "household", "friends"]),
  pathId: z.string().regex(/^[a-z0-9-]{1,40}$/),
});

/** /api/circles/read POST body: a day of a path read, or unmarked, in every circle the reader keeps on it. */
export const circleReadSchema = z.object({
  pathId: z.string().regex(/^[a-z0-9-]{1,40}$/),
  day: z.number().int().min(1).max(60),
  read: z.boolean(),
});

/** /api/campaigns/[id]/remind PUT body (per-campaign daily reminder).
 *
 *  Default off, and the reader sets their own local hour. `enabled: false`
 *  needs no time, which is why the time is optional rather than defaulted:
 *  turning a reminder off must never require sending one back. */
export const campaignRemindSchema = z.object({
  enabled: z.boolean(),
  time: z
    .string()
    .regex(/^[0-2][0-9]:[0-5][0-9]$/, "Use a time like 07:00.")
    .optional()
    .nullable(),
});

/** /api/trapeza POST body (submit a fasting recipe). Submissions land pending
 *  and are reviewed before publishing, so the server owns status. */
export const trapezaRecipeSubmitSchema = z.object({
  title: z.string().min(3).max(120),
  fastLevel: z.enum(["xerophagy", "oil_wine", "fish", "any"]),
  season: z.enum(["any", "nativity", "lent", "apostles", "dormition"]),
  tradition: z.enum(["any", "greek", "russian", "levantine", "balkan"]),
  summary: z.string().max(280).optional().nullable(),
  ingredients: z.string().min(3).max(2000),
  steps: z.string().min(3).max(4000),
  servings: z.string().max(40).optional().nullable(),
  timeMinutes: z.number().int().min(0).max(1440).optional().nullable(),
  // The Kitchen: one photo of the dish, uploaded first through
  // /api/trapeza/upload. The route checks the caller is the one who uploaded
  // it (lib/security/uploadOwners.ts).
  photoUrl: z.string().url().max(600).optional().nullable(),
  ownPhoto: z.boolean().optional(),
});

/** /api/trapeza/[id]/report POST body. With reviewId it reports one review. */
export const trapezaReportSchema = z.object({
  reason: z.string().max(500).optional().nullable(),
  reviewId: z.string().uuid().optional().nullable(),
});

/** /api/trapeza/[id]/reviews POST body: a member's review, new or edited. */
export const trapezaReviewSchema = z.object({
  stars: z.number().int().min(1).max(5),
  body: z.string().max(2000).optional().nullable(),
  // Uploaded first through /api/trapeza/upload; the route checks the caller
  // is the one who uploaded each. Four at most, as the table's check says.
  photoUrls: z.array(z.string().url().max(600)).max(4).optional(),
  ownPhotos: z.boolean().optional(),
});

/**
 * /api/community/posts POST body.
 *
 * A discussion carries the reader's own words. A SHARE carries only a
 * LOCATOR into Purify's own library, never the quotation itself:
 *
 *   scripture  book / chapter / verse. The route loads the verse and writes
 *              both the text and the citation. Nothing the caller typed is
 *              stored.
 *   father     saintSlug / work / text. The route loads that work and
 *              refuses the post unless the text is found in it verbatim.
 *
 * This used to accept `quoteText`, `quoteSource` and `quoteHref` as free
 * strings, with the only server check being that the href began with "/".
 * The composer offers Florilegium lines and the code says "no fresh
 * doctrinal text enters the app through this surface", but that was a
 * property of the UI, not of the API: anyone with a token could post
 * invented patristic text under a saint's name and it rendered as vetted.
 * See lib/community/verifyQuote.ts.
 */
export const communityPostSchema = z
  .object({
    kind: z.enum(["discussion", "scripture", "father"]),
    title: z.string().max(160).optional().nullable(),
    body: z.string().max(4000).optional().nullable(),
    /** scripture locator */
    book: z.string().max(60).optional().nullable(),
    chapter: z.number().int().positive().max(200).optional().nullable(),
    verse: z.number().int().positive().max(400).optional().nullable(),
    /** father locator */
    saintSlug: z.string().max(80).optional().nullable(),
    work: z.string().max(80).optional().nullable(),
    /** Only read for `father`, and only to be checked against the work. */
    quoteText: z.string().max(2000).optional().nullable(),
    /** Post into a parish group's thread instead of the public feed. The
     *  route proves membership before it is honoured; this only shapes it. */
    groupId: z.string().uuid().optional().nullable(),
    /** The writer saw the word-filter warning and chose to post anyway. */
    confirmFiltered: z.boolean().optional(),
    /** A question for clergy (Ask a Priest). Discussions only. */
    category: z.literal("question").optional().nullable(),
    /** The Bible chapter this is about ("john/3"), from the chapter's page. */
    chapterRef: z.string().max(50).optional().nullable(),
    /** The day of a circle's reading path this is about (Read together, 1.8). Only with groupId. */
    pathDay: z.number().int().min(1).max(60).optional().nullable(),
    /** A campaign the writer started, to go with their post as its card (2.0). The route proves it is theirs. */
    campaignId: z.string().uuid().optional().nullable(),
  })
  .refine((p) => !p.pathDay || Boolean(p.groupId), {
    message: "A day's conversation belongs to a circle.",
  })
  .refine((p) => !p.category || p.kind === "discussion", {
    message: "A question is written in your own words.",
  })
  .refine(
    (p) => p.kind !== "discussion" || (p.body ?? "").trim().length >= 2,
    { message: "Write a little more before posting." },
  )
  .refine(
    (p) => p.kind !== "scripture" || (p.book && p.chapter && p.verse),
    { message: "A shared verse needs its book, chapter and verse." },
  )
  .refine(
    (p) =>
      p.kind !== "father" ||
      (p.saintSlug && p.work && (p.quoteText ?? "").trim().length > 0),
    { message: "A shared line from the Fathers has to name the work it came from." },
  );

/** /api/community/posts/[id]/replies POST body. */
export const communityReplySchema = z.object({
  body: z.string().min(1).max(2000),
  /** The writer saw the word-filter warning and chose to post anyway. */
  confirmFiltered: z.boolean().optional(),
});

/**
 * /api/community/posts/[id] PATCH body: a writer's own words, changed (1.9,
 * build 95 note 10). Strict, so nothing else about a post can be sent: not
 * its kind, its quotation (a shared line is Purify's own, verbatim), its
 * group, its category or its writer. The route takes a title only from a
 * discussion, as posting does.
 */
export const communityPostEditSchema = z
  .object({
    title: z.string().max(160).optional().nullable(),
    body: z.string().max(4000).optional().nullable(),
    confirmFiltered: z.boolean().optional(),
  })
  .strict();

/** /api/community/replies/[id] PATCH body: a reply's words, changed. */
export const communityReplyEditSchema = z
  .object({
    body: z.string().min(1).max(2000),
    confirmFiltered: z.boolean().optional(),
  })
  .strict();

/** /api/catechism/stats POST body: the anonymous path's aggregate bump.
 *  Two id lists and nothing else; no session, no reader, no date. The route
 *  checks every id against the bank and drops what it does not know. */
export const catechismStatsSchema = z.object({
  question_ids: z.array(z.string().uuid()).min(1).max(5),
  correct_ids: z.array(z.string().uuid()).max(5),
});

// The onboarding's counts (1.8, lib/onboarding/counting.ts): every word is
// from a closed list there, and the link tag a visit came by is held to the
// tag's own rule (lib/analytics/tag.ts), so nothing else can be written.
const tuple = <T extends string>(list: readonly T[]) => list as unknown as [T, ...T[]];
const doorTag = z
  .string()
  .max(40)
  .refine((s) => cleanTag(s) === s, "door must be a link tag");
const onboardingBase = {
  v: z.number().int().min(1).max(99),
  platform: z.enum(COUNT_PLATFORMS),
  door: doorTag.optional(),
};
const onboardingAnswers = {
  background: z.enum(tuple(BACKGROUNDS)).optional(),
  level: z.enum(tuple(LEVELS)).optional(),
  intent: z.enum(tuple(INTENTS)).optional(),
};

/**
 * /api/track/event POST body. A closed list of event names, each with its
 * own closed props shape, so an identifier cannot ride in as a "prop". Add
 * an event by adding a member here and a line to /privacy.
 */
export const trackEventSchema = z.discriminatedUnion("name", [
  z.object({
    name: z.literal("onboarding_step"),
    props: z.object({ ...onboardingBase, route: z.enum(COUNT_ROUTES), step: z.enum(ONBOARDING_STEPS) }).strict(),
  }),
  z.object({
    name: z.literal("onboarding_answer"),
    props: z
      .object({
        ...onboardingBase,
        route: z.enum(COUNT_ROUTES),
        question: z.enum(tuple(COUNT_QUESTIONS)),
        answer: z.string().max(24),
        // "What are you looking for?" counts every pick (1.8), each with its
        // place in the order tapped: 1 for the first, never more places than
        // there are answers.
        place: z.number().int().min(1).max(INTENTS.length).optional(),
      })
      .strict()
      .refine((p) => isCountAnswer(p.question, p.answer), "answer is not one the question offers")
      .refine((p) => p.place === undefined || p.question === "intent", "only a pick has a place"),
  }),
  z.object({
    name: z.literal("onboarding_skipped"),
    props: z.object({ ...onboardingBase, route: z.enum(COUNT_ROUTES), at: z.enum(ONBOARDING_STEPS) }).strict(),
  }),
  z.object({
    name: z.literal("onboarding_finished"),
    props: z.object({ ...onboardingBase, ...onboardingAnswers, route: z.enum(COUNT_ROUTES), account: z.boolean() }).strict(),
  }),
  z.object({
    name: z.literal("onboarding_dayone"),
    props: z
      .object({ ...onboardingBase, ...onboardingAnswers, route: z.enum(COUNT_ROUTES).optional(), key: z.enum(DAY_ONE_KEYS) })
      .strict(),
  }),
  z.object({
    name: z.literal("onboarding_returned"),
    props: z
      .object({
        ...onboardingBase,
        ...onboardingAnswers,
        route: z.enum(COUNT_ROUTES),
        day: z.union([z.literal(2), z.literal(7), z.literal(30)]),
      })
      .strict(),
  }),
  // The screens' counts (1.8, lib/analytics/screenCounting.ts): a kind of
  // screen, never its address, and the kind of device.
  z.object({
    name: z.literal("screen_closed"),
    // `first` (1.9, lib/analytics/moreCounting.ts): the device's first day.
    props: z
      .object({ screen: z.enum(SCREENS), open: z.enum(OPEN_SPANS), platform: z.enum(COUNT_PLATFORMS), first: z.literal(true).optional() })
      .strict(),
  }),
  z.object({
    name: z.literal("first_open"),
    props: z.object({ platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("came_back"),
    // CAME_BACK_DAYS, written out; the screens' counting test holds the two equal.
    // `reminders` (1.9, lib/analytics/moreCounting.ts): whether the device had them on.
    props: z
      .object({ day: z.union([z.literal(1), z.literal(7), z.literal(30)]), platform: z.enum(COUNT_PLATFORMS), reminders: z.boolean().optional() })
      .strict(),
  }),
  // Which lock a reader taps, and which leads to a purchase (1.9,
  // lib/analytics/lockCounting.ts): the feature's name, never the page, the
  // plan bought, and the kind of device.
  z.object({
    name: z.literal("lock_tapped"),
    props: z.object({ lock: z.enum(LOCKS), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("plus_bought"),
    props: z.object({ lock: z.enum(LOCKS), plan: z.enum(BOUGHT_PLANS), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  // The seven counts of 1.9 (lib/analytics/moreCounting.ts), each for one
  // decision, each a few words from a closed list and the kind of device. The
  // devices send none of them until each one's sentence is on /privacy
  // (MORE_COUNTS_SENDING, held to the page by a test), which is why the list
  // may take them before the page says them: taking is not counting.
  z.object({
    name: z.literal("first_act"),
    props: z.object({ kind: z.enum(FIRST_ACTS), day: z.enum(ACT_DAYS), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("week_step"),
    props: z.object({ n: z.number().int().min(1).max(7), did: z.enum(STEP_DID), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("account_made"),
    props: z.object({ where: z.enum(ACCOUNT_PLACES), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("reminders_set"),
    props: z.object({ to: z.enum(["on", "off"]), where: z.enum(REMINDER_PLACES), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("plus_step"),
    props: z.object({ lock: z.enum(LOCKS), step: z.enum(PLUS_STEPS), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("pricing_bought"),
    props: z.object({ plan: z.enum(PRICING_PLANS), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("today_card"),
    props: z.object({ card: z.enum(TODAY_CARDS), did: z.enum(CARD_DID), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  // A test of two versions (1.9, lib/ab/): that a device was shown a version,
  // and that a device shown one reached a point the test reads. The test and
  // its version are held to the registry in the repository (lib/ab/tests.ts)
  // and the point to the closed list of milestones, so with no test
  // registered the server takes neither row. "shown" is the day the device
  // was shown its version, which the row is then kept under, and nothing
  // finer (app/api/track/event). No reader is in either.
  z.object({
    name: z.literal("ab_exposed"),
    props: z
      .object({ test: z.string().max(24), arm: z.string().max(12), platform: z.enum(COUNT_PLATFORMS) })
      .strict()
      .refine((p) => isAbArm(p.test, p.arm), "not a version of a registered test"),
  }),
  z.object({
    name: z.literal("ab_reached"),
    props: z
      .object({
        test: z.string().max(24),
        arm: z.string().max(12),
        what: z.enum(MILESTONES),
        shown: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        platform: z.enum(COUNT_PLATFORMS),
      })
      .strict()
      .refine((p) => isAbArm(p.test, p.arm), "not a version of a registered test")
      .refine((p) => readsMilestone(p.test, p.what), "not a point this test reads"),
  }),
  // The 1.9 counts (admin item A5, lib/analytics/featureCounting.ts): a Bible
  // translation, a reading plan or the app's version, each held to the shape
  // of an id so no name or words can ride in one, and the kind of device.
  z.object({
    name: z.literal("bible_downloaded"),
    props: z.object({ translation: z.string().max(80).regex(BIBLE_ID), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("plan_begun"),
    props: z.object({ plan: z.string().max(80).regex(PLAN_ID), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("plan_finished"),
    props: z.object({ plan: z.string().max(80).regex(PLAN_ID), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("journal_page_written"),
    props: z.object({ platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("journal_page_shared"),
    props: z.object({ platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("version_in_use"),
    props: z.object({ version: z.string().max(12).regex(APP_VERSION), platform: z.enum(COUNT_PLATFORMS) }).strict(),
  }),
  z.object({
    name: z.literal("catechism_started"),
    props: z.object({ reckoning: z.enum(["new", "old"]).optional() }).strict().optional(),
  }),
  z.object({
    name: z.literal("catechism_completed"),
    props: z
      .object({
        score: z.number().int().min(0).max(5),
        total: z.number().int().min(1).max(5).optional(),
        reckoning: z.enum(["new", "old"]).optional(),
      })
      .strict(),
  }),
]);
