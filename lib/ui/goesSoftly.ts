"use client";

// What floats over a page goes as gently as it came (2.1, N38: "any overlay UI should be smooth in its revealing and
// disappearing system also i.e the wind ambience").
//
// A sheet follows the finger and a toast sinks away, and the small things between them did not: the player's bar at
// Stop, the Copy pill, a post's menu and its tray, the tools over chosen words, the readings' bar. Each came with a
// short rise and left in one frame, because what React takes off the page is off it at once.
//
// So as one is taken off, a still copy of it is left where it stood, sinks a little, fades, and is gone
// (app/globals.css, .gone-softly). The thing itself is closed from the first moment: the copy takes no tap, is in no
// reader's ear and holds nothing open, so no screen has to keep a second life for what it has let go.

import { useCallback, type RefCallback, type RefObject } from "react";

import { prefersReducedMotion } from "./motion";
import { untilSettled } from "./routeMotion";

/** How long the copy takes to go: app/globals.css, .gone-softly, says the same. */
export const GONE_MS = 160;
/** What the rest of the app finds a live thing by, and must not find on a copy. */
const LIVE = ["id", "role", "data-screen-edge", "data-foot-bar", "data-press-pill", "data-response-tray", "aria-live"];

/** A ground all but whole, made whole: "rgba(17, 17, 19, 0.95)" and "oklab(0.2 0 0 / 0.95)" alike. A glass stays glass. */
export function wholeGround(ground: string): string {
  const thin = /\s*[,/]\s*(0?\.\d+)\)$/.exec(ground);
  return thin && Number(thin[1]) >= 0.8 && (ground.startsWith("rgba") || thin[0].includes("/")) ? `${ground.slice(0, thin.index)})` : ground;
}

/** Leaves a copy of `el`, which is about to be taken off the page, to go in its place. */
export function goSoftly(el: HTMLElement): void {
  if (prefersReducedMotion() || typeof el.animate !== "function") return;
  const box = el.getBoundingClientRect();
  if (box.width === 0 || box.height === 0 || box.bottom <= 0 || box.top >= window.innerHeight) return;
  // How much of it is seen now, and how high it stands: both are said by what it stands in, which may go with it.
  let seen = 1;
  let over = 0;
  let dark = false;
  const inside: HTMLElement[] = [];
  for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement) {
    const style = getComputedStyle(n);
    if (style.visibility === "hidden") return;
    seen *= Number(style.opacity);
    if (n !== el) inside.push(n);
  }
  if (seen < 0.05) return;
  const copy = el.cloneNode(true) as HTMLElement;
  // What fades takes no blur of the page behind it, so a card that stood on 95% of its ground and a blur would show the
  // words under it from the first frame.
  const blurred = '[class*="backdrop-blur"]';
  const copies = [copy, ...copy.querySelectorAll<HTMLElement>("*")].filter((n) => n.matches(blurred));
  [el, ...el.querySelectorAll<HTMLElement>("*")].filter((n) => n.matches(blurred)).forEach((n, i) => {
    copies[i].style.backgroundColor = wholeGround(getComputedStyle(n).backgroundColor);
  });
  const styleOf = new Map(([el, ...inside] as HTMLElement[]).map((n) => [n, Number.parseInt(getComputedStyle(n).zIndex, 10) || 0]));

  // Once React is done: whether it has truly gone, and what of the page it stood in is still there.
  queueMicrotask(() => {
    if (el.isConnected || untilSettled() > 0) return;
    const home = inside.find((n) => n.isConnected) ?? document.body;
    for (const n of [el, ...inside]) {
      if (n === home) break;
      over = Math.max(over, styleOf.get(n) ?? 0);
      dark ||= n.classList.contains("dark-island");
    }
    for (const n of [copy, ...copy.querySelectorAll("*")]) for (const name of LIVE) n.removeAttribute(name);
    // Each picture as it stood, never a frame without it.
    for (const img of copy.querySelectorAll("img")) img.decoding = "sync";
    Object.assign(copy.style, { position: "relative", inset: "auto", margin: "0", width: "100%", height: "100%", maxWidth: "none", transform: "none", translate: "none" });

    const frame = document.createElement("div");
    frame.className = dark ? "gone-softly dark-island" : "gone-softly";
    frame.setAttribute("aria-hidden", "true");
    frame.inert = true;
    Object.assign(frame.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, zIndex: String(over) });
    frame.append(copy);
    home.append(frame);
    // A parent that is itself moved carries what is fixed in it along.
    const now = frame.getBoundingClientRect();
    if (now.left !== box.left || now.top !== box.top) {
      frame.style.left = `${box.left * 2 - now.left}px`;
      frame.style.top = `${box.top * 2 - now.top}px`;
    }
    // What fills the screen fades where it is.
    const sinks = box.height < window.innerHeight / 2;
    const going = frame.animate(
      [
        { opacity: seen, transform: "none" },
        { opacity: 0, transform: sinks ? "translateY(8px)" : "none" },
      ],
      { duration: GONE_MS, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
    );
    const off = () => frame.remove();
    going.onfinish = off;
    going.oncancel = off;
  });
}

/** A ref for what should go softly when it is taken off the page. `keepRef` is the ref it has already. */
export function useGoesSoftly<T extends HTMLElement>(keepRef?: RefObject<T | null>): RefCallback<T> {
  return useCallback(
    (el: T | null) => {
      if (keepRef) keepRef.current = el;
      if (!el) return;
      return () => {
        if (keepRef) keepRef.current = null;
        goSoftly(el);
      };
    },
    [keepRef],
  );
}
