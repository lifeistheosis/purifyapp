import type { ReactNode } from "react";

/**
 * Rail glyphs, one per tab id.
 *
 * Keyed by id in a separate map rather than added as a field on Tab, so the
 * GROUPS array in AdminShell stays exactly as it was. A tab is defined by
 * what it does, not by what it looks like, and a future group can be added
 * there without touching this file.
 *
 * Hand-rolled at 20x20 on a 1.6 stroke so they sit on the same optical weight
 * as the 13px label beside them. No icon package: thirty-one glyphs do not justify
 * a dependency, and an inline SVG cannot arrive late and reflow the rail.
 *
 * They exist because the rail had no leading mark at all, so it could only be
 * scanned by reading every label top to bottom.
 */

const S = {
  width: 16,
  height: 16,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

// For a tab added without a glyph of its own. A small square, and
// deliberately not the ring this used to be: a ring is the panel's mark for
// "waiting on someone" (.adm-dot in admin-theme.css), and nine rows of the
// rail were wearing it for no reason but a missing drawing.
export const ADMIN_TAB_ICON_FALLBACK: ReactNode = (
  <svg {...S}>
    <rect x="5.4" y="5.4" width="9.2" height="9.2" rx="1.6" />
  </svg>
);

export const ADMIN_TAB_ICONS: Record<string, ReactNode> = {
  // Home, where the admin opens (the owner's pick A): a house. It was a
  // ticked box while the page was a to-do list called Today.
  today: (
    <svg {...S}>
      <path d="M3.2 9.2 10 3.4l6.8 5.8" />
      <path d="M5 7.8v8.8h10V7.8" />
      <path d="M8.4 16.6v-4.4h3.2v4.4" />
    </svg>
  ),
  // How the admin is used: a footprint path of three dots.
  usage: (
    <svg {...S}>
      <circle cx="5" cy="14.5" r="1.6" />
      <circle cx="10" cy="9.5" r="1.6" />
      <circle cx="15" cy="5" r="1.6" />
      <path d="M6.2 13.3 8.8 10.7M11.2 8.4l2.6-2.3" />
    </svg>
  ),
  // A release, told: a megaphone.
  drop: (
    <svg {...S}>
      <path d="M3.2 8.4v3.2h2.6l6.4 3.6V4.8L5.8 8.4Z" />
      <path d="M14.6 7.4a3.4 3.4 0 0 1 0 5.2" />
      <path d="M6.4 11.8v3.4h2.2v-2.2" />
    </svg>
  ),
  // Money at a glance: a dashboard grid.
  overview: (
    <svg {...S}>
      <rect x="2.8" y="2.8" width="6" height="6" rx="1.2" />
      <rect x="11.2" y="2.8" width="6" height="6" rx="1.2" />
      <rect x="2.8" y="11.2" width="6" height="6" rx="1.2" />
      <rect x="11.2" y="11.2" width="6" height="6" rx="1.2" />
    </svg>
  ),
  // Every order: a receipt with a torn foot.
  orders: (
    <svg {...S}>
      <path d="M4.5 2.8h11v14.4l-2.2-1.4-2.15 1.4-2.15-1.4-2.15 1.4-2.35-1.4Z" />
      <path d="M7.6 7.2h4.8M7.6 10.4h4.8" />
    </svg>
  ),
  // Shop, donations, subs: a rising line.
  revenue: (
    <svg {...S}>
      <path d="M2.8 13.6 7.4 9l3.2 3.2 6-6.4" />
      <path d="M13.2 5.8h3.4v3.4" />
    </svg>
  ),
  // Plus and Pro: a renewing cycle.
  subscriptions: (
    <svg {...S}>
      <path d="M3.4 8.2a6.8 6.8 0 0 1 11.3-2.6l2 1.9" />
      <path d="M16.6 11.8a6.8 6.8 0 0 1-11.3 2.6l-2-1.9" />
      <path d="M13.4 7.5h3.3V4.2M6.6 12.5H3.3v3.3" />
    </svg>
  ),
  // Profiles and carts: one person.
  users: (
    <svg {...S}>
      <circle cx="10" cy="6.6" r="3.1" />
      <path d="M3.9 16.6a6.1 6.1 0 0 1 12.2 0" />
    </svg>
  ),
  // Support and shop: a speech bubble.
  messages: (
    <svg {...S}>
      <path d="M17 11.4a2.6 2.6 0 0 1-2.6 2.6H7.2L3 17.2V5.4A2.6 2.6 0 0 1 5.6 2.8h8.8A2.6 2.6 0 0 1 17 5.4Z" />
    </svg>
  ),
  // Campaigns and moderation: more than one person.
  community: (
    <svg {...S}>
      <circle cx="7.4" cy="7" r="2.7" />
      <path d="M2.6 16.2a4.8 4.8 0 0 1 9.6 0" />
      <path d="M13.2 4.7a2.7 2.7 0 0 1 0 5.1M14.4 12.1a4.8 4.8 0 0 1 3 4.1" />
    </svg>
  ),
  // EIKON and marketplace: a shopping bag.
  shop: (
    <svg {...S}>
      <path d="M4.2 6.4h11.6l-.9 10.2H5.1Z" />
      <path d="M7.3 8.6V5.9a2.7 2.7 0 0 1 5.4 0v2.7" />
    </svg>
  ),
  // Monthly drops and claims: a parcel.
  "eikon-box": (
    <svg {...S}>
      <path d="M10 2.9 17 6.5v7L10 17.1 3 13.5v-7Z" />
      <path d="M3 6.5l7 3.6 7-3.6M10 10.1v7" />
    </svg>
  ),
  // Broadcast notifications: a bell.
  push: (
    <svg {...S}>
      <path d="M15.2 13.6H4.8c.9-1 1.4-2.3 1.4-3.7V8.6a3.8 3.8 0 0 1 7.6 0v1.3c0 1.4.5 2.7 1.4 3.7Z" />
      <path d="M8.3 16.2a1.9 1.9 0 0 0 3.4 0" />
    </svg>
  ),
  // Site analytics: a globe.
  traffic: (
    <svg {...S}>
      <circle cx="10" cy="10" r="7.1" />
      <path d="M2.9 10h14.2" />
      <path d="M10 2.9a11 11 0 0 1 0 14.2 11 11 0 0 1 0-14.2Z" />
    </svg>
  ),

  // ── Owner mode ────────────────────────────────────────────────────────
  // Added in v4 when the owner dashboard became three tabs in this rail.
  // Without an entry here a tab falls back to a bare circle, silently, so
  // any new id needs its own glyph or it looks unfinished rather than broken.

  // Where we are: a plumb line. What is, measured.
  "owner-today": (
    <svg {...S}>
      <path d="M10 2.8v9.4" />
      <circle cx="10" cy="14.6" r="2.6" />
      <path d="M6.6 4.6h6.8" />
    </svg>
  ),
  // Projection: a line leaving the axis and continuing past it.
  "owner-model": (
    <svg {...S}>
      <path d="M3 17V3.6" />
      <path d="M3 17h14" />
      <path d="M5.4 13.4 8.6 9.8l2.6 2.2 3.4-4.6" />
      <path d="M14.6 7.4h2.2v2.2" />
    </svg>
  ),
  // Content: a page with lines on it.
  content: (
    <svg {...S}>
      <path d="M5 2.8h7l3 3v11.4H5Z" />
      <path d="M11.8 2.8v3.4h3.2" />
      <path d="M7.4 10h5.2M7.4 13h5.2" />
    </svg>
  ),
  // Email: an envelope, the one icon nobody has to learn.
  email: (
    <svg {...S}>
      <path d="M3 5.2h14v9.6H3Z" />
      <path d="m3.4 5.6 6.6 5.2 6.6-5.2" />
    </svg>
  ),
  // Patch notes: a page with a pen mark across it, because it is a document
  // that is edited here rather than one that is only read.
  "patch-notes": (
    <svg {...S}>
      <path d="M5 2.8h7l3 3v11.4H5Z" />
      <path d="M11.8 2.8v3.4h3.2" />
      <path d="M7.4 13.6l4.6-4.6 1.6 1.6-4.6 4.6H7.4Z" />
    </svg>
  ),
  // Ratings: one star in outline, the stores' score and the reviews behind it.
  ratings: (
    <svg {...S}>
      <path d="M10 2.9l2.1 4.4 4.8.6-3.5 3.3.9 4.8L10 13.7 5.7 16l.9-4.8-3.5-3.3 4.8-.6Z" />
    </svg>
  ),
  // Catechism: a question mark in a ring, the day's five as one glyph.
  catechism: (
    <svg {...S}>
      <circle cx="10" cy="10" r="6.8" />
      <path d="M7.9 8.3a2.1 2.1 0 1 1 3 1.9c-.6.3-.9.7-.9 1.3v.3" />
      <path d="M10 14h.01" />
    </svg>
  ),
  // Library files: a stack, because it is an inventory rather than a document.
  "content-health": (
    <svg {...S}>
      <path d="M10 2.6 17.2 6 10 9.4 2.8 6Z" />
      <path d="M2.8 10 10 13.4 17.2 10" />
      <path d="M2.8 14 10 17.4 17.2 14" />
    </svg>
  ),
  // Services: a pulse, the shape every status page has settled on.
  health: (
    <svg {...S}>
      <path d="M2.6 10h3.4l1.8-4.4 2.8 9.2 2-4.8h4.8" />
    </svg>
  ),
  // Investors: a line climbing to a flag, the plan and the milestone it aims at.
  "owner-investors": (
    <svg {...S}>
      <path d="M2.8 15.6 7.2 11l3 2.6 5.2-6.4" />
      <path d="M15.4 7.2V2.8" />
      <path d="M15.4 3h2.2v2.2h-2.2" />
    </svg>
  ),
  // The investor plan (2026-12-09): the plan's own line, now one tap from Strategy.
  "owner-plan": (
    <svg {...S}>
      <path d="M2.8 15.6 7.2 11l3 2.6 5.2-6.4" />
      <path d="M15.4 7.2V2.8" />
      <path d="M15.4 3h2.2v2.2h-2.2" />
    </svg>
  ),
  // Markets: a pin dropped on a place.
  "owner-markets": (
    <svg {...S}>
      <path d="M10 17.4s5.4-4.6 5.4-8.6a5.4 5.4 0 1 0-10.8 0c0 4 5.4 8.6 5.4 8.6Z" />
      <circle cx="10" cy="8.6" r="2.1" />
    </svg>
  ),

  // The nine below were added together, when the fallback above stopped
  // being a ring. Each tab had been showing that ring.

  // Fulfillment: a parcel on its way, a van.
  fulfillment: (
    <svg {...S}>
      <path d="M2.6 5.6h8.6v8H2.6Z" />
      <path d="M11.2 8.4h3.2l3 3v2.2h-6.2" />
      <circle cx="6.2" cy="14.6" r="1.5" />
      <circle cx="14.2" cy="14.6" r="1.5" />
    </svg>
  ),
  // Costs: a card, what the money goes out on.
  costs: (
    <svg {...S}>
      <rect x="2.8" y="4.8" width="14.4" height="10.4" rx="1.6" />
      <path d="M2.8 8.4h14.4" />
      <path d="M5.8 12.2h3.2" />
    </svg>
  ),
  // Verification: a shield with a tick, the check a reader asked for.
  verification: (
    <svg {...S}>
      <path d="M10 2.8 15.8 5v4.7c0 3.3-2.3 6-5.8 7.5-3.5-1.5-5.8-4.2-5.8-7.5V5Z" />
      <path d="m7.5 10 1.8 1.8 3.3-3.7" />
    </svg>
  ),
  // Badges: a medal on its ribbon.
  badges: (
    <svg {...S}>
      <circle cx="10" cy="7.8" r="4.6" />
      <path d="M7.5 11.7 6.4 17.2 10 15.2l3.6 2-1.1-5.5" />
    </svg>
  ),
  // Ambassadors: one person's word reaching two others.
  ambassadors: (
    <svg {...S}>
      <circle cx="5.2" cy="10" r="2.2" />
      <circle cx="14.8" cy="5.2" r="2.2" />
      <circle cx="14.8" cy="14.8" r="2.2" />
      <path d="m7.2 9 5.6-2.8M7.2 11l5.6 2.8" />
    </svg>
  ),
  // Sourcing: a price tag.
  sourcing: (
    <svg {...S}>
      <path d="M3 10.4V3.2h7.2l6.8 6.8-7.2 7.2Z" />
      <path d="M6.7 6.9h.01" />
    </svg>
  ),
  // Goals: a target.
  goals: (
    <svg {...S}>
      <circle cx="10" cy="10" r="7.1" />
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 10h.01" />
    </svg>
  ),
  // Calendar: a month page with its two rings.
  calendar: (
    <svg {...S}>
      <rect x="3" y="4.4" width="14" height="12.8" rx="1.6" />
      <path d="M3 8.4h14M6.8 2.8v3.2M13.2 2.8v3.2" />
    </svg>
  ),
  // Audit log: entries down a page, each with its mark.
  audit: (
    <svg {...S}>
      <path d="M3.4 5.4h.01M3.4 10h.01M3.4 14.6h.01" />
      <path d="M7 5.4h9.6M7 10h9.6M7 14.6h9.6" />
    </svg>
  ),
};
