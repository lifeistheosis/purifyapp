import type { SVGProps } from "react";

/**
 * Someone speaking: who reads aloud (components/bible/ReaderDock.tsx, N35). A head and shoulders, as in User.tsx, and the
 * two waves of Sound.tsx. Drawn in the stroke of the rest of the set. Inherits `currentColor`.
 */
export function Voice({
  size = 20,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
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
      <circle cx="9" cy="8.4" r="3.3" />
      <path d="M2.8 19.4c0-3.2 2.8-5.2 6.2-5.2s6.2 2 6.2 5.2" />
      <path d="M15.8 6.2a3.8 3.8 0 0 1 0 4.4" />
      <path d="M18.6 3.9a7.6 7.6 0 0 1 0 9" />
    </svg>
  );
}
