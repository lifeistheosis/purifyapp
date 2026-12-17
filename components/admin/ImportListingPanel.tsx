"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";

import { draftAge } from "@/lib/admin/productDrafts";
import { challengeIn, parseListing, type ParsedListing } from "@/lib/shop/importListing";
import { centsOf, cleanTitle, hidByTemu, inferKind, priceTiers, SALE_PERCENT, shopDomain, type Kind, type TierId } from "@/lib/shop/importAuto";
import { HANDOFF_ASK, HANDOFF_MARK, HANDOFF_READ_MARK, handoffErrorOf, handoffOf, readAsk, readsInChrome, type Handoff } from "@/lib/shop/importHandoff";
import { cutAndStore, cutterLine, type CutterStep } from "@/lib/shop/cutter";
import { cutDone, keptUrls, makeCover, setOut, shotsFrom, shotsOf, undoCut, type Shot } from "@/lib/shop/importShots";
import { unitEconomics } from "@/lib/shop/pricing";
import type { ShopCategory, ShopClassification } from "@/lib/shop/types";

import { Select, ToolbarButton, type SelectOption } from "./primitives";
import { ImportMedia, type Picked } from "./shop/ImportMedia";

/**
 * Paste a distributor's product link, get a draft listing.
 *
 * The work happens in /api/admin/shop/import: it fetches the page, reads the
 * product out of it, and hands back what it found. This panel is the two steps
 * around that: the box you paste into, and the review card that opens the draft
 * in the product editor. Nothing is ever written to the shop from here; the
 * editor's Save is still the only thing that creates a listing.
 *
 * WHEN THE SHOP BLOCKS THE FETCH (Cloudflare, a CAPTCHA, a bot check) the
 * route says so instead of failing, and the panel opens the way through: open
 * the page in your own browser where you are already a person with a session,
 * copy the page source, paste it here, and the same reader runs on it. There is
 * no solver anywhere in this, by design.
 *
 * The card saves itself as a draft once it has a name, a price, a section and
 * what it is, and again after each change, to the same draft; it stays open for
 * his touches (his word, 2026-12-12: "i paste in the link and click import
 * products and it already does al of it ... no need to the extra 2 clicks").
 *
 * PHOTOS STAY ON THE DISTRIBUTOR'S SERVER unless the box is ticked, because
 * they are the distributor's photos. The box is on until he turns it off, kept
 * on this device (the same word): his claim, made once and kept. lib/shop/imageRights.ts keeps a listing
 * out of the storefront while its main picture is on a supplier CDN, and that
 * gate reads the host, so copying the file into our bucket would hide the
 * problem rather than solve it. Ticking the box is a claim that the supplier
 * allows reseller use, and it sets resaleRightsConfirmed on the sourcing row.
 */

export type ImportedListing = {
  listing: ParsedListing;
  images: { sourceUrl: string; url: string }[];
  /** The listing's video, copied into our own storage on the rights tick; absent on a scan kept before. */
  video?: { sourceUrl: string; url: string } | null;
  slug: string;
  supplierHost: string;
  supplierUrl: string;
  warnings: string[];
};

export type ImportDraftRequest = {
  imported: ImportedListing;
  /** What the shop will charge, in cents. The owner sets it here. */
  retailCents: number;
  /** True when the pictures were copied into our bucket. */
  ownsImages: boolean;
  /**
   * What he settled on the card (lib/shop/importAuto.ts fills each in first): the shop's name for it,
   * its section and what it is (null while the words did not say and he has not picked), and how long
   * it takes to ship (null for a seller he has not listed from yet).
   */
  title?: string;
  /** What the piece costs him with shipping, as he typed it or as the page said; null when neither. */
  costCents?: number | null;
  /** The listing's video in our own storage, or null (none, or left out on the card). */
  videoUrl?: string | null;
  /** The photos as he set them on the card, in the shop's order: cover first, cut-outs in place, left-out ones gone. */
  photos?: string[];
  /** The draft the card already saved, and its address: a later save updates it in place, never a second draft. */
  productId?: string;
  slug?: string;
  category?: ShopCategory | null;
  classification?: ShopClassification | null;
  dispatch?: { min: number; max: number } | null;
};

type Blocked = { challenge: string; message: string };

// ── The last scan, kept on this device ────────────────────────────────────
// A scan is a network round trip, sometimes a CAPTCHA cleared by hand and a
// page source pasted in. It used to live in component state only, so a closed
// tab between "Scan page" and "Open as a draft" meant doing all of it again.
// It is kept here until it is opened as a draft (the editor's own draft takes
// over from there) or cleared. Offered back with a button rather than restored
// silently, because the admin renders on the server first and a restore
// during hydration would paint one thing and then another.
const SCAN_KEY = "purify:admin.importScan.v1";
const SCAN_EVENT = "purify:admin-import-scan";
type StoredScan = {
  url: string;
  result: ImportedListing;
  retail: string;
  copyImages: boolean;
  savedAt: number;
  /** The card's choices; absent on a scan kept before the card had them, and worked out again. */
  name?: string;
  category?: ShopCategory | null;
  classification?: ShopClassification | null;
  cost?: string;
  tier?: TierId | null;
  /** The photos as he set them (cover, cut-outs, left out); absent on a scan kept before, and laid out again. */
  shots?: Shot[];
  videoOut?: boolean;
};

/**
 * "Copy the photos and video" as he last set it, on this device, and on until he turns it off (his word,
 * 2026-12-12: "i paste in the link and click import products and it already does al of it and imports everything
 * cleanly"). Still his claim, made once and kept, that the sellers he imports from let resellers use their photos.
 */
const COPY_KEY = "purify:admin.importCopy.v1";
const COPY_EVENT = "purify:admin-import-copy";
function readCopy(): boolean {
  try {
    return window.localStorage.getItem(COPY_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeCopy(on: boolean) {
  try {
    window.localStorage.setItem(COPY_KEY, on ? "1" : "0");
  } catch {
    /* storage refused: the tick holds for this visit only */
  }
  window.dispatchEvent(new CustomEvent(COPY_EVENT));
}
function subscribeCopy(cb: () => void) {
  window.addEventListener(COPY_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(COPY_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Where the last import was read from, so "Copy to our storage" can read it again with the photos copied. */
type Source = { kind: "link" } | { kind: "page"; html: string } | { kind: "browser"; listing: ParsedListing };

/**
 * Whether the Purify extension is in this Chrome: its script on the admin page marks the page (HANDOFF_MARK).
 * Watched, not read once: after an update the extension puts its script back in an open tab, later than the card.
 */
function watchExtension(changed: () => void) {
  const watch = new MutationObserver(changed);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: [HANDOFF_MARK, HANDOFF_READ_MARK] });
  return () => watch.disconnect();
}
const extensionHere = () => document.documentElement.hasAttribute(HANDOFF_MARK);
/** From 1.6.0 it also reads a Temu link by itself (HANDOFF_READ_MARK). */
const readsHere = () => document.documentElement.hasAttribute(HANDOFF_READ_MARK);

/**
 * A phone or a tablet: no extension runs there and no page source can be copied out of one, so Temu's box says
 * what does work instead (his phone import, 2026-12-13: "update mobile parsing its not right").
 */
const TOUCH = "(pointer: coarse)";
function watchTouch(changed: () => void) {
  const query = window.matchMedia(TOUCH);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
}
const touchHere = () => window.matchMedia(TOUCH).matches;

/**
 * Whether Temu's photos and price must come from his computer: a phone or a tablet, where no extension runs.
 * The card's Temu box and the Shop's To finish both ask (his pick A, 2026-12-13).
 */
export function useTemuOnComputer(): boolean {
  const extension = useSyncExternalStore(watchExtension, extensionHere, () => false);
  const touch = useSyncExternalStore(watchTouch, touchHere, () => false);
  return touch && !extension;
}

function readScanRaw(): string {
  try {
    return window.localStorage.getItem(SCAN_KEY) ?? "";
  } catch {
    return "";
  }
}

function writeScan(scan: StoredScan | null) {
  try {
    if (scan) window.localStorage.setItem(SCAN_KEY, JSON.stringify(scan));
    else window.localStorage.removeItem(SCAN_KEY);
  } catch {
    /* storage refused: the scan simply is not kept */
  }
  window.dispatchEvent(new CustomEvent(SCAN_EVENT));
}

/** A scan as it is kept, with the moment it was kept. Outside the component: the clock is not read in a render. */
function stamped(scan: Omit<StoredScan, "savedAt">): StoredScan {
  return { ...scan, savedAt: Date.now() };
}

function subscribeScan(cb: () => void) {
  window.addEventListener(SCAN_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(SCAN_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function parseScan(raw: string): StoredScan | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as StoredScan;
    return v && typeof v.url === "string" && v.result?.listing ? v : null;
  } catch {
    return null;
  }
}

const field =
  "w-full rounded-[var(--adm-radius-sm)] border border-paper/15 bg-night px-3 py-2 font-sans text-detail text-paper placeholder:text-paper/56 focus:outline-none focus:border-paper/40";
const label = "block font-sans text-caption text-paper/55";

function money(cents: number | null | undefined): string {
  return cents == null ? "n/a" : `$${(cents / 100).toFixed(2)}`;
}

/** "temu.com" as he says it: "Temu", under any subdomain ("share.temu.com" read "Share", 2026-12-12). */
function sellerName(host: string): string {
  const first = shopDomain(host).split(".")[0] ?? host;
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : host;
}

/** What the card fills in by itself from what the page said (lib/shop/importAuto.ts). */
function firstGuess(imported: ImportedListing, margin: number | null | undefined) {
  const l = imported.listing;
  const named = cleanTitle(l.title ?? "", imported.supplierHost);
  // The name says what a thing is more surely than the seller's paragraph does; the paragraph is asked
  // only when the name says nothing.
  const fromName = inferKind(l.title ?? "");
  const fromText = inferKind(l.description ?? "");
  const kind: Kind = {
    category: fromName.category ?? fromText.category,
    classification: fromName.classification ?? fromText.classification,
  };
  // The page's price is the cost to start from; he adds shipping. Standard is his usual margin.
  const cost = l.priceCents !== null ? (l.priceCents / 100).toFixed(2) : "";
  const standard = l.priceCents !== null ? priceTiers(l.priceCents, margin).find((t) => t.id === "standard") : undefined;
  return {
    name: named.title,
    dropped: named.dropped,
    kind,
    cost,
    tier: standard ? ("standard" as TierId) : null,
    retail: standard ? (standard.priceCents / 100).toFixed(2) : "",
  };
}

/** The reader's own notes that the card already says in its place: the cost line, and the photos' column. */
const SAID_ON_THE_CARD = ["No price found on the page.", "No pictures found."];

/** The photos as the import brought them: copied into our storage on the tick, else the seller's own. */
function shotsOfResult(imported: ImportedListing): Shot[] {
  return imported.images.length ? shotsOf(imported.images.map((i) => i.url), true) : shotsOf(imported.listing.images, false);
}

export function ImportListingPanel({
  onDraft,
  onSave,
  onOpenSaved,
  cutter = cutAndStore,
  busyLabel,
  usualMargin,
  shippingFor,
  categoryOptions,
  classificationOptions,
  finish,
  findListing,
}: {
  /**
   * Finish (the Shop's To finish; his pick A, 2026-12-13): a draft saved where Temu kept its photos and price (his
   * phone), read now in this Chrome as Import reads, and saved over itself.
   */
  finish?: { id: string; slug: string; url: string };
  /** The shop's own piece for a listing, if it has one: a draft takes the card's saves, a piece in the shop is said. */
  findListing?: (url: string) => { id: string; slug: string; title: string; draft: boolean } | null;
  /** More details: the full editor, every field, with what the card holds already in. */
  onDraft: (req: ImportDraftRequest) => void;
  /**
   * Saves the card as a draft: a new one, or the one it saved before (req.productId). Answers the draft's id and
   * address, or the line to show when it did not save. The card calls it by itself once it has what a draft needs.
   */
  onSave?: (req: ImportDraftRequest) => Promise<{ id: string; slug: string } | { error: string }>;
  /** More details once the card has saved: the editor on that draft, never a second one. */
  onOpenSaved?: (id: string) => void;
  /** Remove background (lib/shop/cutter.ts, in this browser); the preview hands in one of its own. */
  cutter?: (photoUrl: string, onStep?: (s: CutterStep) => void) => Promise<{ url: string } | { error: string }>;
  /** Shown on the button while the parent is opening the editor. */
  busyLabel?: string;
  /** The margin his listings keep (lib/shop/importAuto.ts, usualMargin); null while too few to tell. */
  usualMargin?: number | null;
  /** The shipping time he gives a seller's listings, or null for a seller he has not listed from. */
  shippingFor?: (host: string) => { min: number; max: number } | null;
  categoryOptions: readonly SelectOption<ShopCategory>[];
  classificationOptions: readonly SelectOption<ShopClassification>[];
}) {
  const [url, setUrl] = useState(finish?.url ?? "");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<Blocked | null>(null);
  const [pasted, setPasted] = useState("");
  const copyImages = useSyncExternalStore(subscribeCopy, readCopy, () => true);
  const setCopyImages = writeCopy;
  // The draft the card saved (it saves by itself), the last state it tried to save, and whether that failed.
  const [saved, setSaved] = useState<{ id: string; slug: string } | null>(finish ? { id: finish.id, slug: finish.slug } : null);
  const [lastKey, setLastKey] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  // A listing the shop already sells: named on the card, and no second piece is saved for it.
  const [already, setAlready] = useState<string | null>(null);
  // The link the card last imported: a new one pasted over it makes the button Import again, without Clear.
  const [triedUrl, setTriedUrl] = useState(finish?.url ?? "");
  const [result, setResult] = useState<ImportedListing | null>(null);
  const [retail, setRetail] = useState<string>("");
  const [name, setName] = useState("");
  const [dropped, setDropped] = useState<string[]>([]);
  const [category, setCategory] = useState<ShopCategory | null>(null);
  const [classification, setClassification] = useState<ShopClassification | null>(null);
  const [costText, setCostText] = useState("");
  const [tier, setTier] = useState<TierId | null>(null);
  const [sourceOpen, setSourceOpen] = useState(false);
  // The photos as he sets them, the video's place, and which one the large square shows.
  const [shots, setShots] = useState<Shot[]>([]);
  const [videoOut, setVideoOut] = useState(false);
  const [picked, setPicked] = useState<Picked>(0);
  const [cutting, setCutting] = useState<number | null>(null);
  const [cutNote, setCutNote] = useState<{ text: string; error: boolean } | null>(null);
  const [source, setSource] = useState<Source | null>(null);
  const [copying, setCopying] = useState(false);
  // Chrome is reading a Temu link in a tab beside this one (the extension, from 1.6.0), and how long it may take.
  const [chromeReading, setChromeReading] = useState(false);
  const readTimer = useRef<number | null>(null);
  // The raw string is the store's snapshot (a stable primitive); parsed below.
  const storedRaw = useSyncExternalStore(subscribeScan, readScanRaw, () => "");
  // Not while finishing a draft: the card is on that draft, not on the last import.
  const stored = result || finish ? null : parseScan(storedRaw);
  const extension = useSyncExternalStore(watchExtension, extensionHere, () => false);
  const canRead = useSyncExternalStore(watchExtension, readsHere, () => false);
  // Temu's photos and price come only from a browser: on a phone, without the extension, from the computer's.
  const temuOnComputer = useTemuOnComputer();

  function keep(next: Partial<StoredScan> & { result: ImportedListing }) {
    if (saved) return;
    writeScan(stamped({ url, retail, copyImages, name, category, classification, cost: costText, tier, shots, videoOut, ...next }));
  }

  /** Lays a scan out on the card: what it guessed, or what he had already changed on it. */
  function lay(imported: ImportedListing, kept?: Partial<StoredScan>) {
    const guess = firstGuess(imported, usualMargin);
    setResult(imported);
    setShots((kept?.shots && shotsFrom(kept.shots)) || shotsOfResult(imported));
    setVideoOut(kept?.videoOut ?? false);
    setPicked(0);
    setCutNote(null);
    setName(kept?.name ?? guess.name);
    setDropped(guess.dropped);
    setCategory(kept?.category !== undefined ? kept.category : guess.kind.category);
    setClassification(kept?.classification !== undefined ? kept.classification : guess.kind.classification);
    setRetail(kept?.retail ?? guess.retail);
    setCostText(kept?.cost ?? guess.cost);
    setTier(kept?.tier !== undefined ? kept.tier : guess.tier);
    setSourceOpen(false);
    return guess;
  }

  /**
   * Asks the server to read a listing: from its link, from a page he pasted, or from the fields the extension's
   * page gave (read here in his browser). With `carry`, it is the same listing read again to copy its photos
   * and video in, and the photos keep the order, the cover and the left-out marks he gave them.
   */
  async function read(src: Source, withImages: boolean, at = url.trim(), carry?: { shots: Shot[]; videoOut: boolean }) {
    if (!at) {
      setError("Paste the link first.");
      return;
    }
    if (carry) setCopying(true);
    else setBusy(true);
    setError(null);
    setBlocked(null);
    try {
      const res = await fetch("/api/admin/shop/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: at,
          withImages,
          ...(src.kind === "page" ? { html: src.html } : src.kind === "browser" ? { listing: src.listing } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ImportedListing> & {
        ok?: boolean;
        blocked?: boolean;
        challenge?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? `That did not work (${res.status}).`);
        return;
      }
      if (data.blocked) {
        setBlocked({
          challenge: data.challenge ?? "a check",
          message: data.message ?? "That shop is not letting the server read the page.",
        });
        return;
      }
      if (!data.ok || !data.listing) {
        setError(data.message ?? "Nothing on that page looked like a product.");
        return;
      }
      const imported = data as ImportedListing;
      setSource(src);
      if (carry) {
        // Each photo he set is now its copy in our storage, where it came in; one that would not copy stays as it was.
        const copied = carry.shots.map((s) => {
          const hit = imported.images.find((i) => i.sourceUrl === s.url);
          return hit ? { ...s, url: hit.url, ours: true } : s;
        });
        setResult(imported);
        setShots(copied);
        setCopyImages(true);
        keep({ result: imported, url: at, copyImages: true, shots: copied, videoOut: carry.videoOut });
        return;
      }
      const guess = lay(imported);
      // The same listing again, by its link or another (lib/shop/importAuto.ts, listingKey): a draft it already is
      // takes this card's saves, never a second draft; a piece already in the shop is named, and nothing is saved.
      const known = findListing?.(imported.supplierUrl) ?? findListing?.(at) ?? null;
      if (known?.draft) setSaved((s) => s ?? { id: known.id, slug: known.slug });
      else if (known) setAlready(known.title);
      setBlocked(null);
      setPasted("");
      keep({ result: imported, retail: guess.retail, url: at, name: guess.name, category: guess.kind.category, classification: guess.kind.classification, cost: guess.cost, tier: guess.tier, shots: shotsOfResult(imported), videoOut: false });
    } catch {
      setError("The network dropped. Try again.");
    } finally {
      setBusy(false);
      setCopying(false);
    }
  }

  const scan = (html?: string) => read(html ? { kind: "page", html } : { kind: "link" }, copyImages);

  /** Stops waiting for Chrome's read: its answer came, or did not in time. */
  function stopReading() {
    if (readTimer.current !== null) window.clearTimeout(readTimer.current);
    readTimer.current = null;
    setChromeReading(false);
  }

  /**
   * Asks the extension to open the link in a tab beside this one, read it once loaded and close it (from 1.6.0; his
   * word, 2026-12-12: "i want the extension to automatically do this job seemlessly"). The answer comes back as a
   * hand-over, read here like Send to Purify's, or as the extension's own words when it could not.
   */
  function readInChrome(at: string) {
    stopReading();
    setError(null);
    setBlocked(null);
    setSourceOpen(false);
    setChromeReading(true);
    readTimer.current = window.setTimeout(() => {
      readTimer.current = null;
      setChromeReading(false);
      setError("Chrome did not answer in time. Press Send to Purify on the listing's tab, or paste the page source.");
    }, 70_000);
    window.postMessage(readAsk(at), window.location.origin);
  }

  /** Import: a Temu link is read in his Chrome when the extension reads by itself; any other link by the server. */
  function importLink() {
    const at = url.trim();
    if (!at) {
      setError("Paste the link first.");
      return;
    }
    // A new link pasted over the last one: a new card, and a new draft when it saves.
    if (result || blocked) clearCard();
    setTriedUrl(at);
    if (readsInChrome(at, canRead)) readInChrome(at);
    else void scan();
  }

  // A listing the extension read in his own browser (lib/shop/importHandoff.ts): read here, and only its fields
  // go on to the server. Asked for once, when the card opens; the extension answers only when one is waiting.
  const takeHandoff = useEffectEvent((h: Handoff) => {
    stopReading();
    setUrl(h.url);
    // The address Chrome landed on (a share link's product page) is the one imported: Clear, not Import, beside it.
    setTriedUrl(h.url);
    setSourceOpen(false);
    const listing = parseListing(h.html, h.url);
    if (!listing.title && listing.priceCents === null && listing.images.length === 0) {
      const wall = challengeIn(h.html, 200);
      setError(
        wall
          ? `The tab showed ${wall}, not the product. Clear it there, then press Send to Purify again.`
          : "Nothing on that tab looked like a product. Open the product's own page and press Send to Purify again.",
      );
      return;
    }
    void read({ kind: "browser", listing }, copyImages, h.url);
  });
  const takeReadError = useEffectEvent((said: string) => {
    stopReading();
    setError(said);
  });
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== window || e.origin !== window.location.origin) return;
      const handed = handoffOf(e.data);
      if (handed) {
        takeHandoff(handed);
        return;
      }
      const said = handoffErrorOf(e.data);
      if (said) takeReadError(said);
    };
    window.addEventListener("message", on);
    window.postMessage(HANDOFF_ASK, window.location.origin);
    return () => window.removeEventListener("message", on);
  }, []);

  // Finish: the card starts on the draft (its link, and the draft its saves go to), and the link is read once, as
  // Import reads it: in this Chrome from the extension, else by the server.
  const finishStarted = useRef(false);
  const startFinish = useEffectEvent(() => {
    if (!finish || finishStarted.current) return;
    finishStarted.current = true;
    if (readsInChrome(finish.url, canRead)) readInChrome(finish.url);
    else void read({ kind: "link" }, copyImages, finish.url);
  });
  useEffect(() => queueMicrotask(() => startFinish()), []);

  /** Copies the photos and video in (his claim that the seller lets resellers use them), keeping what he set. */
  function copyIn() {
    if (!result) return;
    void read(source ?? { kind: "link" }, true, url.trim(), { shots, videoOut });
  }

  /** The photos as he set them, kept on this device with the rest of the card. */
  function putShots(next: Shot[]) {
    setShots(next);
    if (result) keep({ result, shots: next });
  }

  /**
   * Remove background, in this browser (lib/shop/cutter.ts; his word, 2026-12-12: "i need a fully free local model"):
   * the cut-out takes the photo's place, the photo kept for Undo. The first cut fetches the cutter and says so.
   */
  async function cut(i: number) {
    const s = shots[i];
    if (!s || !result) return;
    setCutting(i);
    setCutNote(null);
    const out = await cutter(s.url, (step) => setCutNote({ text: cutterLine(step), error: false }));
    setCutting(null);
    if ("error" in out) {
      setCutNote({ text: out.error, error: true });
      return;
    }
    putShots(cutDone(shots, i, out.url));
    setCutNote(null);
  }

  function reset() {
    clearCard();
    setUrl("");
  }

  /** Everything the card holds but the link: what a new import starts from. */
  function clearCard() {
    setResult(null);
    setBlocked(null);
    setPasted("");
    setError(null);
    setRetail("");
    setName("");
    setDropped([]);
    setCategory(null);
    setClassification(null);
    setCostText("");
    setTier(null);
    setSourceOpen(false);
    setShots([]);
    setVideoOut(false);
    setPicked(0);
    setCutNote(null);
    setSource(null);
    setSaved(null);
    setLastKey("");
    setSaveFailed(false);
    setAlready(null);
    setTriedUrl("");
    writeScan(null);
  }

  function restoreScan(scan: StoredScan) {
    setUrl(scan.url);
    lay(scan.result, scan);
    setBlocked(null);
    setError(null);
  }

  const pagePrice = result?.listing.priceCents ?? null;
  const cost = centsOf(costText);
  const tiers = cost !== null ? priceTiers(cost, usualMargin) : [];
  const retailCents = Math.round(Number.parseFloat(retail || "0") * 100);
  const priced = Number.isFinite(retailCents) && retailCents > 0;
  const kept = priced && cost !== null ? unitEconomics(retailCents, cost).marginPct : null;
  const keptOnSale = priced && cost !== null ? unitEconomics(Math.round((retailCents * (100 - SALE_PERCENT)) / 100), cost).marginPct : null;
  // Temu answers our server with a sign-in wall: its price and photos come only from the page's source.
  // Temu shows our server a sign-in page: its title and at most its cover come, never the price. That is the wall
  // with or without the cover (his share link, 2026-12-12, came in as one photo and looked complete).
  const temuHid = Boolean(result && hidByTemu(result.supplierHost, pagePrice, result.listing.images.length));

  function choose(id: TierId, cents: number) {
    if (!result) return;
    const text = (cents / 100).toFixed(2);
    setTier(id);
    setRetail(text);
    keep({ result, tier: id, retail: text });
  }
  const ships = result ? (shippingFor?.(result.supplierHost) ?? null) : null;
  const request = (): ImportDraftRequest | null =>
    result
      ? {
          imported: result,
          retailCents,
          ownsImages: result.images.length > 0,
          title: name.trim(),
          costCents: cost,
          videoUrl: videoOut ? null : (result.video?.url ?? null),
          photos: keptUrls(shots),
          category,
          classification,
          dispatch: ships,
          ...(saved ? { productId: saved.id, slug: saved.slug } : {}),
        }
      : null;
  // On a phone Temu keeps its photos and price from us: the draft saves without them, at 0, for his computer to
  // finish (his pick A, 2026-12-13); nothing at 0 can go live (app/api/admin/shop/products, listings).
  const waitsForComputer = Boolean(result && temuHid && temuOnComputer);
  const ready = Boolean(result && !already && name.trim().length >= 3 && (priced || waitsForComputer) && category && classification);
  // Each thing once: a note the card already says in its place (the cost line, the photos' column) is not said again.
  const notes = result ? result.warnings.filter((w) => !SAID_ON_THE_CARD.some((said) => w.startsWith(said))) : [];
  // The page had a video that was not copied in (the copy is the rights claim, so it waits for him).
  const videoLeft = Boolean(result && !result.video && result.listing.videos?.length && result.images.length === 0);
  // Words alone in the card's menus: the editor's section marks are typed glyphs, not icons.
  const sections = categoryOptions.map((o) => ({ ...o, icon: undefined }));

  // What a draft would hold now. The card saves itself when this changes and it has a name, a price, a section and
  // what it is (his word, 2026-12-12: "no need to the extra 2 clicks after i click import"); each state once.
  const draftKey =
    result && ready && onSave
      ? JSON.stringify([name.trim(), retailCents, cost, category, classification, keptUrls(shots), videoOut ? null : (result.video?.url ?? null), ships])
      : "";

  async function save() {
    const req = request();
    if (!req || !onSave) return;
    setSaving(true);
    setLastKey(draftKey);
    setError(null);
    const out = await onSave(req);
    setSaving(false);
    if ("error" in out) {
      setSaveFailed(true);
      setError(out.error);
      return;
    }
    setSaveFailed(false);
    setSaved(out);
    // From here the draft holds it; the card's copy on this device would only offer it twice.
    writeScan(null);
  }
  const saveNow = useEffectEvent(() => void save());
  useEffect(() => {
    if (!draftKey || draftKey === lastKey || saving || busy || copying || cutting !== null) return;
    const t = window.setTimeout(() => saveNow(), 900);
    return () => window.clearTimeout(t);
  }, [draftKey, lastKey, saving, busy, copying, cutting]);

  return (
    <div className="space-y-4">
      {stored ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--adm-radius-sm)] border p-3" style={{ borderColor: "var(--adm-line)" }}>
          <p className="min-w-0 font-sans text-detail" style={{ color: "var(--adm-ink)" }}>
            Your last import: <span className="font-semibold">{stored.name || stored.result.listing.title || stored.result.supplierHost}</span>
            <span style={{ color: "var(--adm-ink-3)" }}> · {draftAge(stored.savedAt)}</span>
          </p>
          <div className="flex gap-2">
            <ToolbarButton touch variant="primary" onClick={() => restoreScan(stored)}>
              Bring it back
            </ToolbarButton>
            <ToolbarButton touch onClick={() => writeScan(null)}>
              Dismiss
            </ToolbarButton>
          </div>
        </div>
      ) : null}

      {/* One box and one button: the link is all it asks for. */}
      <div className="flex gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !busy && !chromeReading) importLink();
          }}
          placeholder="Paste a product link"
          aria-label="Product link"
          className={`${field} min-h-11 min-w-0 flex-1`}
          spellCheck={false}
          inputMode="url"
        />
        {(result || blocked) && url.trim() === triedUrl ? (
          <ToolbarButton touch onClick={reset}>
            Clear
          </ToolbarButton>
        ) : (
          <ToolbarButton touch variant="primary" loading={busy || chromeReading} onClick={importLink}>
            Import
          </ToolbarButton>
        )}
      </div>

      {chromeReading ? (
        // Chrome is reading the Temu link in a tab beside this one; it closes by itself once read.
        <p className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }} aria-live="polite">
          Reading it in your Chrome
        </p>
      ) : null}

      {result ? null : (
        // The whole line is the tick, so a finger finds it (44px), and the box is drawn, not the browser's.
        <button
          type="button"
          role="checkbox"
          aria-checked={copyImages}
          onClick={() => setCopyImages(!copyImages)}
          className="flex min-h-11 w-full items-center gap-2.5 text-start"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden className="shrink-0">
            <rect
              x="1.25"
              y="1.25"
              width="15.5"
              height="15.5"
              rx="4"
              fill={copyImages ? "var(--adm-ink)" : "none"}
              stroke={copyImages ? "var(--adm-ink)" : "var(--adm-ink-2)"}
              strokeWidth="1.5"
            />
            {copyImages ? <path d="m5.2 9.2 2.5 2.5 5-5.4" stroke="var(--adm-on-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /> : null}
          </svg>
          <span className="font-sans text-caption" style={{ color: "var(--adm-ink-2)" }}>
            Copy the photos and video to our storage (only if the seller lets resellers use them)
          </span>
        </button>
      )}

      {error ? (
        <p className="font-sans text-detail text-[color:var(--adm-critical)]">{error}</p>
      ) : null}

      {blocked ? (
        <div className="space-y-2 rounded-[var(--adm-radius-sm)] border p-3" style={{ borderColor: "var(--adm-line)" }}>
          <p className="font-sans text-detail" style={{ color: "var(--adm-ink)" }}>
            {blocked.message} It is {blocked.challenge}, and clearing it is yours to do, not
            something this server will try.
          </p>
          <ol className="ms-4 list-decimal space-y-1 font-sans text-caption" style={{ color: "var(--adm-ink-2)" }}>
            <li>
              <a
                href={url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center underline underline-offset-2 pointer-fine:min-h-0"
              >
                Open the page in a tab
              </a>{" "}
              and clear the check.
            </li>
            {extension ? <li>On that tab, press Send to Purify in the extension. Or:</li> : null}
            <li>Press Ctrl+U for the page source, then Ctrl+A and Ctrl+C.</li>
            <li>Paste it below and carry on.</li>
          </ol>
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={4}
            placeholder="Paste the page source here"
            className={`${field} font-sans tabular-nums text-[11px]`}
            spellCheck={false}
          />
          <ToolbarButton touch loading={busy} disabled={pasted.trim().length < 50} onClick={() => void scan(pasted)}>
            Read the pasted page
          </ToolbarButton>
        </div>
      ) : null}

      {result ? (
        <div className="grid gap-6 md:grid-cols-[minmax(0,344px)_minmax(0,1fr)] md:items-start" data-import-card>
          {/* The photos and the video, as the shop will show them (components/admin/shop/ImportMedia.tsx). */}
          <div className="min-w-0 space-y-4">
            {shots.length || result.video ? (
              <ImportMedia
                shots={shots}
                video={result.video?.url ?? null}
                videoOut={videoOut}
                picked={picked}
                onPick={(p) => {
                  setPicked(p);
                  setCutNote(null);
                }}
                onCover={(i) => {
                  putShots(makeCover(shots, i));
                  setPicked(0);
                  setCutNote(null);
                }}
                onOut={(i, out) => putShots(setOut(shots, i, out))}
                onCut={(i) => void cut(i)}
                onUndo={(i) => {
                  putShots(undoCut(shots, i));
                  setCutNote(null);
                }}
                onVideoOut={(out) => {
                  setVideoOut(out);
                  keep({ result, videoOut: out });
                }}
                cutting={cutting}
                note={cutNote?.text ?? null}
                noteIsError={cutNote?.error ?? false}
                seller={sellerName(result.supplierHost)}
                videoLeft={videoLeft}
                onCopy={copyIn}
                copying={copying}
              />
            ) : null}
            {temuHid || !(shots.length || result.video) ? (
              // Temu's sign-in page, or a page without photos: the way to bring them is said where they go.
              <div className="space-y-2 rounded-2xl border p-4" style={{ borderColor: "var(--adm-line)" }}>
                <p className="font-sans text-detail font-semibold" style={{ color: "var(--adm-ink)" }}>
                  {temuHid ? (shots.length ? "Temu hid the price and the other photos" : "Temu hid the photos and price") : "No photos on the page"}
                </p>
                <p className="font-sans text-caption" style={{ color: "var(--adm-ink-2)" }}>
                  {temuHid
                    ? source?.kind === "browser"
                      ? "That tab was not the product's own page. Open the product on Temu, then press Send to Purify again."
                      : canRead
                        ? "Your Chrome can read it for you, or paste the page source."
                        : extension
                          ? "On the listing's tab, press Send to Purify in the extension, or paste the page source."
                          : temuOnComputer
                            ? "On your computer, press Finish on it in the Shop, and Chrome reads them there."
                            : "Paste the page source to bring them in."
                    : "Add them in More details."}
                </p>
                {temuHid && canRead && source?.kind !== "browser" ? (
                  <ToolbarButton touch variant="primary" loading={chromeReading} onClick={() => readInChrome(url.trim())}>
                    Read it in Chrome
                  </ToolbarButton>
                ) : null}
                {temuHid && !temuOnComputer ? (
                  <>
              {sourceOpen ? (
                <>
                  <p className="font-sans text-caption" style={{ color: "var(--adm-ink-2)" }}>
                    Open the page, press Ctrl+U, then Ctrl+A and Ctrl+C, and paste it here.
                  </p>
                  <textarea
                    value={pasted}
                    onChange={(e) => setPasted(e.target.value)}
                    rows={3}
                    placeholder="Paste the page source here"
                    aria-label="The page source"
                    className={`${field} font-sans tabular-nums text-[11px]`}
                    spellCheck={false}
                  />
                  <ToolbarButton touch loading={busy} disabled={pasted.trim().length < 50} onClick={() => void scan(pasted)}>
                    Read the page
                  </ToolbarButton>
                </>
              ) : (
                <ToolbarButton touch onClick={() => setSourceOpen(true)}>
                  Paste the page source
                </ToolbarButton>
              )}
                  </>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="min-w-0 space-y-4">
            <label className="block space-y-1">
              <span className={label}>Name</span>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  keep({ result, name: e.target.value });
                }}
                className={`${field} min-h-11`}
              />
              {dropped.length ? (
                <span className="block font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                  Left out: {dropped.join(", ")}
                </span>
              ) : null}
            </label>

            <label className="block space-y-1">
              <span className={label}>Cost with shipping</span>
              <input
                value={costText}
                onChange={(e) => {
                  const text = e.target.value;
                  setCostText(text);
                  // A first cost picks Standard, his usual margin; a new cost moves the chosen tier's price with
                  // it; a price of his own stays his.
                  const next = centsOf(text);
                  const want = tier ?? (retail.trim() === "" ? "standard" : null);
                  const picked = next !== null && want ? priceTiers(next, usualMargin).find((t) => t.id === want) : undefined;
                  if (picked) {
                    setTier(picked.id);
                    setRetail((picked.priceCents / 100).toFixed(2));
                  }
                  keep({ result, cost: text, ...(picked ? { tier: picked.id, retail: (picked.priceCents / 100).toFixed(2) } : {}) });
                }}
                inputMode="decimal"
                placeholder="What you pay"
                className={`${field} min-h-11 max-w-40 tabular-nums`}
              />
              {/* Temu's box above already says its price was hidden: said once (his rule, 2026-11-22). */}
              {pagePrice !== null || !temuHid ? (
                <span className="block font-sans text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                  {pagePrice !== null ? `${sellerName(result.supplierHost)} ${money(pagePrice)} on the page, before shipping` : `${sellerName(result.supplierHost)}'s price was not on the page`}
                </span>
              ) : null}
            </label>

            {tiers.length ? (
              <div role="radiogroup" aria-labelledby="import-price" className="space-y-2">
                <span id="import-price" className={label}>
                  Price
                </span>
                {tiers.map((t) => {
                  const on = tier === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => choose(t.id, t.priceCents)}
                      className="flex min-h-11 w-full items-center gap-3 rounded-[var(--adm-radius-sm)] border px-3 py-2.5 text-start"
                      style={on ? { borderColor: "var(--adm-ink)", background: "var(--adm-panel-2)" } : { borderColor: "var(--adm-line)" }}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-sans text-detail font-semibold" style={{ color: "var(--adm-ink)" }}>
                          {t.label}
                        </span>
                        <span className="block font-sans text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                          Keeps {t.keeps}% · {SALE_PERCENT}% off {money(t.sale.priceCents)}, keeps {t.sale.keeps}%
                        </span>
                      </span>
                      <span className="font-sans text-detail font-semibold tabular-nums" style={{ color: "var(--adm-ink)" }}>
                        {money(t.priceCents)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="font-sans text-caption" style={{ color: "var(--adm-ink-2)" }}>
                Type your cost to see three prices.
              </p>
            )}

            <label className="block space-y-1">
              <span className={label}>{tiers.length ? "Or your own price" : "Price"}</span>
              <input
                value={retail}
                onChange={(e) => {
                  const text = e.target.value;
                  setRetail(text);
                  const match = tiers.find((t) => t.priceCents === Math.round(Number.parseFloat(text || "0") * 100));
                  setTier(match ? match.id : null);
                  keep({ result, retail: text, tier: match ? match.id : null });
                }}
                inputMode="decimal"
                className={`${field} min-h-11 max-w-40 tabular-nums`}
              />
              {!tier && kept !== null && keptOnSale !== null ? (
                <span className="block font-sans text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                  Keeps {Math.round(kept * 100)}% · {SALE_PERCENT}% off, keeps {Math.round(keptOnSale * 100)}%
                </span>
              ) : null}
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <span id="import-section" className={label}>
                  Section
                </span>
                <Select<ShopCategory>
                  ariaLabelledBy="import-section"
                  value={category}
                  placeholder="Pick one"
                  onChange={(v) => {
                    setCategory(v);
                    keep({ result, category: v });
                  }}
                  options={sections}
                  menuMinWidth={260}
                />
              </div>
              <div className="space-y-1">
                <span id="import-kind" className={label}>
                  What it is
                </span>
                <Select<ShopClassification>
                  ariaLabelledBy="import-kind"
                  value={classification}
                  placeholder="Pick one"
                  onChange={(v) => {
                    setClassification(v);
                    keep({ result, classification: v });
                  }}
                  options={classificationOptions}
                  menuMinWidth={280}
                />
              </div>
            </div>

            <p className="font-sans text-caption" style={{ color: "var(--adm-ink-2)" }}>
              Ships in {ships ? `${ships.min} to ${ships.max}` : "14 to 28"} days
              {ships ? `, as your other ${sellerName(result.supplierHost)} pieces` : ""}
            </p>

            {notes.length ? (
              <ul className="ms-4 list-disc space-y-1 font-sans text-caption" style={{ color: "var(--adm-ink-2)" }}>
                {notes.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              {onSave && saveFailed ? (
                <ToolbarButton touch variant="primary" loading={saving} disabled={!ready} onClick={() => void save()}>
                  Save as draft
                </ToolbarButton>
              ) : null}
              <ToolbarButton
                touch
                disabled={!priced && !saved}
                onClick={() => {
                  // Saved: the editor on that draft. Not yet: the editor with what the card holds, as before.
                  if (saved && onOpenSaved) {
                    onOpenSaved(saved.id);
                    return;
                  }
                  const req = request();
                  if (!req) return;
                  onDraft(req);
                  // From here the editor keeps its own draft of this listing.
                  writeScan(null);
                }}
              >
                {busyLabel ?? "More details"}
              </ToolbarButton>
              {onSave && !saveFailed && (saving || saved) ? (
                <span className="font-sans text-caption" style={{ color: "var(--adm-ink-2)" }} aria-live="polite">
                  {saving ? "Saving" : "Saved as a draft"}
                </span>
              ) : null}
              {!ready && !already && (priced || waitsForComputer) && (!category || !classification) ? (
                <span className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                  Pick its section and what it is to save
                </span>
              ) : null}
              {already ? (
                <span className="font-sans text-caption" style={{ color: "var(--adm-ink-2)" }} aria-live="polite">
                  {already} is in the shop already, so nothing new is saved
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
