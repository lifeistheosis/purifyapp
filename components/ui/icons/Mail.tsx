import type { SVGProps } from "react";

/** A letter, closed: the address a reader signs in with. Inherits `currentColor`. */
export function Mail({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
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
      {...props}
    >
      <rect x="3" y="5.5" width="18" height="13.5" rx="2.5" />
      <path d="m3.8 7.6 6.8 5.2a2.3 2.3 0 0 0 2.8 0l6.8-5.2" />
    </svg>
  );
}
