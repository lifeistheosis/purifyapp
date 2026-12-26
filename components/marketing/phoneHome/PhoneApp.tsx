"use client";

import { useRef, type CSSProperties } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PhoneFrame } from "../storeBits";
import { useScrollProgress } from "./useScrollProgress";

/** 0 at the top of the page, 1 once three quarters of a screen has gone by. */
function appProgress(_top: number, viewport: number, scrollY: number): number {
  return scrollY / (viewport * 0.75);
}

/**
 * The app itself, right under the phone front page's first screen (FrontOpening): Purify's Today in a phone that rises
 * a little faster than the page and grows a touch as the reader scrolls to it. It stood in the first screen until 2.1,
 * with a light behind it; the light is gone (his word, 2026-12-26: no light behind a picture). It stands still with
 * Purify's motion off.
 */
export function PhoneApp() {
  const { t } = useTranslate();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  useScrollProgress(sectionRef, stageRef, appProgress, 0);

  const phone: CSSProperties = {
    transform: "translate3d(0, calc(var(--p, 0) * -48px), 0) scale(calc(1 + var(--p, 0) * 0.04))",
    transformOrigin: "50% 15%",
  };

  return (
    <section ref={sectionRef} className="relative overflow-hidden px-5 pb-10 pt-16">
      <div ref={stageRef} className="relative mx-auto w-[min(68vw,270px)]" style={{ "--p": 0 } as CSSProperties}>
        <div className="relative will-change-transform" style={phone}>
          <PhoneFrame src="/marketing/app-today.v2.webp" alt={t("home.apps.phoneAltToday")} />
        </div>
      </div>
    </section>
  );
}
