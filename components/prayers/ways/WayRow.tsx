import Link from "next/link";
import type { ReactNode } from "react";

import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { prayerCarry } from "@/lib/prayers/serviceArt";

/**
 * One row of a way to pray: an Hour, or a lesson (2.1, N25). Its icon, which goes along into the head of its page; its name;
 * when it is or which it is, how long, and whether it is done; and what it is about.
 */
export function WayRow({ id, href, icon, name, facts, done, about, now = false, lang }: { id: string; href: string; icon: string; name: ReactNode; facts: (string | null)[]; /** Said with a check. */ done?: string | null; about: ReactNode; /** The one the clock is in. */ now?: boolean; /** The language of the name and of what it is about, where it can be another than the reader's. */ lang?: { lang: string; dir: "ltr" | "rtl" } }) {
  return (
    <li data-way-row={id} data-now={now || undefined}>
      <Link href={href} aria-current={now ? "time" : undefined} className="ui-row">
        <ArrivingImage src={icon} decoding="async" width={120} height={160} data-carry={prayerCarry(id)} className="prayer-way-icon" />
        <span className="ui-words">
          <span>
            <bdi {...lang}>{name}</bdi>
          </span>
          <small className="prayer-facts">
            <span>
              {facts.map((fact) => (fact ? <span key={fact}>{fact}</span> : null))}
              {done ? (
                <span>
                  <span className="prayer-kept">
                    <Check size={15} />
                    {done}
                  </span>
                </span>
              ) : null}
            </span>
          </small>
          <small>
            <bdi {...lang}>{about}</bdi>
          </small>
        </span>
        <ChevronRight size={16} className="rtl:-scale-x-100" />
      </Link>
    </li>
  );
}
