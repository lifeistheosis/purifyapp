import type { SVGProps } from "react";

/** A phone: the device in the reader's hand. Inherits `currentColor`. */
export function Phone({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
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
      <rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6" />
      <path d="M10.8 18h2.4" />
    </svg>
  );
}
