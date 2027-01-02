import type { SVGProps } from "react";

/** Out through the door: signed out. Inherits `currentColor`. */
export function SignOut({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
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
      <path d="M14 4.5H7.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14" />
      <path d="M10.5 12h9" />
      <path d="m16.5 8.8 3.2 3.2-3.2 3.2" />
    </svg>
  );
}
