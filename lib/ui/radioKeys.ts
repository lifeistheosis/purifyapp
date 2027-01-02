import type { KeyboardEvent } from "react";

/**
 * The arrows move a choice along a list of radios, as a radio group does:
 * only the chosen one (or the first) is in the tab order.
 */
export function onRadioKeys(e: KeyboardEvent<HTMLElement>, count: number, at: number, pick: (index: number) => void) {
  const forward = e.key === "ArrowDown" || e.key === "ArrowRight";
  const backward = e.key === "ArrowUp" || e.key === "ArrowLeft";
  if (!forward && !backward) return;
  e.preventDefault();
  const rtl = document.documentElement.dir === "rtl";
  const step = (e.key === "ArrowRight" || e.key === "ArrowLeft") && rtl ? (forward ? -1 : 1) : forward ? 1 : -1;
  const next = (at + step + count) % count;
  pick(next);
  const group = e.currentTarget.closest("[role=radiogroup]");
  group?.querySelectorAll<HTMLElement>("[role=radio]")[next]?.focus();
}
