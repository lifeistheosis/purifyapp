import type { SVGProps } from "react";

/**
 * An arrow up to the end: the row opens somewhere outside this page, as the SSM board does from the
 * admin's switcher (2026-12-09). Mirror it in a right-to-left language (`rtl:-scale-x-100`). Inherits
 * `currentColor`.
 */
export function ArrowUpRight({
  size = 16,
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
      <path d="M6.5 17.5L17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}
