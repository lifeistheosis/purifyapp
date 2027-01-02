/**
 * The admin's pages: what the rail lists, and the views each page holds.
 *
 * 1.8 admin silent patch (the owner, 2026-10-20: "as simplistic as his ...
 * ours is good. It just has a lot of clutter"). The rail used to list every
 * tab, 29 of them plus four owner tabs, each with a line under it. Now it
 * lists pages, and a page's views sit under it.
 *
 * NOTHING WAS REMOVED. Every tab id is a view of exactly one page, or a
 * retired id that lands on one (RETIRED_VIEWS below), so every #tab= bookmark
 * still lands (pages.test.ts holds that). A page's id is its first view's id,
 * which lets the rail and the phone bar reuse the tab icons and keeps the
 * phone's slots on familiar ids.
 *
 * ONE HOME (the owner's pick A, 2026-10-28). His own log of 21 to 27 Oct
 * showed Today was a doorway (40 of 42 visits left within 5 seconds, 22 of
 * them straight to Money) and that Traffic and Money were what he read. So
 * Today became Home, and the operations groups below are the rail as he
 * picked it: Daily, When needed, and the pages he never opens folded into one
 * quiet Tools line. They are the rail's starting order. lib/admin/rail.ts
 * re-sorts the same pages by his use as the log grows, and never drops one.
 *
 * THE QUIETER RAIL (the owner's pick A on sheet r3-15, 2026-10-30: "do A for
 * the rail"). Each Daily page carries the one figure he opens it for (its
 * `figure`), and the open page unfolds its views under it in the rail, so
 * there are no tabs inside tabs: one level of views. Traffic's six panels
 * became its views (Time-series into Overview, Audience into Map, Engagement
 * into Screens). Users became one directory of readers with the reader's card
 * (his pick C), so Verification and Badges are retired ids that land on it
 * with a filter on. Live carts and Abandoned checkouts were views of Users
 * until 2026-11-10, and are Orders' now (A12.5): buying is handled there.
 *
 * Pure and in lib/ so the mapping can be tested without rendering the shell.
 */

export type AdminPageView = {
  tab: string;
  label: string;
  /**
   * The heading the page shows while this view is open, when it is not the
   * page's own name: Users opens on "Readers", Traffic's Map on "Map".
   */
  title?: string;
  /** The sentence under that heading, when it is not the page's. */
  sentence?: string;
  /**
   * Reached from inside its page rather than from a tab of its own: a step
   * of Releases, the ratings card on Content, the library line on Services
   * (the owner's picks on r3-17, 2026-10-30). Its #tab= link still lands, on
   * that place in the page, and the search box still finds it; the page's
   * tab row and the rail leave it out. tabViews() below is that rule.
   */
  folded?: true;
};

/**
 * The one figure a Daily page carries in the rail (pick A): Home how many
 * things wait on him, Traffic who is on the site now, Money what came in
 * today, Users how many readers joined today. The shell reads the numbers;
 * lib/admin/railFigures.ts writes them.
 */
export type AdminFigure = "waiting" | "live" | "revenue" | "signups";

export type AdminPage = {
  /** Its first view's tab id. */
  id: string;
  label: string;
  /** One plain sentence under the title: what the page is for. */
  sentence: string;
  views: AdminPageView[];
  figure?: AdminFigure;
};

export type AdminPageGroup = {
  group: string;
  mode: "ops" | "owner";
  pages: AdminPage[];
  /** Drawn as one quiet line of links rather than a list: the rail's Tools. */
  quiet?: boolean;
};

export const ADMIN_PAGE_GROUPS: AdminPageGroup[] = [
  {
    group: "Daily",
    mode: "ops",
    pages: [
      {
        id: "today",
        label: "Home",
        sentence: "What changed since you last looked, and the numbers you read.",
        figure: "waiting",
        views: [
          { tab: "today", label: "Today" },
          // Goals moved to Strategy at his word (2026-12-09, docs/plans/v2.0/admin-review.md, 15):
          // folded here, its link kept, and opened from Strategy's Goals ("In full") and Home's This hour.
          { tab: "goals", label: "Goals", folded: true },
          { tab: "calendar", label: "Calendar" },
        ],
      },
      {
        id: "traffic",
        label: "Traffic",
        sentence: "Who visits, from where, and how they found us.",
        figure: "live",
        views: [
          { tab: "traffic", label: "Overview" },
          {
            tab: "traffic-map",
            label: "Map",
            title: "Map",
            sentence: "Where readers are, by country and by region.",
          },
          // Who is on the site now, back from the old Traffic hub that the
          // revamp dropped (his pick A on sheet r3-38, 2026-11-04: "show the
          // map, but obviously optimized. And A").
          {
            tab: "traffic-live",
            label: "Live",
            title: "Live",
            sentence: "Who is on the site now, and what they are reading.",
          },
          { tab: "sources", label: "Sources", title: "Sources", sentence: "Where each visit came from, and what it was read on." },
          { tab: "onboarding", label: "Onboarding" },
          { tab: "screens", label: "Screens" },
          // 1.9, admin item A5: what readers use of what 1.9 adds.
          {
            tab: "in-use",
            label: "In use",
            title: "In use",
            sentence: "What readers use: Bibles, plans, the journal and app versions.",
          },
        ],
      },
      {
        id: "overview",
        label: "Money",
        sentence: "What came in, what went out, and who pays for Plus.",
        // No figure in the rail: his word, 2026-12-17, "remove the $ counter on
        // the "Money" on the left tab button". The page itself says the money.
        views: [
          { tab: "overview", label: "Overview" },
          // One entry for Money (his yes, 2026-11-24, step 2 of
          // docs/plans/admin-levels-rework.md): Overview's own lines open
          // these three, each with its headline; their #tab= links still land.
          { tab: "revenue", label: "Revenue", folded: true },
          { tab: "subscriptions", label: "Subscriptions", folded: true },
          { tab: "costs", label: "Costs", folded: true },
          // His own Cash App before the LLC (2026-11-30, "on its own"): a page of its own,
          // never one of Overview's lines, so none of it reads as Purify's money.
          {
            tab: "before-llc",
            label: "Before the LLC",
            title: "Before the LLC",
            sentence: "What you paid from your own Cash App before Purify had a bank.",
          },
        ],
      },
      {
        id: "users",
        label: "Readers",
        sentence: "Every account. Find one, then do everything from their card.",
        figure: "signups",
        views: [
          {
            tab: "users",
            label: "Readers",
            title: "Readers",
            sentence: "Every account. Find one, then do everything from their card.",
          },
        ],
      },
    ],
  },
  {
    group: "When needed",
    mode: "ops",
    pages: [
      {
        // One view since the owner's r3-16 pick B (2026-10-30): a list where
        // each order opens as its whole story. Fulfillment's tiles and board
        // retired into it, and #tab=fulfillment lands here (RETIRED_VIEWS
        // below).
        // Live carts and Abandoned checkouts moved here from Users on
        // 2026-11-10 (A12.5, recommended on sheet r3-16 and started at the
        // arbiter's word): buying is handled here, so a cart that was never
        // paid sits beside the orders that were.
        id: "orders",
        label: "Orders",
        sentence: "Every order, and what still has to be posted.",
        views: [
          { tab: "orders", label: "Orders" },
          { tab: "carts", label: "Live carts", sentence: "Carts with something in them, guests included." },
          { tab: "abandoned", label: "Abandoned checkouts", sentence: "Checkouts that were started and not paid." },
        ],
      },
      {
        id: "messages",
        label: "Messages",
        sentence: "Support and shop questions waiting for an answer.",
        views: [{ tab: "messages", label: "Messages" }],
      },
      {
        // A list of pieces since 2026-12-23 (his "do all of it"; docs/plans/
        // v2.1/admin-next/README.md), with Sourcing and the hub's other parts
        // as rows at its foot. #tab=sourcing lands here and opens Sourcing
        // (RETIRED_VIEWS below, ShopHubTab).
        id: "shop",
        label: "Catalogue",
        sentence: "What we sell, and what you keep.",
        // Stock, the Catalogue's second view (his word, 2026-12-19: "a stock system for the shop"; docs/plans/shop/
        // stock.md): what is in stock, on order and to order, beside the pieces themselves.
        views: [
          { tab: "shop", label: "Catalogue" },
          { tab: "stock", label: "Stock", title: "Stock", sentence: "What to buy, what is coming, and what is here." },
        ],
      },
    ],
  },
  {
    group: "Tools",
    mode: "ops",
    quiet: true,
    pages: [
      // Releases, A, one path (r3-17): the release is one page in the drop's
      // order. Patch notes is step 1 (Claude's proposals) and the notes
      // under Records, Push is step 5; each old link lands on its step.
      {
        id: "drop",
        label: "Releases",
        sentence: "Everything that tells readers about an update.",
        views: [
          { tab: "drop", label: "Releases" },
          { tab: "patch-notes", label: "Patch notes", folded: true },
          { tab: "push", label: "Push", folded: true },
        ],
      },
      // Email, a page of its own again (his word, 2026-12-08: "I don't really see an email system.
      // I see the drop kit, but the drop kit should be separate than the release of the emails").
      // The release email, the lists, what is going out and who was written to; the drop kit's
      // release email row points here.
      {
        id: "email",
        label: "Email",
        sentence: "Every email Purify sends, and who it reached.",
        views: [{ tab: "email", label: "Email" }],
      },
      // Content, A, the editors' desk: the saints readers asked for, the
      // front page's ratings as one card, Catechism as one line, and Chant
      // words as one line (build 86 note 78: the chants' cleared words and
      // their switch).
      {
        id: "content",
        label: "Content",
        sentence: "What readers open, store ratings, chant words, and the priest's review.",
        views: [
          { tab: "content", label: "Content" },
          { tab: "catechism", label: "Catechism", folded: true },
          { tab: "ratings", label: "Ratings", folded: true },
          { tab: "chant-words", label: "Chant words", folded: true },
          // 1.9: the clergy review list, ours only (editorial standards 27).
          { tab: "review", label: "Clergy review", folded: true },
        ],
      },
      // Community, A, one queue: its parts (Waiting, Announcements, Filter
      // and log, Kitchen photos, Ambassadors) are a switch inside the page.
      {
        id: "community",
        label: "Community",
        sentence: "Campaigns, the Kitchen, and the readers who share the shop.",
        views: [
          { tab: "community", label: "Community" },
          { tab: "ambassadors", label: "Ambassadors", folded: true },
        ],
      },
      {
        id: "eikon-box",
        label: "EIKON Box",
        sentence: "The monthly drops and who claimed them.",
        views: [{ tab: "eikon-box", label: "EIKON Box" }],
      },
      // Services, A, quiet until it is not: Library files is one line under
      // the services, its list one tap away.
      {
        id: "health",
        label: "Services",
        sentence: "Whether our services answer, and what the library holds.",
        views: [
          { tab: "health", label: "Services" },
          { tab: "content-health", label: "Library files", folded: true },
        ],
      },
      // Audit log, B, your week: his week first, and the record (A's
      // timeline) as the second view. The page goes by its first view, so
      // its id is usage now; #tab=audit lands on the record as it always did.
      {
        id: "usage",
        label: "Audit log",
        sentence: "Who did what in the admin, and how the admin is used.",
        views: [
          { tab: "usage", label: "Your week" },
          { tab: "audit", label: "Record" },
        ],
      },
    ],
  },
  // Strategy, B, the plan against what happened (r3-17): one page that
  // opens on the plan, with Counted, The model and Markets as its doors.
  // Each keeps its own #tab= id, so /owner's redirect to owner-today lands.
  // The model and Markets are folded into the plan (his yes of 2026-11-04 to
  // idea 6: neither was opened in the six days after the revamp): reached by
  // the plan's own doors (components/owner/InvestorPanel.tsx), no longer tabs.
  {
    group: "Strategy",
    mode: "owner",
    pages: [
      {
        id: "owner-investors",
        label: "Strategy",
        // His revamp, his yes of 2026-12-09 (docs/plans/v2.0/admin-review.md, 15): one page of
        // eras, goals, the story, badges and the next update; what the plan rests on is its rows.
        sentence: "Where Purify is, and what comes next.",
        views: [
          { tab: "owner-investors", label: "Overview" },
          { tab: "owner-today", label: "Counted", folded: true },
          { tab: "owner-model", label: "The model", folded: true },
          { tab: "owner-markets", label: "Markets", folded: true },
          { tab: "owner-plan", label: "The investor plan", folded: true },
        ],
      },
    ],
  },
];

export const ADMIN_PAGES: AdminPage[] = ADMIN_PAGE_GROUPS.flatMap((g) => g.pages);

/** Every tab id some page holds. */
export const ADMIN_VIEW_TABS: string[] = ADMIN_PAGES.flatMap((p) => p.views.map((v) => v.tab));

/**
 * Ids that are no longer views, and where their bookmarks land. `intent` is
 * handed to the view it lands on (lib/admin/viewIntent.ts), so an old link to
 * Verification opens the readers who are waiting on him, not the whole list.
 *
 * Every entry must land on a view some page holds; pages.test.ts holds that,
 * and that no retired id is also a live view.
 */
export const RETIRED_VIEWS: Record<string, { tab: string; intent?: string }> = {
  // The Traffic tab's old name, from before the 1.8 patch.
  growth: { tab: "traffic" },
  // Users became one directory (the owner's pick C on sheet r3-15): the blue
  // check queue is its "Waiting on you" filter, and badges are given from a
  // reader's card.
  verification: { tab: "users", intent: "waiting" },
  badges: { tab: "users", intent: "badges" },
  // Fulfillment's tiles and board retired into Orders (the owner's r3-16
  // pick B), and Sourcing into the Catalogue, which opens Sourcing when the
  // admin was opened on its old address (lib/admin/handoff.ts).
  fulfillment: { tab: "orders" },
  sourcing: { tab: "shop" },
  // The Catalogue's Marketplace, opened the same way: the email of a store that asks to open leads to it
  // (lib/email/ownerLetters.ts).
  marketplace: { tab: "shop" },
};

/** Where an id lands: itself when it is a view, its replacement when it is retired, null otherwise. */
export function landingOf(tab: string): { tab: string; intent?: string } | null {
  if (ADMIN_VIEW_TABS.includes(tab)) return { tab };
  return Object.prototype.hasOwnProperty.call(RETIRED_VIEWS, tab) ? RETIRED_VIEWS[tab] : null;
}

/**
 * The views a page draws as its tabs, and the rail as its rows: every view
 * that is not folded into the page itself. A page left with one has no tab
 * row at all.
 */
export function tabViews(page: AdminPage): AdminPageView[] {
  return page.views.filter((v) => !v.folded);
}

/**
 * The views a page shows on a phone, where a row holds four names and not seven (docs/plans/v2.1/traffic-phone).
 * `holds` are the views each stands for, so a link to Live opens Now.
 */
export type PhoneView = { tab: string; label: string; holds: readonly string[] };
const ON_A_PHONE: Record<string, readonly (PhoneView & { sentence: string })[]> = {
  traffic: [
    { tab: "traffic", label: "Now", holds: ["traffic-map", "traffic-live"], sentence: "Who is here, where they are, and each day." },
    { tab: "sources", label: "Where from", holds: [], sentence: "How they found us, their countries, and what they read on." },
    { tab: "onboarding", label: "New readers", holds: [], sentence: "What they say when they begin, and who comes back." },
    { tab: "screens", label: "In use", holds: ["in-use"], sentence: "What is opened, where readers leave, and what they use." },
  ],
};
export function phoneViews(page: AdminPage): readonly PhoneView[] {
  return ON_A_PHONE[page.id] ?? tabViews(page).map((v) => ({ tab: v.tab, label: v.label, holds: [] }));
}
/** The phone's view that shows a tab: its own, or the one that holds it. */
export function phoneViewOf(page: AdminPage, tab: string): string {
  return phoneViews(page).find((v) => v.tab === tab || v.holds.includes(tab))?.tab ?? tab;
}

/** What the search lists of a page: on a phone the names the phone has, each still found by the rail's (`also`). */
export function searchViews(page: AdminPage, phone: boolean): { id: string; label: string; eyebrow: string; also?: string }[] {
  const own = phone ? ON_A_PHONE[page.id] : undefined;
  if (!own) return page.views.map((v) => ({ id: v.tab, label: viewName(page, v), eyebrow: headingOf(page, v.tab).sentence }));
  return own.map((v) => ({
    id: v.tab,
    label: `${page.label}: ${v.label}`,
    eyebrow: v.sentence,
    also: page.views.filter((w) => w.tab === v.tab || v.holds.includes(w.tab)).map((w) => w.label).join(" "),
  }));
}

/** The page a tab id is a view of, or null for an id no page holds. */
export function pageOf(tab: string): AdminPage | null {
  return ADMIN_PAGES.find((p) => p.views.some((v) => v.tab === tab)) ?? null;
}

/**
 * The page an id opens, retired ids included: the usage log keeps the ids
 * he used before they were retired, and his time on Verification is still
 * time on Users.
 */
export function pageOfAny(tab: string): AdminPage | null {
  const to = landingOf(tab);
  return to ? pageOf(to.tab) : null;
}

/** The retired ids that land on a view, so its badge can count what they counted. */
export function aliasesOf(tab: string): string[] {
  return Object.entries(RETIRED_VIEWS)
    .filter(([, to]) => to.tab === tab)
    .map(([id]) => id);
}

/** The group a page starts in. The rail may have moved it since (lib/admin/rail.ts). */
export function groupOf(pageId: string): AdminPageGroup | null {
  return ADMIN_PAGE_GROUPS.find((g) => g.pages.some((p) => p.id === pageId)) ?? null;
}

/**
 * A view's full name: its page's, then its own when the page holds more than
 * one view and the two differ, so a page of one view reads "Messages" and not
 * "Messages: Messages".
 */
export function viewName(page: AdminPage, view: AdminPageView): string {
  return page.views.length > 1 && view.label !== page.label ? `${page.label}: ${view.label}` : page.label;
}

/** The view label for a tab id, for the search box and the usage readout. */
export function viewLabel(tab: string): string {
  for (const p of ADMIN_PAGES) {
    const v = p.views.find((x) => x.tab === tab);
    if (v) return viewName(p, v);
  }
  const to = Object.prototype.hasOwnProperty.call(RETIRED_VIEWS, tab) ? RETIRED_VIEWS[tab] : null;
  return to ? viewLabel(to.tab) : tab;
}

/**
 * What the page says at its head while a view is open: the view's own title
 * and sentence when it has them, else the page's name and sentence.
 */
export function headingOf(page: AdminPage, tab: string): { title: string; sentence: string } {
  const v = page.views.find((x) => x.tab === tab);
  return { title: v?.title ?? page.label, sentence: v?.sentence ?? page.sentence };
}
