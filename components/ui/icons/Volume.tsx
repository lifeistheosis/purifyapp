import type { SVGProps } from "react";

/**
 * A speaker for the level of what plays (2.0, the volume on a computer): two
 * waves when it is loud, one when it is low, and a cross beside it when it is
 * off. The speaker is Sound's own, in the stroke of the rest of the set.
 * Inherits `currentColor`.
 */
export function Volume({
  level = "high",
  size = 20,
  ...props
}: SVGProps<SVGSVGElement> & { level?: "off" | "low" | "high"; size?: number }) {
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
      <path d="M4 9.6h3.4L12.2 5.8v12.4L7.4 14.4H4z" />
      {level === "off" ? <path d="M16 9.8l4.4 4.4M20.4 9.8L16 14.2" /> : <path d="M15.6 9.2a4 4 0 0 1 0 5.6" />}
      {level === "high" ? <path d="M18.3 6.6a7.6 7.6 0 0 1 0 10.8" /> : null}
    </svg>
  );
}
