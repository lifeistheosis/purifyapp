import type { ReactNode } from "react";

import { Print } from "@/components/ui/Print";

import "../prayer-pages.css";

/**
 * The head of a way to pray: the Hours and Learn to pray (2.1, N25). Its drawing, in the look's own two colors: the one its
 * card on Prayers wears, which flies here as the page opens (`data-carry-into`, lib/ui/routeMotion.ts). Under it its name,
 * one quiet line and its one button. Nothing lies on the drawing.
 */
export function WayHead({ id, title, line, src, avif, at, children }: { /** The name's own id, which the bar looks to. */ id: string; title: ReactNode; line: ReactNode; src: string; avif?: string; /** What stays in sight where the frame is narrower than the drawing. */ at?: string; children: ReactNode }) {
  return (
    <header className="prayer-two-head prayer-way">
      <div aria-hidden data-carry-into="" className="prayer-drawing">
        <Print src={src} avif={avif} at={at} />
        {/* eslint-disable-next-line @next/next/no-img-element -- the app's own file */}
        <img src={src} alt="" decoding="async" fetchPriority="high" style={{ objectPosition: at }} className="printed" />
      </div>
      <div className="prayer-two-words">
        <h1 id={id} className="prayer-name">
          {title}
        </h1>
        <p className="prayer-line">{line}</p>
        {children}
      </div>
    </header>
  );
}
