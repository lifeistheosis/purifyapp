import type { SVGProps } from "react";

/**
 * A fork and knife: the glyph for fast-free days, the strict fast's own sign without its stroke. Not drawn for the
 * app: Google's Material Symbols "restaurant" (outlined, weight 400), from @material-symbols/svg-400 0.51.0, under
 * the Apache License 2.0 (docs/licensing/FAST_SYMBOLS.md). His pick of 2026-12-12 ("I like the restaurant").
 * Solid; inherits `currentColor`.
 */
export function Restaurant({
  size = 20,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M285-80v-368q-52-11-88.5-52.5T160-600v-280h60v280h65v-280h60v280h65v-280h60v280q0 58-36.5 99.5T345-448v368h-60Zm415 0v-320H585v-305q0-79 48-127t127-48v800h-60Z" />
    </svg>
  );
}
