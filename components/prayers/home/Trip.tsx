"use client";

// The day's three prayers, as a triptych of their own icons (2.1, N25). The hour's is in the middle, with its name and
// Begin under it; the other two stand beside it. A tap on one of them, or a finger drawn across, brings it to the middle.
// A tap on the one in the middle opens its page, and the icon goes into that page's head.
//
// Which one is lit is said by one attribute on the whole (data-lit) and drawn by CSS (./prayers-home.css), so that a small
// script can say it before the first paint (lib/prayers/tripPaint.ts) and every name, line and Begin is in the page from
// the start. Where each icon stands and how the three turn: lib/prayers/trip.ts.

import Link from "next/link";
import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PrayerDoorLink } from "@/components/prayers/screen/PrayerDoorLink";
import { useKeptToday } from "@/components/today/PrayNowCard";
import { Check } from "@/components/ui/icons/Check";
import { goingDone } from "@/lib/nav/going";
import { hourPrayer } from "@/lib/prayers/hourPrayer";
import { todayRuleCard } from "@/lib/prayers/myRule";
import { HOUR_RULES, ruleIdForHour, type HourRuleId } from "@/lib/prayers/ruleForHour";
import { prayerCarry } from "@/lib/prayers/serviceArt";
import { REACH, TRIP, panelSize, placeOf, settlesOn, standsAt } from "@/lib/prayers/trip";
import { TRIP_MARK } from "@/lib/prayers/tripPaint";
import { useHour } from "@/lib/prayers/useHour";
import { useMyRule } from "@/lib/prayers/useMyRule";
import { haptic, prefersReducedMotion } from "@/lib/ui/motion";
import { useIsoLayoutEffect } from "@/lib/ui/useIsoLayoutEffect";

/** The one a reader turned to, and the hour's own at that time: back from a prayer, the three stand as they were left. */
let left: { hours: HourRuleId; lit: number } | null = null;
const leave = (at: typeof left) => void (left = at);

type Drag = { pointer: number; x: number; y: number; on: boolean; drawn: number; lastX: number; lastAt: number; speed: number; panel: number; to: 1 | -1 };

export function Trip({ paint }: { /** The script that lights the hour's before the first paint, on the website. */ paint?: ReactNode }) {
  const { t } = useTranslate();
  const hour = useHour();
  const mine = useMyRule();
  const keptToday = useKeptToday();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const drawn = useRef(false);
  const [behind, setBehind] = useState<number | null>(null);

  // A rule of the reader's own stands in the place of the morning's and the evening's (lib/prayers/myRule.ts).
  const prayers = TRIP.map((panel) => ({ panel, prayer: hourPrayer(panel.id, panel.id === "midday" ? null : todayRuleCard(mine, panel.id)) }));
  const hours = hour === null ? null : hourPrayer(ruleIdForHour(hour), todayRuleCard(mine, ruleIdForHour(hour))).part;
  const [turned, setTurned] = useState<number | null>(() => (hours && left?.hours === hours ? left.lit : null));
  const lit = turned ?? HOUR_RULES.indexOf(hours ?? "morning");

  // React knows nothing of what the script said, so it says it over again when it wakes.
  useIsoLayoutEffect(() => {
    if (!hours || !root.current) return;
    root.current.dataset.lit = HOUR_RULES[lit];
    root.current.dataset.now = hours;
  }, [lit, hours]);

  const turnTo = (to: number, by: number) => {
    if (to === lit) return;
    // The third goes round behind the other two.
    setBehind((lit - by + TRIP.length) % TRIP.length);
    setTurned(to);
    if (hours) leave({ hours, lit: to });
    haptic("light");
  };

  const panels = () => [...(stage.current?.querySelectorAll<HTMLElement>("[data-panel]") ?? [])];
  const put = (by: number) => {
    const unit = (stage.current?.clientHeight ?? 0) / 336;
    const sign = drag.current?.to ?? 1;
    panels().forEach((el, i) => {
      const place = placeOf(i, lit, by);
      const { across, scale } = standsAt(place);
      el.style.transform = `translate3d(${across * unit * sign}px, 0, 0) scale(${scale})`;
      el.style.zIndex = String(Math.round((1.5 - Math.abs(place)) * 10));
    });
  };
  const letGo = () => {
    panels().forEach((el) => {
      el.style.transform = "";
      el.style.zIndex = "";
    });
    root.current?.removeAttribute("data-drawn");
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    drawn.current = false;
    if (drag.current || (e.pointerType === "mouse" && e.button !== 0) || !e.isPrimary) return;
    const box = e.currentTarget;
    drag.current = {
      pointer: e.pointerId, x: e.clientX, y: e.clientY, on: false, drawn: 0, lastX: e.clientX, lastAt: e.timeStamp, speed: 0,
      panel: (box.clientHeight / 336) * REACH,
      to: getComputedStyle(box).direction === "rtl" ? -1 : 1,
    };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const across = e.clientX - d.x;
    if (!d.on) {
      if (Math.abs(across) < 8 || Math.abs(across) < Math.abs(e.clientY - d.y)) return;
      d.on = true;
      drawn.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      root.current?.setAttribute("data-drawn", "");
    }
    const now = Math.max(-1.1, Math.min(1.1, (-across * d.to) / d.panel));
    const passed = Math.max(1, e.timeStamp - d.lastAt);
    d.speed = 0.6 * d.speed + 0.4 * (((-(e.clientX - d.lastX) * d.to) / d.panel / passed) * 1000);
    d.lastX = e.clientX;
    d.lastAt = e.timeStamp;
    d.drawn = now;
    if (!prefersReducedMotion()) put(now);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    drag.current = null;
    if (!d.on) return;
    letGo();
    if (e.type === "pointercancel") return;
    const to = settlesOn(lit, d.drawn, e.timeStamp - d.lastAt > 90 ? 0 : d.speed);
    turnTo(to, Math.sign(d.drawn) || 1);
  };
  /** A drawn finger is no tap; a tap on a wing turns the three. By the keyboard, and to a screen reader, each is the link it says it is. */
  const tap = (i: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!drawn.current && (i === lit || e.detail === 0 || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    e.preventDefault();
    // No page is coming: the link is not held as if one were (lib/nav/going.ts).
    goingDone();
    if (!drawn.current) turnTo(i, placeOf(i, lit));
  };

  const kept = (id: string) => hours !== null && keptToday(id);

  return (
    <div ref={root} className="ph-trip" data-lit={HOUR_RULES[lit]} data-now={hours ?? undefined} {...{ [TRIP_MARK]: "" }} suppressHydrationWarning>
      <div ref={stage} className="ph-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {prayers.map(({ panel, prayer }, i) => {
          const { w, h } = panelSize(panel);
          return (
            <Link
              key={panel.id}
              href={prayer.href}
              data-panel={panel.id}
              data-behind={behind === i || undefined}
              aria-label={t(prayer.titleKey)}
              draggable={false}
              onClick={tap(i)}
              className="ph-panel"
              style={{ "--w": w, "--h": h } as CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- the app's own file, whole, as the prayer's page draws it */}
              <img src={panel.src} alt="" width={panel.width} height={panel.height} draggable={false} decoding="async" fetchPriority="high" data-prayer-icon="" data-carry={prayerCarry(panel.id)} />
            </Link>
          );
        })}
        {(["before", "after"] as const).map((side) => (
          <p key={side} aria-hidden className="ph-side" data-side={side}>
            {prayers.map(({ panel, prayer }) => (
              <span key={panel.id} data-of={panel.id}>
                {t(`prayers.timeline.part.${panel.id}`)}
                {kept(prayer.id) ? <Check size={13} /> : null}
              </span>
            ))}
          </p>
        ))}
      </div>
      <div className="ph-says">
        {prayers.map(({ panel, prayer }) => (
          <div key={panel.id} data-of={panel.id}>
            <h2 className="ph-name">{t(prayer.titleKey)}</h2>
            <p className="ph-line">
              <span className="ph-now">{t("prayers.timeline.now")} · </span>
              {prayer.minutes ? t("today.minRead", { count: prayer.minutes }) : null}
              {kept(prayer.id) ? (
                <>
                  {prayer.minutes ? " · " : null}
                  <span className="ph-kept">
                    <Check size={15} />
                    {t("shop.prayedToday")}
                  </span>
                </>
              ) : null}
            </p>
            <PrayerDoorLink href={prayer.href} data-kept={kept(prayer.id) || undefined} className="ui-full tap-press ph-begin">
              {t(kept(prayer.id) ? "prayers.prayAgain" : "today.prayNow.begin")}
            </PrayerDoorLink>
          </div>
        ))}
      </div>
      {paint}
    </div>
  );
}
