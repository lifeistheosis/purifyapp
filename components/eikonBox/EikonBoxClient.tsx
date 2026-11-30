"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { eikonBoxEnabled } from "@/lib/eikonBox/flags";
import { dropIsOpen } from "@/lib/eikonBox/status";
import type {
  EikonBoxCurrent,
  MemberClaimHistoryRow,
} from "@/lib/eikonBox/types";
import { AddressForm, EMPTY_ADDRESS, toFields, type AddressFields } from "./AddressForm";
import { DropProgress } from "./DropProgress";
import { Skeleton } from "@/components/ui/Skeleton";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";

/**
 * The EIKON Box screen: /account/eikon-box.
 *
 * ELIGIBILITY COMES FROM THE SERVER, in the `eligible` field of
 * /api/eikon-box/current. This screen deliberately does NOT call
 * hasActiveProClient(): that helper races a 2.5s timeout and fails open to
 * "not Pro", which on a slow connection would tell a paying member they are
 * not a member, on the one screen where that is unforgivable.
 *
 * 2.0, sent and not claimed (the owner's words of 2026-11-30, "they should
 * have the ease to just get it automatically"; docs/plans/v2.0/eikon-box-12.md):
 * every Pro member's box is made each month and ships to their saved address.
 * The screen says where it ships, with Change; a member with no address saved
 * gives one once, and every box (any waiting among them) ships there.
 */

function monthLabel(periodMonth: string): string {
  if (!periodMonth) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${periodMonth}T12:00:00Z`));
}

const CARD =
  "rounded-2xl border border-paper/10 bg-paper/[0.03] p-5";

export function EikonBoxClient() {
  const [state, setState] = useState<EikonBoxCurrent | null>(null);
  const [history, setHistory] = useState<MemberClaimHistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [fields, setFields] = useState<AddressFields>(EMPTY_ADDRESS);
  const [editingAddress, setEditingAddress] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  // No synchronous setState before the first await: this is called straight
  // from an effect, and setting state in an effect body cascades renders.
  // The initial `loading` state already covers the first pass; the retry
  // button re-arms it from an event handler, where it is free.
  const load = useCallback(async () => {
    try {
      const res = await apiFetch("/api/eikon-box/current");
      if (!res.ok) throw new Error("load failed");
      const data = (await res.json()) as EikonBoxCurrent;
      setState(data);
      setLoadError(false);
      const prefill = (data.box ?? data.claim)?.shippingAddress ?? data.savedAddress ?? data.suggestedAddress;
      setFields(toFields(prefill));
      setEditingAddress(!prefill);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- the mount
       load shares its path with the retry button. Every write is past an
       await, so nothing lands synchronously in the effect body. */
    void load();
  }, [load]);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/eikon-box/mine")
      .then((r) => (r.ok ? r.json() : { claims: [] }))
      .then((d: { claims?: MemberClaimHistoryRow[] }) => {
        if (!cancelled) setHistory(d.claims ?? []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [state?.claim?.id]);

  const addressBody = () => ({
    name: fields.name,
    line1: fields.line1,
    line2: fields.line2 || null,
    city: fields.city,
    state: fields.state,
    postalCode: fields.postalCode,
  });

  /** The first address: this month's box (and any waiting) ships there. */
  async function sendHere() {
    if (!state?.drop) return;
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const res = await apiFetch("/api/eikon-box/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dropId: state.drop.id, address: addressBody(), saveAddress: true, termsAccepted: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFieldErrors(data.fields ?? {});
        setFormError(data.error ?? "Could not save the address.");
        return;
      }
      setLoading(true);
      await load();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  /** A new address for a box that is ready, and for every box after it. */
  async function moveTo() {
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    setNotice(null);
    try {
      const res = await apiFetch("/api/eikon-box/address", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: addressBody(), applyToOpenClaim: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409 && data.savedForNextTime) {
        setNotice(data.error ?? "This box is already packed. We saved the address for your next one.");
        setEditingAddress(false);
        return;
      }
      if (!res.ok) {
        setFieldErrors(data.fields ?? {});
        setFormError(data.error ?? "Could not save the address.");
        return;
      }
      setLoading(true);
      await load();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!eikonBoxEnabled()) {
    return (
      <div className={CARD}>
        <h1 className="font-serif text-title-sm text-paper">The EIKON Box</h1>
        <p className="mt-2 font-sans text-ui text-paper/60 leading-[1.6]">
          Opening soon. Your Pro membership already includes it, and we will
          tell you the moment the first box is on its way.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-40 w-full" rounded="rounded-2xl" />
        <Skeleton className="h-24 w-full" rounded="rounded-2xl" />
      </div>
    );
  }

  if (loadError || !state) {
    return (
      <div className={CARD}>
        <p className="font-sans text-ui text-paper/70">
          We could not load your box just now.
        </p>
        <button
          type="button"
          // Asked again behind the card: no waiting state in its place (Updates 93).
          onClick={() => void load()}
          className="mt-3 min-h-11 rounded-pill border border-paper/20 px-4 py-2 font-sans text-detail font-semibold text-paper"
        >
          Try again
        </button>
      </div>
    );
  }

  // ── Not a Pro member ────────────────────────────────────────────────
  if (!state.eligible) {
    return (
      <div className={CARD}>
        <p className="font-sans text-caption font-semibold text-gold/80">
          Purify Pro
        </p>
        <h1 className="mt-2 font-serif text-title-sm text-paper">The EIKON Box</h1>
        <p className="mt-2 font-sans text-ui text-paper/65 leading-[1.6]">
          Each month a curated box of Orthodox devotional goods: an icon, a
          prayer rope, incense, a booklet, or seasonal gifts. Pro members get
          one sent to their door every month, twelve a year.
        </p>
        <Link
          href="/pricing"
          className="mt-4 inline-flex min-h-11 items-center gap-1 rounded-pill border border-gold/45 bg-gold/12 px-4 py-2.5 font-sans text-detail font-semibold text-gold-pale"
        >
          See what Pro includes
          <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
        </Link>
      </div>
    );
  }

  const drop = state.drop;
  // 2.0: the box as the server sees it, owed included; a server before 2.0 sends only `claim`.
  const box = state.box !== undefined ? state.box : state.claim;
  const open = drop ? dropIsOpen(drop) : false;
  const needsAddress = box ? box.status === "owed" : open;
  const waiting = state.waiting ?? 0;

  const addressLine = (a: NonNullable<typeof box>["shippingAddress"]) =>
    a ? `${a.name}, ${a.address.line1}${a.address.line2 ? `, ${a.address.line2}` : ""}, ${a.address.city} ${a.address.state}` : "";

  const form = (
    <AddressForm value={fields} onChange={setFields} errors={fieldErrors} disabled={submitting} />
  );
  const error = formError ? (
    <p role="alert" className="font-sans text-caption text-crimson">
      {formError}
    </p>
  ) : null;

  return (
    <div className="space-y-5">
      {/* ── No drop yet ──────────────────────────────────────────────── */}
      {!drop && (
        <div className={CARD}>
          <h1 className="font-serif text-title-sm text-paper">Your EIKON Box</h1>
          <p className="mt-2 font-sans text-ui text-paper/65 leading-[1.6]">
            The next box is gathered at the start of the month, and one is set aside for you.
          </p>
        </div>
      )}

      {drop && (
        <div className="overflow-hidden rounded-2xl border border-paper/10 bg-paper/[0.03]">
          {drop.imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={drop.imageUrl}
              alt={drop.title}
              className="h-48 w-full object-cover"
            />
          )}
          <div className="p-5">
            <p className="font-sans text-caption font-semibold text-gold/80">
              {monthLabel(drop.periodMonth)}
            </p>
            <h1 className="mt-1.5 font-serif text-title-sm text-paper">
              {drop.title}
            </h1>
            {drop.teaser && (
              <p className="mt-2 font-sans text-ui text-paper/65 leading-[1.6]">
                {drop.teaser}
              </p>
            )}

            {/* Made, with an address: where it is, and where it goes */}
            {box && !needsAddress && (
              <div className="mt-4 space-y-3" data-eikon-box="ready">
                <DropProgress
                  claimStatus={box.status}
                  dropStatus={drop.status}
                  claimedAt={box.claimedAt}
                  tracking={box.tracking}
                  claimsCloseAt={drop.claimsCloseAt}
                />
                {box.shippingAddress && box.status !== "cancelled" && !editingAddress && (
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-sans text-caption text-paper/60 leading-[1.55]">
                      Ships to {addressLine(box.shippingAddress)}
                    </p>
                    {box.status === "claimed" && (
                      <button
                        type="button"
                        onClick={() => setEditingAddress(true)}
                        className="min-h-11 shrink-0 font-sans text-detail font-semibold text-gold-pale underline"
                      >
                        Change
                      </button>
                    )}
                  </div>
                )}
                {editingAddress && (
                  <div className="space-y-3">
                    {form}
                    {error}
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void moveTo()}
                      className={cn(
                        "w-full rounded-pill px-4 py-3 font-sans text-ui font-semibold transition-colors",
                        submitting ? "bg-paper/10 text-paper/40" : "bg-gold text-night",
                      )}
                    >
                      {submitting ? "Saving…" : "Ship my boxes here"}
                    </button>
                  </div>
                )}
                {notice && (
                  <p role="status" className="font-sans text-caption text-paper/60 leading-[1.55]">
                    {notice}
                  </p>
                )}
              </div>
            )}

            {/* Set aside and waiting for an address: give it once */}
            {needsAddress && (
              <div className="mt-4 space-y-4" data-eikon-box="address">
                <p className="font-sans text-ui text-paper/75 leading-[1.6]">
                  {waiting > 1
                    ? `${waiting} boxes are set aside for you. Add your address, and they ship together.`
                    : "One is set aside for you. Where should it go?"}
                </p>

                {!editingAddress ? (
                  <div className="flex items-start justify-between gap-3 rounded-md border border-paper/12 bg-paper/[0.04] px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="font-sans text-caption font-semibold text-paper/55">
                        Ship to
                      </p>
                      <p className="mt-1 font-sans text-caption text-paper/75 leading-[1.5]">
                        {fields.name}, {fields.line1}
                        {fields.line2 ? `, ${fields.line2}` : ""}, {fields.city}{" "}
                        {fields.state} {fields.postalCode}
                      </p>
                      {state.suggestedAddress && !state.savedAddress && (
                        <p className="mt-1 font-sans text-[11px] text-paper/55">
                          From your last EIKON order
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingAddress(true)}
                      className="min-h-11 shrink-0 font-sans text-detail font-semibold text-gold-pale underline"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  form
                )}

                <p className="font-sans text-caption text-paper/55 leading-[1.55]">
                  Every box ships to this address, one a month, as the{" "}
                  <Link href="/terms" className="underline">
                    terms
                  </Link>{" "}
                  say.
                </p>

                {error}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void sendHere()}
                  className={cn(
                    "w-full rounded-pill px-4 py-3 font-sans text-ui font-semibold transition-colors",
                    submitting ? "bg-paper/10 text-paper/40" : "bg-gold text-night",
                  )}
                >
                  {submitting ? "Saving…" : "Ship my box here"}
                </button>
              </div>
            )}

            {/* Closed, and no box of this month for them */}
            {!box && !open && (
              <p className="mt-4 font-sans text-ui text-paper/60 leading-[1.6]">
                {drop.status === "cancelled"
                  ? "This month's drop was moved. Your box comes with your next one."
                  : "Your first box comes with next month's drop."}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Past boxes ─────────────────────────────────────────────── */}
      {history.length > 1 && (
        <div>
          <p className="mb-2.5 font-sans text-caption font-semibold text-paper/55">
            Past boxes
          </p>
          <ul className="space-y-2">
            {history
              .filter((h) => h.dropId !== drop?.id)
              .map((h) => (
                <li
                  key={h.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-paper/10 bg-paper/[0.02] px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-sans text-ui text-paper truncate">
                      {h.dropTitle}
                    </p>
                    <p className="font-sans text-caption text-paper/45">
                      {monthLabel(h.periodMonth)} · {h.status}
                    </p>
                  </div>
                  {h.tracking && (
                    <span className="shrink-0 font-sans text-caption text-paper/45">
                      Shipped
                    </span>
                  )}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
