"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Truck } from "@/components/ui/icons/Truck";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { christmasDelivery, deliveryLine, type DeliveryPiece } from "@/lib/shop/christmasDelivery";

/**
 * The shop's Christmas delivery note (docs/plans/shop/christmas-delivery.md; his word, 2026-12-19, relayed: "nothing
 * arrives before December 25; which pieces arrive before January 7"): one heading and a line for each Nativity still
 * ahead, worked out from the pieces' own arrival windows (lib/shop/christmasDelivery.ts), so it says what their pages
 * say and moves with the days. It stays past December 25 for January 7, and is gone after it.
 *
 * Rendered on the client after the catalogue loads, as the feast card above it, so the day is the reader's.
 */
export function ChristmasDelivery({ products, className }: { products: readonly DeliveryPiece[]; className?: string }) {
  const { t, locale } = useTranslate();
  const [now] = useState(() => new Date());
  const days = christmasDelivery(now, products);
  if (!days) return null;
  const long = new Intl.DateTimeFormat(dateLocale(locale), { month: "long", day: "numeric", timeZone: "UTC" });
  // A date never breaks in the middle (useArrival.ts).
  const day = (date: Date) => long.format(date).replace(/ /g, "\u00a0");
  return (
    <section aria-labelledby="shop-delivery" data-christmas-delivery="" className={className}>
      <div className="flex items-start gap-3">
        <span className="-my-1 flex h-[17px] shrink-0 items-center text-paper/70">
          <Truck size={18} aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-3">
          <h2 id="shop-delivery" className="shop-ink font-sans text-detail font-semibold leading-[1.4] text-paper">
            {t("shop.deliveryTitle")}
          </h2>
          {days.map((d) => {
            const line = deliveryLine(d);
            return (
              <p key={d.which} className="shop-ink text-balance font-sans text-detail leading-[1.4] text-paper/70">
                {t(line.key, { day: day(d.day), a: line.names?.[0] ?? "", b: line.names?.[1] ?? "", count: String(line.count) })}
              </p>
            );
          })}
        </div>
      </div>
    </section>
  );
}
