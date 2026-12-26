/**
 * The Update Hierarchy: the six things every Purify release must account for.
 *
 * From the owner's board, "Purify's Update Hierarchy (things that must be
 * included in every update)". It lived as a picture until 2026-09-14, and a
 * picture cannot stop a release. This module is the one vocabulary the patch
 * note editor, the reader's /whats-new page, the propose script and the release
 * test all read, and docs/UPDATE-HIERARCHY.md is the prose around it.
 *
 * "MUST BE INCLUDED" IS ENFORCED AS "MUST BE ACCOUNTED FOR". Not every release
 * has a saints pack, and a rule that demanded one would get a filler line
 * written to satisfy it, which is worse than no rule. So from 1.4 on, each
 * release carries a checklist in data/changelog/checklists/<version>.json that
 * marks every category either shipped, in which case the note must have at
 * least one item filed under it, or skipped with a reason. The reason is for
 * the owner and the repo; readers never see "no new saints this release".
 * lib/whatsNew/__tests__/updateHierarchy.test.ts is what refuses the bump.
 *
 * No `server-only`: the admin editor and the reader page both import it.
 */

export const UPDATE_CATEGORY_IDS = ["fixes", "saints", "library", "shop", "perks", "stats"] as const;

export type UpdateCategoryId = (typeof UPDATE_CATEGORY_IDS)[number];

export type UpdateCategory = {
  id: UpdateCategoryId;
  /** The board's number, 1 to 6. Also the order readers see. */
  rank: number;
  emoji: string;
  label: string;
  /** The board's parenthetical, e.g. "Fixes". */
  short: string;
  subItems: { id: string; label: string; covers: string }[];
};

export const UPDATE_CATEGORIES: readonly UpdateCategory[] = [
  {
    id: "fixes",
    rank: 1,
    emoji: "🐛",
    label: "Bugs and Maintenance",
    short: "Fixes",
    subItems: [
      { id: "1.1", label: "Textual errors", covers: "Typos, missing verse punctuation, translation alignment." },
      { id: "1.2", label: "State retention bugs", covers: "Reading position, prayer rope counts or light and dark preferences forgotten on reload." },
      { id: "1.3", label: "Layout shifts", covers: "Rendering glitches across phone aspect ratios and Safari and Android web views." },
      { id: "1.4", label: "Backend performance", covers: "Cache cleanup, package updates, faster data fetches." },
    ],
  },
  {
    id: "saints",
    rank: 2,
    emoji: "🕯️",
    label: "New Saint Additions",
    short: "Saints Packs",
    subItems: [
      { id: "2.1", label: "Biographical profiles", covers: "Full-length, curated lives of newly added saints and martyrs." },
      { id: "2.2", label: "Hymnography sync", covers: "Troparia and Kontakia attached to their feast days." },
      { id: "2.3", label: "Iconography assets", covers: "Lightweight, high-definition icons styled for the app." },
    ],
  },
  {
    id: "library",
    rank: 3,
    emoji: "📖",
    label: "Library Experience",
    short: "UX Additions",
    subItems: [
      { id: "3.1", label: "Ambient reading modes", covers: "Low-contrast palettes such as Candlelight and Monastery tones." },
      { id: "3.2", label: "Parallel view controls", covers: "Side-by-side or interlinear text alignment across screen sizes." },
      { id: "3.3", label: "Focus typography", covers: "Line padding, spacing and micro-interactions for long devotional reading." },
    ],
  },
  {
    id: "shop",
    rank: 4,
    emoji: "🛒",
    label: "Shop Additions",
    short: "Shop",
    subItems: [
      { id: "4.1", label: "Product catalog drops", covers: "EIKON boxes, art prints and new items in the store." },
      { id: "4.2", label: "Checkout UX", covers: "Cart actions, payment and shipping address verification." },
      { id: "4.3", label: "Storefront UI", covers: "How collections and featured goods are shown on the shop page." },
    ],
  },
  {
    id: "perks",
    rank: 5,
    emoji: "💎",
    label: "Subscription Perks",
    short: "Tier Drops",
    subItems: [
      { id: "5.1", label: "Subscriber content", covers: "Plus-only commentaries, anthologies and rare patristic bundles." },
      { id: "5.2", label: "Premium interface skins", covers: "Subscriber themes or custom fonts." },
      { id: "5.3", label: "Entitlement verification", covers: "Keeping a reader's tier correct across every platform." },
    ],
  },
  {
    id: "stats",
    rank: 6,
    emoji: "📈",
    label: "Stats Updates",
    short: "Growth",
    subItems: [
      { id: "6.1", label: "Traction milestones", covers: "Community totals such as active readers or accounts created." },
      { id: "6.2", label: "Library size", covers: "How many verses, books or saints the library now holds." },
    ],
  },
];

const BY_ID = new Map(UPDATE_CATEGORIES.map((c) => [c.id, c]));

export function isCategoryId(x: unknown): x is UpdateCategoryId {
  return typeof x === "string" && BY_ID.has(x as UpdateCategoryId);
}

export function categoryById(id: UpdateCategoryId): UpdateCategory {
  return BY_ID.get(id)!;
}

/* ── items ───────────────────────────────────────────────────────────────── */

/** An item filed under one of the six categories. */
/** A picture of a change, under its line on What's new (2.0): where it is, and its words for a screen reader. */
export type LinePicture = { src: string; alt: string };

/**
 * What makes a line a row of its own on What's new (2.1; his word, 2026-12-25: "revamp the patch notes ... for every
 * single update ... I want it to be more simplified, more clean"): a name of two or three words, and the page it opens.
 */
export type LineHead = {
  title: string;
  /** Where a tap goes: the thing itself, in the app. */
  href?: string;
  /** The catalog keys that say the name, and the line, in the reader's language. Their English is the line's own. */
  say?: [string] | [string, string];
};

export type NoteLine = Partial<LineHead> & {
  category?: UpdateCategoryId;
  text: string;
  /** What the line changed, seen before it and after it (2.0, his call: on any line). Drawn only with both. */
  before?: LinePicture;
  after?: LinePicture;
};

export type CategorizedItem = NoteLine & { category: UpdateCategoryId };

/**
 * One line of a patch note. A plain string is every note written before the
 * hierarchy existed (91 of them) and stays valid forever; an object is a line
 * filed under a category, or one with a name of its own (LineHead), or both. Stored as-is in patch_notes.items, which is jsonb,
 * so the mix needed no migration.
 */
export type NoteItem = string | NoteLine;

export function itemText(it: NoteItem): string {
  return typeof it === "string" ? it : it.text;
}

/** A line as one sentence, where there is no row to draw: a post, a store's text, his review queue. */
export function itemLine(it: NoteItem): string {
  return typeof it !== "string" && it.title ? `${it.title}: ${it.text}` : itemText(it);
}

export function itemCategory(it: NoteItem): UpdateCategoryId | null {
  return typeof it === "string" ? null : (it.category ?? null);
}

/** A line's name and where it opens, as stored: kept only as this app would write them. */
export function headOf(raw: unknown): LineHead | null {
  if (!raw || typeof raw !== "object") return null;
  const { title, href, say } = raw as { title?: unknown; href?: unknown; say?: unknown };
  if (typeof title !== "string" || !title.trim()) return null;
  const keys = Array.isArray(say) && (say.length === 1 || say.length === 2) && say.every((k) => typeof k === "string" && k) ? (say as [string] | [string, string]) : null;
  return { title, ...(typeof href === "string" && /^\/[^/]/.test(href) ? { href } : {}), ...(keys ? { say: keys } : {}) };
}

/** A stable identity for comparing two items, which `!==` cannot do for objects. */
export function itemKey(it: NoteItem | undefined | null): string {
  if (it === undefined || it === null) return "";
  if (typeof it === "string") return it;
  // A picture changed is a line changed (2.0).
  const pics = it.before && it.after ? `\u0000${it.before.src}\u0000${it.before.alt}\u0000${it.after.src}\u0000${it.after.alt}` : "";
  const head = it.title ? `\u0000${it.title}\u0000${it.href ?? ""}` : "";
  return `${it.category ?? ""}\u0000${it.text}${head}${pics}`;
}

/** A stored picture, as it came out of jsonb, a file or a request: kept only whole. */
function pictureOf(raw: unknown): LinePicture | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as { src?: unknown; alt?: unknown };
  return typeof p.src === "string" && p.src && typeof p.alt === "string" && p.alt ? { src: p.src, alt: p.alt } : null;
}

/**
 * Whatever came out of jsonb, a JSON file or a request body, as an item.
 *
 * NEVER DROPS A READER'S LINE. An object whose category is not one of the six
 * (a typo, a category retired later) degrades to its text as a plain string, so
 * it still renders. Only something with no text at all comes back null.
 */
export function normaliseItem(raw: unknown): NoteItem | null {
  if (typeof raw === "string") return raw;
  if (raw && typeof raw === "object") {
    const o = raw as { category?: unknown; text?: unknown; before?: unknown; after?: unknown };
    const text = typeof o.text === "string" ? o.text : null;
    if (text === null) return null;
    const head = headOf(raw);
    if (!isCategoryId(o.category)) return head ? { ...head, text } : text;
    // A line's before and after ride with it (2.0), the two together or neither.
    const before = pictureOf(o.before);
    const after = pictureOf(o.after);
    return { category: o.category, ...head, text, ...(before && after ? { before, after } : {}) };
  }
  if (typeof raw === "number" || typeof raw === "boolean") return String(raw);
  return null;
}

export function normaliseItems(raw: unknown): NoteItem[] {
  if (!Array.isArray(raw)) return [];
  const out: NoteItem[] = [];
  for (const r of raw) {
    const it = normaliseItem(r);
    if (it !== null) out.push(it);
  }
  return out;
}

export type GroupedItems = {
  /** Lines with no category, in their original order. */
  uncategorised: string[];
  /** One group per category that has lines, in hierarchy order. */
  groups: { category: UpdateCategory; items: string[] }[];
};

/** Items grouped the way /whats-new shows them. Empty categories are left out. */
export function groupByCategory(items: readonly NoteItem[]): GroupedItems {
  const uncategorised: string[] = [];
  const buckets = new Map<UpdateCategoryId, string[]>();
  for (const it of items) {
    const cat = itemCategory(it);
    if (!cat) uncategorised.push(itemText(it));
    else (buckets.get(cat) ?? buckets.set(cat, []).get(cat)!).push(itemText(it));
  }
  const groups = UPDATE_CATEGORIES.filter((c) => buckets.has(c.id)).map((c) => ({
    category: c,
    items: buckets.get(c.id)!,
  }));
  return { uncategorised, groups };
}

/** A line as What's new draws it (2.0): its words, and its before and after when it has both. */
export type ShownLine = { text: string; pictures: { before: LinePicture; after: LinePicture } | null };

function shownLine(it: NoteItem): ShownLine {
  const pictures = typeof it !== "string" && it.before && it.after ? { before: it.before, after: it.after } : null;
  return { text: itemText(it), pictures };
}

/** groupByCategory, keeping each line's pictures (What's new's release card, 2.0). */
export function groupLines(items: readonly NoteItem[]): {
  uncategorised: ShownLine[];
  groups: { category: UpdateCategory; lines: ShownLine[] }[];
} {
  const uncategorised: ShownLine[] = [];
  const buckets = new Map<UpdateCategoryId, ShownLine[]>();
  for (const it of items) {
    const cat = itemCategory(it);
    if (!cat) uncategorised.push(shownLine(it));
    else (buckets.get(cat) ?? buckets.set(cat, []).get(cat)!).push(shownLine(it));
  }
  const groups = UPDATE_CATEGORIES.filter((c) => buckets.has(c.id)).map((c) => ({ category: c, lines: buckets.get(c.id)! }));
  return { uncategorised, groups };
}

/**
 * A note in the form every update takes from 2.1: what is new as rows that open it, what joined the library as rows
 * too, then what is better and what is fixed, a short line each.
 */
export type NoteBoard = { fresh: NoteLine[]; library: NoteLine[]; better: ShownLine[]; fixed: ShownLine[] };

/** Null for a note written before that form: none of its lines has a name. */
export function boardOf(items: readonly NoteItem[]): NoteBoard | null {
  const named = items.filter((it): it is NoteLine => typeof it !== "string" && Boolean(it.title));
  if (named.length === 0) return null;
  const plain = items.filter((it) => typeof it === "string" || !it.title);
  return {
    fresh: named.filter((it) => !it.category),
    library: named.filter((it) => it.category),
    better: plain.filter((it) => itemCategory(it) !== "fixes").map(shownLine),
    fixed: plain.filter((it) => itemCategory(it) === "fixes").map(shownLine),
  };
}

/**
 * The most each part holds, and the longest a line runs, so a note is read at a glance: at 390 pixels a row's line
 * stands on one line or two, and the whole note on two screens. The library's nine are what his minimum for an update
 * asks for by name (two chants, two stories, two prayers), beside the saints, the works and a study. Held by
 * __tests__/noteForm.test.ts.
 */
export const NOTE_FORM = { fresh: 6, library: 9, better: 10, fixed: 8, title: 38, line: 64, plain: 60 } as const;

/** How many lines a note files under each category. */
export function coverage(items: readonly NoteItem[]): Record<UpdateCategoryId, number> {
  const out = Object.fromEntries(UPDATE_CATEGORY_IDS.map((id) => [id, 0])) as Record<
    UpdateCategoryId,
    number
  >;
  for (const it of items) {
    const cat = itemCategory(it);
    if (cat && itemText(it).trim()) out[cat] += 1;
  }
  return out;
}

/* ── the release checklist ───────────────────────────────────────────────── */

/** The first release the hierarchy binds. Everything before it is history. */
export const HIERARCHY_SINCE = "1.4";

export type ChecklistEntry = { status: "shipped" } | { status: "skipped"; reason: string };

export type ReleaseChecklist = {
  version: string;
  categories: Record<UpdateCategoryId, ChecklistEntry>;
};

function numericParts(version: string): number[] | null {
  const m = version.trim().match(/^(\d+)(?:\.(\d+))?(?:\.(\d+))?$/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2] ?? 0), Number(m[3] ?? 0)];
}

/**
 * Does the hierarchy bind this version?
 *
 * The "Beta 2.x" series predates the 1.0 renumbering, so a naive numeric
 * compare would call Beta 2.3 newer than 1.4. Anything that is not a plain
 * dotted number is treated as pre-hierarchy.
 */
export function hierarchyApplies(version: string): boolean {
  const v = numericParts(version);
  const since = numericParts(HIERARCHY_SINCE)!;
  if (!v) return false;
  for (let i = 0; i < 3; i++) {
    if (v[i] !== since[i]) return v[i] > since[i];
  }
  return true;
}

/**
 * Everything wrong with a release's checklist, as sentences. Empty means it
 * passes. Pure, so the test, the editor and a script can all ask the same
 * question and get the same answer.
 */
export function checklistProblems(
  checklist: unknown,
  note: { version: string; items: readonly NoteItem[] },
): string[] {
  const problems: string[] = [];
  if (!checklist || typeof checklist !== "object") {
    return [
      `${note.version} has no release checklist. Add data/changelog/checklists/${note.version}.json and account for all six categories (see docs/UPDATE-HIERARCHY.md).`,
    ];
  }
  const c = checklist as { version?: unknown; categories?: unknown };
  if (c.version !== note.version) {
    problems.push(`The checklist names version ${String(c.version)}, but the release is ${note.version}.`);
  }
  const cats = (c.categories && typeof c.categories === "object" ? c.categories : {}) as Record<
    string,
    unknown
  >;
  const counts = coverage(note.items);

  for (const cat of UPDATE_CATEGORIES) {
    const entry = cats[cat.id] as { status?: unknown; reason?: unknown } | undefined;
    const name = `${cat.rank}. ${cat.label}`;
    if (!entry) {
      problems.push(`${name} is not accounted for. Mark it shipped or skipped with a reason.`);
      continue;
    }
    if (entry.status === "shipped") {
      if (counts[cat.id] === 0) {
        problems.push(`${name} is marked shipped, but the note files no line under it.`);
      }
    } else if (entry.status === "skipped") {
      const reason = typeof entry.reason === "string" ? entry.reason.trim() : "";
      if (!reason) problems.push(`${name} is skipped without a reason.`);
      if (/—/.test(reason)) problems.push(`${name}'s reason carries an em dash.`);
      if (counts[cat.id] > 0) {
        problems.push(`${name} is marked skipped, but the note files ${counts[cat.id]} line(s) under it.`);
      }
    } else {
      problems.push(`${name} has status "${String(entry.status)}"; it must be "shipped" or "skipped".`);
    }
  }

  for (const key of Object.keys(cats)) {
    if (!isCategoryId(key)) problems.push(`The checklist has an unknown category "${key}".`);
  }
  return problems;
}
