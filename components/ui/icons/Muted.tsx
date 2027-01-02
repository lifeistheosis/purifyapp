import type { SVGProps } from "react";

/** A reader's words folded away: a voice with a line through it. Inherits `currentColor`. */
export function Muted({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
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
      <path d="M4.5 9.5v5h3.2l4.3 3.8V5.7L7.7 9.5Z" />
      <path d="m16 9.6 4.8 4.8" />
      <path d="m20.8 9.6-4.8 4.8" />
    </svg>
  );
}
