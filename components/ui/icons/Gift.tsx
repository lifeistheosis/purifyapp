import type { SVGProps } from "react";

/**
 * A gift: a box with its ribbon and bow, in the stroke of the rest of the set. First drawn for the community inbox's
 * gift of Plus from another reader (components/community/NotificationsInbox.tsx, KindGlyph); from 2.1 the same box
 * names the gift of Plus on the website's pricing page and in its bell (components/billing/GiftDoor.tsx,
 * components/nav/bell/BellRows.tsx). Inherits `currentColor`.
 */
export function Gift({
  size = 18,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect x="4" y="10" width="16" height="10" rx="1.5" />
      <path d="M12 10v10M3 10h18v-3H3z" />
      <path d="M12 7c-1.4-3-4.8-3.2-4.8-1.2S10 7 12 7Zm0 0c1.4-3 4.8-3.2 4.8-1.2S14 7 12 7Z" />
    </svg>
  );
}
