import { T } from "@/components/i18n/T";
/**
 * Verified-buyer badge shown on every review. Each review comes from a real
 * purchaser (the submit RPCs require a delivered order), so the badge is always
 * truthful. `bought` names what they purchased: the product title for a product
 * review, or the store name ("EIKON") for a store-level review.
 */
export function VerifiedBuyerBadge({ bought }: { bought?: string | null }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="inline-flex items-center gap-1 rounded-pill border border-green bg-fill px-2 py-0.5 font-sans text-caption font-semibold text-green">
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="h-3 w-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M13.5 4.5 6 12 2.5 8.5" />
        </svg>
        <T k="shop.verifiedBuyer" />
      </span>
      {bought ? (
        <span className="font-sans text-caption text-quiet">
          <T k="shop.bought" /> {bought}
        </span>
      ) : null}
    </span>
  );
}
