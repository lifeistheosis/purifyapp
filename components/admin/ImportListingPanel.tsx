"use client";

import { useState, useSyncExternalStore } from "react";

import { draftAge } from "@/lib/admin/productDrafts";
import type { ParsedListing } from "@/lib/shop/importListing";
import { centsOf, cleanTitle, inferKind, priceTiers, SALE_PERCENT, type Kind, type TierId } from "@/lib/shop/importAuto";
import { unitEconomics } from "@/lib/shop/pricing";
import type { ShopCategory, ShopClassification } from "@/lib/shop/types";
import { ProductVideo } from "@/components/shop/ProductVideo";

import { Select, ToolbarButton, type SelectOption } from "./primitives";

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
 * PHOTOS STAY ON THE DISTRIBUTOR'S SERVER unless the box is ticked, because
 * they are the distributor's photos. lib/shop/imageRights.ts keeps a listing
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
  /** The listing's video in our own storage, or null. */
  videoUrl?: string | null;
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
};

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

/** "temu.com" as he says it: "Temu". */
function sellerName(host: string): string {
  const first = host.replace(/^www\./, "").split(".")[0] ?? host;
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

/** The reader's own notes that the card already says in its place: the cost line, and the Temu step. */
const SAID_ON_THE_CARD = ["No price found on the page.", "No pictures found."];

export function ImportListingPanel({
  onDraft,
  onSave,
  busyLabel,
  usualMargin,
  shippingFor,
  categoryOptions,
  classificationOptions,
}: {
  /** More details: the full editor, every field, with what the card holds already in. */
  onDraft: (req: ImportDraftRequest) => void;
  /** Save as draft from the card. Answers null when saved, or the line to show when it was not. */
  onSave?: (req: ImportDraftRequest) => Promise<string | null>;
  /** Shown on the button while the parent is opening the editor. */
  busyLabel?: string;
  /** The margin his listings keep (lib/shop/importAuto.ts, usualMargin); null while too few to tell. */
  usualMargin?: number | null;
  /** The shipping time he gives a seller's listings, or null for a seller he has not listed from. */
  shippingFor?: (host: string) => { min: number; max: number } | null;
  categoryOptions: readonly SelectOption<ShopCategory>[];
  classificationOptions: readonly SelectOption<ShopClassification>[];
}) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<Blocked | null>(null);
  const [pasted, setPasted] = useState("");
  const [copyImages, setCopyImages] = useState(false);
  const [result, setResult] = useState<ImportedListing | null>(null);
  const [retail, setRetail] = useState<string>("");
  const [name, setName] = useState("");
  const [dropped, setDropped] = useState<string[]>([]);
  const [category, setCategory] = useState<ShopCategory | null>(null);
  const [classification, setClassification] = useState<ShopClassification | null>(null);
  const [costText, setCostText] = useState("");
  const [tier, setTier] = useState<TierId | null>(null);
  const [sourceOpen, setSourceOpen] = useState(false);
  // The raw string is the store's snapshot (a stable primitive); parsed below.
  const storedRaw = useSyncExternalStore(subscribeScan, readScanRaw, () => "");
  const stored = result ? null : parseScan(storedRaw);

  function keep(next: Partial<StoredScan> & { result: ImportedListing }) {
    writeScan(stamped({ url, retail, copyImages, name, category, classification, cost: costText, tier, ...next }));
  }

  /** Lays a scan out on the card: what it guessed, or what he had already changed on it. */
  function lay(imported: ImportedListing, kept?: Partial<StoredScan>) {
    const guess = firstGuess(imported, usualMargin);
    setResult(imported);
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

  async function scan(html?: string) {
    if (!url.trim()) {
      setError("Paste the link first.");
      return;
    }
    setBusy(true);
    setError(null);
    setBlocked(null);
    try {
      const res = await fetch("/api/admin/shop/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim(), html, withImages: copyImages }),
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
      const guess = lay(imported);
      setBlocked(null);
      setPasted("");
      keep({ result: imported, retail: guess.retail, url: url.trim(), name: guess.name, category: guess.kind.category, classification: guess.kind.classification, cost: guess.cost, tier: guess.tier });
    } catch {
      setError("The network dropped. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setResult(null);
    setBlocked(null);
    setPasted("");
    setError(null);
    setUrl("");
    setRetail("");
    setName("");
    setDropped([]);
    setCategory(null);
    setClassification(null);
    setCostText("");
    setTier(null);
    setSourceOpen(false);
    writeScan(null);
  }

  function restoreScan(scan: StoredScan) {
    setUrl(scan.url);
    lay(scan.result, scan);
    setCopyImages(scan.copyImages);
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
  const temuHid = Boolean(result && /(^|\.)temu\.com$/i.test(result.supplierHost) && pagePrice === null && (result.images.length ? result.images : result.listing.images).length === 0);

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
          videoUrl: result.video?.url ?? null,
          category,
          classification,
          dispatch: ships,
        }
      : null;
  const ready = Boolean(result && name.trim().length >= 3 && priced && category && classification);
  // Every picture that came in, so none looks missing (his word, 2026-12-12: "it didnt implement all the phoots").
  const pictures = result ? (result.images.length ? result.images.map((i) => i.url) : result.listing.images).slice(0, 15) : [];
  // Each thing once: a note the card already says in its place (the cost line, the Temu step) is not said again.
  const notes = result ? result.warnings.filter((w) => !SAID_ON_THE_CARD.some((said) => w.startsWith(said) && (said !== "No pictures found." || temuHid))) : [];
  // Words alone in the card's menus: the editor's section marks are typed glyphs, not icons.
  const sections = categoryOptions.map((o) => ({ ...o, icon: undefined }));

  async function save() {
    const req = request();
    if (!req || !onSave) return;
    setSaving(true);
    setError(null);
    const said = await onSave(req);
    setSaving(false);
    if (said) setError(said);
    else writeScan(null);
  }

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
            if (e.key === "Enter" && !busy) void scan();
          }}
          placeholder="Paste a product link"
          aria-label="Product link"
          className={`${field} min-h-11 min-w-0 flex-1`}
          spellCheck={false}
          inputMode="url"
        />
        {result || blocked ? (
          <ToolbarButton touch onClick={reset}>
            Clear
          </ToolbarButton>
        ) : (
          <ToolbarButton touch variant="primary" loading={busy} onClick={() => void scan()}>
            Import
          </ToolbarButton>
        )}
      </div>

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
            <li>Press Ctrl+U for the page source, then Ctrl+A and Ctrl+C.</li>
            <li>Paste it below and carry on.</li>
          </ol>
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={4}
            placeholder="Paste the page source here"
            className={`${field} font-mono text-[11px]`}
            spellCheck={false}
          />
          <ToolbarButton touch loading={busy} disabled={pasted.trim().length < 50} onClick={() => void scan(pasted)}>
            Read the pasted page
          </ToolbarButton>
        </div>
      ) : null}

      {result ? (
        <div className="space-y-4" data-import-card>
          {pictures.length ? (
            <p className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
              {pictures.length === 1 ? "1 photo" : `${pictures.length} photos`}
              {result.video ? " · 1 video" : ""}
            </p>
          ) : null}
          {pictures.length ? (
            <div className="flex gap-2 overflow-x-auto">
              {pictures.map((src) => (
                // A seller's CDN is not in next.config remotePatterns and should not have to be: this is
                // a preview of a picture we may never keep.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 shrink-0 rounded-[var(--adm-radius-sm)] border object-cover"
                  style={{ borderColor: "var(--adm-line)" }}
                />
              ))}
            </div>
          ) : null}

          {result.video ? (
            // The video it brought, kept in our own storage: shown still, played only when tapped.
            <div className="space-y-1">
              <span className={label}>Video</span>
              <div className="aspect-square w-48 overflow-hidden rounded-[var(--adm-radius-sm)] border" style={{ borderColor: "var(--adm-line)", background: "var(--adm-panel-2)" }}>
                <ProductVideo src={result.video.url} poster={pictures[0] ?? null} />
              </div>
            </div>
          ) : result.listing.videos?.length ? (
            <p className="font-sans text-caption" style={{ color: "var(--adm-ink-2)" }}>
              The page has a video. To keep it, tick &ldquo;Copy the photos and video&rdquo; and import again.
            </p>
          ) : null}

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

          {temuHid ? (
            // Temu shows our server a sign-in wall, so its price, photos and video come from the page's source.
            <div className="space-y-2 rounded-[var(--adm-radius-sm)] border p-3" style={{ borderColor: "var(--adm-line)" }}>
              <p className="font-sans text-caption" style={{ color: "var(--adm-ink)" }}>
                Temu hid its price and photos from us. Paste the page&apos;s source to bring them in.
              </p>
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
                    className={`${field} font-mono text-[11px]`}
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
            </div>
          ) : null}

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
            <span className="block font-sans text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
              {pagePrice !== null ? `${sellerName(result.supplierHost)} ${money(pagePrice)} on the page, before shipping` : `${sellerName(result.supplierHost)}'s price was not on the page`}
            </span>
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
            {onSave ? (
              <ToolbarButton touch variant="primary" loading={saving} disabled={!ready} onClick={() => void save()}>
                Save as draft
              </ToolbarButton>
            ) : null}
            <ToolbarButton
              touch
              disabled={!priced}
              onClick={() => {
                const req = request();
                if (!req) return;
                onDraft(req);
                // From here the editor keeps its own draft of this listing.
                writeScan(null);
              }}
            >
              {busyLabel ?? "More details"}
            </ToolbarButton>
            {!ready && priced && (!category || !classification) ? (
              <span className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                Pick its section and what it is to save
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
