"use client";

import { ArrowUpLeft } from "@/components/ui/icons/ArrowUpLeft";
import { trackingLink } from "@/lib/shop/trackingLink";
import { CLAIM_STEPS, claimStepIndex, memberClaimStep } from "@/lib/eikonBox/status";
import type { ClaimStatus, DropStatus } from "@/lib/eikonBox/types";
import { cn } from "@/lib/cn";

/**
 * The step bar and tracking button for a claimed box.
 *
 * A sibling of components/shop/OrderProgress rather than a reuse of it: that
 * component computes a dispatch estimate from DispatchWindow items a drop
 * does not have, and all of its copy hangs off shop.* i18n keys. The carrier
 * inference IS shared, because trackingLink() is a pure function over a
 * tracking number and there is no second way to do that job.
 */
export function DropProgress({
  claimStatus,
  dropStatus,
  claimedAt,
  tracking,
  claimsCloseAt,
}: {
  claimStatus: ClaimStatus;
  dropStatus: DropStatus;
  claimedAt: string;
  tracking: string | null;
  claimsCloseAt: string | null;
}) {
  if (claimStatus === "cancelled") {
    return (
      <div className="ui-card p-4">
        <span className="inline-flex items-center rounded-pill bg-fill px-2.5 py-1 font-sans text-caption font-semibold text-quiet">
          Cancelled
        </span>
        <p className="mt-2.5 font-sans text-caption text-paper/55 leading-[1.55]">
          This box was cancelled. Nothing was charged for it.
        </p>
      </div>
    );
  }

  const step = memberClaimStep({ status: claimStatus }, { status: dropStatus });
  const reached = claimStepIndex(step);
  const link = tracking ? trackingLink(tracking) : null;

  const gathering =
    step === "Being gathered" && claimsCloseAt
      ? `We gather the boxes after ${new Intl.DateTimeFormat("en-US", {
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        }).format(new Date(claimsCloseAt))}.`
      : null;

  return (
    <div className="ui-card p-4">
      <ol className="flex items-center gap-1.5">
        {CLAIM_STEPS.map((s, i) => (
          <li key={s} className="flex-1">
            <span
              aria-hidden
              className={cn(
                "block h-1 rounded-full transition-colors",
                i <= reached ? "bg-accent" : "bg-fill",
              )}
            />
            <span
              className={cn(
                "mt-1.5 block font-sans text-caption leading-tight",
                i === reached ? "text-paper" : "text-paper/45",
              )}
            >
              {s}
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-3.5 font-sans text-caption text-paper/55 leading-[1.55]">
        Set aside{" "}
        {new Intl.DateTimeFormat("en-US", {
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        }).format(new Date(claimedAt))}
        {gathering ? `. ${gathering}` : "."}
      </p>

      {tracking && (
        <div className="mt-3.5 border-t border-paper/10 pt-3.5">
          <p className="font-sans text-caption font-semibold text-paper/55">
            Tracking
          </p>
          <p className="mt-1 font-sans text-ui text-paper break-all">
            {tracking}
            {link?.carrier && (
              <span className="ml-2 text-paper/50">({link.carrier})</span>
            )}
          </p>
          {link && (
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-quiet mt-2.5"
            >
              Track your parcel
              <ArrowUpLeft size={13} aria-hidden className="shrink-0 -scale-x-100 rtl:scale-x-100" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
