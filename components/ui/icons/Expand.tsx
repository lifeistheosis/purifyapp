import type { SVGProps } from "react";

/**
 * Four corners drawn outward: full screen, for the shop's video player (components/shop/ProductVideo.tsx).
 * In the stroke of the rest of the set (Volume, Sound). Inherits `currentColor`.
 */
export function Expand({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />
    </svg>
  );
}
