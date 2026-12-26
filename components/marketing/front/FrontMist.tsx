"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { classifyFrames, hintSlow, SAMPLE_FRAMES } from "@/lib/ui/deviceSpeed";
import { useReducedMotion } from "@/lib/ui/motion";

/** The two files the mist is made of, named after the cut and the kind of file the browser chose for the picture. */
export function mistFiles(picture: string): { still: string; strips: string } | null {
  const m = /^(.*\/)([a-z0-9-]+)(\.v\d+\.(?:avif|webp))$/.exec(picture);
  return m && { still: `${m[1]}${m[2]}-still${m[3]}`, strips: `${m[1]}mist${m[3]}` };
}

/** Back to front: the far mist goes by behind the church, the near mist before its foot. The hill stands before all. */
const LAYERS = ["ridge", "far-a", "far-b", "ground", "near-a", "near-b", "hill"] as const;
/** How long it takes to come in, and a little more (app/globals.css, mist-come). */
const SETTLED_MS = 1600;

/**
 * The mist of the front page's picture, moving (2.1, his words of 2026-12-26: "maybe add moving mist effect looping that
 * matches the image"; docs/plans/v2.1/suggestions/notes/15-front-page/).
 *
 * It is his picture's own mist, taken off its hills and laid back in strips that close on themselves
 * (scripts/art/front-mist.mjs), so where it begins is his picture and nothing jumps when it comes. The church, the moon
 * and the hills stand still. Only the strips' places change, so the browser draws nothing anew as they go
 * (app/globals.css, .mist-hero-mist).
 *
 * The picture never waits for it: it is asked for when the page has come and has nothing to do. It stands still when it
 * is out of sight. For a visitor who asks for less motion or saves data, and on a device too slow to show it smoothly,
 * the picture stays as it is.
 */
export function FrontMist() {
  const box = useRef<HTMLDivElement>(null);
  const less = useReducedMotion();
  const [files, setFiles] = useState<ReturnType<typeof mistFiles>>(null);
  const [tooSlow, setTooSlow] = useState(false);
  const off = less || tooSlow;

  useEffect(() => {
    const picture = box.current?.parentElement?.querySelector("img");
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (off || !picture || nav.connection?.saveData || hintSlow(nav) || !CSS.supports("width: 1cqh")) return;
    let gone = false;
    const bring = async () => {
      if (gone) return;
      const src = picture.currentSrc;
      const next = mistFiles(src);
      if (!next) return;
      try {
        await Promise.all(Object.values(next).map((url) => Object.assign(new Image(), { src: url }).decode()));
      } catch {
        return; // It never came: the picture stands as it is.
      }
      if (!gone && picture.currentSrc === src) setFiles(next);
    };
    const quiet = () => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => void bring(), { timeout: 3000 });
      else window.setTimeout(() => void bring(), 300);
    };
    // A window turned or widened takes the other cut, and its planes with it.
    const other = () => {
      setFiles(null);
      quiet();
    };
    const begin = () => {
      quiet();
      picture.addEventListener("load", other);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      gone = true;
      window.removeEventListener("load", begin);
      picture.removeEventListener("load", other);
    };
  }, [off]);

  const on = !off && files !== null;

  // Out of sight it stands still, and so do the title's words (FrontTitle). A browser that puts the page into another
  // language changes the words it finds, and not those the stylesheet draws: the title then stands on its first for good.
  useEffect(() => {
    const title = document.getElementById("front-title");
    if (less || !title) return;
    const seen = new IntersectionObserver((all) => all.forEach((e) => e.target.toggleAttribute("data-away", !e.isIntersecting)));
    for (const part of [box.current, title]) if (part) seen.observe(part);
    const changed = new MutationObserver(() => title.setAttribute("data-translated", ""));
    changed.observe(title, { characterData: true, childList: true, subtree: true });
    return () => {
      seen.disconnect();
      changed.disconnect();
    };
  }, [less]);

  // Once it goes, a second and a half of frames: a device that stutters gets the still picture back.
  useEffect(() => {
    if (!on) return;
    const frames: number[] = [];
    let last = 0;
    let id = 0;
    const step = (t: number) => {
      if (last) frames.push(t - last);
      last = t;
      if (frames.length < SAMPLE_FRAMES) id = requestAnimationFrame(step);
      else if (classifyFrames(frames) === "slow") setTooSlow(true);
    };
    const wait = window.setTimeout(() => {
      id = requestAnimationFrame(step);
    }, SETTLED_MS);
    return () => {
      window.clearTimeout(wait);
      cancelAnimationFrame(id);
    };
  }, [on]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      data-on={on || undefined}
      className="mist-hero-mist"
      style={on ? ({ "--still": `url("${files.still}")`, "--strips": `url("${files.strips}")` } as CSSProperties) : undefined}
    >
      {on ? LAYERS.map((name) => <span key={name} data-layer={name} />) : null}
    </div>
  );
}
