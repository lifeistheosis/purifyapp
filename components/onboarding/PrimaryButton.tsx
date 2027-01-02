"use client";

import type { ReactNode } from "react";

/** The onboarding's one white button, the way on from a screen. */
export function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="tap-press ui-full w-full"
    >
      {children}
    </button>
  );
}
