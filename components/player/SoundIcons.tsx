import type { SVGProps } from "react";

/**
 * The drawings of Ambience's four newer sounds (N36), where a picture would be
 * too small to read: the mini player's corner, 16 to 22 pixels. Drawn in the
 * hand of components/ui/icons' Bell, Rain and Wind: one round-capped line, no
 * fill. Each inherits `currentColor`.
 */
type Props = SVGProps<SVGSVGElement> & { size?: number };

const LINE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** The wooden board, hung by its two cords, and the mallet under it. */
export function Board({ size = 20, ...props }: Props) {
  return (
    <svg width={size} height={size} {...LINE} {...props}>
      <path d="M7 3.5v4.2M17 3.5v4.2" />
      <rect x="2.8" y="7.7" width="18.4" height="4.4" rx="1.6" />
      <path d="M7.6 18.4l3.2-3.2M9.2 16.8l3.7 3.7" />
    </svg>
  );
}

/** A flame. */
export function Fire({ size = 20, ...props }: Props) {
  return (
    <svg width={size} height={size} {...LINE} {...props}>
      <path d="M12.3 3c.5 3.7 5.7 5.6 5.7 11a6 6 0 0 1-12 0c0-2.3 1.1-4 2.4-5.3.3 1.4.9 2.3 1.9 2.8C9.9 8.2 10.3 5.3 12.3 3Z" />
    </svg>
  );
}

/** The moon. */
export function Night({ size = 20, ...props }: Props) {
  return (
    <svg width={size} height={size} {...LINE} {...props}>
      <path d="M19.7 14.8A8.2 8.2 0 1 1 9.8 4.3a6.5 6.5 0 0 0 9.9 10.5Z" />
    </svg>
  );
}

/** A stream winding between its two banks. */
export function Stream({ size = 20, ...props }: Props) {
  return (
    <svg width={size} height={size} {...LINE} {...props}>
      <path d="M6.2 3.5c0 3.8 5 4.7 5 8.5s-5 4.7-5 8.5" />
      <path d="M12.8 3.5c0 3.8 5 4.7 5 8.5s-5 4.7-5 8.5" />
    </svg>
  );
}
