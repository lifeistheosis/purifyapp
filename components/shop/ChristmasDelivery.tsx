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
  const day = new Intl.DateTimeFormat(dateLocale(locale), { month: "long", day: "numeric", timeZone: "UTC" });
  const names = new Intl.ListFormat(dateLocale(locale), { type: "conjunction" });
  return (
    <section aria-labelledby="shop-delivery" data-christmas-delivery="" className={className}>
      <div className="flex items-start gap-3">
        <Truck size={20} aria-hidden className="mt-0.5 shrink-0 text-paper/70" />
        <div className="min-w-0">
          <h2 id="shop-delivery" className="font-sans text-detail font-semibold text-paper">
            {t("shop.deliveryTitle")}
          </h2>
          {days.map((d) => {
            const line = deliveryLine(d);
            return (
              <p key={d.which} className="mt-1 font-sans text-detail leading-[1.5] text-paper/70">
                {t(line.key, { day: day.format(d.day), pieces: line.names ? names.format(line.names) : "", count: String(line.count) })}
              </p>
            );
          })}
        </div>
      </div>
    </section>
  );
}
